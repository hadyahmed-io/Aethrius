import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router'
import { ArrowLeft, Maximize2, Minimize2, BookOpen, Volume2, VolumeX, BarChart2, Radio } from 'lucide-react'
import { useStoryPortal } from '../components/ui/StoryPortalTransition'
import CompanionSpark from '../components/CompanionSpark'
import ArcaneButton from '../components/ArcaneButton'
import AudioSFXManager from '../lib/audioSFX'

// ─── TYPES & SCHEMAS ──────────────────────────────────────────

interface ParagraphMetadata {
  text: string
  mood: 'dark_fantasy' | 'cosmic_ascension' | 'tragic_emotion' | 'war_chaos' | 'mystery_forbidden'
  intensity: number // 0.0 to 1.0
  energy: 'descending' | 'stable' | 'ascending'
  emotion: string
  atmosphere: string
}

interface Chapter {
  id: string
  title: string
  subtitle: string
  paragraphs: ParagraphMetadata[]
}

// ─── AUDIO SYNTHESIZER ─────────────────────────────────────────

class NarrativeSynthesizer {
  private ctx: AudioContext | null = null
  private osc1: OscillatorNode | null = null
  private osc2: OscillatorNode | null = null
  private filter: BiquadFilterNode | null = null
  private gain: GainNode | null = null
  private lfo: OscillatorNode | null = null
  private lfoGain: GainNode | null = null
  private isMuted: boolean = true

  init() {
    if (this.ctx) return
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
      
      this.osc1 = this.ctx.createOscillator()
      this.osc1.type = 'sine'
      this.osc1.frequency.value = 65.41 // C2
      
      this.osc2 = this.ctx.createOscillator()
      this.osc2.type = 'triangle'
      this.osc2.frequency.value = 65.80 // Detuned slightly
      
      this.filter = this.ctx.createBiquadFilter()
      this.filter.type = 'lowpass'
      this.filter.frequency.value = 250
      this.filter.Q.value = 1.8

      this.gain = this.ctx.createGain()
      this.gain.gain.setValueAtTime(0, this.ctx.currentTime)
      
      this.lfo = this.ctx.createOscillator()
      this.lfo.frequency.value = 0.08
      this.lfoGain = this.ctx.createGain()
      this.lfoGain.gain.value = 40

      this.lfo.connect(this.lfoGain)
      this.lfoGain.connect(this.filter.frequency)
      
      this.osc1.connect(this.filter)
      this.osc2.connect(this.filter)
      this.filter.connect(this.gain)
      this.gain.connect(this.ctx.destination)
      
      this.osc1.start()
      this.osc2.start()
      this.lfo.start()
      
      this.gain.gain.linearRampToValueAtTime(this.isMuted ? 0 : 0.18, this.ctx.currentTime + 2.0)
    } catch (e) {
      console.warn("Failed to initialize narrative synthesizer", e)
    }
  }

  setMute(muted: boolean) {
    this.isMuted = muted
    if (!this.ctx) {
      if (!muted) this.init()
      return
    }
    if (this.ctx.state === 'suspended' && !muted) {
      this.ctx.resume()
    }
    const targetGain = muted ? 0 : 0.18
    this.gain?.gain.linearRampToValueAtTime(targetGain, this.ctx.currentTime + 1.2)
  }

  transitionTo(mood: string, intensity: number) {
    if (!this.ctx) return
    if (this.ctx.state === 'suspended') return

    const now = this.ctx.currentTime
    const isMutedMultiplier = this.isMuted ? 0 : 1

    if (mood === 'dark_fantasy') {
      this.osc1?.frequency.linearRampToValueAtTime(55.00, now + 2.0)
      this.osc2?.frequency.linearRampToValueAtTime(55.35, now + 2.0)
      if (this.osc1) this.osc1.type = 'triangle'
      if (this.osc2) this.osc2.type = 'sine'
      this.filter?.frequency.linearRampToValueAtTime(140 + intensity * 80, now + 2.5)
      this.lfo?.frequency.linearRampToValueAtTime(0.06, now + 2.0)
      this.gain?.gain.linearRampToValueAtTime(0.22 * isMutedMultiplier, now + 2.0)
    } 
    else if (mood === 'cosmic_ascension') {
      this.osc1?.frequency.linearRampToValueAtTime(130.81, now + 2.0)
      this.osc2?.frequency.linearRampToValueAtTime(131.25, now + 2.0)
      if (this.osc1) this.osc1.type = 'sine'
      if (this.osc2) this.osc2.type = 'sine'
      this.filter?.frequency.linearRampToValueAtTime(650 + intensity * 300, now + 2.5)
      this.lfo?.frequency.linearRampToValueAtTime(0.18, now + 2.0)
      this.gain?.gain.linearRampToValueAtTime(0.12 * isMutedMultiplier, now + 2.0)
    } 
    else if (mood === 'tragic_emotion') {
      this.osc1?.frequency.linearRampToValueAtTime(65.41, now + 2.0)
      this.osc2?.frequency.linearRampToValueAtTime(65.70, now + 2.0)
      if (this.osc1) this.osc1.type = 'sine'
      if (this.osc2) this.osc2.type = 'sine'
      this.filter?.frequency.linearRampToValueAtTime(100 + intensity * 40, now + 2.5)
      this.lfo?.frequency.linearRampToValueAtTime(0.04, now + 2.0)
      this.gain?.gain.linearRampToValueAtTime(0.09 * isMutedMultiplier, now + 2.0)
    } 
    else if (mood === 'war_chaos') {
      this.osc1?.frequency.linearRampToValueAtTime(82.41, now + 2.0)
      this.osc2?.frequency.linearRampToValueAtTime(85.30, now + 2.0)
      if (this.osc1) this.osc1.type = 'triangle'
      if (this.osc2) this.osc2.type = 'triangle'
      this.filter?.frequency.linearRampToValueAtTime(450 + intensity * 350, now + 2.5)
      this.lfo?.frequency.linearRampToValueAtTime(0.35, now + 2.0)
      this.gain?.gain.linearRampToValueAtTime(0.18 * isMutedMultiplier, now + 2.0)
    } 
    else if (mood === 'mystery_forbidden') {
      this.osc1?.frequency.linearRampToValueAtTime(98.00, now + 2.0)
      this.osc2?.frequency.linearRampToValueAtTime(104.30, now + 2.0)
      if (this.osc1) this.osc1.type = 'sine'
      if (this.osc2) this.osc2.type = 'triangle'
      this.filter?.frequency.linearRampToValueAtTime(260 + intensity * 140, now + 2.5)
      this.lfo?.frequency.linearRampToValueAtTime(0.10, now + 2.0)
      this.gain?.gain.linearRampToValueAtTime(0.14 * isMutedMultiplier, now + 2.0)
    }
  }

  stop() {
    if (this.ctx) {
      try {
        this.osc1?.stop()
        this.osc2?.stop()
        this.lfo?.stop()
        this.ctx.close()
      } catch (e) {}
      this.ctx = null
    }
  }
}

