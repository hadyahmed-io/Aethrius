// ──────────────────────────────────────────
// Aetherius Frontend — API Client
// ──────────────────────────────────────────

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

interface ApiResponse<T> {
  data: T | null
  error: string | null
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    })

    if (!res.ok) {
      const body = await res.json().catch(() => ({ message: res.statusText }))
      return { data: null, error: body.message || body.error || `HTTP ${res.status}` }
    }

    const data = await res.json()
    return { data: data as T, error: null }
  } catch (err) {
    return { data: null, error: (err as Error).message }
  }
}

// ─── Interfaces ───────────────────────────

export interface World {
  id: string
  name: string
  genre: string
  premise: string
  lore: string
  heroImageUrl: string | null
  views: number
  likes: number
  isPublic: boolean
  creator?: { id: string; name: string | null; avatarUrl: string | null }
  characters?: Character[]
  _count?: { storySessions: number }
}

export interface WorldStats {
  totalWorlds: number
  totalStories: number
  totalCharacters: number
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

export interface StorySession {
  id: string
  userId: string
  worldId: string
  narratorStyle: string
  turnCount: number
  summaryMemory: string | null
  isActive: boolean
  world?: World
  logs?: StoryLog[]
}

export interface StoryLog {
  id: string
  turnNumber: number
  sender: 'user' | 'narrator'
  content: string
  audioUrl?: string | null
  worldStateChanges?: string | null
  createdAt: string
}

export interface VisualGeneration {
  id: string
  userId: string
  prompt: string
  phase: 'PENDING' | 'INIT' | 'SKETCH' | 'COLOR' | 'DETAIL' | 'FINAL'
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'
  sketchUrl: string | null
  colorUrl: string | null
  detailUrl: string | null
  finalUrl: string | null
  error?: string | null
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
  authorId?: string
  author?: { id: string; name: string | null; avatarUrl: string | null }
  chapters?: Chapter[]
  _count?: { chapters: number }
}

export interface Chapter {
  id: string
  novelId: string
  chapterNumber: number
  title: string
  content?: string
  audioUrl?: string | null
  isPublished: boolean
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

// ─── API Modules ──────────────────────────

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
  create: (data: { name: string; genre: string; premise: string; creatorId: string }) =>
    request<World>('/worlds', { method: 'POST', body: JSON.stringify(data) }),
  like: (id: string) => request<World>(`/worlds/${id}/like`, { method: 'POST' }),
  listCharacters: (worldId: string) => request<Character[]>(`/worlds/${worldId}/characters`),
  createCharacter: (worldId: string, data: Partial<Character>) =>
    request<Character>(`/worlds/${worldId}/characters`, { method: 'POST', body: JSON.stringify(data) })
}

export const storyApi = {
  start: (data: { userId: string; worldId: string; narratorStyle: string }) =>
    request<{ sessionId: string; prologueText: string; audioUrl?: string }>('/stories/start', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  interact: (data: { sessionId: string; userAction: string }) =>
    request<{ responseText: string; audioUrl?: string; turnCount: number }>('/stories/interact', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  getUserSessions: (userId: string) => request<StorySession[]>(`/stories/sessions/${userId}`),
  getSession: (sessionId: string) => request<StorySession>(`/stories/session/${sessionId}`),
  endSession: (sessionId: string) =>
    request<{ success: boolean }>(`/stories/session/${sessionId}`, { method: 'DELETE' })
}

export const visualApi = {
  generate: (data: { userId: string; prompt: string }) =>
    request<{ generationId: string; status: string }>('/visuals/generate', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  getStatus: (generationId: string) => request<VisualGeneration>(`/visuals/status/${generationId}`),
  status: (generationId: string) => request<VisualGeneration>(`/visuals/status/${generationId}`),
  getUserGenerations: (userId: string, limit = 20) =>
    request<VisualGeneration[]>(`/visuals/user/${userId}?limit=${limit}`)
}

export const uploadApi = {
  image: async (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4002/api'
    const res = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      body: formData
    })
    const json = await res.json()
    return json.data || json
  }
}

export const novelApi = {
  list: (params?: { genre?: string; search?: string; limit?: number; offset?: number }) => {
    const query = new URLSearchParams()
    if (params?.genre) query.set('genre', params.genre)
    if (params?.search) query.set('search', params.search)
    if (params?.limit) query.set('limit', String(params.limit))
    if (params?.offset) query.set('offset', String(params.offset))
    return request<{ novels: Novel[]; total: number }>(`/novels?${query}`)
  },
  getById: (id: string) => request<Novel>(`/novels/${id}`),
  create: (data: Partial<Novel>) =>
    request<Novel>('/novels', { method: 'POST', body: JSON.stringify(data) }),
  like: (id: string) => request<Novel>(`/novels/${id}/like`, { method: 'POST' })
}

export const chapterApi = {
  listByNovel: (novelId: string) => request<Chapter[]>(`/chapters/novel/${novelId}`),
  getById: (id: string) => request<Chapter>(`/chapters/${id}`)
}

export const companionApi = {
  sealBond: (data: { userId: string; companionName: string; species?: string }) =>
    request<{ companion: Companion; firstWords: string }>('/companions/ritual', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  getByUser: (userId: string) => request<Companion>(`/companions/user/${userId}`),
  getSanctum: (userId: string) => request<Companion>(`/companions/sanctum/${userId}`),
  recordActivity: (data: { companionId: string; type: string; description?: string; affinityGained?: number }) =>
    request<CompanionActivity>('/companions/activity', { method: 'POST', body: JSON.stringify(data) }),
  recordMemory: (data: { companionId: string; type: string; title: string; summary: string; sentiment?: string }) =>
    request<CompanionMemory>('/companions/memory', { method: 'POST', body: JSON.stringify(data) }),
  getSpeciesInfo: () => request<Record<string, any>>('/companions/species-info')
}

export const healthCheck = () => request<{ status: string }>('/health')