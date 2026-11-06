// ──────────────────────────────────────────
// Aetherius Frontend — Typed API Client
// Pure Literary Platform & Deterministic Virtual Companion Client
// ──────────────────────────────────────────

export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4002/api'

let memoryCsrfToken: string | null = null

export function setMemoryCsrfToken(token: string | null) {
  memoryCsrfToken = token
}

function getCsrfTokenFromCookie(): string | null {
  if (typeof document === 'undefined') return memoryCsrfToken
  const match = document.cookie.match(/(?:^|;\s*)aetherius_csrf=([^;]+)/)
  if (match) {
    try {
      return decodeURIComponent(match[1])
    } catch {
      return match[1]
    }
  }
  return memoryCsrfToken
}

export interface ApiResponse<T> {
  data: T | null
  error: string | null
  status?: number
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const csrfToken = getCsrfTokenFromCookie()
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
      ...(options.headers as Record<string, string> | undefined)
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
      credentials: 'include',
      ...options,
      headers
    })

    if (!res.ok) {
      const body = await res.json().catch(() => ({ message: res.statusText }))
      return {
        data: null,
        error: body.message || body.error || `HTTP ${res.status}`,
        status: res.status
      }
    }

    const data = await res.json()
    return { data, error: null, status: res.status }
  } catch (err: any) {
    return {
      data: null,
      error: err?.message || 'Network request failed',
      status: 0
    }
  }
}

// ─── Core Type Definitions ────────────────

export interface User {
  id: string
  email: string
  name: string | null
  avatarUrl: string | null
  subscriptionTier: string
  tokenBalance: number
  settings: string
  createdAt?: string
}

export interface World {
  id: string
  name: string
  genre: string
  premise: string
  lore: string
  cosmicRules: string
  heroImageUrl: string | null
  views: number
  likes: number
  isPublic: boolean
  createdAt: string
  updatedAt: string
  creatorId: string
  creator?: { id: string; name: string | null; avatarUrl: string | null }
  characters?: Character[]
  _count?: { characters?: number }
}

export interface WorldStats {
  totalWorlds: number
  totalCharacters: number
  totalBooks: number
  totalReadableBooks: number
  totalChapters: number
  totalGenres: number
}

export interface Character {
  id: string
  name: string
  role: string
  background: string
  physicalAppearance: string
  personalityTraits: string
  avatarUrl: string | null
  worldId: string
}

export interface ReadingProgressItem {
  id: string
  userId: string
  novelId: string
  chapterId: string
  paragraphIndex: number
  scrollPercentage: number
  completed: boolean
  shelfStatus?: 'READING' | 'COMPLETED' | 'WANT_TO_READ' | 'ON_HOLD' | string
  rating?: number | null
  notes?: string | null
  lastReadAt: string
  novel?: {
    id: string
    title: string
    authorName?: string | null
    genre: string
    coverImageUrl: string | null
    source: string
    isFullTextAvailable: boolean
    _count?: { chapters: number }
  }
  chapter?: {
    id: string
    chapterNumber: number
    title: string
  }
}

export interface BookmarkItem {
  id: string
  userId: string
  novelId: string
  chapterId: string
  paragraphIndex: number
  note: string | null
  excerpt: string | null
  createdAt: string
  novel?: { id: string; title: string; coverImageUrl?: string | null }
  chapter?: { id: string; chapterNumber: number; title: string }
}

export interface Novel {
  id: string
  title: string
  synopsis: string
  genre: string
  coverImageUrl: string | null
  views: number
  likes: number
  isPublished: boolean
  createdAt?: string
  authorId?: string
  authorName?: string | null
  source?: 'AETHERIUS' | 'GUTENDEX' | 'OPEN_LIBRARY' | string
  externalId?: string | null
  sourceUrl?: string | null
  language?: string
  publishedYear?: number | null
  isbn?: string | null
  subjects?: string
  license?: string
  attribution?: string | null
  formats?: string
  isFullTextAvailable?: boolean
  importStatus?: 'COMPLETED' | 'IMPORTED' | 'CATALOG_ONLY' | 'PENDING' | 'FAILED' | string
  importedAt?: string | null
  author?: { id: string; name: string | null; avatarUrl: string | null }
  chapters?: Chapter[]
  _count?: { chapters: number }
  firstChapterId?: string | null
  isFavorited?: boolean
  userProgress?: ReadingProgressItem | null
  userBookmarks?: BookmarkItem[]
}