// ─── STORIES DATABASE ──────────────────────────────────────────

const CHAPTERS_DATABASE: Record<string, Chapter> = {
  'eclipse-aethelgard': {
    id: 'eclipse-aethelgard',
    title: 'The Eclipse of Aethelgard',
    subtitle: 'Living Chronicle — Dark Fantasy Realm',
    paragraphs: [
      {
        text: 'The sky was not blue; it was a bruised crimson, suffocated by the heavy ash drifting from the roaring peak of Mt. Thara. Below, the ancient stones of Aethelgard lay silent, weeping under the shadow of the great solar eclipse. Every breath tasted of iron and memories.',
        mood: 'dark_fantasy',
        intensity: 0.65,
        energy: 'stable',
        emotion: 'dread',
        atmosphere: 'cursed_ash'
      },
      {
        text: 'Sirius stepped over the charred remains of a colossal obsidian gate. In the dust, he found the shattered iron crown of the last king, its cold metal half-melted by volcanic magma. He brushed away the soot, exposing runic engravings that had not seen light in three centuries.',
        mood: 'dark_fantasy',
        intensity: 0.75,
        energy: 'descending',
        emotion: 'sorrow',
        atmosphere: 'forgotten_ruins'
      },
      {
        text: 'As his fingers traced the cold steel, the engravings flared with a faint, sickly purple luminescence. A low vibration shuddered through the hilt of his sword. Whisperings, like dry leaves scraping against stone, echoed in his mind. "The crown demands a throne of embers," they chanted.',
        mood: 'mystery_forbidden',
        intensity: 0.65,
        energy: 'ascending',
        emotion: 'paranoia',
        atmosphere: 'arcane_echoes'
      }
    ]
  },
  'stardust-vaults': {
    id: 'stardust-vaults',
    title: 'The Stardust Vaults',
    subtitle: 'Living Chronicle — Cosmic Fantasy Realm',
    paragraphs: [
      {
        text: 'Suspend in the cold velvet pathways of the Astral Nexus, the stardust vaults breathed slowly. Hexagonal crystalline shelves stretched infinitely, housing scrolls of burning blue energy that recorded the birth and death of constellations.',
        mood: 'cosmic_ascension',
        intensity: 0.50,
        energy: 'stable',
        emotion: 'wonder',
        atmosphere: 'celestial_shimmer'
      },
      {
        text: 'Lira focused her telescope on the coordinate matrix. A sequence of clockwork orbits clicked into perfect alignment. As the gears aligned, a beam of concentrated cyan light shot from the lens, striking a dormant crystal sphere in the center of the vault.',
        mood: 'cosmic_ascension',
        intensity: 0.70,
        energy: 'ascending',
        emotion: 'discovery',
        atmosphere: 'clockwork_resonance'
      },
      {
        text: 'The sphere hummed, fracturing into floating geometric facets that orbited her head like tiny moons. Each facet projected a localized frequency—a memory of a civilization that had transcended the stellar boundary. "We are the architects of the alignment," they whispered.',
        mood: 'mystery_forbidden',
        intensity: 0.80,
        energy: 'ascending',
        emotion: 'awe',
        atmosphere: 'geometric_records'
      }
    ]
  },
  'waking-runes': {
    id: 'waking-runes',
    title: 'Waking the Runes',
    subtitle: 'Living Chronicle — Forbidden Archive Realm',
    paragraphs: [
      {
        text: 'The silence inside the Forbidden Archive was absolute, a heavy pressure that pressed against the temples. Along the stone walls, glyphs lay dormant, carved deep into the black granite of the observatory floor by hands that had forgotten sunlight.',
        mood: 'mystery_forbidden',
        intensity: 0.45,
        energy: 'stable',
        emotion: 'apprehension',
        atmosphere: 'quiet_ink'
      },
      {
        text: 'He chanted the initial incantation, detuning the resonant hum of his sub-bass oscillator. Rhythmic interference waves rippled across the floor. One by one, the glyphs awoke, bleeding a soft, violet luminescence that pooled like glowing water.',
        mood: 'mystery_forbidden',
        intensity: 0.75,
        energy: 'ascending',
        emotion: 'curiosity',
        atmosphere: 'bleeding_glyphs'
      },
      {
        text: 'The stone divisions began to float, rearranging themselves in concentric circles. Geometry was moving, obeying a mathematical law written before the stars. In the center, the floor dissolved completely, opening a dark void that pulled at his coat.',
        mood: 'cosmic_ascension',
        intensity: 0.85,
        energy: 'ascending',
        emotion: 'vertigo',
        atmosphere: 'concentric_void'
      }
    ]
  },
  'mournful-silence': {
    id: 'mournful-silence',
    title: 'The Mournful Silence',
    subtitle: 'Living Chronicle — Mythological Realm',
    paragraphs: [
      {
        text: 'Kaelen knelt by the shattered brass frame of his companion core. A single tear rolled down his cheek, landing on the cold copper face. The loss was heavy—a silent grief that echoed through the empty clockwork vaults of the valley.',
        mood: 'tragic_emotion',
        intensity: 0.75,
        energy: 'descending',
        emotion: 'grief',
        atmosphere: 'copper_tears'
      },
      {
        text: 'He remembered when the core was alive, hummed with warm golden light, and whispered tales of the sky-kingdoms. Now, its gears were locked, rusted by the acidic rain of the wastes. He placed his hand on the cold chest plate, wishing for a heartbeat.',
        mood: 'tragic_emotion',
        intensity: 0.85,
        energy: 'descending',
        emotion: 'yearning',
        atmosphere: 'rust_lament'
      },
      {
        text: 'A faint click echoed inside the metal shell. Kaelen gasped, leaning closer. Deep inside the brass chassis, a tiny, residual spark of red energy flickered. It was a final, dying memory core trying to project its last recorded file.',
        mood: 'dark_fantasy',
        intensity: 0.65,
        energy: 'ascending',
        emotion: 'hope',
        atmosphere: 'spark_in_dark'
      }
    ]
  }
}

