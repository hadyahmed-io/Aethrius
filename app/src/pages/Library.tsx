import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import NavigationHeader from '../components/NavigationHeader'
import Footer from '../sections/Footer'
import {
  novelApi,
  bookApi,
  type Novel,
  type ReadingProgressItem
} from '../lib/api'
import { CANONICAL_BOOKS } from '../lib/canonicalData'
import { useAuth } from '../context/AuthContext'
import {
  Search,
  BookOpen,
  Eye,
  Heart,
  Download,
  ExternalLink,
  CheckCircle2,
  Loader2,
  Sparkles,
  Library as LibraryIcon,
  Globe,
  Clock,
  RefreshCw,
  Filter,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Bookmark
} from 'lucide-react'

const QUICK_SEARCH_SUGGESTIONS = [
  'Frankenstein',
  'Dracula',
  'King in Yellow',
  'Edgar Allan Poe',
  'Lovecraft',
  'Odyssey',
  'Dorian Gray',
  'Beowulf'
]

const SOURCE_LABELS: Record<string, { label: string; badgeClass: string }> = {
  GUTENDEX: {
    label: 'Project Gutenberg',
    badgeClass: 'border-[#2EE6A6]/40 text-[#2EE6A6] bg-[#2EE6A6]/10'
  },
  OPEN_LIBRARY: {
    label: 'Open Library',
    badgeClass: 'border-[#C8A24A]/40 text-[#C8A24A] bg-[#C8A24A]/10'
  },
  AETHERIUS: {
    label: 'Aetherius Original',
    badgeClass: 'border-[#67DFFF]/40 text-[#67DFFF] bg-[#67DFFF]/10'
  }
}

