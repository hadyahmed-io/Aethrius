import { useRef, useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import { gsap, useGSAP } from '../hooks/useGSAP'
import SacredSectionHeader from '../components/SacredSectionHeader'
import { useStoryPortal } from '../components/ui/StoryPortalTransition'
import AudioSFXManager from '../lib/audioSFX'
import MemoryEngine from '../lib/memoryEngine'

const PROPHECIES = [
  {
    type: 'ORACLE PROPHECY',
    title: 'Alignment of mt. thara',
    text: 'Your next alignment leads to the frozen copper spires under Mt. Thara, where the obsidian crown awaits Sirian blood.',
    sigil: 'ᚠ',
    target: 'eclipse-aethelgard',
    color: '#B0122A',
  },
  {
    type: 'ARCHIVE WHISPER',
    title: 'The Sunken Archives Chirp',
    text: 'A distant hollow call echoes from the underwater ruins. The runic circles have detuned. Restore the coordinate resonance.',
    sigil: 'ᛇ',
    target: 'waking-runes',
    color: '#8B6CFF',
  },
  {
    type: 'SECRET PATH',
    title: 'nexus clockwork shift',
    text: 'The celestial clockwork of the Astral Nexus has shifted slightly. Tap the stardust pathway to realign your guide.',
    sigil: 'ᛈ',
    target: 'stardust-vaults',
    color: '#67DFFF',
  },
]

export default function Oracle() {
  const sectionRef = useRef<HTMLElement>(null)
  const navigate = useNavigate()
  const { triggerTransition } = useStoryPortal()
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const [whisper, setWhisper] = useState('')

  useEffect(() => {
    const whispers = [
      "A forgotten chronicle awaits.",
      "The archive remembers your last journey.",
      "The stars aligned unexpectedly.",
      "Search the margins; ancient runes hold the key.",
      "The Null Sphere has shifted, aligning the observatory."
    ]
    const stories = MemoryEngine.getVisitedStories()
    if (stories.length > 0) {
      setWhisper(whispers[1])
    } else {
      setWhisper(whispers[0])
    }
    const interval = setInterval(() => {
      const idx = Math.floor(Math.random() * whispers.length)
      setWhisper(whispers[idx])
    }, 9000)
    return () => clearInterval(interval)
  }, [])

  useGSAP(() => {
    if (!sectionRef.current) return
    const items = sectionRef.current.querySelectorAll('.oracle-node')
    gsap.fromTo(
      items,
      { opacity: 0, scale: 0.95, y: 30 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.9,
        stagger: 0.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
        },
      }
    )
  }, [])

  const handlePortalEnter = (storyId: string) => {
    AudioSFXManager.playSelect()
    triggerTransition(() => {
      navigate(`/read/${storyId}`)
    })
  }

  return (
    <section
      id="oracle"
      ref={sectionRef}
      className="relative w-full py-32 lg:py-40 overflow-hidden bg-void"
    >
      {/* Background Sacred Astronomy Ring */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] z-0">
        <svg className="w-[600px] h-[600px] animate-spin-cw-slow" viewBox="0 0 100 100" fill="none" stroke="#D5B26C">
          <circle cx="50" cy="50" r="48" strokeWidth="0.5" strokeDasharray="2 4" />
          <circle cx="50" cy="50" r="38" strokeWidth="0.8" />
          <polygon points="50,12 83,69 17,69" strokeWidth="0.5" />
          <polygon points="50,88 83,31 17,31" strokeWidth="0.5" />
        </svg>
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-12">
        <SacredSectionHeader
          eyebrow="[ 004 ] — LAYER VI"
          title="The Oracle Ledger"
          subtitle="The archive remembers your aura. Tap a prophecy constellation to follow a secret path."
        />

        <div className="flex flex-col gap-8 mt-16 max-w-4xl mx-auto">
          {PROPHECIES.map((prophecy, idx) => {
            const isHovered = hoveredIdx === idx
            return (
              <div
                key={idx}
                onMouseEnter={() => {
                  setHoveredIdx(idx)
                  AudioSFXManager.playMysticHover()
                }}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => handlePortalEnter(prophecy.target)}
                className={`oracle-node opacity-0 p-8 rounded-2xl border transition-all duration-500 cursor-pointer flex flex-col md:flex-row items-start md:items-center gap-6 relative overflow-hidden ${
                  isHovered
                    ? 'bg-obsidian border-stone-white/20 shadow-[0_10px_30px_rgba(0,0,0,0.4)]'
                    : 'bg-transparent border-stone-grey/25'
                }`}
                style={{
                  boxShadow: isHovered ? `0 0 20px ${prophecy.color}10` : 'none',
                }}
              >
                {/* Floating side glow */}
                <div
                  className="absolute -left-12 top-1/2 -translate-y-1/2 w-24 h-24 rounded-full pointer-events-none opacity-20 blur-[30px] transition-opacity duration-500"
                  style={{
                    background: prophecy.color,
                    opacity: isHovered ? 0.35 : 0.05,
                  }}
                />

                {/* Left Sigil Node */}
                <div
                  className="flex-shrink-0 w-16 h-16 rounded-full border flex items-center justify-center transition-all duration-500 font-runic text-[20px]"
                  style={{
                    borderColor: isHovered ? prophecy.color : 'rgba(213, 178, 108, 0.15)',
                    color: isHovered ? prophecy.color : '#C9D0D9',
                    boxShadow: isHovered ? `0 0 15px ${prophecy.color}25` : 'none',
                  }}
                >
                  {prophecy.sigil}
                </div>

                {/* Info */}
                <div className="flex-1">
                  <span
                    className="font-mono text-[9px] uppercase tracking-[0.25em] mb-1.5 block transition-colors duration-300"
                    style={{ color: isHovered ? prophecy.color : '#A8967A' }}
                  >
                    {prophecy.type}
                  </span>
                  <h4 className="font-display text-[16px] text-stone-white mb-2 leading-none">
                    {prophecy.title}
                  </h4>
                  <p className="font-reading text-[14px] leading-relaxed opacity-75">
                    {prophecy.text}
                  </p>
                </div>

                {/* Traversal Arrow */}
                <div className="md:self-center">
                  <span
                    className="font-mono text-[11px] uppercase tracking-widest flex items-center gap-2 border border-transparent py-1 px-3 rounded-full transition-all duration-300"
                    style={{
                      borderColor: isHovered ? prophecy.color + '44' : 'transparent',
                      color: isHovered ? '#E8EDF7' : 'rgba(201, 208, 217, 0.4)',
                    }}
                  >
                    TRAVERSE &rarr;
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {/* System 08: Whisper Engine Display */}
        {whisper && (
          <div className="text-center mt-16 animate-text-breath select-none">
            <p className="font-serif italic text-[13px] text-[#D5B26C] tracking-widest opacity-85">
              “ {whisper} ”
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