// ─── MAIN COMPONENT ────────────────────────────────────────────

export default function Reader() {
  const { chapterId } = useParams()
  const navigate = useNavigate()
  const { triggerTransition } = useStoryPortal()

  const currentChapterId = chapterId || 'eclipse-aethelgard'
  const hasError = chapterId && !CHAPTERS_DATABASE[chapterId]
  const chapter = CHAPTERS_DATABASE[currentChapterId] || CHAPTERS_DATABASE['eclipse-aethelgard']

  const [isFullscreen, setIsFullscreen] = useState(false)
  const [activeParaIndex, setActiveParaIndex] = useState(0)
  const [soundOn, setSoundOn] = useState(false)
  const [qualityMode, setQualityMode] = useState<'lesser' | 'grand'>(() => {
    return (localStorage.getItem('aetherius-quality') as 'lesser' | 'grand') || 'grand'
  })

  // Ceremonial States
  const [isAwakening, setIsAwakening] = useState(true)
  const [isExiting, setIsExiting] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const controlsTimerRef = useRef<number | null>(null)

  // Inactivity controls fade logic
  useEffect(() => {
    if (isAwakening || isExiting || hasError) return

    const resetControlsTimer = () => {
      setShowControls(true)
      if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current)
      controlsTimerRef.current = window.setTimeout(() => {
        setShowControls(false)
      }, 3000)
    }

    window.addEventListener('mousemove', resetControlsTimer)
    window.addEventListener('scroll', resetControlsTimer)
    resetControlsTimer()

    return () => {
      window.removeEventListener('mousemove', resetControlsTimer)
      window.removeEventListener('scroll', resetControlsTimer)
      if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current)
    }
  }, [isAwakening, isExiting, hasError])

  // Awakening sequence
  useEffect(() => {
    if (hasError) return
    const timer = setTimeout(() => {
      setIsAwakening(false)
    }, 2500)
    return () => clearTimeout(timer)
  }, [currentChapterId, hasError])

  // Listen to global quality mode shifts
  useEffect(() => {
    const handleQualityChange = (e: Event) => {
      const customEvent = e as CustomEvent
      setQualityMode(customEvent.detail)
    }
    window.addEventListener('aetherius-quality-change', handleQualityChange)
    return () => {
      window.removeEventListener('aetherius-quality-change', handleQualityChange)
    }
  }, [])

  const toggleQuality = () => {
    const nextQuality = qualityMode === 'grand' ? 'lesser' : 'grand'
    setQualityMode(nextQuality)
    localStorage.setItem('aetherius-quality', nextQuality)
    window.dispatchEvent(new CustomEvent('aetherius-quality-change', { detail: nextQuality }))
  }

  const synthRef = useRef<NarrativeSynthesizer | null>(null)
  const activePara = chapter.paragraphs[activeParaIndex] || chapter.paragraphs[0]
  const paragraphRefs = useRef<(HTMLParagraphElement | null)[]>([])

  // Reset references on saga route changes
  useEffect(() => {
    paragraphRefs.current = []
  }, [currentChapterId])

  // Scroll listener to automatically trace active paragraph in viewport center
  useEffect(() => {
    if (hasError || isAwakening) return
    const handleScroll = () => {
      if (paragraphRefs.current.length === 0) return
      
      const viewportCenter = window.innerHeight / 2
      let closestIndex = 0
      let minDistance = Infinity

      paragraphRefs.current.forEach((el, index) => {
        if (!el) return
        const rect = el.getBoundingClientRect()
        const elementCenter = rect.top + rect.height / 2
        const distance = Math.abs(elementCenter - viewportCenter)

        if (distance < minDistance) {
          minDistance = distance
          closestIndex = index
        }
      })

      setActiveParaIndex(closestIndex)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    const timer = setTimeout(handleScroll, 100)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      clearTimeout(timer)
    }
  }, [currentChapterId, hasError, isAwakening])

  // Initialize and update synthesizer
  useEffect(() => {
    if (hasError) return
    if (!synthRef.current) {
      synthRef.current = new NarrativeSynthesizer()
    }
    
    if (soundOn) {
      synthRef.current.init()
      synthRef.current.transitionTo(activePara.mood, activePara.intensity)
    } else {
      synthRef.current.setMute(true)
    }

    return () => {
      if (synthRef.current) {
        synthRef.current.stop()
        synthRef.current = null
      }
    }
  }, [currentChapterId, hasError])

  // React to paragraph changes
  useEffect(() => {
    if (synthRef.current && soundOn && !hasError) {
      synthRef.current.transitionTo(activePara.mood, activePara.intensity)
    }
  }, [activeParaIndex, soundOn, hasError])

  const toggleSound = () => {
    if (!synthRef.current) {
      synthRef.current = new NarrativeSynthesizer()
    }
    const nextSoundState = !soundOn
    setSoundOn(nextSoundState)
    synthRef.current.setMute(!nextSoundState)
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {})
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  const exitReader = () => {
    setIsExiting(true)
    if (synthRef.current) {
      synthRef.current.stop()
    }
    setTimeout(() => {
      triggerTransition(() => {
        navigate('/library')
      })
    }, 1200)
  }

  const nextChapter = () => {
    const keys = Object.keys(CHAPTERS_DATABASE)
    const curIdx = keys.indexOf(currentChapterId)
    if (curIdx !== -1 && curIdx < keys.length - 1) {
      triggerTransition(() => {
        navigate(`/read/${keys[curIdx + 1]}`)
      })
    }
  }

  const prevChapter = () => {
    const keys = Object.keys(CHAPTERS_DATABASE)
    const curIdx = keys.indexOf(currentChapterId)
    if (curIdx > 0) {
      triggerTransition(() => {
        navigate(`/read/${keys[curIdx - 1]}`)
      })
    }
  }

  // Get active background class based on paragraph mood
  const getAtmosphereBackground = () => {
    if (qualityMode === 'lesser') {
      return 'radial-gradient(circle at 50% 50%, rgba(16, 22, 37, 0.9) 0%, rgba(7, 9, 15, 1) 100%)'
    }
    switch (activePara.mood) {
      case 'dark_fantasy':
        return 'radial-gradient(circle at 50% 50%, rgba(176, 18, 42, 0.14) 0%, rgba(7, 9, 15, 1) 100%)'
      case 'cosmic_ascension':
        return 'radial-gradient(circle at 50% 50%, rgba(103, 223, 255, 0.12) 0%, rgba(7, 9, 15, 1) 100%)'
      case 'mystery_forbidden':
        return 'radial-gradient(circle at 50% 50%, rgba(139, 108, 255, 0.15) 0%, rgba(7, 9, 15, 1) 100%)'
      case 'war_chaos':
        return 'radial-gradient(circle at 50% 50%, rgba(213, 178, 108, 0.12) 0%, rgba(7, 9, 15, 1) 100%)'
      case 'tragic_emotion':
        return 'radial-gradient(circle at 50% 50%, rgba(43, 47, 58, 0.18) 0%, rgba(7, 9, 15, 1) 100%)'
      default:
        return 'radial-gradient(circle at 50% 50%, rgba(16, 22, 37, 0.6) 0%, rgba(7, 9, 15, 1) 100%)'
    }
  }

  // ─── ERROR STATE (BRIDGE COLLAPSE) ─────────────────────────────
  if (hasError) {
    return (
      <div className="min-h-screen bg-void flex flex-col items-center justify-center relative overflow-hidden text-center p-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(176,18,42,0.15)_0%,transparent_70%)] pointer-events-none" />
        
        <div className="w-16 h-16 rounded-full border border-[#B0122A] flex items-center justify-center font-runic text-xl text-[#B0122A] mb-8 animate-pulse">
          ᛒ
        </div>
        
        <h2 className="font-sacred text-[22px] text-stone-white tracking-widest mb-3">
          The dimensional bridge collapsed.
        </h2>
        
        <p className="font-reading text-[14px] text-sand/70 max-w-sm mb-8 leading-relaxed">
          The coordinate matrix for chronicle "{chapterId}" could not be aligned. The transmission has dissolved back into the void.
        </p>

        <ArcaneButton onClick={() => navigate('/library')} variant="primary" magical>
          Restore Connection
        </ArcaneButton>
      </div>
    )
  }

  // ─── LOADING STATE (CEREMONIAL ENTRY) ──────────────────────────
  if (isAwakening) {
    return (
      <div className="min-h-screen bg-void flex flex-col items-center justify-center relative overflow-hidden">
        <div 
          className="absolute inset-0 transition-opacity duration-1000" 
          style={{
            background: `radial-gradient(circle at 50% 50%, ${
              activePara.mood === 'cosmic_ascension' ? 'rgba(103, 223, 255, 0.12)' : 'rgba(139, 108, 255, 0.12)'
            } 0%, rgba(7, 9, 15, 1) 100%)`
          }}
        />

        <div className="relative w-48 h-48 flex items-center justify-center animate-portal-expand">
          <svg className="absolute w-full h-full animate-spin-cw text-[#D5B26C] opacity-70" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 6" />
            <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="10 15" />
          </svg>
          <svg className="absolute w-[80%] h-[80%] animate-spin-ccw text-cyan opacity-80" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 4" />
          </svg>
          <span className="font-runic text-2xl text-stone-white animate-pulse">ᛉ</span>
        </div>

        <p className="font-display text-[11px] tracking-[0.3em] text-[#D5B26C] uppercase mt-8 animate-pulse">
          Aligning Realm Sanctuary...
        </p>
      </div>
    )
  }

  // ─── IMMERSIVE EXIT TRANSITION SCREEN ──────────────────────────
  if (isExiting) {
    return (
      <div className="min-h-screen bg-void flex flex-col items-center justify-center relative overflow-hidden animate-[fadeOut_1.2s_ease-in-out_forwards]">
        <p className="font-display text-[12px] tracking-[0.3em] text-sand/40 uppercase animate-pulse">
          Returning to Citadel Archives...
        </p>
      </div>
    )
  }

  return (
    <div 
      className="min-h-screen text-stone-white font-serif relative overflow-hidden transition-all duration-[1800ms] ease-in-out bg-void"
      style={{ background: getAtmosphereBackground() }}
    >
      {/* ─── THE ETERNAL COMPANION ─── */}
      <CompanionSpark
        currentMood={activePara.mood}
        currentEmotion={activePara.emotion}
        currentIntensity={activePara.intensity}
      />

      {/* ─── LAYER 1: AMBIENT PARTICLES ─── */}
      {qualityMode === 'grand' && (
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          {activePara.mood === 'dark_fantasy' && (
            <div className="absolute inset-0">
              {[1, 2, 3, 4].map((n) => (
                <div 
                  key={n} 
                  className={`absolute w-1.5 h-1.5 rounded-full bg-[#B0122A] blur-[0.5px] animate-ash-${(n % 3) + 1}`}
                  style={{
                    left: `${15 + n * 20}%`,
                    animationDuration: `${10 + n * 3}s`,
                    opacity: 0.15 + activePara.intensity * 0.4
                  }}
                />
              ))}
            </div>
          )}

          {activePara.mood === 'cosmic_ascension' && (
            <div className="absolute inset-0">
              <div className="absolute top-1/4 left-1/4 w-1 h-1 rounded-full bg-stone-white animate-ping" style={{ animationDuration: '4s' }} />
              <div className="absolute top-2/3 right-1/4 w-1.5 h-1.5 rounded-full bg-stone-white animate-ping" style={{ animationDuration: '6s', animationDelay: '2s' }} />
              
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.06]">
                <div className="w-[110vw] h-[110vh] border border-cyan rounded-full animate-stars-drift" />
                <div className="w-[80vw] h-[80vh] border border-violet rounded-full animate-stars-drift absolute" style={{ animationDelay: '1.5s' }} />
              </div>
            </div>
          )}

          {activePara.mood === 'war_chaos' && (
            <div className="absolute inset-0">
              {[1, 2, 3, 4, 5].map((n) => (
                <div 
                  key={n} 
                  className="absolute w-1 h-1 rounded-full bg-[#D5B26C] animate-ash-1"
                  style={{
                    left: `${10 + n * 16}%`,
                    animationDuration: `${5 + n * 1.5}s`,
                    opacity: 0.4 + activePara.intensity * 0.4
                  }}
                />
              ))}
              <div className="absolute inset-0 bg-[#D5B26C]/[0.015] animate-pulse pointer-events-none" style={{ animationDuration: '0.4s' }} />
            </div>
          )}

          {activePara.mood === 'mystery_forbidden' && (
            <div className="absolute inset-0">
              {[1, 2, 3].map((n) => (
                <div 
                  key={n} 
                  className="absolute w-1.5 h-1.5 rounded-full bg-[#2EE6A6] blur-[0.5px] animate-ash-2"
                  style={{
                    left: `${25 + n * 22}%`,
                    animationDuration: `${14 + n * 3}s`,
                    opacity: 0.3
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── LAYER 2: ENVIRONMENTAL FOG ─── */}
      {qualityMode === 'grand' && (
        <div className="absolute inset-0 pointer-events-none z-0">
          <div 
            className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(43,47,58,0.15)_0%,transparent_80%)] animate-mist-drift transition-opacity duration-[1500ms]"
            style={{ 
              filter: 'blur(35px)',
              opacity: activePara.mood === 'tragic_emotion' ? 0.9 : activePara.mood === 'dark_fantasy' ? 0.6 : 0.2
            }}
          />
        </div>
      )}

      {/* ─── LAYER 3: CELESTIAL ROTATING GEOMETRY ─── */}
      {qualityMode === 'grand' && (
        <div 
          className="absolute inset-0 pointer-events-none z-0 flex items-center justify-center transition-all duration-[1800ms] ease-in-out"
          style={{
            opacity: (activePara.mood === 'cosmic_ascension' || activePara.mood === 'mystery_forbidden') ? 0.22 : 0.04
          }}
        >
          <svg className="w-[340px] h-[340px] animate-spin-cw text-violet" viewBox="0 0 100 100">
            <polygon points="50,12 88,78 12,78" fill="none" stroke="currentColor" strokeWidth="0.4" />
            <polygon points="50,88 88,22 12,22" fill="none" stroke="currentColor" strokeWidth="0.4" />
          </svg>
          <svg className="w-[500px] h-[500px] animate-spin-ccw-slow text-cyan absolute" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="41" fill="none" stroke="currentColor" strokeWidth="0.2" strokeDasharray="6 4" />
            <circle cx="50" cy="50" r="37" fill="none" stroke="currentColor" strokeWidth="0.4" />
          </svg>
        </div>
      )}

      {/* ─── TOP CONTROL BAR ─── */}
      <div 
        className={`fixed top-0 left-0 right-0 h-16 bg-[#07090F]/85 backdrop-blur-md border-b border-stone-grey/15 flex items-center justify-between px-6 transition-all duration-500 z-50 ${
          showControls ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <button 
          onClick={exitReader} 
          className="flex items-center gap-2 text-sand hover:text-stone-white font-sans text-xs uppercase tracking-widest transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} /> Exit Sanctuary
        </button>

        {/* Real-time sync tracker */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-stone-grey/25 bg-void/50 font-mono text-[9px] text-[#D5B26C] tracking-widest uppercase">
          <Radio size={10} className="animate-pulse text-[#2EE6A6]" />
          <span>Synchronized: {activePara.mood.replace('_', ' ')}</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Cosmic Quality Toggle */}
          <button
            onClick={toggleQuality}
            className={`px-3 py-1.5 rounded-full border text-[9px] font-mono tracking-wider transition-all duration-300 cursor-pointer ${
              qualityMode === 'lesser'
                ? 'border-[#8B6CFF] text-[#8B6CFF] bg-[#8B6CFF]/5 hover:shadow-[0_0_12px_rgba(139,108,255,0.3)] hover:text-stone-white hover:border-stone-white'
                : 'border-stone-grey/30 text-sand hover:text-stone-white hover:border-cyan/50 hover:shadow-[0_0_12px_rgba(103,223,255,0.2)]'
            }`}
          >
            {qualityMode === 'lesser' ? '[ LESSER MAGIC ]' : '[ GRAND MAGIC ]'}
          </button>

          {/* Audio controller */}
          <button 
            onClick={toggleSound}
            className={`p-2 rounded-full border transition-all cursor-pointer ${
              soundOn 
                ? 'border-emerald text-emerald bg-emerald/5 hover:shadow-[0_0_10px_rgba(46,230,166,0.2)]'
                : 'border-stone-grey/20 text-stone-grey hover:text-stone-white'
            }`}
          >
            {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          <button 
            onClick={toggleFullscreen}
            className="text-stone-grey hover:text-stone-white p-2 rounded-full hover:bg-stone-grey/10 transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </div>

      {/* ─── REAL-TIME STORY TELEMETRY HUD ─── */}
      <div 
        className={`fixed left-6 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col gap-5 p-5 bg-[#07090F]/65 backdrop-blur-xl border border-stone-grey/20 rounded-2xl w-52 font-mono text-[9px] text-sand/80 transition-opacity duration-500 ${
          showControls ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-2 pb-2 border-b border-stone-grey/10">
          <BarChart2 size={12} className="text-[#D5B26C]" />
          <span className="font-display text-[10px] text-[#D5B26C] tracking-wider uppercase">NARRATIVE HUD</span>
        </div>
        
        <div className="space-y-3">
          <div>
            <span className="text-stone-grey block uppercase tracking-wider mb-0.5">Focus State</span>
            <span className="text-stone-white uppercase tracking-widest text-[10px] font-bold block">
              [ SEC-00{activeParaIndex + 1} ]
            </span>
          </div>
          <div>
            <span className="text-stone-grey block uppercase tracking-wider mb-0.5">Atmosphere</span>
            <span className="text-[#2EE6A6] uppercase tracking-widest block font-medium">
              {activePara.atmosphere.replace('_', ' ')}
            </span>
          </div>
          <div>
            <span className="text-stone-grey block uppercase tracking-wider mb-0.5">Intensity Value</span>
            <span className="text-stone-white block">
              {(activePara.intensity * 100).toFixed(0)}%
            </span>
          </div>
          <div>
            <span className="text-stone-grey block uppercase tracking-wider mb-0.5">Energy State</span>
            <span className="text-cyan uppercase tracking-widest block">
              {activePara.energy}
            </span>
          </div>
          <div>
            <span className="text-stone-grey block uppercase tracking-wider mb-0.5">Dominant Emotion</span>
            <span className="text-stone-white uppercase tracking-widest block">
              {activePara.emotion}
            </span>
          </div>
          <div>
            <span className="text-stone-grey block uppercase tracking-wider mb-0.5">Frequency Output</span>
            <span className="text-violet block font-semibold">
              {activePara.mood === 'cosmic_ascension' 
                ? '130.8 Hz (C3)' 
                : activePara.mood === 'dark_fantasy' 
                  ? '55.0 Hz (A1)' 
                  : '65.4 Hz (C2)'}
            </span>
          </div>
        </div>
      </div>

      {/* ─── MAIN READER SANCTUARY CONTENT ─── */}
      <div 
        className={`max-w-[700px] mx-auto px-6 pb-24 relative z-10 transition-all duration-[1200ms] ${
          isFullscreen ? 'pt-16 max-w-[740px]' : 'pt-32'
        }`}
      >
        {/* Chapter Header */}
        <div className="text-center mb-20 select-none">
          <span className="font-mono text-[#D5B26C] text-xs uppercase tracking-[0.25em] mb-4 inline-block">
            {chapter.subtitle}
          </span>
          <h1 className="font-display text-3xl sm:text-5xl text-stone-white uppercase tracking-wider leading-tight">
            {chapter.title}
          </h1>
          <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-[#D5B26C] to-transparent mx-auto mt-6" />
        </div>

        {/* Content Paragraph Block */}
        <div className="font-reading text-lg sm:text-[19px] leading-[1.9] space-y-12 tracking-wide font-light">
          {chapter.paragraphs.map((para, i) => {
            const isActive = activeParaIndex === i
            
            let typographyClass = 'transition-all duration-[1200ms] ease-in-out py-3 rounded px-4 cursor-pointer border-l-2 border-transparent '
            
            if (isActive) {
              typographyClass += 'text-stone-white bg-[#07090F]/45 border-l-[#D5B26C] '
              if (qualityMode === 'grand') {
                if (para.mood === 'cosmic_ascension') {
                  typographyClass += 'text-shadow-[0_0_12px_rgba(103,223,255,0.4)] tracking-[0.03em] '
                } else if (para.mood === 'mystery_forbidden') {
                  typographyClass += 'text-shadow-[0_0_15px_rgba(139,108,255,0.55)] animate-pulse '
                } else if (para.mood === 'war_chaos') {
                  typographyClass += 'font-semibold tracking-normal border-l-[#B0122A] '
                } else if (para.mood === 'tragic_emotion') {
                  typographyClass += 'italic text-sand font-light opacity-90 '
                } else if (para.mood === 'dark_fantasy') {
                  typographyClass += 'text-shadow-[0_0_10px_rgba(176,18,42,0.3)] '
                }
              }
            } else {
              typographyClass += 'hover:text-stone-white/90 hover:bg-stone-grey/[0.02] opacity-55 '
            }

            return (
              <p 
                key={i} 
                ref={el => { paragraphRefs.current[i] = el }}
                onMouseEnter={() => setActiveParaIndex(i)}
                onClick={() => setActiveParaIndex(i)}
                className={typographyClass}
              >
                {i === 0 ? (
                  <span className="font-display text-4xl text-[#D5B26C] mr-2 float-left select-none pt-0.5">
                    {para.text.charAt(0)}
                  </span>
                ) : null}
                {i === 0 ? para.text.substring(1) : para.text}
              </p>
            )
          })}
        </div>

        {/* Pagination Controls */}
        <div 
          className={`flex justify-between items-center mt-24 pt-8 border-t border-stone-grey/15 select-none transition-opacity duration-500 ${
            showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <button
            onClick={prevChapter}
            disabled={currentChapterId === 'eclipse-aethelgard'}
            className="px-5 py-2.5 rounded-full border border-stone-grey/25 text-stone-grey hover:text-stone-white hover:border-stone-white/40 disabled:opacity-20 disabled:cursor-not-allowed text-xs font-mono uppercase tracking-widest transition-all cursor-pointer"
          >
            &larr; Prev Chronicle
          </button>
          
          <button
            onClick={nextChapter}
            disabled={currentChapterId === 'mournful-silence'}
            className="px-5 py-2.5 rounded-full border border-[#D5B26C]/40 text-[#D5B26C] hover:bg-[#D5B26C]/10 disabled:opacity-20 disabled:cursor-not-allowed text-xs font-mono uppercase tracking-widest transition-all cursor-pointer"
          >
            Next Chronicle &rarr;
          </button>
        </div>
      </div>

      {/* Footer indicator tag */}
      {showControls && (
        <div className="fixed bottom-6 left-6 z-40 font-mono text-[9px] text-stone-grey uppercase tracking-widest flex items-center gap-1.5 select-none transition-opacity duration-500">
          <BookOpen size={10} className="text-[#D5B26C]" /> Sanctuary Reading Mode Active
        </div>
      )}
    </div>
  )
}
