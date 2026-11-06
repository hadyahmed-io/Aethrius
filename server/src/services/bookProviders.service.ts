// ──────────────────────────────────────────
// Aetherius — Modular External Book Providers & Import Service
// Providers: Gutendex (Project Gutenberg) & Open Library
// ──────────────────────────────────────────

import { prisma } from '../db.js'

const ALLOWED_EXTERNAL_HOSTS = new Set([
  'gutendex.com',
  'www.gutenberg.org',
  'gutenberg.org',
  'openlibrary.org',
  'covers.openlibrary.org'
])

/**
 * Validate URL against strict allowlist to prevent SSRF vulnerabilities.
 */
export function assertAllowedExternalUrl(rawUrl: string): URL {
  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new Error(`Invalid external URL: ${rawUrl}`)
  }

  if (parsed.protocol !== 'https:') {
    throw new Error(`Disallowed protocol (${parsed.protocol}). Only HTTPS is permitted.`)
  }

  const hostname = parsed.hostname.toLowerCase()
  if (!ALLOWED_EXTERNAL_HOSTS.has(hostname)) {
    throw new Error(`SSRF Guard: Host "${hostname}" is not in the approved book provider allowlist.`)
  }

  return parsed
}

export interface NormalizedBookRecord {
  source: 'GUTENDEX' | 'OPEN_LIBRARY'
  externalId: string
  title: string
  authorName: string
  synopsis: string
  genre: string
  coverImageUrl: string | null
  sourceUrl: string
  language: string
  publishedYear: number | null
  isbn: string | null
  subjects: string[]
  license: string
  attribution: string
  formats: Record<string, string>
  isFullTextAvailable: boolean
  importStatus: 'IMPORTED' | 'CATALOG_ONLY' | 'PENDING'
  textDownloadUrl?: string | null
}

export interface BookProviderAdapter {
  readonly providerName: 'GUTENDEX' | 'OPEN_LIBRARY'
  searchBooks(query: string, limit?: number): Promise<NormalizedBookRecord[]>
  getBookMetadata(externalId: string): Promise<NormalizedBookRecord | null>
}

// Simple TTL cache for external searches to respect provider rate limits
const searchCache = new Map<string, { expiresAt: number; data: NormalizedBookRecord[] }>()
const CACHE_TTL_MS = 10 * 60 * 1000 // 10 minutes

function inferGenreFromSubjects(subjects: string[]): string {
  const joined = subjects.join(' ').toLowerCase()
  if (joined.includes('horror') || joined.includes('gothic') || joined.includes('vampire') || joined.includes('ghost') || joined.includes('monster')) {
    return 'Dark Fantasy'
  }
  if (joined.includes('science fiction') || joined.includes('time travel') || joined.includes('mars') || joined.includes('astronomy') || joined.includes('space')) {
    return 'Cosmic Ascension'
  }
  if (joined.includes('mythology') || joined.includes('epic') || joined.includes('classical') || joined.includes('odyssey') || joined.includes('iliad')) {
    return 'Mythological'
  }
  if (joined.includes('fantasy') || joined.includes('magic') || joined.includes('fairy') || joined.includes('arthurian')) {
    return 'High Fantasy'
  }
  if (joined.includes('mystery') || joined.includes('detective') || joined.includes('occult') || joined.includes('philosophy')) {
    return 'Mystery & Magic'
  }
  if (joined.includes('tragedy') || joined.includes('drama') || joined.includes('poetry')) {
    return 'Tragic Emotion'
  }
  return 'Classic Literature'
}

function formatAuthorName(rawName: string): string {
  if (!rawName) return 'Unknown Archivist'
  if (rawName.includes(',')) {
    const parts = rawName.split(',').map((s) => s.trim())
    if (parts.length === 2) {
      return `${parts[1]} ${parts[0]}`
    }
  }
  return rawName
}

// ─── 1. Gutendex / Project Gutenberg Provider ──────────────────

export class GutendexProvider implements BookProviderAdapter {
  readonly providerName = 'GUTENDEX' as const

