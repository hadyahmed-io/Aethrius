// ──────────────────────────────────────────
// Aetherius — Initial Real Book Archive Synchronization
// Fetches & imports real books from Gutendex (Project Gutenberg)
// and Open Library, persisting full text for public-domain works
// and honest catalog-only records where full text is restricted.
// ──────────────────────────────────────────

import { prisma } from '../db.js'
import {
  importExternalBookToArchive,
  openLibraryProvider,
  ensureSystemArchivistUser
} from './bookProviders.service.js'

const CURATED_GUTENBERG_IDS = [
  '84',    // Frankenstein; or, The Modern Prometheus — Mary Wollstonecraft Shelley
  '345',   // Dracula — Bram Stoker
  '8492',  // The King in Yellow — Robert W. Chambers
  '10007', // Carmilla — J. Sheridan Le Fanu
  '174',   // The Picture of Dorian Gray — Oscar Wilde
  '43',    // The Strange Case of Dr. Jekyll and Mr. Hyde — Robert Louis Stevenson
  '35',    // The Time Machine — H. G. Wells
  '5200'   // Metamorphosis — Franz Kafka
]

const CURATED_OPEN_LIBRARY_QUERIES = [
  'The Silmarillion Tolkien',
  'Dune Frank Herbert',
  'The Shadow of the Torturer Gene Wolfe',
  'Gormenghast Mervyn Peake'
]

let syncInProgress = false

export async function syncRealBookArchive(options: { force?: boolean } = {}) {
  if (syncInProgress) {
    return { status: 'already_running', importedCount: 0, catalogCount: 0 }
  }

  syncInProgress = true
  let importedCount = 0
  let catalogCount = 0
  const errors: string[] = []

  try {
    const existingExternalCount = await prisma.novel.count({
      where: { source: { in: ['GUTENDEX', 'OPEN_LIBRARY'] } }
    })

    if (existingExternalCount >= 8 && !options.force) {
      return {
        status: 'up_to_date',
        existingExternalCount,
        importedCount: 0,
        catalogCount: 0
      }
    }

    const archivist = await ensureSystemArchivistUser()

    // 1. Import Public-Domain Full-Text Classics from Gutendex / Project Gutenberg
    for (const pgId of CURATED_GUTENBERG_IDS) {
      try {
        const res = await importExternalBookToArchive({
          source: 'GUTENDEX',
          externalId: pgId,
          importFullText: true
        })
        if (res.novel.isFullTextAvailable) {
          importedCount += 1
        }
      } catch (err: any) {
        console.warn(`⚠️ Could not import Gutenberg #${pgId}:`, err?.message || err)
        errors.push(`Gutenberg #${pgId}: ${err?.message || 'Error'}`)
      }
    }

    // 2. Fetch & Persist Real Catalog-Only Records from Open Library
    for (const query of CURATED_OPEN_LIBRARY_QUERIES) {
      try {
        const docs = await openLibraryProvider.searchBooks(query, 2)
        const doc = docs.find((d) => !d.isFullTextAvailable) || docs[0]
        if (!doc) continue

        await prisma.novel.upsert({
          where: {
            source_externalId: {
              source: 'OPEN_LIBRARY',
              externalId: doc.externalId
            }
          },
          create: {
            title: doc.title,
            authorName: doc.authorName,
            synopsis: doc.synopsis,
            genre: doc.genre,
            coverImageUrl: doc.coverImageUrl || '/assets/knight-gothic-fortress.png',
            source: 'OPEN_LIBRARY',
            externalId: doc.externalId,
            sourceUrl: doc.sourceUrl,
            language: doc.language,
            publishedYear: doc.publishedYear,
            isbn: doc.isbn,
            subjects: JSON.stringify(doc.subjects),
            license: 'Catalog Metadata Only — Copyrighted / External Access via Open Library',
            attribution: doc.attribution,
            formats: JSON.stringify(doc.formats),
            isFullTextAvailable: false,
            importStatus: 'CATALOG_ONLY',
            importedAt: new Date(),
            isPublished: true,
            authorId: archivist.id
          },
          update: {
            title: doc.title,
            authorName: doc.authorName,
            coverImageUrl: doc.coverImageUrl || undefined,
            sourceUrl: doc.sourceUrl
          }
        })
        catalogCount += 1
      } catch (err: any) {
        console.warn(`⚠️ Open Library sync warning for "${query}":`, err?.message || err)
        errors.push(`OpenLibrary (${query}): ${err?.message || 'Error'}`)
      }
    }

    return {
      status: 'completed',
      importedCount,
      catalogCount,
      errors
    }
  } finally {
    syncInProgress = false
  }
}