export interface Chapter {
  id: string
  novelId: string
  chapterNumber: number
  title: string
  content?: string
  wordCount?: number
  mood?: string
  audioUrl?: string | null
  isPublished: boolean
  createdAt?: string
  novel?: Novel
  prevChapterId?: string | null
  nextChapterId?: string | null
  allChapters?: Array<{
    id: string
    chapterNumber: number
    title: string
    wordCount?: number
    mood?: string
  }>
  userProgress?: ReadingProgressItem | null
  chapterBookmarks?: BookmarkItem[]
}

export interface ExternalBookCandidate {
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
  importStatus: string
  localNovelId: string | null
  alreadyInArchive: boolean
  importedChaptersCount: number
}

export interface Companion {
  id: string
  userId: string
  name: string
  species: string
  speciesTitle?: string
  visualForm: string
  affinityLevel: number
  experience: number
  curiosity: number
  warmth: number
  melancholy: number
  courage: number
  wisdom: number
  playfulness: number
  protectiveness: number
  mystery: number
  currentGreeting?: string
  memories?: CompanionMemory[]
  activities?: CompanionActivity[]
}

export interface CompanionMemory {
  id: string
  type: string
  title: string
  summary: string
  sentiment: string
  createdAt: string
}

export interface CompanionActivity {
  id: string
  type: string
  description: string
  affinityGained: number
  createdAt: string
}

export interface ShelfData {
  currentlyReading: ReadingProgressItem[]
  completed: ReadingProgressItem[]
  wantToRead: ReadingProgressItem[]
  favorites: Array<{ id: string; novelId: string; novel: Novel }>
  recentBookmarks: BookmarkItem[]
  stats: {
    totalBooksOnShelf: number
    currentlyReadingCount: number
    completedCount: number
    wantToReadCount: number
    favoritesCount: number
    bookmarksCount: number
    totalChaptersRead: number
  }
}

export interface CompanionReaction {
  companionName: string
  species: string
  speciesTitle: string
  affinityLevel: number
  quote: string
}

// ─── API Modules ──────────────────────────