  private normalizeGutendexBook(item: any): NormalizedBookRecord {
    const id = String(item.id)
    const authors = Array.isArray(item.authors) && item.authors.length > 0
      ? item.authors.map((a: any) => formatAuthorName(a.name)).join(', ')
      : 'Anonymous'

    const subjects: string[] = [
      ...(Array.isArray(item.subjects) ? item.subjects : []),
      ...(Array.isArray(item.bookshelves) ? item.bookshelves : [])
    ].slice(0, 12)

    const summaries: string[] = Array.isArray(item.summaries) ? item.summaries : []
    const rawSummary = summaries[0] || `Classic literary work by ${authors}, preserved in the Project Gutenberg archive. Subjects: ${subjects.slice(0, 4).join('; ') || 'General Literature'}.`
    const synopsis = rawSummary.replace(/\(This is an automatically generated summary\.\)/gi, '').trim()

    const formats: Record<string, string> = item.formats && typeof item.formats === 'object' ? item.formats : {}
    const coverImageUrl = formats['image/jpeg'] || null

    // Determine plain text URL from formats
    const textUrl =
      formats['text/plain; charset=utf-8'] ||
      formats['text/plain; charset=us-ascii'] ||
      formats['text/plain'] ||
      `https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`

    // Check copyright status explicitly: copyright === false means public domain in USA
    const isPublicDomain = item.copyright === false
    const language = Array.isArray(item.languages) && item.languages[0] ? String(item.languages[0]) : 'en'

    return {
      source: 'GUTENDEX',
      externalId: id,
      title: String(item.title || 'Untitled Tome'),
      authorName: authors,
      synopsis,
      genre: inferGenreFromSubjects(subjects),
      coverImageUrl,
      sourceUrl: `https://www.gutenberg.org/ebooks/${id}`,
      language,
      publishedYear: item.authors?.[0]?.birth_year ? item.authors[0].birth_year + 30 : null,
      isbn: null,
      subjects,
      license: isPublicDomain
        ? 'Public Domain in the USA (Project Gutenberg License)'
        : 'Copyrighted — Check Project Gutenberg Terms',
      attribution: `Source: Project Gutenberg (eBook #${id}) via Gutendex API. Full terms at https://www.gutenberg.org/policy/license.html`,
      formats,
      isFullTextAvailable: isPublicDomain && Boolean(textUrl),
      importStatus: isPublicDomain ? 'PENDING' : 'CATALOG_ONLY',
      textDownloadUrl: isPublicDomain ? textUrl : null
    }
  }

  async searchBooks(query: string, limit = 12): Promise<NormalizedBookRecord[]> {
    const trimmed = query.trim()
    const cacheKey = `gutendex:${trimmed.toLowerCase()}:${limit}`
    const cached = searchCache.get(cacheKey)
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data
    }

    const fetchGutendex = async (searchTerm: string) => {
      const url = searchTerm
        ? `https://gutendex.com/books/?search=${encodeURIComponent(searchTerm)}`
        : `https://gutendex.com/books/?topic=fantasy`

      assertAllowedExternalUrl(url)

      const response = await fetch(url, {
        headers: { Accept: 'application/json', 'User-Agent': 'AetheriusArchive/1.0 (contact@aetherius.realm)' },
        signal: AbortSignal.timeout(18000)
      })

      if (!response.ok) {
        throw new Error(`Gutendex provider responded with HTTP ${response.status}`)
      }

      const data = (await response.json()) as { results?: any[] }
      return (data.results || []).filter((item) => item && item.media_type === 'Text')
    }

    let rawItems: any[] = []
    try {
      rawItems = await fetchGutendex(trimmed)
    } catch (err: any) {
      console.warn(`[Gutendex] Search for "${trimmed}" encountered error: ${err?.message}`)
    }

    if (rawItems.length === 0 && trimmed) {
      const corrected = trimmed
        .replace(/\brevrend\b/gi, 'reverend')
        .replace(/\binstanity\b/gi, 'insanity')
        .replace(/\bdracla\b/gi, 'dracula')
        .replace(/\bfrankstien\b/gi, 'frankenstein')
      if (corrected.toLowerCase() !== trimmed.toLowerCase()) {
        try {
          rawItems = await fetchGutendex(corrected)
        } catch {}
      }
    }

