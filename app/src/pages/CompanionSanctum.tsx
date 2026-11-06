// ══════════════════════════════════════════════════════════════
// THE ETERNAL COMPANION — Sanctum Dashboard
// ══════════════════════════════════════════════════════════════
// Pure 2D Classical Sanctum — No 3D Holograms
// Form, Archetype, Affinity, Personality, Memory Graph,
// Book of Eternal Memories, and Bond Rituals.
// ══════════════════════════════════════════════════════════════

import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router'
import {
  ArrowLeft,
  BookOpen,
  Brain,
  Heart,
  Sparkles,
  Star,
  Feather,
  Compass,
  Volume2,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { companionApi, type Companion } from '../lib/api'
import NavigationHeader from '../components/NavigationHeader'

const SPECIES_ICONS: Record<
  string,
  { icon: string; color: string; image: string; title: string; subtitle: string }
> = {
  CELESTIAL_PHOENIX: {
    icon: '🔥',
    color: '#EF4444',
    image: '/assets/phoenix-epic.jpg',
    title: 'Celestial Phoenix',
    subtitle: 'Empyrean Fire Sovereign',
  },
  EMBER_PHOENIX: {
    icon: '🔥',
    color: '#EF4444',
    image: '/assets/phoenix-epic.jpg',
    title: 'Celestial Phoenix',
    subtitle: 'Empyrean Fire Sovereign',
  },
  COSMIC_RAVEN: {
    icon: '🪶',
    color: '#8B5CF6',
    image: '/assets/raven-epic.jpg',
    title: 'Cosmic Raven',
    subtitle: 'Shadow Keeper of Millennia',
  },
  STAR_FALCON: {
    icon: '🦅',
    color: '#F59E0B',
    image: '/assets/falcon-epic.jpg',
    title: 'Star Falcon',
    subtitle: 'Solar Guardian of the Void',
  },
  ETHEREAL_OWL: {
    icon: '🦉',
    color: '#60A5FA',
    image: '/assets/owl-epic.png',
    title: 'Ethereal Owl',
    subtitle: 'Mystical Moonlit Guardian of Still Waters',
  },
  VOID_SWALLOW: {
    icon: '🕊️',
    color: '#2EE6A6',
    image: '/assets/swallow-epic.jpg',
    title: 'Void Swallow',
    subtitle: 'Astral Windstrider',
  },
  COSMIC_SWALLOW: {
    icon: '🕊️',
    color: '#2EE6A6',
    image: '/assets/swallow-epic.jpg',
    title: 'Void Swallow',
    subtitle: 'Astral Windstrider',
  },
}

const AFFINITY_NAMES: Record<number, string> = {
  1: 'Awakened Spark',
  2: 'Celestial Whisper',
  3: 'Astral Tether',
  4: 'Soul Resonance',
  5: 'Eternal Harmony',
  6: 'Cosmic Unity',
}

export default function CompanionSanctum() {
  const { user } = useAuth()
  const [companion, setCompanion] = useState<Companion | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'overview' | 'mind' | 'memories' | 'activities'>('overview')
  const [activeActivity, setActiveActivity] = useState<string | null>(null)
  const [transmuting, setTransmuting] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    loadCompanion()
  }, [user])

  const loadCompanion = async () => {
    setLoading(true)
    const userId = user?.id || 'dev-user-id'
    try {
      const res = await companionApi.getSanctum(userId)
      if (res.data) {
        setCompanion(res.data)
      } else {
        // Fallback default dev companion
        setCompanion({
          id: 'dev-comp',
          userId,
          name: 'Nocturna',
          species: 'ETHEREAL_OWL',
          speciesTitle: 'Ethereal Owl',
          visualForm: 'BIRD',
          affinityLevel: 3,
          experience: 280,
          curiosity: 45,
          warmth: 35,
          melancholy: 20,
          courage: 30,
          wisdom: 50,
          playfulness: 25,
          protectiveness: 40,
          mystery: 48,
          memories: [
            {
              id: 'm1',
              type: 'RITUAL',
              title: 'The Celestial Awakening',
              summary: 'Descended from the starlight void, sealing an eternal covenant in the stardust sea.',
              sentiment: 'REVERENT',
              createdAt: '2026-06-13T10:00:00Z',
            },
            {
              id: 'm2',
              type: 'DISCOVERY',
              title: 'Charted the Stardust Nexus',
              summary: 'Guided the traveler through the obsidian spires and ancient floating libraries.',
              sentiment: 'WARM',
              createdAt: '2026-06-14T14:30:00Z',
            },
            {
              id: 'm3',
              type: 'BOND',
              title: 'Resonance of Twilight',
              summary: 'Listened to the quiet hum of the astral horizon together during the solar eclipse.',
              sentiment: 'INTREPID',
              createdAt: '2026-06-15T18:45:00Z',
            },
          ],
          activities: [
            {
              id: 'a1',
              type: 'STARGAZING',
              description: 'Observed alignment of twin silver moons from the Sanctum balcony.',
              affinityGained: 20,
              createdAt: '2026-06-15T20:00:00Z',
            },
            {
              id: 'a2',
              type: 'LORE_WEAVING',
              description: 'Decoded the ancient glyphs of the First Architects.',
              affinityGained: 15,
              createdAt: '2026-06-16T12:00:00Z',
            },
          ],
        })
      }
    } catch {
      // Keep fallback
    } finally {
      setLoading(false)
    }
  }

  const playBirdSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
      const audioCtx = new AudioCtx()
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(440, audioCtx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.3)
      gain.gain.setValueAtTime(0.14, audioCtx.currentTime)
      gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.45)
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start()
      osc.stop(audioCtx.currentTime + 0.45)
    } catch {}
  }

  const handleSelectSpecies = async (specKey: string) => {
    if (!companion || companion.species === specKey) return
    setTransmuting(true)
    playBirdSound()
    try {
      let updatedData = companion
      if (companion.id && companion.id !== 'dev-comp') {
        const res = await companionApi.updateSpecies(companion.id, specKey)
        if (res.data) updatedData = res.data
      }
      const newComp = {
        ...updatedData,
        species: specKey,
        speciesTitle: SPECIES_ICONS[specKey]?.title || specKey,
      }
      setCompanion(newComp)
      window.dispatchEvent(new CustomEvent('companion-bonded', { detail: newComp }))
    } catch {
      const newComp = {
        ...companion,
        species: specKey,
        speciesTitle: SPECIES_ICONS[specKey]?.title || specKey,
      }
      setCompanion(newComp)
      window.dispatchEvent(new CustomEvent('companion-bonded', { detail: newComp }))
    } finally {
      setTransmuting(false)
    }
  }

  const handlePerformActivity = async (type: string, desc: string, exp: number) => {
    if (!companion) return
    setActiveActivity(type)
    playBirdSound()

    try {
      if (companion.id && companion.id !== 'dev-comp') {
        await companionApi.recordActivity({
          companionId: companion.id,
          type,
          description: desc,
          affinityGained: exp,
        })
        await loadCompanion()
      } else {
        throw new Error('offline')
      }
    } catch {
      setCompanion((prev) => {
        if (!prev) return prev
        const newExp = (prev.experience || 0) + exp
        const newMem = {
          id: `m-${Date.now()}`,
          type: type as any,
          title: `Bond Ritual: ${type}`,
          summary: desc,
          sentiment: 'REVERENT',
          createdAt: new Date().toISOString(),
        }
        return {
          ...prev,
          experience: newExp,
          affinityLevel: Math.min(6, Math.floor(newExp / 100) + 1),
          memories: [newMem, ...(prev.memories || [])],
        }
      })
    } finally {
      setTimeout(() => setActiveActivity(null), 1200)
    }
  }

  // Draw Mind Memory Graph Canvas
  useEffect(() => {
    if (activeTab !== 'mind' || !canvasRef.current || !companion) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = canvas.offsetWidth * window.devicePixelRatio
    canvas.height = canvas.offsetHeight * window.devicePixelRatio
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio)

    const w = canvas.offsetWidth
    const h = canvas.offsetHeight

    // Clear background
    ctx.fillStyle = '#050508'
    ctx.fillRect(0, 0, w, h)

    const nodes = (companion.memories || []).map((m, i) => {
      const angle = (i / (companion.memories?.length || 1)) * Math.PI * 2
      const radius = 100 + (i % 2) * 30
      return {
        ...m,
        x: w / 2 + Math.cos(angle) * radius,
        y: h / 2 + Math.sin(angle) * radius,
      }
    })

    // Draw central star
    ctx.beginPath()
    ctx.arc(w / 2, h / 2, 8, 0, Math.PI * 2)
    ctx.fillStyle = '#C8A24A'
    ctx.shadowBlur = 20
    ctx.shadowColor = '#C8A24A'
    ctx.fill()

    // Draw connecting lines
    ctx.strokeStyle = 'rgba(200, 162, 74, 0.25)'
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    nodes.forEach((n) => {
      ctx.beginPath()
      ctx.moveTo(w / 2, h / 2)
      ctx.lineTo(n.x, n.y)
      ctx.stroke()
    })

    // Draw nodes
    nodes.forEach((n) => {
      ctx.beginPath()
      ctx.arc(n.x, n.y, 6, 0, Math.PI * 2)
      ctx.fillStyle = '#4CC9F0'
      ctx.shadowBlur = 12
      ctx.shadowColor = '#4CC9F0'
      ctx.fill()

      // Node label
      ctx.shadowBlur = 0
      ctx.fillStyle = '#E8EDF7'
      ctx.font = '10px monospace'
      ctx.textAlign = 'center'
      ctx.fillText(n.title.slice(0, 14), n.x, n.y + 16)
    })
  }, [activeTab, companion])

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-[#050508] flex items-center justify-center text-[#C8A24A] font-mono text-sm">
        <Sparkles className="animate-spin mr-2" size={18} />
        Attuning to Companion Sanctum...
      </div>
    )
  }

  if (!companion) {
    return (
      <div className="min-h-screen w-full bg-[#050508] flex flex-col items-center justify-center text-stone-white">
        <Feather className="text-[#C8A24A] mb-4" size={48} />
        <h2 className="font-display text-2xl uppercase tracking-wider mb-2">No Companion Awakened</h2>
        <p className="text-sand/70 mb-6 text-sm">Perform the Celestial Bond ritual to summon your guide.</p>
        <Link
          to="/"
          className="px-6 py-2.5 rounded-full border border-[#C8A24A]/40 bg-[#C8A24A]/10 text-[#C8A24A] font-mono text-xs uppercase tracking-widest hover:bg-[#C8A24A]/20 transition-all"
        >
          Begin Bond Ritual
        </Link>
      </div>
    )
  }

  const speciesInfo = SPECIES_ICONS[companion.species] || SPECIES_ICONS.ETHEREAL_OWL
  const level = companion.affinityLevel || 1
  const expInLevel = (companion.experience || 0) % 100

  const tabs = [
    { key: 'overview' as const, label: 'Overview', icon: Star },
    { key: 'mind' as const, label: 'Mind Constellation', icon: Brain },
    { key: 'memories' as const, label: 'Memory Ledger', icon: BookOpen },
    { key: 'activities' as const, label: 'Bond Rituals', icon: Sparkles },
  ]

  return (
    <div className="min-h-screen w-full bg-[#050508] text-stone-white relative overflow-hidden flex flex-col">
      {/* Background ambient lighting */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(20,25,45,0.4)_0%,rgba(5,5,8,1)_100%)] pointer-events-none" />

      <NavigationHeader />

      <main className="relative z-10 flex-1 max-w-[1280px] mx-auto w-full px-4 sm:px-6 lg:px-12 pt-28 pb-16">
        {/* Header Back & Action */}
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/library"
            className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-sand/60 hover:text-[#C8A24A] transition-colors"
          >
            <ArrowLeft size={14} /> Back to Archive
          </Link>
          <span className="font-mono text-[11px] text-sand/40 uppercase tracking-widest">
            SANCTUM // REALM 0-CELESTIAL
          </span>
        </div>

        {/* Hero Section: Pure 2D Classical Portrait Frame */}
        <div className="flex flex-col items-center text-center mb-10">
          <div className="relative group">
            {/* Glowing outer aura keyed to companion color */}
            <div
              className="absolute -inset-8 rounded-3xl blur-3xl opacity-40 group-hover:opacity-75 transition-opacity duration-700 animate-pulse pointer-events-none"
              style={{ backgroundColor: speciesInfo.color }}
            />

            {/* 2D Portrait Card */}
            <div
              className="w-72 h-88 sm:w-80 sm:h-96 rounded-3xl p-2 bg-gradient-to-b from-[#161B2A]/90 via-[#0B0F1A]/95 to-[#050508] border border-[#C8A24A]/40 shadow-[0_20px_70px_rgba(0,0,0,0.95)] relative overflow-hidden cursor-pointer group"
              onClick={playBirdSound}
              title="Click to echo familiar call"
            >
              <div className="w-full h-full rounded-2xl overflow-hidden relative">
                <img
                  src={speciesInfo.image}
                  alt={companion.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050508]/90 via-transparent to-black/30" />

                {/* Audio call trigger button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    playBirdSound()
                  }}
                  title="Echo Familiar Cry"
                  className="absolute top-3.5 right-3.5 p-2 rounded-full bg-[#050508]/80 border border-[#C8A24A]/40 text-[#C8A24A] hover:bg-[#C8A24A]/20 transition-all z-20 cursor-pointer shadow-lg"
                >
                  <Volume2 size={15} />
                </button>

                {/* Bottom Card Identity Banner */}
                <div className="absolute bottom-4 left-4 right-4 text-left">
                  <span
                    className="font-mono text-[10px] uppercase tracking-widest font-semibold block"
                    style={{ color: speciesInfo.color }}
                  >
                    {speciesInfo.subtitle}
                  </span>
                  <span className="font-display text-lg text-stone-white font-semibold">
                    {companion.name}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Form Transmutation Quick Selector */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-6 p-1.5 rounded-2xl bg-[#0B0F1E]/60 border border-stone-grey/20 max-w-md">
            {Object.entries(SPECIES_ICONS)
              .filter(([k]) => !k.startsWith('EMBER') && !k.startsWith('COSMIC_SW'))
              .map(([key, s]) => {
                const isActive = companion.species === key
                return (
                  <button
                    key={key}
                    disabled={transmuting}
                    onClick={() => handleSelectSpecies(key)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#C8A24A]/20 border border-[#C8A24A] text-[#C8A24A] shadow-[0_0_12px_rgba(200,162,74,0.3)]'
                        : 'border border-transparent text-sand/60 hover:text-stone-white hover:border-stone-grey/30'
                    }`}
                  >
                    <span>{s.icon}</span>
                    <span>{s.title.split(' ')[1] || s.title}</span>
                  </button>
                )
              })}
          </div>

          {/* Name & Title */}
          <h1 className="font-display text-3xl sm:text-4xl uppercase tracking-[0.15em] text-stone-white mt-5">
            {companion.name}
          </h1>
          <p
            className="font-mono text-xs uppercase tracking-[0.25em] font-semibold mt-1"
            style={{ color: speciesInfo.color }}
          >
            {companion.speciesTitle || speciesInfo.title}
          </p>

          {/* Affinity Rank Badge */}
          <div className="flex items-center gap-2 mt-3 px-4 py-1.5 rounded-full border border-[#C8A24A]/30 bg-[#C8A24A]/10">
            <Heart size={13} className="text-[#C8A24A] fill-[#C8A24A]" />
            <span className="font-mono text-xs text-[#C8A24A] uppercase tracking-wider">
              {AFFINITY_NAMES[level] || 'Celestial Guide'} · Tier {level}
            </span>
          </div>

          {/* Experience Progress Bar */}
          <div className="w-64 max-w-full mt-3">
            <div className="flex justify-between text-[10px] font-mono text-sand/60 mb-1">
              <span>EXP {companion.experience}</span>
              <span>{expInLevel}% / NEXT TIER</span>
            </div>
            <div className="w-full h-1.5 bg-stone-grey/20 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${expInLevel}%`, backgroundColor: speciesInfo.color }}
              />
            </div>
          </div>
        </div>

        {/* Tabs Bar */}
        <div className="flex justify-center border-b border-stone-grey/15 mb-8">
          <div className="flex gap-2 sm:gap-6 overflow-x-auto pb-px">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isCurrent = activeTab === tab.key
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 pb-3 px-2 font-display text-xs uppercase tracking-[0.15em] border-b-2 transition-all cursor-pointer ${
                    isCurrent
                      ? 'border-[#C8A24A] text-[#C8A24A]'
                      : 'border-transparent text-sand/50 hover:text-sand/90'
                  }`}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left: Runic Personality Attributes */}
            <div className="p-6 rounded-2xl border border-stone-grey/20 bg-stone-grey/5 backdrop-blur-xl">
              <div className="flex items-center gap-2 mb-6 border-b border-stone-grey/15 pb-3">
                <Sparkles size={16} className="text-[#C8A24A]" />
                <h3 className="font-display text-sm uppercase tracking-wider text-stone-white">
                  Runic Personality Axes
                </h3>
              </div>

              <div className="space-y-4">
                {[
                  { label: 'Wisdom', val: companion.wisdom, color: '#8B5CF6' },
                  { label: 'Mystery', val: companion.mystery, color: '#4CC9F0' },
                  { label: 'Warmth', val: companion.warmth, color: '#EF4444' },
                  { label: 'Courage', val: companion.courage, color: '#F59E0B' },
                  { label: 'Curiosity', val: companion.curiosity, color: '#2EE6A6' },
                  { label: 'Protectiveness', val: companion.protectiveness, color: '#60A5FA' },
                  { label: 'Playfulness', val: companion.playfulness, color: '#EC4899' },
                  { label: 'Melancholy', val: companion.melancholy, color: '#94A3B8' },
                ].map((attr) => (
                  <div key={attr.label}>
                    <div className="flex justify-between font-mono text-xs mb-1">
                      <span className="text-sand/80">{attr.label}</span>
                      <span className="text-stone-white font-semibold">{attr.val}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-stone-grey/20 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${attr.val}%`, backgroundColor: attr.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Companion Lore & Covenant */}
            <div className="flex flex-col gap-6">
              <div className="p-6 rounded-2xl border border-stone-grey/20 bg-stone-grey/5 backdrop-blur-xl">
                <div className="flex items-center gap-2 mb-4 border-b border-stone-grey/15 pb-3">
                  <BookOpen size={16} className="text-[#C8A24A]" />
                  <h3 className="font-display text-sm uppercase tracking-wider text-stone-white">
                    Sacred Covenant
                  </h3>
                </div>
                <p className="font-body text-xs sm:text-sm text-sand/85 leading-relaxed italic mb-4">
                  "Bound by stardust and ancient oaths, {companion.name} accompanies you through the forgotten archives, remembering every passage, reflection, and decision forged in the quiet of the night."
                </p>
                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-stone-grey/15 font-mono text-xs">
                  <div className="p-3 rounded-lg bg-stone-grey/10">
                    <span className="block text-stone-grey text-[10px] uppercase">Archetype</span>
                    <span className="text-stone-white font-semibold">{speciesInfo.title}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-stone-grey/10">
                    <span className="block text-stone-grey text-[10px] uppercase">Total Memories</span>
                    <span className="text-[#C8A24A] font-semibold">{companion.memories?.length || 0} Inscribed</span>
                  </div>
                </div>
              </div>

              {/* Quick Bond Action Card */}
              <div className="p-6 rounded-2xl border border-[#C8A24A]/30 bg-gradient-to-br from-[#C8A24A]/10 to-transparent backdrop-blur-xl">
                <h4 className="font-display text-sm uppercase tracking-wider text-[#C8A24A] mb-2">
                  Bond with {companion.name}
                </h4>
                <p className="font-body text-xs text-sand/80 mb-4">
                  Engage in celestial contemplation to deepen your harmonic affinity.
                </p>
                <button
                  onClick={() => handlePerformActivity('STARGAZING', 'Watched the starlight tides together', 20)}
                  disabled={activeActivity !== null}
                  className="w-full py-2.5 px-4 rounded-xl border border-[#C8A24A]/50 bg-[#C8A24A]/20 hover:bg-[#C8A24A]/30 text-[#C8A24A] font-display text-xs uppercase tracking-widest transition-all cursor-pointer"
                >
                  {activeActivity === 'STARGAZING' ? 'Contemplating...' : 'Begin Stargazing (+20 EXP)'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mind Tab: Interactive Constellation Canvas */}
        {activeTab === 'mind' && (
          <div className="p-6 rounded-2xl border border-stone-grey/20 bg-stone-grey/5 backdrop-blur-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-sm uppercase tracking-wider text-stone-white flex items-center gap-2">
                <Brain size={16} className="text-[#4CC9F0]" />
                Constellation Memory Network
              </h3>
              <span className="font-mono text-[10px] text-sand/50">CLICK NODE TO EXPAND MEMORY</span>
            </div>
            <canvas
              ref={canvasRef}
              className="w-full h-[400px] rounded-xl border border-stone-grey/10 cursor-crosshair"
            />
          </div>
        )}

        {/* Memories Tab: Book of Eternal Memories */}
        {activeTab === 'memories' && (
          <div className="p-6 rounded-2xl border border-stone-grey/20 bg-stone-grey/5 backdrop-blur-xl">
            <div className="flex items-center gap-2 mb-6 border-b border-stone-grey/15 pb-3">
              <BookOpen size={16} className="text-[#C8A24A]" />
              <h3 className="font-display text-sm uppercase tracking-wider text-stone-white">
                Book of Eternal Memories ({companion.memories?.length || 0})
              </h3>
            </div>

            <div className="space-y-4">
              {(companion.memories || []).map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-xl border border-stone-grey/15 bg-stone-grey/5 hover:border-[#C8A24A]/30 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-display text-xs uppercase tracking-wider text-stone-white">
                      {m.title}
                    </span>
                    <span className="font-mono text-[9px] px-2 py-0.5 rounded border border-[#C8A24A]/30 text-[#C8A24A]">
                      {m.type}
                    </span>
                  </div>
                  <p className="font-body text-xs text-sand/80 leading-relaxed">{m.summary}</p>
                  <div className="mt-2 flex items-center gap-2 font-mono text-[9px] text-sand/40">
                    <span>Sentiment: {m.sentiment}</span>
                    <span>·</span>
                    <span>{new Date(m.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Activities Tab: Bond Rituals */}
        {activeTab === 'activities' && (
          <div className="p-6 rounded-2xl border border-stone-grey/20 bg-stone-grey/5 backdrop-blur-xl">
            <div className="flex items-center gap-2 mb-6 border-b border-stone-grey/15 pb-3">
              <Sparkles size={16} className="text-[#C8A24A]" />
              <h3 className="font-display text-sm uppercase tracking-wider text-stone-white">
                Harmonic Bond Rituals
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { type: 'MEDITATION', name: 'Celestial Meditation', desc: 'Sync breath with cosmic pulse', exp: 15, icon: Feather },
                { type: 'STARGAZING', name: 'Stargazing at Terrace', desc: 'Read constellations in silence', exp: 20, icon: Star },
                { type: 'LORE_WEAVING', name: 'Lore Weaving', desc: 'Inscribe ancient tales into runes', exp: 25, icon: BookOpen },
                { type: 'FLIGHT', name: 'Astral Flight', desc: 'Soar through the stardust clouds', exp: 30, icon: Compass },
              ].map((act) => {
                const Icon = act.icon
                const isPerforming = activeActivity === act.type
                return (
                  <div
                    key={act.type}
                    className="p-5 rounded-xl border border-stone-grey/15 bg-stone-grey/5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-2 text-[#C8A24A]">
                        <Icon size={16} />
                        <h4 className="font-display text-xs uppercase tracking-wider text-stone-white">
                          {act.name}
                        </h4>
                      </div>
                      <p className="font-body text-xs text-sand/70 mb-4">{act.desc}</p>
                    </div>

                    <button
                      onClick={() => handlePerformActivity(act.type, act.desc, act.exp)}
                      disabled={activeActivity !== null}
                      className="w-full py-2 px-3 rounded-lg border border-[#C8A24A]/40 bg-[#C8A24A]/10 hover:bg-[#C8A24A]/20 text-[#C8A24A] font-mono text-[11px] uppercase tracking-wider transition-all cursor-pointer"
                    >
                      {isPerforming ? 'Engaged...' : `Perform (+${act.exp} EXP)`}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
