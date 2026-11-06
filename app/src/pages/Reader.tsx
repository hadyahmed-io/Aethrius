import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { useParams, useNavigate, useSearchParams, Link } from 'react-router'
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  BookOpen,
  Volume2,
  VolumeX,
  BarChart2,
  Radio,
  List,
  Bookmark as BookmarkIcon,
  Settings2,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Check,
  X,
  Sparkles,
  Eye,
  EyeOff,
  Sliders,
} from 'lucide-react'
import { useStoryPortal } from '../components/ui/StoryPortalTransition'
import CompanionSpark from '../components/CompanionSpark'
import CompanionReadingWidget from '../components/CompanionReadingWidget'
import ArcaneButton from '../components/ArcaneButton'
import { chapterApi, bookApi, type Chapter, type BookmarkItem } from '../lib/api'
import { findFallbackChapter } from '../lib/canonicalData'
import { useAuth } from '../context/AuthContext'
import {
  ProceduralSoundscapeEngine,
  SOUNDSCAPE_PRESETS,
  type SoundscapeType,
} from '../lib/readerSoundscapes'

// ─── TYPES & SCHEMAS ──────────────────────────────────────────

type MoodType =
  | 'dark_fantasy'
  | 'cosmic_ascension'
  | 'tragic_emotion'
  | 'war_chaos'
  | 'mystery_forbidden'

interface ParagraphMetadata {
  text: string
  mood: MoodType
  intensity: number
  energy: 'descending' | 'stable' | 'ascending'
  emotion: string
  atmosphere: string
}

export type ReaderTheme = 'obsidian' | 'parchment' | 'sepia'
export type ReaderWidth = 'narrow' | 'medium' | 'wide'

// ─── THEME CONFIGURATION ──────────────────────────────────────

interface ThemeConfig {
  id: ReaderTheme
  name: string
  bg: string
  text: string
  textSecondary: string
  accent: string
  headerBg: string
  cardBg: string
  borderColor: string
  borderHover: string
  activeParaBg: string
}

const THEME_STYLES: Record<ReaderTheme, ThemeConfig> = {
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Night',
    bg: '#070709',
    text: '#E2D9C8',
    textSecondary: '#9C9384',
    accent: '#C8A24A',
    headerBg: 'rgba(11, 13, 20, 0.92)',
    cardBg: '#0B0D14',
    borderColor: 'rgba(200, 162, 74, 0.2)',
    borderHover: 'rgba(200, 162, 74, 0.45)',
    activeParaBg: 'rgba(17, 21, 34, 0.65)',
  },
  parchment: {
    id: 'parchment',
    name: 'Ancient Parchment',
    bg: '#F4EEDD',
    text: '#2A241E',
    textSecondary: '#6B5E51',
    accent: '#8C6527',
    headerBg: 'rgba(234, 226, 207, 0.94)',
    cardBg: '#EAE2CF',
    borderColor: 'rgba(140, 101, 39, 0.25)',
    borderHover: 'rgba(140, 101, 39, 0.55)',
    activeParaBg: 'rgba(224, 214, 192, 0.65)',
  },
  sepia: {
    id: 'sepia',
    name: 'Midnight Sepia',
    bg: '#181411',
    text: '#D8C5A8',
    textSecondary: '#9E8E78',
    accent: '#C8A24A',
    headerBg: 'rgba(34, 28, 24, 0.92)',
    cardBg: '#221C18',
    borderColor: 'rgba(200, 162, 74, 0.25)',
    borderHover: 'rgba(200, 162, 74, 0.5)',
    activeParaBg: 'rgba(43, 35, 29, 0.7)',
  },
}

// ─── LEXICAL PARAGRAPH MOOD ANALYZER ──────────────────────────

function analyzeParagraph(
  text: string,
  defaultMood: string = 'dark_fantasy',
  index: number = 0
): ParagraphMetadata {
  const lower = text.toLowerCase()

  const scores: Record<MoodType, number> = {
    dark_fantasy: 0,
    cosmic_ascension: 0,
    tragic_emotion: 0,
    war_chaos: 0,
    mystery_forbidden: 0,
  }

  if (
    /\b(shadow|blood|night|dark|ash|grave|corpse|vampire|gothic|fang|curse|dread|terror|stone|obsidian|iron)\b/.test(
      lower
    )
  ) {
    scores.dark_fantasy += 2
  }
  if (
    /\b(star|cosmos|celestial|infinite|void|light|astral|constellation|orbit|heaven|galaxy|sun|luminescence)\b/.test(
      lower
    )
  ) {
    scores.cosmic_ascension += 2
  }
  if (
    /\b(weep|tears|sorrow|grief|mourn|lost|alone|silence|death|farewell|broken|pain|sigh|lament)\b/.test(
      lower
    )
  ) {
    scores.tragic_emotion += 2
  }
  if (
    /\b(sword|battle|war|fire|strike|scream|rage|storm|clash|burn|flesh|thunder|blade|charge|destroy)\b/.test(
      lower
    )
  ) {
    scores.war_chaos += 2
  }
  if (
    /\b(secret|whisper|rune|ancient|forbidden|glyph|mystery|unknown|strange|dream|phantom|cipher|alchemy|mirror)\b/.test(
      lower
    )
  ) {
    scores.mystery_forbidden += 2
  }

  let dominant: MoodType = defaultMood as MoodType
  let maxScore = 0

  for (const [mood, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score
      dominant = mood as MoodType
    }
  }

  const lengthFactor = Math.min(1, text.length / 280)
  const punctuationFactor = (text.match(/[!?—…]/g) || []).length * 0.15
  const rawIntensity = Math.min(1.0, 0.35 + maxScore * 0.15 + lengthFactor * 0.3 + punctuationFactor)

  const energy: 'descending' | 'stable' | 'ascending' =
    index % 3 === 0 ? 'ascending' : index % 3 === 1 ? 'stable' : 'descending'

  const emotions: Record<MoodType, string[]> = {
    dark_fantasy: ['Grim Dread', 'Ominous Solitude', 'Blood Resolve', 'Nocturnal Chills'],
    cosmic_ascension: ['Astral Wonder', 'Starlit Awe', 'Infinite Transcendence', 'Empyrean Light'],
    tragic_emotion: ['Melancholic Longing', 'Quiet Grief', 'Sorrowful Resignation', 'Heartache'],
    war_chaos: ['Furious Momentum', 'Battle Zeal', 'Shattered Shields', 'Volcanic Rage'],
    mystery_forbidden: ['Arcane Suspense', 'Hidden Revelation', 'Whispered Enigma', 'Ancient Lore'],
  }

  const moodEmotions = emotions[dominant] || emotions.dark_fantasy
  const emotion = moodEmotions[index % moodEmotions.length]

  const atmospheres: Record<MoodType, string> = {
    dark_fantasy: 'Obsidian shadows stir beneath crypt lanterns.',
    cosmic_ascension: 'Starlight fractures along the edge of the celestial vault.',
    tragic_emotion: 'A lonely wind stirs the fallen leaves across the courtyard.',
    war_chaos: 'Sparks and ringing iron echo across smoke-veiled ramparts.',
    mystery_forbidden: 'Ancient glyphs pulse with an unearthly phosphorescence.',
  }

  return {
    text,
    mood: dominant,
    intensity: rawIntensity,
    energy,
    emotion,
    atmosphere: atmospheres[dominant],
  }
}