    const results = rawItems
      .slice(0, limit)
      .map((item) => this.normalizeGutendexBook(item))

    searchCache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, data: results })
    return results
  }

  async getBookMetadata(externalId: string): Promise<NormalizedBookRecord | null> {
    const cleanId = externalId.replace(/[^0-9]/g, '')
    if (!cleanId) return null

    try {
      const url = `https://gutendex.com/books/${cleanId}/`
      assertAllowedExternalUrl(url)

      const response = await fetch(url, {
        headers: { Accept: 'application/json', 'User-Agent': 'AetheriusArchive/1.0' },
        signal: AbortSignal.timeout(12000)
      })

      if (response.status === 404) return null
      if (response.ok) {
        const item = await response.json()
        return this.normalizeGutendexBook(item)
      }
    } catch {
      // Fallback: derive metadata directly from the Project Gutenberg eBook text header
    }

    const rawText = await fetchPermittedBookText(`https://www.gutenberg.org/cache/epub/${cleanId}/pg${cleanId}.txt`).catch(() => null)
    if (!rawText) return null

    const headerSlice = rawText.slice(0, 3500)
    const titleMatch = headerSlice.match(/Title:\s*([^\r\n]+)/i)
    const authorMatch = headerSlice.match(/Author:\s*([^\r\n]+)/i)
    const langMatch = headerSlice.match(/Language:\s*([^\r\n]+)/i)

    const title = titleMatch ? titleMatch[1].trim() : `Project Gutenberg eBook #${cleanId}`
    const authorName = authorMatch ? authorMatch[1].trim() : 'Classic Author'
    const language = langMatch && langMatch[1].toLowerCase().includes('english') ? 'en' : 'en'

    return {
      source: 'GUTENDEX',
      externalId: cleanId,
      title,
      authorName,
      synopsis: `Complete public-domain edition of ${title} by ${authorName}, retrieved directly from the Project Gutenberg digital archive.`,
      genre: inferGenreFromSubjects([title, headerSlice.slice(0, 800)]),
      coverImageUrl: `https://www.gutenberg.org/cache/epub/${cleanId}/pg${cleanId}.cover.medium.jpg`,
      sourceUrl: `https://www.gutenberg.org/ebooks/${cleanId}`,
      language,
      publishedYear: null,
      isbn: null,
      subjects: ['Classic Literature', 'Public Domain'],
      license: 'Public Domain in the USA (Project Gutenberg License)',
      attribution: `Source: Project Gutenberg (eBook #${cleanId}). Full terms at https://www.gutenberg.org/policy/license.html`,
      formats: {
        'text/plain': `https://www.gutenberg.org/cache/epub/${cleanId}/pg${cleanId}.txt`,
        'image/jpeg': `https://www.gutenberg.org/cache/epub/${cleanId}/pg${cleanId}.cover.medium.jpg`
      },
      isFullTextAvailable: true,
      importStatus: 'PENDING',
      textDownloadUrl: `https://www.gutenberg.org/cache/epub/${cleanId}/pg${cleanId}.txt`
    }
  }
}

// ─── 2. Open Library Provider ──────────────────────────────────

export class OpenLibraryProvider implements BookProviderAdapter {
  readonly providerName = 'OPEN_LIBRARY' as const

