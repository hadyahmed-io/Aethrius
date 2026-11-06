import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { Sparkles, ChevronUp, ChevronDown, Feather } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { companionApi, type Companion } from '../lib/api'

interface CompanionReadingWidgetProps {
  progressPercent: number
  novelTitle?: string
  chapterTitle?: string
  onOpenAwakening?: () => void
}

const SPECIES_CONFIG: Record<
  string,
  { label: string; color: string; image: string; fallbackIcon: string }
> = {
  COSMIC_RAVEN: {
    label: 'Cosmic Raven',
    color: '#8B5CF6',
    image: '/assets/raven-epic.jpg',
    fallbackIcon: '🪶',
  },
  STAR_FALCON: {
    label: 'Star Falcon',
    color: '#F59E0B',
    image: '/assets/falcon-epic.jpg',
    fallbackIcon: '🦅',
  },
  ETHEREAL_OWL: {
    label: 'Ethereal Owl',
    color: '#60A5FA',
    image: '/assets/owl-epic.png',
    fallbackIcon: '🦉',
  },
  CELESTIAL_PHOENIX: {
    label: 'Celestial Phoenix',
    color: '#EF4444',
    image: '/assets/phoenix-epic.jpg',
    fallbackIcon: '🔥',
  },
  EMBER_PHOENIX: {
    label: 'Celestial Phoenix',
    color: '#EF4444',
    image: '/assets/phoenix-epic.jpg',
    fallbackIcon: '🔥',
  },
  VOID_SWALLOW: {
    label: 'Void Swallow',
    color: '#2EE6A6',
    image: '/assets/swallow-epic.jpg',
    fallbackIcon: '🕊️',
  },
  COSMIC_SWALLOW: {
    label: 'Void Swallow',
    color: '#2EE6A6',
    image: '/assets/swallow-epic.jpg',
    fallbackIcon: '🕊️',
  },
}

