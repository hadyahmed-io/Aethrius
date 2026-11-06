// ══════════════════════════════════════════════════════════════
// THE CELESTIAL BOND RITUAL — Origin Selection & Eternal Companion
// ══════════════════════════════════════════════════════════════
// Phase 1: Cosmic sky intro with starfield canvas
// Phase 2: Narrator text sweep
// Phase 3: Five celestial bird species selection
// Phase 4: Naming ceremony
// Phase 5: Bond formation — species call, first words, flash
// ══════════════════════════════════════════════════════════════

import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'
import { Sparkles, ArrowRight, Volume2, Feather, Star, Check } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { companionApi } from '../lib/api'

interface SpeciesChoice {
  id: string
  name: string
  archetype: string
  themes: string[]
  auraColor: string
  description: string
  image: string
  soundNote: number
}

const CELESTIAL_SPECIES: SpeciesChoice[] = [
  {
    id: 'COSMIC_RAVEN',
    name: 'Cosmic Raven',
    archetype: 'Shadow Keeper of Millennia',
    themes: ['Wisdom', 'Mystery', 'Forgotten Memory'],
    auraColor: '#8B5CF6',
    description: 'Drifting on silent obsidian wings woven with constellations. Observes from the dark boundaries of reality and preserves ancient truths.',
    image: '/assets/raven-epic.jpg',
    soundNote: 220
  },
  {
    id: 'STAR_FALCON',
    name: 'Star Falcon',
    archetype: 'Solar Guardian of the Void',
    themes: ['Protection', 'Courage', 'Unbroken Will'],
    auraColor: '#F59E0B',
    description: 'Forged in stellar flares, its keen gaze cuts through the darkest celestial mists. Defends its bonded wanderer with radiant fury.',
    image: '/assets/falcon-epic.jpg',
    soundNote: 330
  },
  {
    id: 'ETHEREAL_OWL',
    name: 'Ethereal Owl',
    archetype: 'Lunar Sage of Still Waters',
    themes: ['Knowledge', 'Insight', 'Quiet Truth'],
    auraColor: '#60A5FA',
    description: 'Gliding noiselessly through midnight aether. Its luminescent feathers radiate ancient runic scripts visible only to the faithful.',
    image: '/assets/owl-epic.png',
    soundNote: 260
  },
  {
    id: 'CELESTIAL_PHOENIX',
    name: 'Celestial Phoenix',
    archetype: 'Empyrean Fire Sovereign',
    themes: ['Rebirth', 'Passion', 'Vitality'],
    auraColor: '#EF4444',
    description: 'Born from supernovae embers. Its burning wings illuminate hopeless dark, bringing eternal renewal to wanderers who have lost their way.',
    image: '/assets/phoenix-epic.jpg',
    soundNote: 440
  },
  {
    id: 'VOID_SWALLOW',
    name: 'Void Swallow',
    archetype: 'Astral Windstrider',
    themes: ['Agility', 'Freedom', 'Curiosity'],
    auraColor: '#2EE6A6',
    description: 'A swift, playful spirit weaving through rift horizons. Carries secrets of unmapped stars and guides wanderers toward hidden sanctuaries.',
    image: '/assets/swallow-epic.jpg',
    soundNote: 520
  }
]

interface CompanionSparkProps {
  onClose?: () => void
  currentMood?: string
  currentEmotion?: string
  currentIntensity?: number
}