  private normalizeSearchDoc(doc: any): NormalizedBookRecord {
    const workKey = String(doc.key || '').replace(/^\/works\//, '')
    const authors = Array.isArray(doc.author_name) && doc.author_name.length > 0
      ? doc.author_name.slice(0, 3).join(', ')
      : 'Unknown Author'

    const subjects: string[] = Array.isArray(doc.subject) ? doc.subject.slice(0, 12) : []
    const coverImageUrl = doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
      : null

    const firstSentence = Array.isArray(doc.first_sentence)
      ? doc.first_sentence[0]
      : typeof doc.first_sentence === 'string'
        ? doc.first_sentence
        : null

    const synopsis =
      firstSentence ||
      `Cataloged literary edition by ${authors}${doc.first_publish_year ? ` (First published ${doc.first_publish_year})` : ''}. Indexed via Open Library.`

    const gutenbergIds: string[] = Array.isArray(doc.id_project_gutenberg)
      ? doc.id_project_gutenberg.filter((id: any) => /^\d+$/.test(String(id)))
      : []

    const isPublicGutenberg = doc.ebook_access === 'public' && gutenbergIds.length > 0
    const gutenbergId = gutenbergIds[0]

    const isbn = Array.isArray(doc.isbn) && doc.isbn.length > 0 ? String(doc.isbn[0]) : null
    const language = Array.isArray(doc.language) && doc.language[0] ? String(doc.language[0]) : 'en'

    return {
      source: 'OPEN_LIBRARY',
      externalId: workKey,
      title: String(doc.title || 'Untitled Work'),
      authorName: authors,
      synopsis,
      genre: inferGenreFromSubjects(subjects),
      coverImageUrl,
      sourceUrl: `https://openlibrary.org/works/${workKey}`,
      language,
      publishedYear: typeof doc.first_publish_year === 'number' ? doc.first_publish_year : null,
      isbn,
      subjects,
      license: isPublicGutenberg
        ? 'Public Domain (Linked Project Gutenberg Edition)'
        : 'Catalog Metadata Only — Verify Edition Rights on Open Library',
      attribution: `Bibliographic metadata courtesy of Open Library (https://openlibrary.org/works/${workKey}).`,
      formats: {
        openlibrary: `https://openlibrary.org/works/${workKey}`,
        ...(gutenbergId ? { 'text/plain': `https://www.gutenberg.org/cache/epub/${gutenbergId}/pg${gutenbergId}.txt` } : {})
      },
      isFullTextAvailable: isPublicGutenberg,
      importStatus: isPublicGutenberg ? 'PENDING' : 'CATALOG_ONLY',
      textDownloadUrl: isPublicGutenberg
        ? `https://www.gutenberg.org/cache/epub/${gutenbergId}/pg${gutenbergId}.txt`
        : null
    }
  }

  async searchBooks(query: string, limit = 12): Promise<NormalizedBookRecord[]> {
    const trimmed = query.trim() || 'dark fantasy'
    const cacheKey = `openlibrary:${trimmed.toLowerCase()}:${limit}`
    const cached = searchCache.get(cacheKey)
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data
    }

    const fields = [
      'key',
      'title',
      'author_name',
      'first_publish_year',
      'cover_i',
      'subject',
      'isbn',
      'language',
      'ebook_access',
      'id_project_gutenberg',
      'first_sentence'
    ].join(',')

    const fetchDocs = async (searchTerm: string): Promise<any[]> => {
      const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(searchTerm)}&fields=${encodeURIComponent(fields)}&limit=${Math.min(limit, 25)}`
      assertAllowedExternalUrl(url)
      const res = await fetch(url, {
        headers: { Accept: 'application/json', 'User-Agent': 'AetheriusArchive/1.0 (contact@aetherius.realm)' },
        signal: AbortSignal.timeout(18000)
      })
      if (!res.ok) {
        throw new Error(`Open Library provider responded with HTTP ${res.status}`)
      }
      const data = (await res.json()) as { docs?: any[] }
      return data.docs || []
    }

    let docs: any[] = []
    try {
      docs = await fetchDocs(trimmed)
    } catch (err: any) {
      console.warn(`[OpenLibrary] Search for "${trimmed}" encountered error: ${err?.message}`)
    }

    // Fallback 1: Common typographical corrections (e.g. revrend -> reverend)
    if (docs.length === 0) {
      const corrected = trimmed
        .replace(/\brevrend\b/gi, 'reverend')
        .replace(/\binstanity\b/gi, 'insanity')
        .replace(/\bdracla\b/gi, 'dracula')
        .replace(/\bfrankstien\b/gi, 'frankenstein')
        .replace(/\bsharlock\b/gi, 'sherlock')
      if (corrected.toLowerCase() !== trimmed.toLowerCase()) {
        try {
          docs = await fetchDocs(corrected)
        } catch {}
      }
    }

    // Fallback 2: If still empty and multi-word, query with individual strong keywords
    if (docs.length === 0 && trimmed.includes(' ')) {
      const words = trimmed.split(/\s+/).filter((w) => w.length > 3)
      for (const word of words) {
        try {
          const partialDocs = await fetchDocs(word)
          if (partialDocs.length > 0) {
            docs = partialDocs
            break
          }
        } catch {}
      }
    }

    const results = docs
      .filter((doc) => doc && doc.key && doc.title)
      .slice(0, limit)
      .map((doc) => this.normalizeSearchDoc(doc))

    searchCache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, data: results })
    return results
  }

  async getBookMetadata(externalId: string): Promise<NormalizedBookRecord | null> {
    const cleanKey = externalId.replace(/^\/works\//, '').replace(/[^a-zA-Z0-9_-]/g, '')
    if (!cleanKey) return null

    const workUrl = `https://openlibrary.org/works/${cleanKey}.json`
    assertAllowedExternalUrl(workUrl)

    const response = await fetch(workUrl, {
      headers: { Accept: 'application/json', 'User-Agent': 'AetheriusArchive/1.0' },
      signal: AbortSignal.timeout(10000)
    })

    if (response.status === 404) return null
    if (!response.ok) {
      throw new Error(`Open Library work metadata error: HTTP ${response.status}`)
    }

    const work = (await response.json()) as any
    // Also fetch search doc to get author names and availability info cleanly
    const searchResults = await this.searchBooks(work.title || cleanKey, 5).catch(() => [])
    const matchedDoc = searchResults.find((item) => item.externalId === cleanKey)

    const description =
      typeof work.description === 'string'
        ? work.description
        : typeof work.description?.value === 'string'
          ? work.description.value
          : matchedDoc?.synopsis || 'Cataloged literary work in the Open Library archive.'

    const coverId = Array.isArray(work.covers) && work.covers.length > 0 ? work.covers[0] : null
    const subjects: string[] = Array.isArray(work.subjects) ? work.subjects.slice(0, 12) : matchedDoc?.subjects || []

    return {
      source: 'OPEN_LIBRARY',
      externalId: cleanKey,
      title: String(work.title || matchedDoc?.title || 'Untitled Work'),
      authorName: matchedDoc?.authorName || 'Open Library Author',
      synopsis: description.slice(0, 2000),
      genre: inferGenreFromSubjects(subjects),
      coverImageUrl: coverId ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg` : matchedDoc?.coverImageUrl || null,
      sourceUrl: `https://openlibrary.org/works/${cleanKey}`,
      language: matchedDoc?.language || 'en',
      publishedYear: matchedDoc?.publishedYear || null,
      isbn: matchedDoc?.isbn || null,
      subjects,
      license: matchedDoc?.license || 'Catalog Metadata Only — Verify Edition Rights on Open Library',
      attribution: `Bibliographic metadata courtesy of Open Library (https://openlibrary.org/works/${cleanKey}).`,
      formats: matchedDoc?.formats || { openlibrary: `https://openlibrary.org/works/${cleanKey}` },
      isFullTextAvailable: matchedDoc?.isFullTextAvailable || false,
      importStatus: matchedDoc?.importStatus || 'CATALOG_ONLY',
      textDownloadUrl: matchedDoc?.textDownloadUrl || null
    }
  }
}