export default function CompanionReadingWidget({
  progressPercent,
  novelTitle,
  chapterTitle: _chapterTitle,
  onOpenAwakening,
}: CompanionReadingWidgetProps) {
  const { user } = useAuth()
  const [companion, setCompanion] = useState<Companion | null>(null)
  const [loading, setLoading] = useState(true)
  const [minimized, setMinimized] = useState(false)
  const [currentQuote, setCurrentQuote] = useState<string>('')
  const [isMilestoneHighlight, setIsMilestoneHighlight] = useState(false)
  const [imgError, setImgError] = useState(false)

  // Track milestone triggers
  const triggeredMilestones = useRef<Set<string>>(new Set())

  const loadCompanion = async () => {
    try {
      const res = await companionApi.getCompanion(user?.id || 'me')
      if (res.data) {
        setCompanion(res.data)
        setImgError(false)
        const reaction = await companionApi.getReaction('READING_START', {
          novelTitle,
        })
        if (reaction.data?.reaction?.quote) {
          setCurrentQuote(reaction.data.reaction.quote)
        }
      }
    } catch {
      // Unauthenticated or not awakened yet
    } finally {
      setLoading(false)
    }
  }

  // Initial load when user or widget mounts
  useEffect(() => {
    loadCompanion()
  }, [user])

  // Real-time listener for companion bonding or transmutation events
  useEffect(() => {
    const handleBonded = (e: any) => {
      if (e.detail) {
        setCompanion(e.detail)
        setImgError(false)
        setCurrentQuote(
          `I have taken wing beside you, Seeker. Let us turn the page together.`
        )
      } else {
        loadCompanion()
      }
    }

    window.addEventListener('companion-bonded', handleBonded)
    return () => window.removeEventListener('companion-bonded', handleBonded)
  }, [user])

  // Milestone triggers based on progressPercent
  useEffect(() => {
    if (!companion) return

    let eventType:
      | 'READING_START'
      | 'MILESTONE_25'
      | 'MILESTONE_50'
      | 'MILESTONE_75'
      | 'BOOK_COMPLETE'
      | null = null

    if (progressPercent >= 100 && !triggeredMilestones.current.has('100')) {
      eventType = 'BOOK_COMPLETE'
      triggeredMilestones.current.add('100')
    } else if (progressPercent >= 75 && !triggeredMilestones.current.has('75')) {
      eventType = 'MILESTONE_75'
      triggeredMilestones.current.add('75')
    } else if (progressPercent >= 50 && !triggeredMilestones.current.has('50')) {
      eventType = 'MILESTONE_50'
      triggeredMilestones.current.add('50')
    } else if (progressPercent >= 25 && !triggeredMilestones.current.has('25')) {
      eventType = 'MILESTONE_25'
      triggeredMilestones.current.add('25')
    }

    if (eventType) {
      companionApi.getReaction(eventType, { novelTitle }).then((res) => {
        if (res.data?.reaction?.quote) {
          setCurrentQuote(res.data.reaction.quote)
          setIsMilestoneHighlight(true)
          setMinimized(false)
          setTimeout(() => setIsMilestoneHighlight(false), 8000)
        }
      })
    }
  }, [progressPercent, companion, novelTitle])

  if (loading) return null

  // If user hasn't awakened a companion yet, show a gentle non-intrusive prompt
  if (!companion) {
    return (
      <div className="fixed bottom-24 right-6 z-40">
        <button
          onClick={onOpenAwakening}
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-full border border-[#C8A24A]/40 bg-[#0B0D14]/95 backdrop-blur-md text-[#C8A24A] hover:bg-[#C8A24A]/15 text-xs font-mono tracking-wider shadow-[0_8px_30px_rgba(0,0,0,0.8)] transition-all cursor-pointer group hover:scale-105"
          title="Bond with a celestial familiar to accompany your journey"
        >
          <Sparkles size={14} className="group-hover:rotate-12 transition-transform text-[#C8A24A]" />
          <span>Awaken Familiar</span>
        </button>
      </div>
    )
  }

  const speciesInfo = SPECIES_CONFIG[companion.species] || {
    label: companion.speciesTitle || companion.species,
    color: '#C8A24A',
    image: '/assets/owl-epic.png',
    fallbackIcon: '🦉',
  }

  return (
    <aside
      aria-label="Companion reading presence"
      className="fixed bottom-20 right-6 z-40 max-w-[340px] w-full sm:w-[320px] transition-all duration-300 pointer-events-auto"
    >
      <div
        className={`rounded-2xl border transition-all duration-500 backdrop-blur-2xl shadow-[0_16px_45px_rgba(0,0,0,0.9)] overflow-hidden ${
          isMilestoneHighlight
            ? 'border-[#2EE6A6] bg-[#070B12]/95 ring-2 ring-[#2EE6A6]/40 scale-105'
            : 'border-[#C8A24A]/30 bg-[#0B0D14]/95 hover:border-[#C8A24A]/50'
        }`}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-white/[0.03] border-b border-white/5">
          <Link
            to="/sanctum"
            title="Visit Companion Sanctum"
            className="flex items-center gap-2.5 min-w-0 group cursor-pointer"
          >
            {/* Glowing Celestial Portrait Avatar */}
            <div
              className="w-9 h-9 rounded-full shrink-0 border-2 overflow-hidden shadow-md relative bg-[#07090F] flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
              style={{
                borderColor: speciesInfo.color,
                boxShadow: `0 0 12px ${speciesInfo.color}50`,
              }}
            >
              {!imgError ? (
                <img
                  src={speciesInfo.image}
                  alt={companion.name}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-base select-none">{speciesInfo.fallbackIcon}</span>
              )}
            </div>

            <div className="flex flex-col min-w-0">
              <span className="font-display text-xs text-[#F2ECE1] font-semibold truncate leading-tight group-hover:text-[#C8A24A] transition-colors">
                {companion.name}
              </span>
              <span className="font-mono text-[9px] text-[#9C9384] tracking-wider truncate flex items-center gap-1">
                <span>{speciesInfo.label}</span>
                <span className="text-white/20">·</span>
                <span style={{ color: speciesInfo.color }}>Tier {companion.affinityLevel || 1}</span>
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 shrink-0 ml-2">
            <span
              className="px-2 py-0.5 rounded text-[9px] font-mono tracking-widest border"
              style={{
                borderColor: `${speciesInfo.color}50`,
                color: speciesInfo.color,
                backgroundColor: `${speciesInfo.color}15`,
              }}
            >
              {progressPercent}% READ
            </span>
            <button
              onClick={() => setMinimized(!minimized)}
              className="p-1 rounded text-[#9C9384] hover:text-[#E2D9C8] transition-colors cursor-pointer"
              title={minimized ? 'Expand companion reflections' : 'Minimize thoughts'}
            >
              {minimized ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>
        </div>

        {/* Companion Reflection Thought Bubble */}
        {!minimized && currentQuote && (
          <div className="p-3.5 flex flex-col gap-2 bg-gradient-to-b from-transparent to-black/30">
            <div className="flex items-start gap-2">
              <Feather
                size={12}
                className="shrink-0 mt-0.5 opacity-60"
                style={{ color: speciesInfo.color }}
              />
              <p className="font-serif italic text-xs leading-relaxed text-[#E2D9C8]/90 select-none">
                "{currentQuote}"
              </p>
            </div>
            {novelTitle && (
              <span className="font-mono text-[8px] uppercase tracking-wider text-[#9C9384]/80 text-right">
                pondering {novelTitle}
              </span>
            )}
          </div>
        )}
      </div>
    </aside>
  )
}