// ─── MAIN READER SANCTUARY COMPONENT ──────────────────────────

export default function Reader() {
  const { chapterId } = useParams<{ chapterId: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { triggerTransition } = useStoryPortal()
  const { isAuthenticated, user } = useAuth()

  // Chapter & Reading Data
  const [chapter, setChapter] = useState<Chapter | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([])

  // Reader Customization & UI State
  const [activeParaIndex, setActiveParaIndex] = useState(0)
  const [distractionFree, setDistractionFree] = useState(false)
  const [activeDrawer, setActiveDrawer] = useState<'none' | 'toc' | 'bookmarks' | 'settings'>('none')
  const [showAwakeningModal, setShowAwakeningModal] = useState(false)
  const [bookmarkNote, setBookmarkNote] = useState('')
  const [savingBookmark, setSavingBookmark] = useState(false)
  const [progressSavedToast, setProgressSavedToast] = useState(false)

  // Persisted Typography & Theme Preferences
  const [fontSize, setFontSize] = useState<number>(() => {
    const saved = Number(localStorage.getItem('aetherius-reader-fontsize'))
    return saved >= 15 && saved <= 26 ? saved : 19
  })
  const [lineHeight, setLineHeight] = useState<number>(() => {
    const saved = Number(localStorage.getItem('aetherius-reader-lineheight'))
    return saved >= 1.5 && saved <= 2.3 ? saved : 1.9
  })
  const [readerWidth, setReaderWidth] = useState<ReaderWidth>(() => {
    return (localStorage.getItem('aetherius-reader-width') as ReaderWidth) || 'medium'
  })
  const [readerTheme, setReaderTheme] = useState<ReaderTheme>(() => {
    const saved = localStorage.getItem('aetherius-reader-theme') as ReaderTheme
    return saved && THEME_STYLES[saved] ? saved : 'obsidian'
  })

  // Soundscape Engine State
  const soundscapeEngineRef = useRef<ProceduralSoundscapeEngine | null>(null)
  const [soundscapeMode, setSoundscapeMode] = useState<SoundscapeType>('silent_parchment')
  const [soundscapeVolume, setSoundscapeVolume] = useState<number>(0.4)
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(true)

  const paragraphRefs = useRef<(HTMLDivElement | null)[]>([])
  const currentTheme = THEME_STYLES[readerTheme] || THEME_STYLES.obsidian

  // Initialize Soundscape Engine
  useEffect(() => {
    const engine = new ProceduralSoundscapeEngine()
    soundscapeEngineRef.current = engine
    setSoundscapeMode(engine.getMode())
    setSoundscapeVolume(engine.getVolume())
    setIsAudioMuted(!engine.isSoundActive())

    return () => {
      engine.destroy()
      soundscapeEngineRef.current = null
    }
  }, [])

  // Load Chapter Data
  useEffect(() => {
    let active = true
    async function fetchChapter() {
      if (!chapterId) return
      setLoading(true)
      setError(null)
      const res = await chapterApi.getById(chapterId)
      if (!active) return

      let data = res.data
      if (res.error || !data) {
        data = findFallbackChapter(chapterId) || null
      }

      if (!data) {
        setError(res.error || 'Could not load this chapter from the archive.')
        setLoading(false)
        return
      }

      setChapter(data)
      setBookmarks(data.chapterBookmarks || [])

      const paramPara = searchParams.get('para')
      if (paramPara !== null && !Number.isNaN(Number(paramPara))) {
        setActiveParaIndex(Math.max(0, Number(paramPara)))
      } else if (data.userProgress && data.userProgress.chapterId === data.id) {
        setActiveParaIndex(Math.max(0, data.userProgress.paragraphIndex || 0))
      } else {
        setActiveParaIndex(0)
      }
      setLoading(false)
    }

    fetchChapter()
    return () => {
      active = false
    }
  }, [chapterId, searchParams])

  // Parse paragraphs with mood metadata
  const paragraphs: ParagraphMetadata[] = useMemo(() => {
    if (!chapter?.content) return []
    const rawParagraphs = chapter.content
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0)

    return rawParagraphs.map((text, idx) =>
      analyzeParagraph(text, chapter.mood || 'dark_fantasy', idx)
    )
  }, [chapter?.content, chapter?.mood])

  const activePara = paragraphs[activeParaIndex] || {
    text: '',
    mood: 'dark_fantasy' as MoodType,
    intensity: 0.5,
    energy: 'stable',
    emotion: 'Quiet Reading',
    atmosphere: 'Ancient parchment turns in silent halls.',
  }

  // Scroll to active paragraph when loaded
  useEffect(() => {
    if (!loading && paragraphRefs.current[activeParaIndex]) {
      const timer = setTimeout(() => {
        const el = paragraphRefs.current[activeParaIndex]
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
      }, 250)
      return () => clearTimeout(timer)
    }
  }, [loading, chapter?.id])

  // Preference Handlers
  const updateFontSize = (size: number) => {
    const clamped = Math.min(26, Math.max(15, size))
    setFontSize(clamped)
    localStorage.setItem('aetherius-reader-fontsize', String(clamped))
  }

  const updateLineHeight = (lh: number) => {
    setLineHeight(lh)
    localStorage.setItem('aetherius-reader-lineheight', String(lh))
  }

  const updateReaderWidth = (w: ReaderWidth) => {
    setReaderWidth(w)
    localStorage.setItem('aetherius-reader-width', w)
  }

  const updateReaderTheme = (t: ReaderTheme) => {
    setReaderTheme(t)
    localStorage.setItem('aetherius-reader-theme', t)
  }

  // Soundscape Handlers
  const handleSelectSoundscape = (mode: SoundscapeType) => {
    setSoundscapeMode(mode)
    soundscapeEngineRef.current?.setMode(mode)
    setIsAudioMuted(mode === 'silent_parchment')
  }

  const handleToggleAudioMute = () => {
    if (!soundscapeEngineRef.current) return
    if (soundscapeMode === 'silent_parchment') {
      handleSelectSoundscape('ancient_library')
      return
    }
    const nextMuted = !isAudioMuted
    setIsAudioMuted(nextMuted)
    soundscapeEngineRef.current.setMute(nextMuted)
  }

  const handleVolumeChange = (vol: number) => {
    setSoundscapeVolume(vol)
    soundscapeEngineRef.current?.setVolume(vol)
  }

  // Progress Persistence
  const persistReadingProgress = useCallback(
    async (paraIdx: number, showFeedback = false) => {
      if (!chapter || paragraphs.length === 0) return
      const novelId = chapter.novelId
      const currentChapterId = chapter.id
      const percent = Math.min(100, Math.round(((paraIdx + 1) / paragraphs.length) * 100))

      localStorage.setItem(
        `aetherius-progress-${novelId}`,
        JSON.stringify({
          novelId,
          chapterId: currentChapterId,
          paragraphIndex: paraIdx,
          scrollPercentage: percent,
          updatedAt: new Date().toISOString(),
        })
      )

      if (isAuthenticated) {
        try {
          await bookApi.saveProgress({
            novelId,
            chapterId: currentChapterId,
            paragraphIndex: paraIdx,
            scrollPercentage: percent,
          })
          if (showFeedback) {
            setProgressSavedToast(true)
            window.setTimeout(() => setProgressSavedToast(false), 2400)
          }
        } catch {
          // silently keep local progress
        }
      }
    },
    [chapter, paragraphs.length, isAuthenticated]
  )

  // IntersectionObserver to auto-update active paragraph and persist position
  useEffect(() => {
    if (loading || paragraphs.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const indexStr = entry.target.getAttribute('data-para-index')
            if (indexStr !== null) {
              const idx = parseInt(indexStr, 10)
              if (!isNaN(idx) && idx !== activeParaIndex) {
                setActiveParaIndex(idx)
                persistReadingProgress(idx, false)
              }
            }
          }
        })
      },
      {
        rootMargin: '-30% 0px -50% 0px',
        threshold: 0.1,
      }
    )

    paragraphRefs.current.forEach((el) => {
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [loading, paragraphs.length, activeParaIndex, persistReadingProgress])

  // Keyboard Shortcuts: [D] Distraction-Free, [T] Cycle Theme, [M] Mute Sound, [Esc] Exit Distraction
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return

      if (e.key === 'Escape' && distractionFree) {
        setDistractionFree(false)
      } else if (e.key === 'd' || e.key === 'D') {
        setDistractionFree((prev) => !prev)
      } else if (e.key === 't' || e.key === 'T') {
        const themes: ReaderTheme[] = ['obsidian', 'parchment', 'sepia']
        const nextTheme = themes[(themes.indexOf(readerTheme) + 1) % themes.length]
        updateReaderTheme(nextTheme)
      } else if (e.key === 'm' || e.key === 'M') {
        handleToggleAudioMute()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [distractionFree, readerTheme, isAudioMuted, soundscapeMode])

  // Bookmark Management — Instant Optimistic Toggle & Glowing Illumination
  const handleToggleBookmark = async (paraIdx: number, forceAdd = false) => {
    if (!chapter) return
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    const existingBookmark = bookmarks.find(
      (b) => b.chapterId === chapter.id && b.paragraphIndex === paraIdx
    )

    if (existingBookmark && !forceAdd) {
      // 1. Instant Optimistic Removal (No delay, no duplicate)
      setBookmarks((prev) => prev.filter((b) => b.id !== existingBookmark.id))
      try {
        await bookApi.deleteBookmark(existingBookmark.id)
      } catch (err) {
        console.error('Failed to remove bookmark:', err)
        setBookmarks((prev) => [existingBookmark, ...prev])
      }
    } else {
      // 2. Instant Optimistic Addition
      const targetPara = paragraphs[paraIdx] || activePara
      const noteText =
        bookmarkNote.trim() || `Chapter ${chapter.chapterNumber}, Paragraph ${paraIdx + 1}`
      const tempId = `temp-${Date.now()}-${paraIdx}`
      const tempBookmark: BookmarkItem = {
        id: tempId,
        userId: user?.id || 'seeker',
        novelId: chapter.novelId,
        chapterId: chapter.id,
        paragraphIndex: paraIdx,
        note: noteText,
        excerpt: targetPara.text.slice(0, 140) + (targetPara.text.length > 140 ? '...' : ''),
        createdAt: new Date().toISOString(),
      }

      setBookmarks((prev) => [tempBookmark, ...prev.filter((b) => b.id !== existingBookmark?.id)])
      setBookmarkNote('')
      setProgressSavedToast(true)
      window.setTimeout(() => setProgressSavedToast(false), 2000)

      try {
        if (existingBookmark) {
          await bookApi.deleteBookmark(existingBookmark.id).catch(() => {})
        }
        const res = await bookApi.createBookmark({
          novelId: chapter.novelId,
          chapterId: chapter.id,
          paragraphIndex: paraIdx,
          note: noteText,
          excerpt: tempBookmark.excerpt || undefined,
        })
        if (res.data?.bookmark) {
          setBookmarks((prev) =>
            prev.map((b) => (b.id === tempId ? res.data!.bookmark : b))
          )
        }
      } catch (err) {
        console.error('Failed to save bookmark:', err)
        setBookmarks((prev) => prev.filter((b) => b.id !== tempId))
      }
    }
  }

  const handleDeleteBookmark = async (bookmarkId: string) => {
    // Instant optimistic deletion
    const toRemove = bookmarks.find((b) => b.id === bookmarkId)
    setBookmarks((prev) => prev.filter((b) => b.id !== bookmarkId))
    try {
      await bookApi.deleteBookmark(bookmarkId)
    } catch {
      if (toRemove) setBookmarks((prev) => [toRemove, ...prev])
    }
  }

  // Layout Width Classes
  const maxWidthClass =
    readerWidth === 'narrow'
      ? 'max-w-[620px]'
      : readerWidth === 'wide'
        ? 'max-w-[900px]'
        : 'max-w-[740px]'

  const progressPercent =
    paragraphs.length > 0
      ? Math.min(100, Math.round(((activeParaIndex + 1) / paragraphs.length) * 100))
      : 0

  if (loading) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center transition-colors duration-500"
        style={{ backgroundColor: currentTheme.bg, color: currentTheme.text }}
      >
        <div
          className="w-12 h-12 rounded-full border-2 border-t-transparent animate-spin mb-4"
          style={{ borderColor: `${currentTheme.accent}30`, borderTopColor: currentTheme.accent }}
        />
        <span className="font-mono text-xs uppercase tracking-widest text-[#C8A24A]">
          Unrolling Archived Codex...
        </span>
      </div>
    )
  }

  if (error || !chapter) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-6 text-center transition-colors duration-500"
        style={{ backgroundColor: currentTheme.bg, color: currentTheme.text }}
      >
        <div
          className="w-16 h-16 rounded-full border flex items-center justify-center mb-6"
          style={{ borderColor: `${currentTheme.accent}40`, backgroundColor: `${currentTheme.accent}10` }}
        >
          <BookOpen size={24} style={{ color: currentTheme.accent }} />
        </div>
        <h2 className="font-display text-2xl mb-2">Chronicle Not Found</h2>
        <p className="font-body text-sm max-w-md mb-6" style={{ color: currentTheme.textSecondary }}>
          {error || 'The requested parchment could not be located in the archive.'}
        </p>
        <Link
          to="/library"
          className="px-6 py-2.5 rounded-xl border text-xs font-mono uppercase tracking-widest transition-all"
          style={{
            borderColor: `${currentTheme.accent}40`,
            backgroundColor: `${currentTheme.accent}15`,
            color: currentTheme.accent,
          }}
        >
          Return to Archive
        </Link>
      </div>
    )
  }

  const novelId = chapter.novelId
  const novelTitle = chapter.novel?.title || 'Archival Chronicle'
  const allChapters = chapter.novel?.chapters || []
  const prevChapterId = chapter.prevChapterId
  const nextChapterId = chapter.nextChapterId

  return (
    <div
      className="min-h-screen relative selection:bg-[#C8A24A]/30 transition-colors duration-500"
      style={{
        backgroundColor: currentTheme.bg,
        color: currentTheme.text,
      }}
    >
      {/* Top Reading Progress Bar */}
      {!distractionFree && (
        <div
          className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] transition-all duration-300"
          style={{
            width: `${progressPercent}%`,
            background: `linear-gradient(90deg, ${currentTheme.accent}, #2EE6A6)`,
          }}
        />
      )}

      {/* Living Companion Reading Widget */}
      <CompanionReadingWidget
        progressPercent={progressPercent}
        novelTitle={novelTitle}
        chapterTitle={chapter.title}
        onOpenAwakening={() => setShowAwakeningModal(true)}
      />

      {/* Optional Companion Awakening Ritual Modal */}
      {showAwakeningModal && (
        <CompanionSpark onClose={() => setShowAwakeningModal(false)} />
      )}

      {/* Saved Progress Toast */}
      {progressSavedToast && (
        <div
          className="fixed bottom-6 right-6 z-[70] flex items-center gap-2 px-4 py-2.5 rounded-xl border font-mono text-xs shadow-2xl backdrop-blur-md"
          style={{
            backgroundColor: currentTheme.cardBg,
            borderColor: '#2EE6A6',
            color: '#2EE6A6',
          }}
        >
          <Check size={14} />
          <span>Reading coordinate saved in archive</span>
        </div>
      )}

      {/* ─── DISTRACTION-FREE FLOATING RESTORE PILL ─── */}
      {distractionFree && (
        <div className="fixed top-5 right-6 z-50 flex items-center gap-2">
          <button
            onClick={() => setDistractionFree(false)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-mono tracking-wider backdrop-blur-md transition-all shadow-xl cursor-pointer hover:scale-105"
            style={{
              backgroundColor: currentTheme.headerBg,
              borderColor: currentTheme.borderColor,
              color: currentTheme.accent,
            }}
            title="Restore Navigation Chrome [ESC / D]"
          >
            <Eye size={13} />
            <span>Exit Distraction-Free [ESC]</span>
          </button>
        </div>
      )}

      {/* ─── TOP CONTROL BAR ─── */}
      {!distractionFree && (
        <header
          className="fixed top-0 left-0 right-0 h-16 backdrop-blur-xl border-b flex items-center justify-between px-4 sm:px-8 z-50 transition-colors duration-500"
          style={{
            backgroundColor: currentTheme.headerBg,
            borderColor: currentTheme.borderColor,
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to={`/novel/${novelId}`}
              className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest transition-colors shrink-0 hover:opacity-100"
              style={{ color: currentTheme.textSecondary }}
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">Codex</span>
            </Link>

            <span className="opacity-20">|</span>

            <div className="truncate">
              <span className="font-display text-xs sm:text-sm font-semibold truncate block">
                {novelTitle}
              </span>
              <span
                className="font-mono text-[10px] block truncate"
                style={{ color: currentTheme.accent }}
              >
                Ch. {chapter.chapterNumber}: {chapter.title} ({progressPercent}%)
              </span>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Theme Fast Cycle Button */}
            <button
              onClick={() => {
                const themes: ReaderTheme[] = ['obsidian', 'parchment', 'sepia']
                const nextTheme = themes[(themes.indexOf(readerTheme) + 1) % themes.length]
                updateReaderTheme(nextTheme)
              }}
              title={`Switch Theme (Current: ${currentTheme.name}) [T]`}
              className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full border font-mono text-[10px] uppercase tracking-wider transition-all cursor-pointer"
              style={{
                borderColor: currentTheme.borderColor,
                backgroundColor: `${currentTheme.accent}12`,
                color: currentTheme.accent,
              }}
            >
              {currentTheme.name}
            </button>

            {/* Table of Contents */}
            <button
              onClick={() => setActiveDrawer(activeDrawer === 'toc' ? 'none' : 'toc')}
              title="Table of Contents"
              className="p-2 rounded-xl border transition-all cursor-pointer"
              style={{
                borderColor: activeDrawer === 'toc' ? currentTheme.accent : currentTheme.borderColor,
                backgroundColor: activeDrawer === 'toc' ? `${currentTheme.accent}20` : 'transparent',
                color: activeDrawer === 'toc' ? currentTheme.accent : currentTheme.textSecondary,
              }}
            >
              <List size={15} />
            </button>

            {/* Bookmarks */}
            <button
              onClick={() => setActiveDrawer(activeDrawer === 'bookmarks' ? 'none' : 'bookmarks')}
              title="Bookmarks & Notes"
              className="p-2 rounded-xl border transition-all cursor-pointer relative"
              style={{
                borderColor:
                  activeDrawer === 'bookmarks' ? currentTheme.accent : currentTheme.borderColor,
                backgroundColor:
                  activeDrawer === 'bookmarks' ? `${currentTheme.accent}20` : 'transparent',
                color:
                  activeDrawer === 'bookmarks' ? currentTheme.accent : currentTheme.textSecondary,
              }}
            >
              <BookmarkIcon size={15} />
              {bookmarks.length > 0 && (
                <span
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full font-mono text-[9px] font-bold flex items-center justify-center text-black"
                  style={{ backgroundColor: currentTheme.accent }}
                >
                  {bookmarks.length}
                </span>
              )}
            </button>

            {/* Soundscape Quick Toggle */}
            <button
              onClick={handleToggleAudioMute}
              title={
                !isAudioMuted && soundscapeMode !== 'silent_parchment'
                  ? `Mute ${soundscapeMode.replace('_', ' ')}`
                  : 'Enable Ambient Soundscape [M]'
              }
              className="p-2 rounded-xl border transition-all cursor-pointer"
              style={{
                borderColor: !isAudioMuted ? '#2EE6A6' : currentTheme.borderColor,
                backgroundColor: !isAudioMuted ? 'rgba(46, 230, 166, 0.15)' : 'transparent',
                color: !isAudioMuted ? '#2EE6A6' : currentTheme.textSecondary,
              }}
            >
              {!isAudioMuted ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>

            {/* Distraction-Free Toggle */}
            <button
              onClick={() => setDistractionFree(true)}
              title="Distraction-Free Mode [D]"
              className="p-2 rounded-xl border transition-all cursor-pointer"
              style={{
                borderColor: currentTheme.borderColor,
                color: currentTheme.textSecondary,
              }}
            >
              <EyeOff size={15} />
            </button>

            {/* Settings Drawer */}
            <button
              onClick={() => setActiveDrawer(activeDrawer === 'settings' ? 'none' : 'settings')}
              title="Sanctuary Typography & Ambience"
              className="p-2 rounded-xl border transition-all cursor-pointer"
              style={{
                borderColor:
                  activeDrawer === 'settings' ? currentTheme.accent : currentTheme.borderColor,
                backgroundColor:
                  activeDrawer === 'settings' ? `${currentTheme.accent}20` : 'transparent',
                color:
                  activeDrawer === 'settings' ? currentTheme.accent : currentTheme.textSecondary,
              }}
            >
              <Settings2 size={15} />
            </button>
          </div>
        </header>
      )}

      {/* ─── SLIDE-OVER DRAWERS ─── */}
      {activeDrawer !== 'none' && (
        <div className="fixed inset-0 z-[55] flex justify-end bg-black/60 backdrop-blur-sm">
          <div
            className="w-full max-w-md border-l h-full pt-20 pb-8 px-6 overflow-y-auto flex flex-col justify-between shadow-2xl transition-colors duration-500"
            style={{
              backgroundColor: currentTheme.cardBg,
              borderColor: currentTheme.borderColor,
              color: currentTheme.text,
            }}
          >
            <div>
              <div
                className="flex items-center justify-between pb-4 mb-6 border-b"
                style={{ borderColor: currentTheme.borderColor }}
              >
                <h3 className="font-display text-lg uppercase tracking-wider">
                  {activeDrawer === 'toc'
                    ? 'Table of Chronicles'
                    : activeDrawer === 'bookmarks'
                      ? 'Sanctum Bookmarks'
                      : 'Reading Sanctuary Settings'}
                </h3>
                <button
                  onClick={() => setActiveDrawer('none')}
                  className="p-1.5 rounded-lg opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Drawer: Table of Contents */}
              {activeDrawer === 'toc' && (
                <div className="space-y-2">
                  {allChapters.map((ch) => {
                    const isCurrent = ch.id === chapter.id
                    return (
                      <button
                        key={ch.id}
                        onClick={() => {
                          setActiveDrawer('none')
                          if (!isCurrent) {
                            triggerTransition(() => navigate(`/read/${ch.id}`))
                          }
                        }}
                        className="w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between group cursor-pointer"
                        style={{
                          borderColor: isCurrent ? currentTheme.accent : currentTheme.borderColor,
                          backgroundColor: isCurrent ? `${currentTheme.accent}15` : 'transparent',
                        }}
                      >
                        <div className="truncate pr-2">
                          <span
                            className="font-mono text-[10px] block uppercase tracking-wider"
                            style={{ color: currentTheme.accent }}
                          >
                            Chapter {ch.chapterNumber}
                          </span>
                          <span
                            className={`font-display text-sm truncate block ${
                              isCurrent ? 'font-semibold' : ''
                            }`}
                          >
                            {ch.title}
                          </span>
                        </div>
                        {isCurrent && (
                          <span
                            className="text-[10px] font-mono px-2 py-0.5 rounded uppercase"
                            style={{
                              backgroundColor: `${currentTheme.accent}20`,
                              color: currentTheme.accent,
                            }}
                          >
                            Reading
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              )}

              {/* Drawer: Bookmarks */}
              {activeDrawer === 'bookmarks' && (
                <div className="space-y-4">
                  <div
                    className="p-4 rounded-2xl border space-y-3"
                    style={{
                      borderColor: currentTheme.borderColor,
                      backgroundColor: `${currentTheme.accent}08`,
                    }}
                  >
                    <span
                      className="font-mono text-xs uppercase tracking-wider block"
                      style={{ color: currentTheme.accent }}
                    >
                      Archive Note at Paragraph {activeParaIndex + 1}
                    </span>
                    <textarea
                      value={bookmarkNote}
                      onChange={(e) => setBookmarkNote(e.target.value)}
                      placeholder="Record an archival insight, reflection, or marginalia..."
                      rows={2}
                      className="w-full p-2.5 rounded-xl border bg-black/20 font-body text-xs focus:outline-none resize-none"
                      style={{ borderColor: currentTheme.borderColor, color: currentTheme.text }}
                    />
                    <button
                      onClick={() => handleToggleBookmark(activeParaIndex, true)}
                      disabled={savingBookmark}
                      className="w-full py-2 rounded-xl font-mono text-xs uppercase tracking-widest font-semibold transition-all cursor-pointer"
                      style={{
                        backgroundColor: currentTheme.accent,
                        color: readerTheme === 'parchment' ? '#FFFFFF' : '#070709',
                      }}
                    >
                      {savingBookmark ? 'Sealing...' : 'Seal Bookmark'}
                    </button>
                  </div>

                  <div className="space-y-2 mt-4">
                    {bookmarks.length === 0 ? (
                      <p
                        className="font-mono text-xs text-center py-8"
                        style={{ color: currentTheme.textSecondary }}
                      >
                        No bookmarks recorded in this chapter yet.
                      </p>
                    ) : (
                      bookmarks.map((b) => (
                        <div
                          key={b.id}
                          className="p-3 rounded-xl border flex flex-col gap-1.5 group"
                          style={{ borderColor: currentTheme.borderColor }}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className="font-mono text-[10px] uppercase tracking-wider"
                              style={{ color: currentTheme.accent }}
                            >
                              Paragraph {b.paragraphIndex + 1}
                            </span>
                            <button
                              onClick={() => handleDeleteBookmark(b.id)}
                              className="opacity-40 hover:opacity-100 hover:text-red-400 p-1 cursor-pointer"
                              title="Delete bookmark"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                          {b.note && <p className="font-body text-xs italic">"{b.note}"</p>}
                          {b.excerpt && (
                            <p
                              className="font-reading text-[11px] line-clamp-2"
                              style={{ color: currentTheme.textSecondary }}
                            >
                              {b.excerpt}
                            </p>
                          )}
                          <button
                            onClick={() => {
                              setActiveDrawer('none')
                              setActiveParaIndex(b.paragraphIndex)
                              paragraphRefs.current[b.paragraphIndex]?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'center',
                              })
                            }}
                            className="text-left font-mono text-[10px] underline mt-1 cursor-pointer"
                            style={{ color: currentTheme.accent }}
                          >
                            Jump to passage →
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Drawer: Settings & Audio Soundscapes */}
              {activeDrawer === 'settings' && (
                <div className="space-y-6">
                  {/* Sanctuary Theme */}
                  <div>
                    <span
                      className="block font-mono text-xs uppercase tracking-wider mb-2"
                      style={{ color: currentTheme.textSecondary }}
                    >
                      Reading Surface Theme
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {(Object.keys(THEME_STYLES) as ReaderTheme[]).map((themeKey) => {
                        const t = THEME_STYLES[themeKey]
                        const isSelected = readerTheme === themeKey
                        return (
                          <button
                            key={themeKey}
                            onClick={() => updateReaderTheme(themeKey)}
                            className="py-2.5 px-2 rounded-xl border font-mono text-xs cursor-pointer flex flex-col items-center gap-1 transition-all"
                            style={{
                              borderColor: isSelected ? currentTheme.accent : currentTheme.borderColor,
                              backgroundColor: isSelected ? `${currentTheme.accent}20` : 'transparent',
                              color: isSelected ? currentTheme.accent : currentTheme.textSecondary,
                            }}
                          >
                            <span className="font-semibold">{t.name.split(' ')[1] || t.name}</span>
                            <span className="text-[9px] opacity-75">{t.name.split(' ')[0]}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Typography Font Size */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className="font-mono text-xs uppercase tracking-wider"
                        style={{ color: currentTheme.textSecondary }}
                      >
                        Font Size
                      </span>
                      <span className="font-mono text-xs" style={{ color: currentTheme.accent }}>
                        {fontSize}px
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => updateFontSize(fontSize - 1)}
                        className="w-8 h-8 rounded-lg border font-mono text-sm flex items-center justify-center cursor-pointer"
                        style={{ borderColor: currentTheme.borderColor }}
                      >
                        A-
                      </button>
                      <input
                        type="range"
                        min={15}
                        max={26}
                        value={fontSize}
                        onChange={(e) => updateFontSize(Number(e.target.value))}
                        className="flex-1 accent-[#C8A24A]"
                      />
                      <button
                        onClick={() => updateFontSize(fontSize + 1)}
                        className="w-8 h-8 rounded-lg border font-mono text-sm flex items-center justify-center cursor-pointer"
                        style={{ borderColor: currentTheme.borderColor }}
                      >
                        A+
                      </button>
                    </div>
                  </div>

                  {/* Sanctuary Line Height */}
                  <div>
                    <span
                      className="block font-mono text-xs uppercase tracking-wider mb-2"
                      style={{ color: currentTheme.textSecondary }}
                    >
                      Line Spacing
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: 'Compact', val: 1.6 },
                        { label: 'Natural', val: 1.9 },
                        { label: 'Expanse', val: 2.2 },
                      ].map((item) => (
                        <button
                          key={item.label}
                          onClick={() => updateLineHeight(item.val)}
                          className="py-2 rounded-lg border font-mono text-xs cursor-pointer"
                          style={{
                            borderColor:
                              lineHeight === item.val
                                ? currentTheme.accent
                                : currentTheme.borderColor,
                            backgroundColor:
                              lineHeight === item.val
                                ? `${currentTheme.accent}20`
                                : 'transparent',
                            color:
                              lineHeight === item.val
                                ? currentTheme.accent
                                : currentTheme.textSecondary,
                          }}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Reading Column Width */}
                  <div>
                    <span
                      className="block font-mono text-xs uppercase tracking-wider mb-2"
                      style={{ color: currentTheme.textSecondary }}
                    >
                      Reading Column Width
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {(['narrow', 'medium', 'wide'] as ReaderWidth[]).map((w) => (
                        <button
                          key={w}
                          onClick={() => updateReaderWidth(w)}
                          className="py-2 rounded-lg border font-mono text-xs capitalize cursor-pointer"
                          style={{
                            borderColor:
                              readerWidth === w ? currentTheme.accent : currentTheme.borderColor,
                            backgroundColor:
                              readerWidth === w ? `${currentTheme.accent}20` : 'transparent',
                            color:
                              readerWidth === w ? currentTheme.accent : currentTheme.textSecondary,
                          }}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Procedural Soundscape Selector */}
                  <div
                    className="pt-4 border-t space-y-3"
                    style={{ borderColor: currentTheme.borderColor }}
                  >
                    <span
                      className="block font-mono text-xs uppercase tracking-wider"
                      style={{ color: currentTheme.textSecondary }}
                    >
                      Procedural Soundscapes (100% Local Web Audio)
                    </span>

                    <div className="space-y-2">
                      {SOUNDSCAPE_PRESETS.map((preset) => {
                        const isSelected = soundscapeMode === preset.id
                        return (
                          <button
                            key={preset.id}
                            onClick={() => handleSelectSoundscape(preset.id)}
                            className="w-full text-left p-3 rounded-xl border flex items-center justify-between group cursor-pointer transition-all"
                            style={{
                              borderColor: isSelected
                                ? currentTheme.accent
                                : currentTheme.borderColor,
                              backgroundColor: isSelected
                                ? `${currentTheme.accent}15`
                                : 'transparent',
                            }}
                          >
                            <div>
                              <span className="font-display text-xs font-semibold block">
                                {preset.name}
                              </span>
                              <span
                                className="font-mono text-[10px] block opacity-75"
                                style={{ color: currentTheme.textSecondary }}
                              >
                                {preset.subtitle}
                              </span>
                            </div>
                            {isSelected && (
                              <span
                                className="w-2 h-2 rounded-full animate-ping"
                                style={{ backgroundColor: currentTheme.accent }}
                              />
                            )}
                          </button>
                        )
                      })}
                    </div>

                    {/* Volume Slider */}
                    {soundscapeMode !== 'silent_parchment' && (
                      <div className="pt-2">
                        <div className="flex items-center justify-between font-mono text-[11px] mb-1">
                          <span style={{ color: currentTheme.textSecondary }}>Soundscape Volume</span>
                          <span style={{ color: currentTheme.accent }}>
                            {Math.round(soundscapeVolume * 100)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.01}
                          value={soundscapeVolume}
                          onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                          className="w-full accent-[#C8A24A]"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div
              className="pt-4 border-t flex items-center justify-between"
              style={{ borderColor: currentTheme.borderColor }}
            >
              <button
                onClick={() => persistReadingProgress(activeParaIndex, true)}
                className="w-full py-2.5 rounded-xl border font-mono text-xs uppercase tracking-widest font-semibold transition-colors cursor-pointer"
                style={{
                  borderColor: '#2EE6A6',
                  backgroundColor: 'rgba(46, 230, 166, 0.12)',
                  color: '#2EE6A6',
                }}
              >
                Save Reading Progress Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MAIN READER SANCTUARY CONTENT ─── */}
      <main
        className={`${maxWidthClass} mx-auto px-5 sm:px-8 pt-28 pb-32 relative z-10 transition-all duration-300`}
      >
        {/* Book Header */}
        <div
          className="text-center mb-16 pb-10 border-b"
          style={{ borderColor: currentTheme.borderColor }}
        >
          <Link
            to={`/novel/${novelId}`}
            className="font-mono text-xs uppercase tracking-[0.25em] mb-3 inline-block hover:underline"
            style={{ color: currentTheme.accent }}
          >
            {novelTitle} — Chapter {chapter.chapterNumber}
          </Link>
          <h1 className="font-display text-3xl sm:text-5xl tracking-wide leading-tight mt-2">
            {chapter.title}
          </h1>
          <div
            className="flex items-center justify-center gap-4 mt-4 font-mono text-[11px]"
            style={{ color: currentTheme.textSecondary }}
          >
            <span>
              {chapter.novel?.authorName || chapter.novel?.author?.name || 'Archival Edition'}
            </span>
            {chapter.wordCount ? <span>• {chapter.wordCount.toLocaleString()} words</span> : null}
          </div>
        </div>

        {/* Paragraphs Article */}
        <article
          className="font-reading space-y-8 tracking-wide"
          style={{
            fontSize: `${fontSize}px`,
            lineHeight: lineHeight,
          }}
        >
          {paragraphs.map((para, i) => {
            const isActive = activeParaIndex === i
            const isBookmarked = bookmarks.some(
              (b) => b.chapterId === chapter.id && b.paragraphIndex === i
            )

            return (
              <div
                key={i}
                data-para-index={i}
                ref={(el) => {
                  paragraphRefs.current[i] = el
                }}
                onClick={() => setActiveParaIndex(i)}
                className={`group relative rounded-xl py-3 px-4 sm:px-6 transition-all duration-500 border-l-2 cursor-pointer ${
                  isActive
                    ? 'border-l-current shadow-lg'
                    : 'border-l-transparent hover:border-l-opacity-40'
                }`}
                style={{
                  backgroundColor: isActive ? currentTheme.activeParaBg : 'transparent',
                  borderLeftColor: isActive ? currentTheme.accent : 'transparent',
                }}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleToggleBookmark(i)
                  }}
                  title={isBookmarked ? 'Remove bookmark' : 'Bookmark this passage'}
                  className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer z-10 ${
                    isBookmarked
                      ? 'opacity-100 scale-110 drop-shadow-[0_0_12px_rgba(200,162,74,0.95)] bg-[#C8A24A]/25 text-[#C8A24A] border border-[#C8A24A]/60'
                      : 'opacity-0 group-hover:opacity-100 scale-100 hover:scale-125 hover:drop-shadow-[0_0_14px_rgba(200,162,74,0.95)] hover:bg-[#C8A24A]/25 hover:text-[#C8A24A] text-[#E2D9C8]/60 border border-transparent hover:border-[#C8A24A]/50'
                  }`}
                  style={{ color: isBookmarked ? currentTheme.accent : undefined }}
                >
                  <BookmarkIcon
                    size={16}
                    className={`transition-all duration-300 ${
                      isBookmarked
                        ? 'fill-current drop-shadow-[0_0_8px_rgba(200,162,74,0.9)] text-[#C8A24A]'
                        : 'hover:fill-current hover:text-[#C8A24A]'
                    }`}
                  />
                </button>

                <p className="pr-4 whitespace-pre-line">
                  {i === 0 && para.text.length > 1 ? (
                    <>
                      <span
                        className="font-display text-4xl sm:text-5xl mr-3 float-left select-none leading-none pt-1"
                        style={{ color: currentTheme.accent }}
                      >
                        {para.text.charAt(0)}
                      </span>
                      {para.text.substring(1)}
                    </>
                  ) : (
                    para.text
                  )}
                </p>
              </div>
            )
          })}
        </article>

        {/* Chapter Navigation Footer */}
        <div
          className="mt-20 pt-10 border-t flex flex-col sm:flex-row items-center justify-between gap-4"
          style={{ borderColor: currentTheme.borderColor }}
        >
          {prevChapterId ? (
            <button
              onClick={() => {
                triggerTransition(() => navigate(`/read/${prevChapterId}`))
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border font-mono text-xs uppercase tracking-widest transition-all cursor-pointer"
              style={{
                borderColor: currentTheme.borderColor,
                backgroundColor: currentTheme.cardBg,
                color: currentTheme.text,
              }}
            >
              <ChevronLeft size={15} />
              <span>Previous Chapter</span>
            </button>
          ) : (
            <Link
              to={`/novel/${novelId}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border font-mono text-xs uppercase tracking-widest transition-all"
              style={{
                borderColor: currentTheme.borderColor,
                color: currentTheme.textSecondary,
              }}
            >
              <ArrowLeft size={14} />
              <span>Return to Book Overview</span>
            </Link>
          )}

          <button
            onClick={() => setActiveDrawer('toc')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border font-mono text-xs uppercase tracking-widest cursor-pointer"
            style={{
              borderColor: currentTheme.borderColor,
              backgroundColor: currentTheme.cardBg,
              color: currentTheme.textSecondary,
            }}
          >
            <BookOpen size={14} />
            <span>
              Chapter {chapter.chapterNumber} of {Math.max(1, allChapters.length)}
            </span>
          </button>

          {nextChapterId ? (
            <button
              onClick={() => {
                persistReadingProgress(paragraphs.length - 1, false)
                triggerTransition(() => navigate(`/read/${nextChapterId}`))
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-mono text-xs uppercase tracking-widest font-semibold transition-all cursor-pointer shadow-lg"
              style={{
                backgroundColor: currentTheme.accent,
                color: readerTheme === 'parchment' ? '#FFFFFF' : '#070709',
              }}
            >
              <span>Next Chapter</span>
              <ChevronRight size={15} />
            </button>
          ) : (
            <Link
              to={`/novel/${novelId}`}
              onClick={() => persistReadingProgress(paragraphs.length - 1, false)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border font-mono text-xs uppercase tracking-widest font-semibold transition-all"
              style={{
                borderColor: '#2EE6A6',
                backgroundColor: 'rgba(46, 230, 166, 0.15)',
                color: '#2EE6A6',
              }}
            >
              <Sparkles size={14} />
              <span>Complete Chronicle</span>
            </Link>
          )}
        </div>
      </main>
    </div>
  )
}