export const gutendexProvider = new GutendexProvider()
export const openLibraryProvider = new OpenLibraryProvider()

// ─── 3. Full-Text Parsing & Chapter Extraction Engine ──────────

export interface ExtractedChapter {
  chapterNumber: number
  title: string
  content: string
  wordCount: number
  mood: string
}

export function inferTextMood(text: string): string {
  const sample = text.slice(0, 3000).toLowerCase()
  const scores: Record<string, number> = {
    dark_fantasy: 0,
    mystery_forbidden: 0,
    tragic_emotion: 0,
    war_chaos: 0,
    cosmic_ascension: 0
  }

  const keywords: Record<string, string[]> = {
    dark_fantasy: ['shadow', 'night', 'blood', 'dark', 'grave', 'death', 'gloom', 'horror', 'castle', 'stone', 'dread', 'monster'],
    mystery_forbidden: ['secret', 'strange', 'whisper', 'mystery', 'ancient', 'hidden', 'unknown', 'cipher', 'dream', 'forbidden', 'ghost'],
    tragic_emotion: ['weep', 'sorrow', 'grief', 'tears', 'alone', 'mourn', 'lost', 'heart', 'despair', 'farewell', 'pain'],
    war_chaos: ['battle', 'sword', 'fire', 'storm', 'thunder', 'war', 'strike', 'rage', 'fury', 'clash', 'scream'],
    cosmic_ascension: ['star', 'heaven', 'sky', 'light', 'infinite', 'cosmos', 'celestial', 'eternal', 'sun', 'moon', 'voyage']
  }

  for (const [mood, words] of Object.entries(keywords)) {
    for (const w of words) {
      if (sample.includes(w)) scores[mood] += 1
    }
  }

  let bestMood = 'dark_fantasy'
  let bestScore = -1
  for (const [mood, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score
      bestMood = mood
    }
  }
  return bestMood
}