export default function Library() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  // Archive Catalog State
  const [novels, setNovels] = useState<Novel[]>([])
  const [total, setTotal] = useState(0)
  const [availableGenres, setAvailableGenres] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters & Pagination
  const [activeMode, setActiveMode] = useState<'ARCHIVE' | 'FAVORITES'>('ARCHIVE')
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '')
  const [selectedGenre, setSelectedGenre] = useState(searchParams.get('genre') || 'ALL')
  const [selectedSource, setSelectedSource] = useState('ALL')
  const [selectedAvailability, setSelectedAvailability] = useState<'ALL' | 'READABLE' | 'CATALOG_ONLY'>('ALL')
  const [selectedLanguage, setSelectedLanguage] = useState('ALL')
  const [sortBy, setSortBy] = useState<'popular' | 'recent' | 'views' | 'title'>('popular')
  const [page, setPage] = useState(1)
  const pageSize = 12

  // User Progress & Favorites
  const [continueReading, setContinueReading] = useState<ReadingProgressItem[]>([])
  const [favoriteNovels, setFavoriteNovels] = useState<Novel[]>([])

  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 4500)
  }

  const loadArchive = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await novelApi.list({
        genre: selectedGenre,
        source: selectedSource,
        language: selectedLanguage,
        availability: selectedAvailability,
        search: searchQuery.trim() || undefined,
        sort: sortBy,
        limit: pageSize,
        offset: (page - 1) * pageSize
      })

      if (res.data && res.data.novels && res.data.novels.length > 0) {
        setNovels(res.data.novels)
        setTotal(res.data.total)
        if (res.data.availableGenres?.length) {
          setAvailableGenres(res.data.availableGenres)
        }
      } else {
        // Canonical offline fallback: filter canonical books seamlessly
        let filtered = [...CANONICAL_BOOKS]
        if (selectedGenre !== 'ALL') {
          filtered = filtered.filter(b => b.genre.toLowerCase().includes(selectedGenre.toLowerCase()) || selectedGenre.toLowerCase().includes(b.genre.toLowerCase()))
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase()
          filtered = filtered.filter(b => b.title.toLowerCase().includes(q) || (b.authorName || '').toLowerCase().includes(q))
        }
        setNovels(filtered)
        setTotal(filtered.length)
        setAvailableGenres(['Gothic Horror', 'Dark Fantasy', 'Cosmic Ascension'])
      }
    } catch {
      // Guaranteed offline resilience
      let filtered = [...CANONICAL_BOOKS]
      if (selectedGenre !== 'ALL') {
        filtered = filtered.filter(b => b.genre.toLowerCase().includes(selectedGenre.toLowerCase()) || selectedGenre.toLowerCase().includes(b.genre.toLowerCase()))
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        filtered = filtered.filter(b => b.title.toLowerCase().includes(q) || (b.authorName || '').toLowerCase().includes(q))
      }
      setNovels(filtered)
      setTotal(filtered.length)
      setAvailableGenres(['Gothic Horror', 'Dark Fantasy', 'Cosmic Ascension'])
    } finally {
      setLoading(false)
    }
  }, [selectedGenre, selectedSource, selectedLanguage, selectedAvailability, searchQuery, sortBy, page])

  const loadUserShelf = useCallback(async () => {
    if (!user) {
      setContinueReading([])
      setFavoriteNovels([])
      return
    }
    const [progRes, favRes] = await Promise.all([bookApi.getProgress(), bookApi.getFavorites()])
    if (progRes.data?.progress) {
      setContinueReading(progRes.data.progress.slice(0, 4))
    }
    if (favRes.data?.favorites) {
      setFavoriteNovels(favRes.data.favorites.map((f) => f.novel))
    }
  }, [user])

  useEffect(() => {
    loadArchive()
  }, [loadArchive])

  useEffect(() => {
    loadUserShelf()
  }, [loadUserShelf])

  const handleToggleFavorite = async (novelId: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) {
      navigate('/login')
      return
    }
    const res = await bookApi.toggleFavorite(novelId)
    if (res.data) {
      setNovels((prev) =>
        prev.map((n) => (n.id === novelId ? { ...n, isFavorited: res.data!.favorited } : n))
      )
      loadUserShelf()
      showToast(res.data.favorited ? 'Added tome to your Favorites Ledger.' : 'Removed tome from Favorites.')
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  return (
    <div className="min-h-screen bg-[#070709] text-[#E2D9C8] flex flex-col">
      <NavigationHeader />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-[120] max-w-md px-5 py-3.5 rounded-xl border border-[#C8A24A]/50 bg-[#0B0D14]/95 backdrop-blur-xl shadow-[0_16px_40px_rgba(0,0,0,0.85)] flex items-center gap-3 animate-fade-in"
        >
          <Sparkles size={16} className="text-[#C8A24A] shrink-0" />
          <span className="font-body text-[13px] text-[#F2ECE1]">{toastMessage}</span>
        </div>
      )}

      <main className="flex-1 pt-[104px] pb-24 px-4 sm:px-6 lg:px-12 relative overflow-hidden">
        {/* Subtle Atmospheric Lighting */}
        <div className="absolute top-0 left-1/4 w-[520px] h-[520px] bg-[#C8A24A]/5 rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-[480px] h-[480px] bg-[#2EE6A6]/4 rounded-full blur-[150px] pointer-events-none" />

        <div className="max-w-[1440px] mx-auto relative z-10">
          {/* Archive Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#C8A24A]/15 mb-10">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#C8A24A] block mb-2">
                AETHERIUS — THE LIVING LIBRARY
              </span>
              <h1 className="font-display text-3xl sm:text-5xl text-[#F2ECE1] tracking-wide mb-3">
                The Infinite Literary Archive
              </h1>
              <p className="font-reading text-[17px] sm:text-[19px] text-[#E2D9C8]/80 max-w-2xl leading-relaxed">
                Explore complete public-domain classics imported from Project Gutenberg, bibliographic records indexed via Open Library, and original chronicles forged inside Aetherius.
              </p>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="flex flex-wrap items-center gap-2 bg-[#0B0D14] p-1.5 rounded-xl border border-[#C8A24A]/20 self-start lg:self-auto">
              <button
                type="button"
                onClick={() => setActiveMode('ARCHIVE')}
                className={`px-4 py-2.5 rounded-lg font-mono text-[11px] uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                  activeMode === 'ARCHIVE'
                    ? 'bg-[#C8A24A] text-[#070709] font-semibold shadow-[0_0_20px_rgba(200,162,74,0.25)]'
                    : 'text-[#E2D9C8]/75 hover:text-[#F2ECE1]'
                }`}
              >
                <LibraryIcon size={14} />
                <span>Archive Catalog ({total})</span>
              </button>

              {user && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveMode('FAVORITES')}
                    className={`px-4 py-2.5 rounded-lg font-mono text-[11px] uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                      activeMode === 'FAVORITES'
                        ? 'bg-[#B0122A] text-[#F2ECE1] font-semibold'
                        : 'text-[#E2D9C8]/75 hover:text-[#F2ECE1]'
                    }`}
                  >
                    <Heart size={14} />
                    <span>Favorites ({favoriteNovels.length})</span>
                  </button>

                  <Link
                    to="/shelf"
                    className="px-4 py-2.5 rounded-lg font-mono text-[11px] uppercase tracking-wider transition-all flex items-center gap-2 text-[#C8A24A] hover:bg-[#C8A24A]/10 border border-[#C8A24A]/25"
                  >
                    <Bookmark size={14} />
                    <span>My Shelf</span>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Continue Reading Shelf (Only when authenticated and has progress) */}
          {user && continueReading.length > 0 && activeMode === 'ARCHIVE' && (
            <section aria-label="Continue Reading" className="mb-12">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Clock size={15} className="text-[#C8A24A]" />
                  <h2 className="font-display text-sm uppercase tracking-[0.2em] text-[#C8A24A]">
                    Continue Reading from Saved Position
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {continueReading.map((item) => (
                  <Link
                    key={item.id}
                    to={`/read/${item.chapterId}?para=${item.paragraphIndex}`}
                    className="aether-panel aether-panel-hover rounded-xl p-4 flex items-center gap-4 group"
                  >
                    <img
                      src={item.novel?.coverImageUrl || '/assets/moonlit-ruined-citadel.png'}
                      alt={item.novel?.title || 'Book cover'}
                      className="w-14 h-20 object-cover rounded-lg border border-[#C8A24A]/25 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="font-mono text-[9px] uppercase tracking-widest text-[#2EE6A6] block">
                        Ch. {item.chapter?.chapterNumber || 1} • {Math.round(item.scrollPercentage || 0)}% Read
                      </span>
                      <h3 className="font-display text-sm text-[#F2ECE1] truncate group-hover:text-[#C8A24A] transition-colors mt-0.5">
                        {item.novel?.title}
                      </h3>
                      <p className="font-body text-[11px] text-[#E2D9C8]/65 truncate mt-0.5">
                        {item.chapter?.title}
                      </p>
                      <div className="w-full h-1 bg-[#111522] rounded-full overflow-hidden mt-2">
                        <div
                          className="h-full bg-[#C8A24A]"
                          style={{ width: `${Math.min(100, Math.max(8, item.scrollPercentage || 10))}%` }}
                        />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* ─── MODE 1: ARCHIVE CATALOG ─────────────────────────────────── */}
          {activeMode === 'ARCHIVE' && (
            <>
              {/* Search & Filter Control Bar */}
              <div className="aether-panel rounded-2xl p-5 mb-10 space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  {/* Search Input */}
                  <div className="lg:col-span-5 relative">
                    <Search
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#C8A24A]/70 pointer-events-none"
                    />
                    <input
                      type="search"
                      aria-label="Search books by title, author, or subject"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value)
                        setPage(1)
                        setSearchParams(e.target.value ? { q: e.target.value } : {})
                      }}
                      placeholder="Search archive by title, author (e.g. Mary Shelley, Stoker), or subject..."
                      className="w-full bg-[#070709]/90 border border-stone-grey/60 rounded-xl py-2.5 pl-10 pr-4 font-body text-[13px] text-[#F2ECE1] placeholder:text-[#E2D9C8]/40 focus:outline-none focus:border-[#C8A24A]"
                    />
                  </div>

                  {/* Genre Filter */}
                  <div className="lg:col-span-2">
                    <select
                      aria-label="Filter by Genre"
                      value={selectedGenre}
                      onChange={(e) => {
                        setSelectedGenre(e.target.value)
                        setPage(1)
                      }}
                      className="w-full bg-[#070709]/90 border border-stone-grey/60 rounded-xl py-2.5 px-3 font-mono text-[11px] text-[#E2D9C8] focus:outline-none focus:border-[#C8A24A] cursor-pointer"
                    >
                      <option value="ALL">All Genres</option>
                      {availableGenres.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Source Provider Filter */}
                  <div className="lg:col-span-2">
                    <select
                      aria-label="Filter by Source"
                      value={selectedSource}
                      onChange={(e) => {
                        setSelectedSource(e.target.value)
                        setPage(1)
                      }}
                      className="w-full bg-[#070709]/90 border border-stone-grey/60 rounded-xl py-2.5 px-3 font-mono text-[11px] text-[#E2D9C8] focus:outline-none focus:border-[#C8A24A] cursor-pointer"
                    >
                      <option value="ALL">All Sources</option>
                      <option value="GUTENDEX">Project Gutenberg</option>
                      <option value="OPEN_LIBRARY">Open Library</option>
                      <option value="AETHERIUS">Aetherius Originals</option>
                    </select>
                  </div>

                  {/* Availability Filter */}
                  <div className="lg:col-span-2">
                    <select
                      aria-label="Filter by Reading Availability"
                      value={selectedAvailability}
                      onChange={(e) => {
                        setSelectedAvailability(e.target.value as any)
                        setPage(1)
                      }}
                      className="w-full bg-[#070709]/90 border border-stone-grey/60 rounded-xl py-2.5 px-3 font-mono text-[11px] text-[#E2D9C8] focus:outline-none focus:border-[#C8A24A] cursor-pointer"
                    >
                      <option value="ALL">All Formats</option>
                      <option value="READABLE">Full-Text In-App</option>
                      <option value="CATALOG_ONLY">Catalog / External</option>
                    </select>
                  </div>

                  {/* Sort Order */}
                  <div className="lg:col-span-1">
                    <select
                      aria-label="Sort Books"
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value as any)
                        setPage(1)
                      }}
                      className="w-full bg-[#070709]/90 border border-stone-grey/60 rounded-xl py-2.5 px-2.5 font-mono text-[11px] text-[#E2D9C8] focus:outline-none focus:border-[#C8A24A] cursor-pointer"
                    >
                      <option value="popular">Popular</option>
                      <option value="views">Views</option>
                      <option value="recent">Recent</option>
                      <option value="title">A–Z</option>
                    </select>
                  </div>
                </div>

                {/* Quick Search Suggestions & Sync Action */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-grey/25">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#C8A24A] flex items-center gap-1">
                      <Filter size={11} /> Quick Queries:
                    </span>
                    {QUICK_SEARCH_SUGGESTIONS.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          setSearchQuery(term)
                          setPage(1)
                        }}
                        className="px-2.5 py-1 rounded-full border border-stone-grey/40 bg-[#070709]/60 hover:border-[#C8A24A]/50 text-[11px] font-mono text-[#E2D9C8]/80 hover:text-[#C8A24A] transition cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('')
                          setSearchParams({})
                        }}
                        className="px-2.5 py-1 rounded-full border border-[#B0122A]/40 text-[11px] font-mono text-[#F87171] hover:bg-[#B0122A]/15 transition cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => loadArchive()}
                    className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-lg border border-[#C8A24A]/30 text-[#C8A24A] hover:bg-[#C8A24A]/10 transition cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
                    <span>{loading ? 'Refreshing...' : 'Refresh Archive'}</span>
                  </button>
                </div>
              </div>

              {/* Loading / Error / Empty States */}
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className="aether-panel rounded-2xl h-[420px] animate-pulse p-5 flex flex-col justify-between"
                    >
                      <div className="h-52 bg-[#111522] rounded-xl" />
                      <div className="space-y-3">
                        <div className="h-4 bg-[#111522] rounded w-2/3" />
                        <div className="h-3 bg-[#111522] rounded w-full" />
                        <div className="h-3 bg-[#111522] rounded w-4/5" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="aether-panel rounded-2xl p-12 text-center max-w-xl mx-auto">
                  <AlertCircle size={32} className="text-[#B0122A] mx-auto mb-3" />
                  <h3 className="font-display text-lg text-[#F2ECE1] mb-2">Archive Communication Interrupted</h3>
                  <p className="font-body text-sm text-[#E2D9C8]/75 mb-6">{error}</p>
                  <button
                    type="button"
                    onClick={loadArchive}
                    className="px-5 py-2.5 rounded-xl bg-[#C8A24A] text-[#070709] font-mono text-xs uppercase tracking-wider font-semibold cursor-pointer"
                  >
                    Retry Archive Fetch
                  </button>
                </div>
              ) : novels.length === 0 ? (
                <div className="aether-panel rounded-2xl p-12 text-center max-w-xl mx-auto">
                  <BookOpen size={32} className="text-[#C8A24A] mx-auto mb-3 opacity-70" />
                  <h3 className="font-display text-xl text-[#F2ECE1] mb-2">No Matching Tomes in Local Archive</h3>
                  <p className="font-body text-sm text-[#E2D9C8]/75 mb-6">
                    No records matched your search criteria. Try adjusting your query or resetting the filters to explore the full archive.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('')
                      setSelectedGenre('ALL')
                      setSelectedSource('ALL')
                      setSelectedAvailability('ALL')
                    }}
                    className="px-6 py-2.5 rounded-xl bg-[#C8A24A] text-[#070709] font-mono text-xs uppercase tracking-wider font-semibold cursor-pointer hover:brightness-110 transition"
                  >
                    Reset Archive Filters
                  </button>
                </div>
              ) : (
                <>
                  {/* Books Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
                    {novels.map((novel) => {
                      const sourceInfo = SOURCE_LABELS[novel.source || 'AETHERIUS'] || SOURCE_LABELS.AETHERIUS
                      const isReadable = novel.isFullTextAvailable !== false
                      const chapterCount = novel._count?.chapters ?? novel.chapters?.length ?? 0
                      const authorLabel = novel.authorName || novel.author?.name || 'Archivist Scribe'

                      return (
                        <article
                          key={novel.id}
                          className="aether-panel aether-panel-hover rounded-2xl overflow-hidden flex flex-col group"
                        >
                          {/* Cover Image */}
                          <Link
                            to={`/novel/${novel.id}`}
                            className="h-56 w-full relative overflow-hidden bg-[#070709] block"
                          >
                            <img
                              src={novel.coverImageUrl || '/assets/moonlit-ruined-citadel.png'}
                              alt={novel.title}
                              loading="lazy"
                              onError={(e) => {
                                ;(e.currentTarget as HTMLImageElement).src = '/assets/moonlit-ruined-citadel.png'
                              }}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-85"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D14] via-[#0B0D14]/35 to-transparent" />

                            {/* Top Badges: Source & Favorite */}
                            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                              <span
                                className={`font-mono text-[9px] uppercase tracking-wider px-2.5 py-1 rounded-full border backdrop-blur-md ${sourceInfo.badgeClass}`}
                              >
                                {sourceInfo.label}
                              </span>

                              <button
                                type="button"
                                aria-label={novel.isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                                onClick={(e) => handleToggleFavorite(novel.id, e)}
                                className={`p-2 rounded-full border backdrop-blur-md transition cursor-pointer ${
                                  novel.isFavorited
                                    ? 'bg-[#B0122A] border-[#B0122A] text-white'
                                    : 'bg-[#070709]/70 border-stone-grey/50 text-[#E2D9C8] hover:border-[#C8A24A]'
                                }`}
                              >
                                <Heart size={13} fill={novel.isFavorited ? 'currentColor' : 'none'} />
                              </button>
                            </div>

                            {/* Bottom Availability & Genre Badges */}
                            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 z-10">
                              <span className="font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded border border-[#C8A24A]/40 bg-[#070709]/85 text-[#C8A24A]">
                                {novel.genre}
                              </span>

                              {isReadable ? (
                                <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#2EE6A6]/15 border border-[#2EE6A6]/40 text-[#2EE6A6]">
                                  {chapterCount} {chapterCount === 1 ? 'Ch.' : 'Chs.'} Readable
                                </span>
                              ) : (
                                <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#C8A24A]/15 border border-[#C8A24A]/40 text-[#C8A24A]">
                                  Catalog Record
                                </span>
                              )}
                            </div>
                          </Link>

                          {/* Card Body */}
                          <div className="p-5 flex-1 flex flex-col">
                            <span className="font-mono text-[10px] text-[#C8A24A] tracking-wider uppercase mb-1 truncate">
                              {authorLabel}
                            </span>

                            <Link to={`/novel/${novel.id}`}>
                              <h2 className="font-display text-[17px] text-[#F2ECE1] mb-2 leading-snug group-hover:text-[#C8A24A] transition-colors line-clamp-2">
                                {novel.title}
                              </h2>
                            </Link>

                            <p className="font-body text-[12.5px] text-[#E2D9C8]/75 font-light line-clamp-3 mb-5 leading-relaxed flex-1">
                              {novel.synopsis}
                            </p>

                            {/* Footer Actions */}
                            <div className="flex items-center justify-between border-t border-stone-grey/30 pt-3.5 mt-auto">
                              <div className="flex items-center gap-3 font-mono text-[10px] text-[#E2D9C8]/70">
                                <span className="flex items-center gap-1" title="Archive Views">
                                  <Eye size={12} className="text-[#C8A24A]" />
                                  {novel.views}
                                </span>
                                <span className="flex items-center gap-1" title="Appreciations">
                                  <Heart size={12} className="text-[#B0122A]" />
                                  {novel.likes}
                                </span>
                              </div>

                              {isReadable && chapterCount > 0 ? (
                                <Link
                                  to={
                                    novel.userProgress?.chapterId
                                      ? `/read/${novel.userProgress.chapterId}`
                                      : `/novel/${novel.id}`
                                  }
                                  className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#2EE6A6] uppercase tracking-wider hover:text-[#F2ECE1] transition-colors"
                                >
                                  <BookOpen size={12} />
                                  <span>{novel.userProgress ? 'RESUME' : 'READ TOME'}</span>
                                </Link>
                              ) : (
                                <Link
                                  to={`/novel/${novel.id}`}
                                  className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#C8A24A] uppercase tracking-wider hover:text-[#F2ECE1] transition-colors"
                                >
                                  <ExternalLink size={12} />
                                  <span>CATALOG DETAILS</span>
                                </Link>
                              )}
                            </div>
                          </div>
                        </article>
                      )
                    })}
                  </div>

                  {/* Pagination Bar */}
                  {totalPages > 1 && (
                    <div className="mt-12 flex items-center justify-center gap-4">
                      <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="px-4 py-2 rounded-xl border border-[#C8A24A]/30 bg-[#0B0D14] text-xs font-mono uppercase tracking-wider text-[#E2D9C8] disabled:opacity-40 cursor-pointer flex items-center gap-1.5"
                      >
                        <ChevronLeft size={14} /> Previous
                      </button>
                      <span className="font-mono text-xs text-[#C8A24A]">
                        Page {page} of {totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={page >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        className="px-4 py-2 rounded-xl border border-[#C8A24A]/30 bg-[#0B0D14] text-xs font-mono uppercase tracking-wider text-[#E2D9C8] disabled:opacity-40 cursor-pointer flex items-center gap-1.5"
                      >
                        Next <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {/* ─── MODE 2: USER FAVORITES ──────────────────────────────────── */}

          {activeMode === 'FAVORITES' && (
            <section aria-label="Favorite Tomes">
              {favoriteNovels.length === 0 ? (
                <div className="aether-panel rounded-2xl p-12 text-center max-w-lg mx-auto">
                  <Bookmark size={32} className="text-[#C8A24A] mx-auto mb-3 opacity-70" />
                  <h3 className="font-display text-lg text-[#F2ECE1] mb-2">Your Favorites Ledger is Empty</h3>
                  <p className="font-body text-xs text-[#E2D9C8]/75 mb-5">
                    Mark any book or chronicle with the heart sigil in the Archive Catalog to preserve it in your personal collection.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveMode('ARCHIVE')}
                    className="px-5 py-2.5 rounded-xl bg-[#C8A24A] text-[#070709] font-mono text-xs uppercase tracking-wider font-semibold cursor-pointer"
                  >
                    Browse Archive Catalog
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
                  {favoriteNovels.map((novel) => (
                    <Link
                      key={novel.id}
                      to={`/novel/${novel.id}`}
                      className="aether-panel aether-panel-hover rounded-2xl overflow-hidden flex flex-col group"
                    >
                      <div className="h-52 relative overflow-hidden bg-[#070709]">
                        <img
                          src={novel.coverImageUrl || '/assets/moonlit-ruined-citadel.png'}
                          alt={novel.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      </div>
                      <div className="p-5">
                        <span className="font-mono text-[10px] text-[#C8A24A] uppercase">
                          {novel.authorName || novel.author?.name || 'Archivist'}
                        </span>
                        <h3 className="font-display text-base text-[#F2ECE1] mt-1 group-hover:text-[#C8A24A] transition-colors">
                          {novel.title}
                        </h3>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
