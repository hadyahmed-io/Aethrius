import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router'
import NavigationHeader from '../components/NavigationHeader'
import PageReveal from '../components/ui/PageReveal'
import { uploadApi, novelApi, chapterApi, type Novel } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import {
  Sparkles,
  PenTool,
  Eye,
  Heart,
  Plus,
  Upload,
  Check,
  Loader2,
  BookMarked,
  FileText,
  BookOpen,
  Trash2,
  X,
  AlertCircle,
  Globe,
  Lock,
} from 'lucide-react'

const GENRES = [
  'Dark Fantasy',
  'Gothic Fiction',
  'Cosmic Horror',
  'High Fantasy',
  'Science Fiction',
  'Philosophical Gothic',
  'Psychological Fiction',
  'Mythological Fantasy',
]

const PRESET_COVERS = [
  '/assets/knight-gothic-fortress.png',
  '/assets/moonlit-ruined-citadel.png',
  '/assets/warrior-blood-moon.png',
  '/assets/knight-shadow-lord.png',
]

export default function PublishDashboard() {
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState<'NOVELS' | 'NEW'>('NOVELS')
  const [novels, setNovels] = useState<Novel[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  // New Novel Form State
  const [title, setTitle] = useState('')
  const [genre, setGenre] = useState(GENRES[0])
  const [synopsis, setSynopsis] = useState('')
  const [coverImageUrl, setCoverImageUrl] = useState(PRESET_COVERS[0])
  const [isPublished, setIsPublished] = useState(true)
  const [firstChapterTitle, setFirstChapterTitle] = useState('Chapter I: The First Inscription')
  const [firstChapterContent, setFirstChapterContent] = useState('')
  const [uploading, setUploading] = useState(false)
  const [creating, setCreating] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Add Chapter Modal State
  const [chapterTargetNovel, setChapterTargetNovel] = useState<Novel | null>(null)
  const [newChapterTitle, setNewChapterTitle] = useState('')
  const [newChapterContent, setNewChapterContent] = useState('')
  const [savingChapter, setSavingChapter] = useState(false)

  const fetchNovels = async () => {
    setLoading(true)
    setError(null)
    const res = await novelApi.list({
      includeDrafts: true,
      limit: 48,
    })
    if (res.error || !res.data?.novels) {
      setError(res.error || 'Unable to load chronicles from the archive.')
      setLoading(false)
      return
    }
    const sorted = [...res.data.novels].sort((a: Novel, b: Novel) => {
      const aOrig = a.source === 'AETHERIUS' ? 0 : 1
      const bOrig = b.source === 'AETHERIUS' ? 0 : 1
      return aOrig - bOrig
    })
    setNovels(sorted)
    setLoading(false)
  }

  useEffect(() => {
    fetchNovels()
  }, [user?.id])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError(null)
    try {
      const res = await uploadApi.image(file)
      if (res?.url) {
        setCoverImageUrl(res.url)
        setFeedback('Cover artwork verified and uploaded to the archive.')
      }
    } catch (err: any) {
      setError(err.message || 'Image upload failed. Ensure the file is PNG, JPG, or WebP under 5MB.')
    } finally {
      setUploading(false)
    }
  }

  const handleCreateNovel = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    if (!title.trim() || !synopsis.trim()) {
      setError('Please provide both a title and a synopsis for your chronicle.')
      return
    }
    setCreating(true)
    setError(null)
    setFeedback(null)

    try {
      const res = await novelApi.create({
        title: title.trim(),
        genre,
        synopsis: synopsis.trim(),
        coverImageUrl: coverImageUrl || PRESET_COVERS[0],
        authorId: user?.id,
        authorName: user?.name || 'Archivist',
        isPublished,
        initialChapterTitle: firstChapterContent.trim()
          ? firstChapterTitle.trim() || 'Chapter I'
          : undefined,
        initialChapterContent: firstChapterContent.trim() || undefined,
      })

      if (res.error || !res.data) {
        setError(res.error || 'Failed to create chronicle.')
        return
      }

      setNovels((prev: Novel[]) => [res.data!, ...prev])
      setTitle('')
      setSynopsis('')
      setFirstChapterContent('')
      setFeedback(`Chronicle "${res.data.title}" has been inscribed into the archive.`)
      setActiveTab('NOVELS')
    } finally {
      setCreating(false)
    }
  }

  const handleTogglePublish = async (novel: Novel) => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    const res = await novelApi.update(novel.id, {
      isPublished: !novel.isPublished,
    })
    if (res.error || !res.data) {
      setError(res.error || 'Only the author of this chronicle may change its publication status.')
      return
    }
    setNovels((prev: Novel[]) =>
      prev.map((n: Novel) => (n.id === novel.id ? { ...n, ...res.data! } : n))
    )
    setFeedback(`Updated publication status for "${novel.title}".`)
  }

  const handleDeleteNovel = async (novel: Novel) => {
    if (!isAuthenticated) return
    const res = await novelApi.delete(novel.id)
    if (res.error) {
      setError(res.error)
      return
    }
    setNovels((prev: Novel[]) => prev.filter((n: Novel) => n.id !== novel.id))
    setFeedback(`Removed "${novel.title}" from the archive.`)
  }

  const handleAddChapter = async () => {
    if (!chapterTargetNovel || !newChapterTitle.trim() || !newChapterContent.trim()) return
    setSavingChapter(true)
    setError(null)
    try {
      const res = await chapterApi.create({
        novelId: chapterTargetNovel.id,
        title: newChapterTitle.trim(),
        content: newChapterContent.trim(),
      })
      if (res.error) {
        setError(res.error)
        return
      }
      setFeedback(
        `Added chapter "${newChapterTitle.trim()}" to "${chapterTargetNovel.title}".`
      )
      setChapterTargetNovel(null)
      setNewChapterTitle('')
      setNewChapterContent('')
      await fetchNovels()
    } finally {
      setSavingChapter(false)
    }
  }

  const originalNovels = novels.filter((n: Novel) => n.source === 'AETHERIUS')
  const totalChronicles = novels.length
  const totalChapters = novels.reduce(
    (acc: number, n: Novel) => acc + (n._count?.chapters || 0),
    0
  )
  const totalViews = novels.reduce((acc: number, n: Novel) => acc + (n.views || 0), 0)

  return (
    <PageReveal>
      <div className="reveal-layer-struct">
        <NavigationHeader />
      </div>

      <div className="reveal-layer-env min-h-screen bg-[#070709] pt-[115px] px-4 sm:px-6 lg:px-12 pb-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10 reveal-layer-content">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6 border-b border-white/10 pb-8">
            <div>
              <div className="font-mono text-[11px] text-[#C8A24A] uppercase tracking-[0.25em] mb-2 flex items-center gap-2">
                <PenTool size={12} />
                <span>AETHERIUS AUTHORING &amp; PUBLISHING STUDIO</span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl text-[#E2D9C8] tracking-wide">
                The Scriptorium Sanctum
              </h1>
              <p className="font-body text-[#9C9384] text-sm sm:text-base max-w-2xl mt-2">
                Inscribe original novels, compose chapter manuscripts, upload cover artwork, and publish directly into the Living Archive.
              </p>
            </div>

            <div className="flex items-center gap-2 bg-[#0B0D14] p-1.5 rounded-xl border border-white/10">
              <button
                onClick={() => setActiveTab('NOVELS')}
                className={`px-5 py-2.5 rounded-lg font-mono text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'NOVELS'
                    ? 'bg-[#C8A24A] text-[#070709] font-semibold'
                    : 'text-[#9C9384] hover:text-[#E2D9C8]'
                }`}
              >
                <BookMarked size={14} />
                <span>Chronicle Ledger</span>
              </button>
              <button
                onClick={() => setActiveTab('NEW')}
                className={`px-5 py-2.5 rounded-lg font-mono text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'NEW'
                    ? 'bg-[#2EE6A6] text-[#070709] font-semibold'
                    : 'text-[#9C9384] hover:text-[#E2D9C8]'
                }`}
              >
                <Plus size={14} />
                <span>Inscribe New Work</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-2xl border border-[#B0122A]/50 bg-[#B0122A]/15 text-[#E2D9C8] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 font-body text-sm">
                <AlertCircle size={18} className="text-[#B0122A] shrink-0" />
                <span>{error}</span>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-[#9C9384] hover:text-[#E2D9C8] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {feedback && (
            <div className="mb-6 p-4 rounded-2xl border border-[#2EE6A6]/40 bg-[#2EE6A6]/10 text-[#2EE6A6] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 font-mono text-xs">
                <Check size={16} className="shrink-0" />
                <span>{feedback}</span>
              </div>
              <button
                onClick={() => setFeedback(null)}
                className="text-[#2EE6A6]/70 hover:text-[#2EE6A6] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* Real Archive Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            <div className="p-5 rounded-2xl border border-white/10 bg-[#0B0D14]/90">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#9C9384] block mb-1">
                Total Archive Volumes
              </span>
              <span className="font-display text-2xl text-[#E2D9C8]">{totalChronicles}</span>
            </div>
            <div className="p-5 rounded-2xl border border-white/10 bg-[#0B0D14]/90">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#9C9384] block mb-1">
                Aetherius Originals
              </span>
              <span className="font-display text-2xl text-[#C8A24A]">{originalNovels.length}</span>
            </div>
            <div className="p-5 rounded-2xl border border-white/10 bg-[#0B0D14]/90">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#9C9384] block mb-1">
                Persisted Chapters
              </span>
              <span className="font-display text-2xl text-[#2EE6A6]">{totalChapters}</span>
            </div>
            <div className="p-5 rounded-2xl border border-white/10 bg-[#0B0D14]/90">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#9C9384] block mb-1">
                Archive Views
              </span>
              <span className="font-display text-2xl text-[#E2D9C8]">
                {totalViews.toLocaleString()}
              </span>
            </div>
          </div>

          {activeTab === 'NOVELS' && (
            <>
              {loading ? (
                <div className="py-20 flex flex-col items-center justify-center">
                  <Loader2 className="w-8 h-8 text-[#C8A24A] animate-spin mb-3" />
                  <p className="font-mono text-xs uppercase tracking-widest text-[#9C9384]">
                    Loading Scriptorium Ledger...
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {novels.map((novel: Novel) => {
                    const isOwner = Boolean(user && novel.authorId === user.id)
                    return (
                      <div
                        key={novel.id}
                        className="rounded-2xl border border-white/10 bg-[#0B0D14]/90 overflow-hidden hover:border-[#C8A24A]/40 transition-all flex flex-col justify-between"
                      >
                        <div>
                          <div className="aspect-[16/10] relative overflow-hidden bg-[#111522]">
                            <img
                              src={novel.coverImageUrl || PRESET_COVERS[0]}
                              alt={novel.title}
                              onError={(e) => {
                                ;(e.currentTarget as HTMLImageElement).src = PRESET_COVERS[0]
                              }}
                              className="w-full h-full object-cover opacity-85"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D14] via-transparent to-transparent" />
                            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#070709]/85 border border-white/10 text-[10px] font-mono text-[#C8A24A] uppercase tracking-wider">
                              {novel.genre}
                            </span>

                            <span
                              className={`absolute top-3 right-3 px-2.5 py-1 rounded-md text-[10px] font-mono uppercase tracking-wider flex items-center gap-1 ${
                                novel.isPublished
                                  ? 'bg-[#2EE6A6]/15 border border-[#2EE6A6]/40 text-[#2EE6A6]'
                                  : 'bg-[#C8A24A]/15 border border-[#C8A24A]/40 text-[#C8A24A]'
                              }`}
                            >
                              {novel.isPublished ? <Globe size={10} /> : <Lock size={10} />}
                              <span>{novel.isPublished ? 'Published' : 'Draft'}</span>
                            </span>
                          </div>

                          <div className="p-6">
                            <div className="font-mono text-[10px] text-[#9C9384] uppercase tracking-wider mb-1">
                              {novel.authorName || novel.author?.name || 'Archivist'} •{' '}
                              {novel.source === 'AETHERIUS' ? 'Original Work' : novel.source}
                            </div>
                            <h3 className="font-display text-xl text-[#E2D9C8] mb-2 line-clamp-1">
                              {novel.title}
                            </h3>
                            <p className="font-body text-sm text-[#9C9384] line-clamp-3 leading-relaxed">
                              {novel.synopsis}
                            </p>
                          </div>
                        </div>

                        <div className="px-6 pb-6 pt-3 border-t border-white/5 space-y-3">
                          <div className="flex items-center justify-between text-xs font-mono text-[#9C9384]">
                            <span className="flex items-center gap-1.5">
                              <FileText size={12} className="text-[#C8A24A]" />
                              {novel._count?.chapters || 0} Chapters
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Eye size={12} /> {novel.views}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Heart size={12} /> {novel.likes}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-2">
                            <Link
                              to={`/novel/${novel.id}`}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#111522] border border-white/10 hover:border-[#C8A24A]/50 font-mono text-[10px] uppercase tracking-widest text-[#E2D9C8] transition-colors"
                            >
                              <BookOpen size={12} />
                              <span>Open Codex</span>
                            </Link>

                            {(isOwner || novel.source === 'AETHERIUS') && (
                              <button
                                onClick={() => {
                                  if (!isAuthenticated) {
                                    navigate('/login')
                                    return
                                  }
                                  setChapterTargetNovel(novel)
                                }}
                                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#C8A24A]/15 border border-[#C8A24A]/40 hover:bg-[#C8A24A]/25 font-mono text-[10px] uppercase tracking-widest text-[#C8A24A] transition-colors cursor-pointer"
                              >
                                <Plus size={12} />
                                <span>Add Chapter</span>
                              </button>
                            )}

                            {isOwner && (
                              <>
                                <button
                                  onClick={() => handleTogglePublish(novel)}
                                  title="Toggle Draft / Published"
                                  className="p-2.5 rounded-xl bg-[#111522] border border-white/10 text-[#9C9384] hover:text-[#E2D9C8] cursor-pointer"
                                >
                                  {novel.isPublished ? <Lock size={13} /> : <Globe size={13} />}
                                </button>
                                <button
                                  onClick={() => handleDeleteNovel(novel)}
                                  title="Delete Chronicle"
                                  className="p-2.5 rounded-xl bg-[#111522] border border-white/10 text-[#9C9384] hover:text-[#B0122A] cursor-pointer"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </>
          )}

          {activeTab === 'NEW' && (
            <div className="max-w-3xl mx-auto rounded-3xl border border-[#C8A24A]/25 bg-[#0B0D14]/95 p-6 sm:p-10 shadow-2xl">
              <div className="mb-8">
                <h2 className="font-display text-2xl sm:text-3xl text-[#E2D9C8] mb-2">
                  Inscribe a New Literary Chronicle
                </h2>
                <p className="font-body text-sm text-[#9C9384]">
                  Create a new novel in the Aetherius archive. Include your opening chapter manuscript to make it immediately readable inside the Atmospheric Sanctuary.
                </p>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-widest text-[#E2D9C8] mb-2">
                      Chronicle Title *
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. The Obsidian Reliquary"
                      className="w-full px-4 py-3 rounded-xl border border-white/15 bg-[#111522] text-[#E2D9C8] font-body text-sm focus:outline-none focus:border-[#C8A24A]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-widest text-[#E2D9C8] mb-2">
                      Literary Genre
                    </label>
                    <select
                      value={genre}
                      onChange={(e) => setGenre(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-white/15 bg-[#111522] text-[#E2D9C8] font-body text-sm focus:outline-none focus:border-[#C8A24A] cursor-pointer"
                    >
                      {GENRES.map((g) => (
                        <option key={g} value={g} className="bg-[#0B0D14] text-[#E2D9C8]">
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-widest text-[#E2D9C8] mb-2">
                    Synopsis &amp; Cosmological Premise *
                  </label>
                  <textarea
                    rows={4}
                    value={synopsis}
                    onChange={(e) => setSynopsis(e.target.value)}
                    placeholder="Describe the world, conflict, and central mystery of your work..."
                    className="w-full px-4 py-3 rounded-xl border border-white/15 bg-[#111522] text-[#E2D9C8] font-body text-sm focus:outline-none focus:border-[#C8A24A] leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-widest text-[#E2D9C8] mb-2">
                    Cover Artwork (Select Preset or Upload Custom Image)
                  </label>
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    {PRESET_COVERS.map((preset, idx) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setCoverImageUrl(preset)}
                        className={`w-16 aspect-[2/3] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                          coverImageUrl === preset
                            ? 'border-[#C8A24A] scale-105'
                            : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={preset}
                          alt={`Preset ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}

                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="px-4 py-3 rounded-xl border border-dashed border-[#C8A24A]/50 bg-[#111522] text-[#C8A24A] font-mono text-xs uppercase tracking-widest hover:bg-[#C8A24A]/10 transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      {uploading ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Upload size={14} />
                      )}
                      <span>{uploading ? 'Uploading...' : 'Upload Custom Cover'}</span>
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm uppercase tracking-wider text-[#C8A24A]">
                      Opening Chapter Manuscript
                    </span>
                    <span className="font-mono text-[11px] text-[#9C9384]">
                      {firstChapterContent.trim()
                        ? `${firstChapterContent.trim().split(/\s+/).length} words`
                        : 'Optional'}
                    </span>
                  </div>

                  <input
                    type="text"
                    value={firstChapterTitle}
                    onChange={(e) => setFirstChapterTitle(e.target.value)}
                    placeholder="Chapter Title (e.g. Chapter I: The Obsidian Gate)"
                    className="w-full px-4 py-3 rounded-xl border border-white/15 bg-[#111522] text-[#E2D9C8] font-body text-sm focus:outline-none focus:border-[#C8A24A]"
                  />

                  <textarea
                    rows={8}
                    value={firstChapterContent}
                    onChange={(e) => setFirstChapterContent(e.target.value)}
                    placeholder="Write or paste your opening chapter prose here. Separate paragraphs with a blank line for optimal pacing in the Atmospheric Reader..."
                    className="w-full px-4 py-3 rounded-xl border border-white/15 bg-[#111522] text-[#E2D9C8] font-reading text-base focus:outline-none focus:border-[#C8A24A] leading-relaxed"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-[#111522] border border-white/10">
                  <div>
                    <span className="font-mono text-xs text-[#E2D9C8] block">
                      Publish Immediately to Public Archive
                    </span>
                    <span className="font-body text-xs text-[#9C9384]">
                      When enabled, readers can discover and read this work in the Living Library.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsPublished(!isPublished)}
                    className={`px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-widest cursor-pointer ${
                      isPublished
                        ? 'bg-[#2EE6A6]/20 text-[#2EE6A6] border border-[#2EE6A6]/40'
                        : 'bg-white/5 text-[#9C9384] border border-white/10'
                    }`}
                  >
                    {isPublished ? 'Published' : 'Draft Only'}
                  </button>
                </div>

                <button
                  onClick={handleCreateNovel}
                  disabled={creating || uploading || !title.trim() || !synopsis.trim()}
                  className="w-full py-4 rounded-xl bg-[#C8A24A] text-[#070709] font-mono font-bold text-xs uppercase tracking-[0.2em] hover:bg-[#d8b45c] transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                >
                  {creating ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Inscribing Chronicle...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={15} />
                      <span>Publish Chronicle to Archive</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Add Chapter Modal */}
        {chapterTargetNovel && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
            <div className="w-full max-w-2xl rounded-3xl border border-[#C8A24A]/30 bg-[#0B0D14] p-6 sm:p-8 shadow-2xl">
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-white/10">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#C8A24A] block">
                    Adding Chapter to {chapterTargetNovel.title}
                  </span>
                  <h3 className="font-display text-xl text-[#E2D9C8]">Compose New Chapter</h3>
                </div>
                <button
                  onClick={() => setChapterTargetNovel(null)}
                  className="p-1.5 text-[#9C9384] hover:text-[#E2D9C8] cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block font-mono text-xs uppercase tracking-widest text-[#9C9384] mb-1.5">
                    Chapter Title
                  </label>
                  <input
                    type="text"
                    value={newChapterTitle}
                    onChange={(e) => setNewChapterTitle(e.target.value)}
                    placeholder="e.g. The Whispering Vaults"
                    className="w-full px-4 py-3 rounded-xl bg-[#111522] border border-white/15 text-[#E2D9C8] font-body text-sm focus:outline-none focus:border-[#C8A24A]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs uppercase tracking-widest text-[#9C9384] mb-1.5">
                    Chapter Prose Manuscript
                  </label>
                  <textarea
                    rows={10}
                    value={newChapterContent}
                    onChange={(e) => setNewChapterContent(e.target.value)}
                    placeholder="Write your chapter content here. Separate paragraphs with blank lines..."
                    className="w-full px-4 py-3 rounded-xl bg-[#111522] border border-white/15 text-[#E2D9C8] font-reading text-base focus:outline-none focus:border-[#C8A24A] leading-relaxed"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    onClick={() => setChapterTargetNovel(null)}
                    className="px-5 py-2.5 rounded-xl border border-white/10 text-[#9C9384] font-mono text-xs uppercase tracking-widest hover:text-[#E2D9C8] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddChapter}
                    disabled={savingChapter || !newChapterTitle.trim() || !newChapterContent.trim()}
                    className="px-6 py-2.5 rounded-xl bg-[#C8A24A] text-[#070709] font-mono text-xs uppercase tracking-widest font-semibold hover:bg-[#d8b45c] disabled:opacity-50 cursor-pointer flex items-center gap-2"
                  >
                    {savingChapter && <Loader2 size={14} className="animate-spin" />}
                    <span>Save Chapter</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageReveal>
  )
}