export const authApi = {
  getConfig: () =>
    request<{ googleConfigured: boolean; devAuthEnabled: boolean; environment: string }>('/auth/config'),
  googleLogin: (payload: { idToken?: string; accessToken?: string }) =>
    request<{
      success: boolean
      user: any
      token: string
      csrfToken: string
      expiresAt: string
    }>('/auth/google', { method: 'POST', body: JSON.stringify(payload) }),
  devLogin: (payload: { email: string; name?: string }) =>
    request<{
      success: boolean
      user: any
      token: string
      csrfToken: string
      expiresAt: string
    }>('/auth/dev-login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () =>
    request<{
      authenticated: boolean
      user: any
      csrfToken?: string
      expiresAt?: string
    }>('/auth/me'),
  updateSettings: (data: { name?: string; settings?: Record<string, any> }) =>
    request<{ user: any }>('/auth/settings', { method: 'PATCH', body: JSON.stringify(data) }),
  logout: () => request<{ success: boolean }>('/auth/logout', { method: 'POST' })
}

export const bookApi = {
  searchExternal: (params: { q: string; provider?: 'ALL' | 'GUTENDEX' | 'OPEN_LIBRARY'; limit?: number }) => {
    const query = new URLSearchParams()
    query.set('q', params.q)
    if (params.provider) query.set('provider', params.provider)
    if (params.limit) query.set('limit', String(params.limit))
    return request<{
      query: string
      results: ExternalBookCandidate[]
      total: number
      providerStatus: Record<string, { ok: boolean; error?: string }>
    }>(`/books/external/search?${query}`)
  },
  importBook: (data: { source: 'GUTENDEX' | 'OPEN_LIBRARY'; externalId: string; importFullText?: boolean }) =>
    request<{ novel: Novel; alreadyExisted: boolean }>('/books/import', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  syncArchive: (force = false) =>
    request<{
      status: string
      importedCount: number
      catalogCount: number
      errors: string[]
    }>('/books/sync', {
      method: 'POST',
      body: JSON.stringify({ force })
    }),
  getProgress: (novelId?: string) => {
    const query = novelId ? `?novelId=${encodeURIComponent(novelId)}` : ''
    return request<{ progress: ReadingProgressItem[] }>(`/books/progress${query}`)
  },
  saveProgress: (data: {
    novelId: string
    chapterId: string
    paragraphIndex: number
    scrollPercentage: number
    completed?: boolean
  }) =>
    request<{ progress: ReadingProgressItem }>('/books/progress', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  getBookmarks: (params?: { novelId?: string; chapterId?: string }) => {
    const query = new URLSearchParams()
    if (params?.novelId) query.set('novelId', params.novelId)
    if (params?.chapterId) query.set('chapterId', params.chapterId)
    return request<{ bookmarks: BookmarkItem[] }>(`/books/bookmarks?${query}`)
  },
  createBookmark: (data: {
    novelId: string
    chapterId: string
    paragraphIndex: number
    note?: string
    excerpt?: string
  }) =>
    request<{ bookmark: BookmarkItem }>('/books/bookmarks', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  deleteBookmark: (id: string) =>
    request<{ success: boolean }>(`/books/bookmarks/${id}`, { method: 'DELETE' }),
  getFavorites: () => request<{ favorites: Array<{ id: string; novelId: string; novel: Novel }> }>('/books/favorites'),
  toggleFavorite: (novelId: string) =>
    request<{ favorited: boolean; novelId: string }>(`/books/favorites/${novelId}`, { method: 'POST' }),

  // ─── My Shelf Endpoints ─────────────────
  getShelf: () => request<ShelfData>('/books/shelf'),
  addToShelf: (novelId: string, data: { status?: string; rating?: number; notes?: string } = {}) =>
    request<{ item: ReadingProgressItem }>(`/books/shelf/${novelId}`, {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  removeFromShelf: (novelId: string) =>
    request<{ success: boolean }>(`/books/shelf/${novelId}`, { method: 'DELETE' })
}

export const shelfApi = {
  getShelf: () => bookApi.getShelf(),
  addToShelf: (
    novelId: string,
    statusOrData?: string | { status?: string; rating?: number; notes?: string },
    rating?: number,
    notes?: string
  ) => {
    const payload =
      typeof statusOrData === 'string'
        ? { status: statusOrData, rating, notes }
        : statusOrData || {}
    return bookApi.addToShelf(novelId, payload)
  },
  removeFromShelf: (novelId: string) => bookApi.removeFromShelf(novelId),
}

export const worldApi = {
  list: (params?: { genre?: string; limit?: number; offset?: number }) => {
    const query = new URLSearchParams()
    if (params?.genre) query.set('genre', params.genre)
    if (params?.limit) query.set('limit', String(params.limit))
    if (params?.offset) query.set('offset', String(params.offset))
    return request<{ worlds: World[]; total: number }>(`/worlds?${query}`)
  },
  getStats: () => request<WorldStats>('/worlds/stats'),
  getById: (id: string) => request<World>(`/worlds/${id}`),
  create: (data: {
    name: string
    genre: string
    premise: string
    lore?: string
    creatorId: string
    initialCharacterName?: string
    initialCharacterRole?: string
  }) => request<World>('/worlds', { method: 'POST', body: JSON.stringify(data) }),
  like: (id: string) => request<World>(`/worlds/${id}/like`, { method: 'POST' }),
  listCharacters: (worldId: string) => request<Character[]>(`/worlds/${worldId}/characters`),
  createCharacter: (worldId: string, data: Partial<Character>) =>
    request<Character>(`/worlds/${worldId}/characters`, { method: 'POST', body: JSON.stringify(data) })
}

export const uploadApi = {
  image: async (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    const csrfToken = getCsrfTokenFromCookie()
    const res = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      credentials: 'include',
      headers: csrfToken ? { 'X-CSRF-Token': csrfToken } : undefined,
      body: formData
    })
    const json = await res.json()
    if (!res.ok) {
      throw new Error(json.error || 'Image upload failed')
    }
    return json.data || json
  }
}

export const novelApi = {
  list: (params?: {
    genre?: string
    source?: string
    language?: string
    availability?: 'ALL' | 'READABLE' | 'CATALOG_ONLY'
    search?: string
    sort?: 'popular' | 'recent' | 'views' | 'title'
    authorId?: string
    includeDrafts?: boolean
    limit?: number
    offset?: number
  }) => {
    const query = new URLSearchParams()
    if (params?.genre && params.genre !== 'ALL') query.set('genre', params.genre)
    if (params?.source && params.source !== 'ALL') query.set('source', params.source)
    if (params?.language && params.language !== 'ALL') query.set('language', params.language)
    if (params?.availability && params.availability !== 'ALL') query.set('availability', params.availability)
    if (params?.search) query.set('search', params.search)
    if (params?.sort) query.set('sort', params.sort)
    if (params?.authorId) query.set('authorId', params.authorId)
    if (params?.includeDrafts) query.set('includeDrafts', 'true')
    if (params?.limit) query.set('limit', String(params.limit))
    if (params?.offset) query.set('offset', String(params.offset))
    return request<{ novels: Novel[]; total: number; availableGenres: string[] }>(`/novels?${query}`)
  },
  getById: (id: string) => request<Novel>(`/novels/${id}`),
  create: (
    data: Partial<Novel> & { initialChapterTitle?: string; initialChapterContent?: string }
  ) => request<Novel>('/novels', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<Novel>) =>
    request<Novel>(`/novels/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request<{ message: string }>(`/novels/${id}`, { method: 'DELETE' }),
  like: (id: string) => request<Novel>(`/novels/${id}/like`, { method: 'POST' })
}

export const chapterApi = {
  listByNovel: (novelId: string) => request<Chapter[]>(`/chapters/novel/${novelId}`),
  getById: (id: string) => request<Chapter>(`/chapters/${id}`),
  create: (data: {
    novelId: string
    chapterNumber?: number
    title: string
    content: string
    audioUrl?: string
    isPublished?: boolean
  }) => request<Chapter>('/chapters', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<Chapter>) =>
    request<Chapter>(`/chapters/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request<{ message: string }>(`/chapters/${id}`, { method: 'DELETE' })
}

export const companionApi = {
  sealBond: (data: { userId: string; companionName: string; species?: string }) =>
    request<{ companion: Companion; firstWords: string }>('/companions/ritual', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  getCompanion: (userId?: string) => request<Companion>(`/companions/sanctum/${userId || 'me'}`),
  getByUser: (userId: string) => request<Companion>(`/companions/user/${userId || 'me'}`),
  getSanctum: (userId: string) => request<Companion>(`/companions/sanctum/${userId || 'me'}`),
  recordActivity: (data: {
    companionId: string
    type: string
    description?: string
    affinityGained?: number
  }) =>
    request<{ activity: CompanionActivity; companion?: Companion }>('/companions/activity', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  recordMemory: (data: {
    companionId: string
    type: string
    title: string
    summary: string
    sentiment?: string
  }) =>
    request<CompanionMemory>('/companions/memory', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updateSpecies: (companionId: string, species: string, name?: string) =>
    request<Companion>(`/companions/${companionId}/species`, {
      method: 'PATCH',
      body: JSON.stringify({ species, ...(name ? { name } : {}) })
    }),
  getSpeciesInfo: () => request<Record<string, any>>('/companions/species-info'),
  getReaction: (event: string, metadata?: { novelTitle?: string; chapterNumber?: number; scrollPercentage?: number }) => {
    const params = new URLSearchParams()
    params.set('event', event)
    if (metadata?.novelTitle) params.set('novelTitle', metadata.novelTitle)
    if (metadata?.chapterNumber) params.set('chapterNumber', String(metadata.chapterNumber))
    if (metadata?.scrollPercentage) params.set('scrollPercentage', String(metadata.scrollPercentage))
    return request<{ reaction: CompanionReaction }>(`/companions/reaction?${params}`)
  }
}

export const healthCheck = () => request<{ status: string }>('/health')
