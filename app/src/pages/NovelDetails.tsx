import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router'
import NavigationHeader from '../components/NavigationHeader'
import PageReveal from '../components/ui/PageReveal'
import { novelApi, bookApi, shelfApi, type Novel, type Chapter } from '../lib/api'
import { findFallbackNovel } from '../lib/canonicalData'
import { useAuth } from '../context/AuthContext'
import {
  BookOpen,
  Eye,
  Heart,
  ArrowLeft,
  Calendar,
  User,
  Globe,
  ShieldCheck,
  ExternalLink,
  Bookmark,
  Clock,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Download,
  Loader2,
  ChevronRight,
} from 'lucide-react'

function parseSubjects(raw?: string | string[] | null): string[] {
  if (!raw) return []
  if (Array.isArray(raw)) return raw
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed.map(String)
  } catch {
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  }
  return []
}

export default function NovelDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  const [novel, setNovel] = useState<Novel | null>(null)
  const [relatedNovels, setRelatedNovels] = useState<Novel[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isFavorited, setIsFavorited] = useState(false)
  const [favLoading, setFavLoading] = useState(false)
  const [likeLoading, setLikeLoading] = useState(false)
  const [hasLiked, setHasLiked] = useState(false)
  const [importingFullText, setImportingFullText] = useState(false)
  const [importFeedback, setImportFeedback] = useState<string | null>(null)
  const [chapterFilter, setChapterFilter] = useState('')
  const [shelfStatus, setShelfStatus] = useState<string>('WANT_TO_READ')
  const [updatingShelf, setUpdatingShelf] = useState(false)
  const [shelfSuccess, setShelfSuccess] = useState(false)

  useEffect(() => {
    let active = true
    async function loadNovel() {
      if (!id) return
      setLoading(true)
      setError(null)
      const res = await novelApi.getById(id)
      if (!active) return

      let loadedNovel = res.data
      if (res.error || !loadedNovel) {
        loadedNovel = findFallbackNovel(id) || null
      }

      if (!loadedNovel) {
        setError(res.error || 'This volume could not be retrieved from the archive.')
        setLoading(false)
        return
      }
      setNovel(loadedNovel)
      if (loadedNovel.userProgress?.shelfStatus) {
        setShelfStatus(loadedNovel.userProgress.shelfStatus)
      }
      setIsFavorited(Boolean(loadedNovel.isFavorited))

      const relatedRes = await novelApi.list({
        genre: loadedNovel.genre,
        limit: 5,
      })
      if (active && relatedRes.data?.novels) {
        setRelatedNovels(
          relatedRes.data.novels.filter((n: Novel) => n.id !== loadedNovel.id).slice(0, 4)
        )
      }
      if (active) setLoading(false)
    }
    loadNovel()
    return () => {
      active = false
    }
  }, [id])

  const handleToggleFavorite = async () => {
    if (!novel) return
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    setFavLoading(true)
    try {
      const res = await bookApi.toggleFavorite(novel.id)
      if (res.data) {
        setIsFavorited(res.data.favorited)
      }
    } finally {
      setFavLoading(false)
    }
  }

  const handleLike = async () => {
    if (!novel || hasLiked || likeLoading) return
    setLikeLoading(true)
    try {
      const res = await novelApi.like(novel.id)
      if (res.data) {
        setNovel((prev: Novel | null) => (prev ? { ...prev, likes: res.data!.likes } : prev))
        setHasLiked(true)
      }
    } finally {
      setLikeLoading(false)
    }
  }

  const handleUpdateShelfStatus = async (newStatus: 'READING' | 'COMPLETED' | 'WANT_TO_READ') => {
    if (!novel) return
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    setUpdatingShelf(true)
    try {
      await shelfApi.addToShelf(novel.id, newStatus)
      setShelfStatus(newStatus)
      setShelfSuccess(true)
      setTimeout(() => setShelfSuccess(false), 2500)
    } finally {
      setUpdatingShelf(false)
    }
  }

  const handleAttemptGutenbergImport = async () => {
    if (!novel) return
    setImportingFullText(true)
    setImportFeedback(null)
    try {
      const searchRes = await bookApi.searchExternal({
        q: novel.title,
        provider: 'GUTENDEX',
        limit: 5,
      })
      const match = searchRes.data?.results?.find((r) => r.isFullTextAvailable)
      if (!match) {
        setImportFeedback(
          'No public-domain full text was found on Project Gutenberg for this title. You can still inspect the catalog record on Open Library.'
        )
        return
      }
      const imported = await bookApi.importBook({
        source: 'GUTENDEX',
        externalId: match.externalId,
        importFullText: true,
      })
      if (imported.data?.novel?.id) {
        navigate(`/novel/${imported.data.novel.id}`)
      }
    } catch (err: any) {
      setImportFeedback(err.message || 'Unable to import full text from Project Gutenberg.')
    } finally {
      setImportingFullText(false)
    }
  }

  if (loading) {
    return (
      <PageReveal>
        <NavigationHeader />
        <div className="min-h-screen bg-[#070709] pt-[130px] px-6 pb-24 flex flex-col items-center justify-center">
          <Loader2 className="w-9 h-9 text-[#C8A24A] animate-spin mb-4" />
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#E2D9C8]/70">
            Unsealing Archival Codex...
          </p>
        </div>
      </PageReveal>
    )
  }

  if (error || !novel) {
    return (
      <PageReveal>
        <NavigationHeader />
        <div className="min-h-screen bg-[#070709] pt-[130px] px-6 pb-24 flex flex-col items-center justify-center text-center">
          <AlertCircle className="w-12 h-12 text-[#B0122A] mb-4" />
          <h1 className="font-display text-2xl sm:text-3xl text-[#E2D9C8] uppercase tracking-wider mb-3">
            Volume Not Found in Archive
          </h1>
          <p className="font-body text-sm text-[#9C9384] max-w-md mb-8">
            {error || 'The requested literary codex does not exist or has been archived.'}
          </p>
          <Link
            to="/library"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C8A24A] text-[#070709] font-mono text-xs uppercase tracking-widest font-semibold hover:bg-[#d8b45c] transition-colors"
          >
            <ArrowLeft size={14} /> Return to Living Library
          </Link>
        </div>
      </PageReveal>
    )
  }

  const chapters: Chapter[] = novel.chapters || []
  const hasFullText = Boolean(novel.isFullTextAvailable && chapters.length > 0)
  const totalWords = chapters.reduce((acc: number, ch: Chapter) => acc + (ch.wordCount || 0), 0)
  const estimatedHours = Math.max(1, Math.round(totalWords / 13000))
  const estimatedMinutes = Math.max(1, Math.round(totalWords / 220))
  const displayAuthor = novel.authorName || novel.author?.name || 'Unknown Archivist'
  const subjectsList = parseSubjects(novel.subjects)

  const filteredChapters = chapters.filter((ch: Chapter) =>
    !chapterFilter.trim()
      ? true
      : ch.title.toLowerCase().includes(chapterFilter.toLowerCase()) ||
        String(ch.chapterNumber).includes(chapterFilter.trim())
  )

  const firstChapterId = chapters[0]?.id
  const resumeChapterId = novel.userProgress?.chapterId || firstChapterId
  const resumeParagraph = novel.userProgress?.paragraphIndex || 0

  const sourceBadgeLabel =
    novel.source === 'GUTENDEX'
      ? 'Project Gutenberg Edition'
      : novel.source === 'OPEN_LIBRARY'
        ? 'Open Library Catalog Record'
        : 'Aetherius Original Chronicle'

  return (
    <PageReveal>
      <div className="reveal-layer-struct">
        <NavigationHeader />
      </div>

      <div className="reveal-layer-env min-h-screen bg-[#070709] pt-[110px] px-4 sm:px-6 lg:px-12 pb-28 relative overflow-hidden">
        <div className="absolute top-20 right-1/4 w-[480px] h-[480px] bg-[#C8A24A]/[0.04] rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-20 left-1/4 w-[420px] h-[420px] bg-[#B0122A]/[0.04] rounded-full blur-[140px] pointer-events-none" />

        <div className="max-w-[1160px] mx-auto relative z-10 reveal-layer-content">
          {/* Breadcrumb navigation */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <Link
              to="/library"
              className="inline-flex items-center gap-2 text-[#9C9384] hover:text-[#E2D9C8] font-mono text-[11px] uppercase tracking-widest transition-colors"
            >
              <ArrowLeft size={13} /> Return to Living Library
            </Link>

            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full border border-[#C8A24A]/30 bg-[#111522]/80 font-mono text-[10px] uppercase tracking-widest text-[#C8A24A]">
                {sourceBadgeLabel}
              </span>
              {hasFullText ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#2EE6A6]/35 bg-[#2EE6A6]/10 font-mono text-[10px] uppercase tracking-widest text-[#2EE6A6]">
                  <CheckCircle2 size={11} /> Full Text Readable
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#9C9384]/35 bg-[#111522] font-mono text-[10px] uppercase tracking-widest text-[#E2D9C8]/80">
                  <Globe size={11} /> Catalog Metadata Only
                </span>
              )}
            </div>
          </div>

          {/* Primary Codex Header Card */}
          <div className="rounded-3xl border border-[#C8A24A]/20 bg-[#0B0D14]/90 backdrop-blur-xl p-6 sm:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.75)]">
            <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
              {/* Book Cover Column */}
              <div className="w-full sm:w-[260px] md:w-[280px] shrink-0 mx-auto md:mx-0">
                <div className="w-full aspect-[2/3] rounded-2xl overflow-hidden border border-[#C8A24A]/25 shadow-2xl relative bg-[#111522] group">
                  <img
                    src={novel.coverImageUrl || '/assets/knight-gothic-fortress.png'}
                    alt={novel.title}
                    onError={(e) => {
                      ;(e.currentTarget as HTMLImageElement).src = '/assets/knight-gothic-fortress.png'
                    }}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-transparent opacity-80" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-[#E2D9C8]/90">
                    <span>{novel.language?.toUpperCase() || 'EN'}</span>
                    {novel.publishedYear && <span>{novel.publishedYear}</span>}
                  </div>
                </div>

                {/* Quick Action Buttons under cover */}
                <div className="grid grid-cols-2 gap-2.5 mt-4">
                  <button
                    onClick={handleToggleFavorite}
                    disabled={favLoading}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border font-mono text-[10px] uppercase tracking-widest transition-all cursor-pointer ${
                      isFavorited
                        ? 'border-[#C8A24A] bg-[#C8A24A]/15 text-[#C8A24A]'
                        : 'border-white/10 bg-[#111522]/80 text-[#E2D9C8]/80 hover:border-[#C8A24A]/40 hover:text-[#E2D9C8]'
                    }`}
                  >
                    <Bookmark size={13} className={isFavorited ? 'fill-[#C8A24A]' : ''} />
                    <span>{isFavorited ? 'In Sanctum' : 'Save Book'}</span>
                  </button>

                  <button
                    onClick={handleLike}
                    disabled={hasLiked || likeLoading}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border font-mono text-[10px] uppercase tracking-widest transition-all cursor-pointer ${
                      hasLiked
                        ? 'border-[#B0122A] bg-[#B0122A]/20 text-[#E2D9C8]'
                        : 'border-white/10 bg-[#111522]/80 text-[#E2D9C8]/80 hover:border-[#B0122A]/50 hover:text-[#E2D9C8]'
                    }`}
                  >
                    <Heart size={13} className={hasLiked ? 'fill-[#B0122A] text-[#B0122A]' : ''} />
                    <span>{novel.likes} Likes</span>
                  </button>
                </div>

                {/* Reading Shelf Status Selector */}
                <div className="mt-3 p-2.5 rounded-xl border border-white/10 bg-[#111522]/60">
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#9C9384] mb-2">
                    <span>Reading Shelf</span>
                    {shelfSuccess && (
                      <span className="text-[#2EE6A6] font-semibold flex items-center gap-1">
                        <CheckCircle2 size={11} /> Updated
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: 'WANT_TO_READ', label: 'Want' },
                        { id: 'READING', label: 'Reading' },
                        { id: 'COMPLETED', label: 'Done' },
                      ] as const
                    ).map((status) => {
                      const isSelected = shelfStatus === status.id
                      return (
                        <button
                          key={status.id}
                          onClick={() => handleUpdateShelfStatus(status.id)}
                          disabled={updatingShelf}
                          className={`py-1.5 px-1 rounded-lg font-mono text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#C8A24A] text-[#070709] font-semibold shadow-md'
                              : 'bg-white/[0.03] text-[#9C9384] hover:text-[#E2D9C8] hover:bg-white/[0.08]'
                          }`}
                        >
                          {status.label}
                        </button>
                      )
                    })}
                  </div>
                  <div className="mt-2 text-right">
                    <Link
                      to="/shelf"
                      className="font-mono text-[9px] uppercase tracking-wider text-[#C8A24A]/70 hover:text-[#C8A24A] underline"
                    >
                      View My Shelf →
                    </Link>
                  </div>
                </div>
              </div>

              {/* Metadata & Reading Entry Column */}
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    <span className="font-mono text-[10px] uppercase tracking-widest px-3 py-1 rounded-md border border-[#C8A24A]/35 bg-[#C8A24A]/10 text-[#C8A24A]">
                      {novel.genre}
                    </span>
                    <span className="flex items-center gap-1.5 font-mono text-xs text-[#E2D9C8]/90">
                      <User size={13} className="text-[#C8A24A]" /> {displayAuthor}
                    </span>
                    {novel.publishedYear && (
                      <span className="flex items-center gap-1.5 font-mono text-xs text-[#9C9384]">
                        <Calendar size={13} /> First Published {novel.publishedYear}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5 font-mono text-xs text-[#9C9384]">
                      <Eye size={13} /> {novel.views.toLocaleString()} Views
                    </span>
                  </div>

                  <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#E2D9C8] tracking-wide leading-tight mb-5">
                    {novel.title}
                  </h1>

                  <p className="font-body text-[#E2D9C8]/85 text-base sm:text-[17px] leading-relaxed mb-6 max-w-[720px]">
                    {novel.synopsis}
                  </p>

                  {subjectsList.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-6">
                      {subjectsList.slice(0, 8).map((subject: string, idx: number) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-md bg-[#111522] border border-white/5 font-mono text-[10px] text-[#9C9384]"
                        >
                          {subject}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Archival Provenance & Metrics Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-[#111522]/70 border border-white/5 mb-6">
                    <div>
                      <span className="block font-mono text-[9px] uppercase tracking-widest text-[#9C9384] mb-1">
                        Chapters Indexed
                      </span>
                      <span className="font-mono text-sm text-[#E2D9C8] font-semibold flex items-center gap-1.5">
                        <FileText size={13} className="text-[#C8A24A]" />
                        {hasFullText ? `${chapters.length} Chapters` : 'Catalog Record'}
                      </span>
                    </div>
                    <div>
                      <span className="block font-mono text-[9px] uppercase tracking-widest text-[#9C9384] mb-1">
                        Word Count
                      </span>
                      <span className="font-mono text-sm text-[#E2D9C8] font-semibold">
                        {totalWords > 0 ? `${totalWords.toLocaleString()} words` : 'External'}
                      </span>
                    </div>
                    <div>
                      <span className="block font-mono text-[9px] uppercase tracking-widest text-[#9C9384] mb-1">
                        Est. Reading Time
                      </span>
                      <span className="font-mono text-sm text-[#E2D9C8] font-semibold flex items-center gap-1.5">
                        <Clock size={13} className="text-[#C8A24A]" />
                        {totalWords > 0
                          ? totalWords > 25000
                            ? `~${estimatedHours} hrs`
                            : `~${estimatedMinutes} mins`
                          : 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span className="block font-mono text-[9px] uppercase tracking-widest text-[#9C9384] mb-1">
                        License / Rights
                      </span>
                      <span className="font-mono text-xs text-[#2EE6A6] font-medium flex items-center gap-1">
                        <ShieldCheck size={13} />
                        {novel.license || 'Public Domain'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Primary Reader Action Box */}
                {hasFullText ? (
                  <div className="p-6 rounded-2xl border border-[#C8A24A]/30 bg-gradient-to-br from-[#111522] to-[#070709] relative overflow-hidden">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <Sparkles size={14} className="text-[#C8A24A]" />
                          <h3 className="font-display text-sm uppercase tracking-widest text-[#C8A24A]">
                            {novel.userProgress
                              ? 'Saved Reading Session Found'
                              : 'Atmospheric Sanctuary Reader'}
                          </h3>
                        </div>
                        <p className="font-body text-xs sm:text-sm text-[#9C9384] max-w-lg">
                          {novel.userProgress
                            ? `You reached ${Math.round(
                                novel.userProgress.scrollPercentage
                              )}% of this volume (Paragraph ${
                                resumeParagraph + 1
                              }). Resume directly where you left off.`
                            : 'Read the complete unabridged text inside the Aetherius Atmospheric Reader with customizable typography, bookmarks, and reactive ambient soundscapes.'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <Link
                          to={`/read/${resumeChapterId}${
                            resumeParagraph > 0 ? `?para=${resumeParagraph}` : ''
                          }`}
                          className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#C8A24A] text-[#070709] font-mono text-xs uppercase tracking-widest font-semibold hover:bg-[#d9b55f] transition-all shadow-[0_0_25px_rgba(200,162,74,0.25)]"
                        >
                          <BookOpen size={15} />
                          <span>{novel.userProgress ? 'Resume Reading' : 'Begin Reading'}</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl border border-white/15 bg-[#111522]/90">
                    <div className="flex items-start gap-3 mb-4">
                      <Globe className="w-5 h-5 text-[#C8A24A] shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-display text-sm uppercase tracking-widest text-[#E2D9C8] mb-1">
                          External Catalog Record — Full Text Not Hosted Locally
                        </h3>
                        <p className="font-body text-xs sm:text-sm text-[#9C9384] leading-relaxed">
                          This literary work is indexed via {novel.attribution || 'Open Library'}. To respect copyright and redistribution licenses, Aetherius does not fabricate or host unauthorized full text for catalog-only editions.
                        </p>
                      </div>
                    </div>

                    {importFeedback && (
                      <div className="mb-4 p-3 rounded-xl bg-[#070709] border border-[#C8A24A]/30 font-mono text-xs text-[#E2D9C8]">
                        {importFeedback}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3">
                      {novel.sourceUrl && (
                        <a
                          href={novel.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C8A24A] text-[#070709] font-mono text-xs uppercase tracking-widest font-semibold hover:bg-[#d8b45c] transition-colors"
                        >
                          <ExternalLink size={14} />
                          <span>Inspect / Borrow on Open Library</span>
                        </a>
                      )}

                      <button
                        onClick={handleAttemptGutenbergImport}
                        disabled={importingFullText}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#C8A24A]/40 bg-[#070709] text-[#C8A24A] font-mono text-xs uppercase tracking-widest hover:bg-[#C8A24A]/10 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {importingFullText ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Download size={14} />
                        )}
                        <span>Check Gutenberg for Public-Domain Full Text</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Provenance Attribution Footer */}
                <div className="mt-4 pt-4 border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#9C9384]">
                  <span>
                    Provenance:{' '}
                    <strong className="text-[#E2D9C8]">
                      {novel.attribution || 'Aetherius Living Archive'}
                    </strong>
                    {novel.externalId ? ` (ID: ${novel.externalId})` : ''}
                  </span>
                  {novel.sourceUrl && (
                    <a
                      href={novel.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#C8A24A] hover:underline"
                    >
                      <span>Verify Original Source</span>
                      <ExternalLink size={11} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Table of Contents Section */}
          {hasFullText && (
            <div className="mt-12 rounded-3xl border border-white/10 bg-[#0B0D14]/85 p-6 sm:p-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-white/10">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#C8A24A] block mb-1">
                    Archival Index
                  </span>
                  <h2 className="font-display text-2xl text-[#E2D9C8] tracking-wide">
                    Table of Chronicles ({chapters.length} Chapters)
                  </h2>
                </div>

                {chapters.length > 5 && (
                  <input
                    type="text"
                    value={chapterFilter}
                    onChange={(e) => setChapterFilter(e.target.value)}
                    placeholder="Filter chapters by title or number..."
                    className="px-4 py-2.5 rounded-xl bg-[#111522] border border-white/10 text-xs font-mono text-[#E2D9C8] placeholder:text-[#9C9384]/60 focus:outline-none focus:border-[#C8A24A]/50 w-full sm:w-72"
                  />
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[540px] overflow-y-auto pr-1">
                {filteredChapters.map((ch: Chapter) => {
                  const isCurrentProgress = novel.userProgress?.chapterId === ch.id
                  return (
                    <Link
                      key={ch.id}
                      to={`/read/${ch.id}`}
                      className={`group flex items-center justify-between p-4 rounded-2xl border transition-all ${
                        isCurrentProgress
                          ? 'border-[#C8A24A]/60 bg-[#C8A24A]/10'
                          : 'border-white/5 bg-[#111522]/60 hover:border-[#C8A24A]/35 hover:bg-[#111522]'
                      }`}
                    >
                      <div className="min-w-0 pr-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-[10px] uppercase tracking-widest text-[#C8A24A]">
                            Chapter {ch.chapterNumber}
                          </span>
                          {isCurrentProgress && (
                            <span className="px-2 py-0.5 rounded bg-[#C8A24A] text-[#070709] font-mono text-[9px] uppercase font-bold">
                              Current
                            </span>
                          )}
                          {ch.mood && (
                            <span className="font-mono text-[9px] uppercase tracking-wider text-[#9C9384]">
                              • {ch.mood.replace('_', ' ')}
                            </span>
                          )}
                        </div>
                        <h4 className="font-display text-sm text-[#E2D9C8] group-hover:text-[#C8A24A] transition-colors truncate">
                          {ch.title}
                        </h4>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {ch.wordCount ? (
                          <span className="font-mono text-[10px] text-[#9C9384]">
                            {ch.wordCount.toLocaleString()}w
                          </span>
                        ) : null}
                        <ChevronRight
                          size={15}
                          className="text-[#9C9384] group-hover:text-[#C8A24A] group-hover:translate-x-0.5 transition-all"
                        />
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}

          {/* Related Volumes */}
          {relatedNovels.length > 0 && (
            <div className="mt-14">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#C8A24A] block mb-1">
                    Resonant Volumes
                  </span>
                  <h2 className="font-display text-xl sm:text-2xl text-[#E2D9C8]">
                    Related Chronicles in {novel.genre}
                  </h2>
                </div>
                <Link
                  to="/library"
                  className="font-mono text-xs uppercase tracking-widest text-[#C8A24A] hover:underline"
                >
                  Explore Full Archive →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {relatedNovels.map((rel: Novel) => (
                  <Link
                    key={rel.id}
                    to={`/novel/${rel.id}`}
                    className="group rounded-2xl border border-white/10 bg-[#0B0D14]/90 overflow-hidden hover:border-[#C8A24A]/40 transition-all flex flex-col"
                  >
                    <div className="aspect-[3/4] bg-[#111522] relative overflow-hidden">
                      <img
                        src={rel.coverImageUrl || '/assets/knight-gothic-fortress.png'}
                        alt={rel.title}
                        onError={(e) => {
                          ;(e.currentTarget as HTMLImageElement).src =
                            '/assets/knight-gothic-fortress.png'
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#070709]/85 border border-white/10 font-mono text-[9px] uppercase tracking-widest text-[#C8A24A]">
                        {rel.isFullTextAvailable ? 'Full Text' : 'Catalog'}
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-display text-sm text-[#E2D9C8] group-hover:text-[#C8A24A] transition-colors line-clamp-1 mb-1">
                          {rel.title}
                        </h3>
                        <p className="font-mono text-[10px] text-[#9C9384] mb-2">
                          {rel.authorName || rel.author?.name || 'Archivist'}
                        </p>
                      </div>
                      <span className="font-mono text-[10px] text-[#2EE6A6]">
                        {rel._count?.chapters || 0} Chapters
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </PageReveal>
  )
}