/**
 * Strip Project Gutenberg boilerplate and extract real chapters from plain text.
 */
export function extractChaptersFromGutenbergText(rawText: string, maxChapters = 24): ExtractedChapter[] {
  let body = rawText.replace(/\r\n/g, '\n')

  // Strip Project Gutenberg header
  const startMatch = body.match(/\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^*]*\*\*\*/i)
  if (startMatch && startMatch.index !== undefined) {
    body = body.slice(startMatch.index + startMatch[0].length)
  }

  // Strip Project Gutenberg footer
  const endMatch = body.match(/\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^*]*\*\*\*/i)
  if (endMatch && endMatch.index !== undefined) {
    body = body.slice(0, endMatch.index)
  }

  body = body.trim()
  if (!body) return []
  body = `\n${body}\n`

  // Identify real chapter / letter / act / book headings
  const headingRegex = /\n\s*((?:CHAPTER|Chapter|BOOK|Book|LETTER|Letter|ACT|Act|PART|Part|SCENE|Scene|STAVE|Stave|CANTO|Canto)\s+(?:[IVXLCDM0-9]+|[A-Za-z]+)(?:[.:—\-]\s*[^\n]{0,80})?)\s*\n/g

  const matches: Array<{ title: string; index: number; matchLength: number }> = []
  let match: RegExpExecArray | null
  while ((match = headingRegex.exec(body)) !== null) {
    const headingTitle = match[1].replace(/\s+/g, ' ').trim()
    matches.push({
      title: headingTitle,
      index: match.index,
      matchLength: match[0].length
    })
  }

  // Filter out Table of Contents matches (headings followed by very short text < 250 chars before next heading)
  const substantiveMatches = matches.filter((m, idx) => {
    const nextIdx = idx + 1 < matches.length ? matches[idx + 1].index : body.length
    const sectionLength = nextIdx - (m.index + m.matchLength)
    return sectionLength > 350
  })

  const chapters: ExtractedChapter[] = []

  if (substantiveMatches.length >= 2) {
    for (let i = 0; i < Math.min(substantiveMatches.length, maxChapters); i++) {
      const current = substantiveMatches[i]
      const nextIndex = i + 1 < substantiveMatches.length ? substantiveMatches[i + 1].index : body.length
      const rawContent = body.slice(current.index + current.matchLength, nextIndex).trim()

      // Normalize paragraphs (double newline separated) and cap massive chapters cleanly at ~4500 words
      const paragraphs = rawContent
        .split(/\n\s*\n/)
        .map((p) => p.replace(/\s+/g, ' ').trim())
        .filter((p) => p.length > 0)

      const joinedContent = paragraphs.slice(0, 60).join('\n\n')
      const wordCount = joinedContent.split(/\s+/).filter(Boolean).length

      if (wordCount >= 40) {
        chapters.push({
          chapterNumber: chapters.length + 1,
          title: current.title.slice(0, 120),
          content: joinedContent,
          wordCount,
          mood: inferTextMood(joinedContent)
        })
      }
    }
  }

  // Fallback for continuous works or short stories without standard "CHAPTER" markers
  if (chapters.length === 0) {
    const allParagraphs = body
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s+/g, ' ').trim())
      .filter((p) => p.length > 20)

    const paragraphsPerSection = 28
    const totalSections = Math.min(maxChapters, Math.max(1, Math.ceil(allParagraphs.length / paragraphsPerSection)))

    for (let s = 0; s < totalSections; s++) {
      const slice = allParagraphs.slice(s * paragraphsPerSection, (s + 1) * paragraphsPerSection)
      if (slice.length === 0) break
      const content = slice.join('\n\n')
      const wordCount = content.split(/\s+/).filter(Boolean).length
      chapters.push({
        chapterNumber: s + 1,
        title: totalSections === 1 ? 'Complete Text' : `Section ${s + 1}`,
        content,
        wordCount,
        mood: inferTextMood(content)
      })
    }
  }

  return chapters
}