export default function CompanionSpark({
  onClose,
  currentMood: _currentMood,
  currentEmotion: _currentEmotion,
  currentIntensity: _currentIntensity
}: CompanionSparkProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [phase, setPhase] = useState<'intro' | 'selection' | 'naming' | 'sealed'>('intro')
  const [selectedSpecies, setSelectedSpecies] = useState<SpeciesChoice>(CELESTIAL_SPECIES[0])
  const [companionName, setCompanionName] = useState('')
  const [firstWords, setFirstWords] = useState('')
  const [sealing, setSealing] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  // Web Audio chime
  const playChime = (freq: number) => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, ctx.currentTime)
      gain.gain.setValueAtTime(0.12, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 1.2)
    } catch (e) {}
  }

  // Starfield background
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId: number
    const stars = Array.from({ length: 90 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 2 + 0.5,
      speed: Math.random() * 0.4 + 0.1,
      alpha: Math.random() * 0.8 + 0.2
    }))

    const render = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      ctx.fillStyle = '#050508'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      stars.forEach((s) => {
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(200, 162, 74, ${s.alpha})`
        ctx.fill()
        s.y += s.speed
        if (s.y > canvas.height) s.y = 0
      })

      animId = requestAnimationFrame(render)
    }

    render()
    return () => cancelAnimationFrame(animId)
  }, [])

  const handleSealBond = async () => {
    if (!companionName.trim()) return
    setSealing(true)
    playChime(selectedSpecies.soundNote * 1.5)

    try {
      const res = await companionApi.sealBond({
        userId: user?.id || 'me',
        companionName: companionName.trim(),
        species: selectedSpecies.id
      })

      if (res.data?.companion) {
        setFirstWords(res.data.firstWords)
        setPhase('sealed')
        window.dispatchEvent(new CustomEvent('companion-bonded', { detail: res.data.companion }))
      } else {
        // Fallback local companion
        const fallbackComp = {
          id: `local-${Date.now()}`,
          userId: user?.id || 'guest',
          name: companionName.trim(),
          species: selectedSpecies.id,
          speciesTitle: selectedSpecies.name,
          visualForm: 'BIRD',
          affinityLevel: 1,
          experience: 0,
          curiosity: 25,
          warmth: 25,
          melancholy: 15,
          courage: 20,
          wisdom: 30,
          playfulness: 20,
          protectiveness: 20,
          mystery: 25,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
        setFirstWords(`From this hour forth, I am ${companionName.trim()}. My wings shall guide you through the infinite archive.`)
        setPhase('sealed')
        window.dispatchEvent(new CustomEvent('companion-bonded', { detail: fallbackComp }))
      }
    } catch (e) {
      const fallbackComp = {
        id: `local-${Date.now()}`,
        userId: user?.id || 'guest',
        name: companionName.trim(),
        species: selectedSpecies.id,
        speciesTitle: selectedSpecies.name,
        visualForm: 'BIRD',
        affinityLevel: 1,
        experience: 0,
        curiosity: 25,
        warmth: 25,
        melancholy: 15,
        courage: 20,
        wisdom: 30,
        playfulness: 20,
        protectiveness: 20,
        mystery: 25,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      setFirstWords(`The covenant is sealed. I awaken as ${companionName.trim()}.`)
      setPhase('sealed')
      window.dispatchEvent(new CustomEvent('companion-bonded', { detail: fallbackComp }))
    } finally {
      setSealing(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-[#050508]/95 backdrop-blur-2xl p-4 sm:p-6 overflow-y-auto">
      {/* Starfield canvas background */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      {/* Main Modal Card */}
      <div className="relative z-10 max-w-2xl w-full p-6 sm:p-10 rounded-3xl border border-[#C8A24A]/30 bg-gradient-to-b from-[#0B0F1E]/95 via-[#07090F]/95 to-[#050508]/95 shadow-[0_20px_80px_rgba(0,0,0,0.95)]">
        {/* Phase 1: Intro */}
        {phase === 'intro' && (
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-full border border-[#C8A24A]/40 bg-[#C8A24A]/10 flex items-center justify-center mb-6 animate-pulse">
              <Sparkles size={32} className="text-[#C8A24A]" />
            </div>
            <span className="font-mono text-[11px] text-[#C8A24A] uppercase tracking-[0.25em] mb-2">
              [ SACRED RITUAL · PHASE 01 ]
            </span>
            <h2 className="font-display text-2xl sm:text-3xl uppercase tracking-wider text-stone-white mb-4">
              Awaken Your Celestial Companion
            </h2>
            <p className="font-body text-sm text-sand/80 max-w-md leading-relaxed mb-8">
              In the quiet expanse between the worlds, ancient companion spirits wait to bond with wanderers of the archive. They remember every path you travel, every chronicle you open, and guide your soul through the dark.
            </p>
            <button
              onClick={() => {
                playChime(330)
                setPhase('selection')
              }}
              className="py-3 px-8 rounded-full border border-[#C8A24A] bg-[#C8A24A]/20 hover:bg-[#C8A24A]/30 text-[#C8A24A] font-display text-xs uppercase tracking-[0.2em] shadow-[0_0_25px_rgba(200,162,74,0.3)] transition-all cursor-pointer flex items-center gap-2 group"
            >
              <span>Commence Bond Ritual</span>
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}

        {/* Phase 2: Species Selection */}
        {phase === 'selection' && (
          <div className="flex flex-col">
            <div className="text-center mb-6">
              <span className="font-mono text-[10px] text-[#C8A24A] uppercase tracking-[0.2em]">
                PHASE 02 · SELECT CELESTIAL ORIGIN
              </span>
              <h3 className="font-display text-xl sm:text-2xl uppercase tracking-wider text-stone-white mt-1">
                Choose Your Spirit's Form
              </h3>
            </div>

            {/* Species Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
              {CELESTIAL_SPECIES.map((spec) => {
                const isSelected = selectedSpecies.id === spec.id
                return (
                  <button
                    key={spec.id}
                    onClick={() => {
                      setSelectedSpecies(spec)
                      playChime(spec.soundNote)
                    }}
                    className={`p-2.5 rounded-2xl border transition-all cursor-pointer flex flex-col items-center text-center group ${
                      isSelected
                        ? 'border-[#C8A24A] bg-[#C8A24A]/15 shadow-[0_0_20px_rgba(200,162,74,0.25)]'
                        : 'border-stone-grey/20 bg-stone-grey/5 hover:border-stone-grey/40'
                    }`}
                  >
                    <div className="w-16 h-16 rounded-full overflow-hidden mb-2 border border-stone-grey/20 group-hover:scale-105 transition-transform">
                      <img src={spec.image} alt={spec.name} className="w-full h-full object-cover" />
                    </div>
                    <span className="font-display text-[11px] uppercase tracking-wider text-stone-white">
                      {spec.name}
                    </span>
                    <span className="font-mono text-[9px] text-[#C8A24A] mt-0.5">
                      {spec.themes[0]}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Selected Species Detail Card */}
            <div className="p-4 rounded-2xl border border-stone-grey/20 bg-stone-grey/5 mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="font-display text-sm uppercase tracking-wider text-stone-white">
                  {selectedSpecies.name}
                </span>
                <span
                  className="font-mono text-[9px] px-2 py-0.5 rounded border"
                  style={{ color: selectedSpecies.auraColor, borderColor: selectedSpecies.auraColor + '40' }}
                >
                  {selectedSpecies.archetype}
                </span>
              </div>
              <p className="font-body text-xs text-sand/80 leading-relaxed mb-3">
                {selectedSpecies.description}
              </p>
              <div className="flex gap-2">
                {selectedSpecies.themes.map((t) => (
                  <span key={t} className="font-mono text-[9px] text-[#C8A24A] px-2 py-0.5 rounded bg-[#C8A24A]/10">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Next Button */}
            <button
              onClick={() => {
                playChime(440)
                setPhase('naming')
              }}
              className="py-3 w-full rounded-xl border border-[#C8A24A] bg-[#C8A24A]/20 hover:bg-[#C8A24A]/30 text-[#C8A24A] font-display text-xs uppercase tracking-[0.2em] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Consecrate with Name</span>
              <ArrowRight size={14} />
            </button>
          </div>
        )}

        {/* Phase 3: Naming Ceremony */}
        {phase === 'naming' && (
          <div className="flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full p-1 border-2 border-[#C8A24A] shadow-[0_0_30px_rgba(200,162,74,0.4)] mb-4 overflow-hidden">
              <img src={selectedSpecies.image} alt={selectedSpecies.name} className="w-full h-full rounded-full object-cover" />
            </div>

            <span className="font-mono text-[10px] text-[#C8A24A] uppercase tracking-[0.2em]">
              PHASE 03 · CONSECRATION
            </span>
            <h3 className="font-display text-2xl uppercase tracking-wider text-stone-white mt-1 mb-2">
              Name Your {selectedSpecies.name}
            </h3>
            <p className="font-body text-xs text-sand/70 max-w-sm mb-6">
              A name binds spirit to mortal will. Speak the title by which your companion will be known across the eternal sea.
            </p>

            <input
              type="text"
              placeholder="e.g. Corvus, Solis, Nyx, Astra..."
              value={companionName}
              onChange={(e) => setCompanionName(e.target.value)}
              className="w-full max-w-xs py-2.5 px-4 rounded-xl border border-stone-grey/30 bg-[#050508] text-stone-white font-mono text-center text-sm focus:outline-none focus:border-[#C8A24A] mb-6 tracking-wider"
              autoFocus
            />

            <button
              onClick={handleSealBond}
              disabled={!companionName.trim() || sealing}
              className="py-3 px-8 rounded-full border border-[#C8A24A] bg-[#C8A24A]/20 hover:bg-[#C8A24A]/35 disabled:opacity-40 text-[#C8A24A] font-display text-xs uppercase tracking-[0.2em] shadow-[0_0_25px_rgba(200,162,74,0.3)] transition-all cursor-pointer flex items-center gap-2"
            >
              <Check size={14} />
              <span>{sealing ? 'Sealing Covenant...' : 'Seal the Eternal Bond'}</span>
            </button>
          </div>
        )}

        {/* Phase 4: Sealed Covenant */}
        {phase === 'sealed' && (
          <div className="flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full p-1 border-2 border-[#C8A24A] shadow-[0_0_40px_rgba(200,162,74,0.6)] mb-5 overflow-hidden animate-bounce">
              <img src={selectedSpecies.image} alt={companionName} className="w-full h-full rounded-full object-cover" />
            </div>

            <span className="font-mono text-[10px] text-[#2EE6A6] uppercase tracking-[0.25em]">
              ✨ CELESTIAL BOND FORMED
            </span>
            <h3 className="font-display text-2xl uppercase tracking-wider text-stone-white mt-1 mb-4">
              {companionName} Has Awakened
            </h3>

            <div className="p-4 rounded-2xl border border-[#C8A24A]/30 bg-[#C8A24A]/5 max-w-md mb-8">
              <p className="font-body text-sm text-[#C8A24A] italic leading-relaxed">
                "{firstWords}"
              </p>
            </div>

            <button
              onClick={() => {
                if (onClose) onClose()
                navigate('/sanctum')
              }}
              className="py-3 px-8 rounded-full border border-[#C8A24A] bg-[#C8A24A]/25 hover:bg-[#C8A24A]/40 text-[#C8A24A] font-display text-xs uppercase tracking-[0.2em] shadow-[0_0_30px_rgba(200,162,74,0.4)] transition-all cursor-pointer flex items-center gap-2"
            >
              <span>Enter Companion Sanctum</span>
              <ArrowRight size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}