/**
 * Download plain text from an approved Project Gutenberg URL with size & timeout protection.
 */
export async function fetchPermittedBookText(textUrl: string): Promise<string> {
  const parsed = assertAllowedExternalUrl(textUrl)

  // Try direct epub cache URL first if standard Gutenberg ID can be inferred (faster, fewer redirects)
  const idMatch = parsed.pathname.match(/\/(?:ebooks|epub)\/(\d+)/)
  const urlsToTry: string[] = []
  if (idMatch) {
    const pgId = idMatch[1]
    urlsToTry.push(`https://www.gutenberg.org/cache/epub/${pgId}/pg${pgId}.txt`)
  }
  if (!urlsToTry.includes(textUrl)) {
    urlsToTry.push(textUrl)
  }

  let lastError: Error | null = null
  for (const candidateUrl of urlsToTry) {
    try {
      assertAllowedExternalUrl(candidateUrl)
      const res = await fetch(candidateUrl, {
        headers: { 'User-Agent': 'AetheriusArchive/1.0' },
        redirect: 'follow',
        signal: AbortSignal.timeout(15000)
      })
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} fetching ${candidateUrl}`)
      }
      const text = await res.text()
      if (text && text.length > 500) {
        // Cap at 1.5MB of text to prevent memory exhaustion
        return text.slice(0, 1_500_000)
      }
    } catch (err: any) {
      lastError = err
    }
  }

  throw lastError || new Error('Unable to retrieve book text from provider.')
}

/**
 * Ensure the system Archivist user exists for owning imported public-domain / external books.
 */
export async function ensureSystemArchivistUser() {
  const email = 'archivist@aetherius.realm'
  let user = await prisma.user.findUnique({ where: { email } })
  if (!user) {
    user = await prisma.user.create({
      data: {
        id: 'system-archivist',
        email,
        name: 'The Grand Archivist',
        avatarUrl: '/assets/raven-epic.jpg',
        subscriptionTier: 'ARCHITECT',
        tokenBalance: 9999
      }
    })
  }
  return user
}

/**
 * Import or catalog an external book record into the Aetherius database.
 * - If `importFullText` is true AND the book's license/source permits full-text import,
 *   downloads the text, extracts real chapters, and persists them.
 * - If the book is catalog-only (e.g. copyrighted or no public full text),
 *   persists the catalog metadata honestly with `isFullTextAvailable: false` and `importStatus: 'CATALOG_ONLY'`.
 */
export async function importExternalBookToArchive(params: {
  source: 'GUTENDEX' | 'OPEN_LIBRARY'
  externalId: string
  importFullText?: boolean
}) {
  const { source, externalId, importFullText = true } = params

  // 1. Check for existing record by [source, externalId]
  const existing = await prisma.novel.findUnique({
    where: {
      source_externalId: {
        source,
        externalId: String(externalId)
      }
    },
    include: {
      author: { select: { id: true, name: true, avatarUrl: true } },
      chapters: {
        orderBy: { chapterNumber: 'asc' },
        select: { id: true, chapterNumber: true, title: true, wordCount: true, mood: true, isPublished: true }
      },
      _count: { select: { chapters: true } }
    }
  })

  // If already imported with chapters (or catalog-only when full text isn't available), return existing
  if (existing && (existing.chapters.length > 0 || !existing.isFullTextAvailable || !importFullText)) {
    return { novel: existing, alreadyExisted: true }
  }

  // 2. Fetch fresh metadata from the appropriate provider
  const provider: BookProviderAdapter = source === 'GUTENDEX' ? gutendexProvider : openLibraryProvider
  const meta = await provider.getBookMetadata(externalId)
  if (!meta) {
    throw new Error(`Book not found on ${source} for ID "${externalId}".`)
  }

  const archivist = await ensureSystemArchivistUser()

  // 3. Extract chapters if full text is permitted and requested
  let extractedChapters: ExtractedChapter[] = []
  let finalImportStatus: 'IMPORTED' | 'CATALOG_ONLY' = 'CATALOG_ONLY'
  let finalFullTextAvailable = false

  if (importFullText && meta.isFullTextAvailable && meta.textDownloadUrl) {
    const rawText = await fetchPermittedBookText(meta.textDownloadUrl)
    extractedChapters = extractChaptersFromGutenbergText(rawText)
    if (extractedChapters.length > 0) {
      finalImportStatus = 'IMPORTED'
      finalFullTextAvailable = true
    }
  } else {
    finalFullTextAvailable = false
    finalImportStatus = 'CATALOG_ONLY'
  }

  // 4. Upsert the Novel record and its extracted chapters
  const upserted = await prisma.novel.upsert({
    where: {
      source_externalId: {
        source: meta.source,
        externalId: meta.externalId
      }
    },
    create: {
      title: meta.title,
      authorName: meta.authorName,
      synopsis: meta.synopsis,
      genre: meta.genre,
      coverImageUrl: meta.coverImageUrl || '/assets/moonlit-ruined-citadel.png',
      source: meta.source,
      externalId: meta.externalId,
      sourceUrl: meta.sourceUrl,
      language: meta.language,
      publishedYear: meta.publishedYear,
      isbn: meta.isbn,
      subjects: JSON.stringify(meta.subjects),
      license: meta.license,
      attribution: meta.attribution,
      formats: JSON.stringify(meta.formats),
      isFullTextAvailable: finalFullTextAvailable,
      importStatus: finalImportStatus,
      importedAt: new Date(),
      isPublished: true,
      authorId: archivist.id,
      ...(extractedChapters.length > 0
        ? {
            chapters: {
              create: extractedChapters.map((ch) => ({
                chapterNumber: ch.chapterNumber,
                title: ch.title,
                content: ch.content,
                wordCount: ch.wordCount,
                mood: ch.mood,
                isPublished: true
              }))
            }
          }
        : {})
    },
    update: {
      title: meta.title,
      authorName: meta.authorName,
      synopsis: meta.synopsis,
      coverImageUrl: meta.coverImageUrl || undefined,
      isFullTextAvailable: finalFullTextAvailable,
      importStatus: finalImportStatus,
      importedAt: new Date(),
      ...(extractedChapters.length > 0
        ? {
            chapters: {
              deleteMany: {},
              create: extractedChapters.map((ch) => ({
                chapterNumber: ch.chapterNumber,
                title: ch.title,
                content: ch.content,
                wordCount: ch.wordCount,
                mood: ch.mood,
                isPublished: true
              }))
            }
          }
        : {})
    },
    include: {
      author: { select: { id: true, name: true, avatarUrl: true } },
      chapters: {
        orderBy: { chapterNumber: 'asc' },
        select: { id: true, chapterNumber: true, title: true, wordCount: true, mood: true, isPublished: true }
      },
      _count: { select: { chapters: true } }
    }
  })

  return { novel: upserted, alreadyExisted: false }
}
