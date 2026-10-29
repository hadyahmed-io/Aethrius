import { useState } from 'react'
import { Sparkles, Compass, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useStoryPortal } from './StoryPortalTransition'
import AudioSFXManager from '../../lib/audioSFX'

const PROPHECIES = [
  {
    whisper: "The stars whisper that this chronicle may resonate with your soul.",
    title: "The Shattered Veil",
    genre: "Dark Fantasy",
    desc: "A realm fractured between life and death where ghosts walk among the living and the dead hold sovereign empires.",
    accent: "#7A3DF0",
    route: "/library",
  },
  {
    whisper: "A forgotten legend has awakened in your path, explorer of realms.",
    title: "Aethelgard: The Golden Age",
    genre: "Medieval Fantasy",
    desc: "The pinnacle of chivalry, court intrigue, and dragon-touched nobility. Beneath the crown lies forbidden bloodlines.",
    accent: "#C8A24A",
    route: "/library",
  },
  {
    whisper: "The Archive has uncovered a story aligned with your cosmic destiny.",
    title: "Neon Jannah",
    genre: "Cyberpunk",
    desc: "Ancient faith meets transhumanist corporate cyberware in a glowing megacity. Embark on a pilgrimage into the mainframe.",
    accent: "#B0122A",
    route: "/library",
  },
  {
    whisper: "An ancient frequency directs your attention to the depths of the ocean.",
    title: "The Sunken Archives",
    genre: "Mystery",
    desc: "An underwater civilization built on the structures of a drowned world. A mystery that remains unsolved for millennia.",
    accent: "#4CC9F0",
    route: "/library",
  },
  {
    whisper: "A dying constellation ignites to illuminate this ruined garden.",
    title: "Ashes of Eden",
    genre: "Apocalypse",
    desc: "Floating sky-islands are the final refuge of humanity above a toxic vapor sea. An empire of faith built on ashes.",
    accent: "#2EE6A6",
    route: "/library",
  }
]

export default function OracleWheel() {
  const [index, setIndex] = useState(0)
  const [isSpinning, setIsSpinning] = useState(false)
  const navigate = useNavigate()
  const { triggerTransition } = useStoryPortal()

  const consultOracle = () => {
    if (isSpinning) return
    setIsSpinning(true)
    AudioSFXManager.playRunicClick()

    let nextIdx = index
    while (nextIdx === index) {
      nextIdx = Math.floor(Math.random() * PROPHECIES.length)
    }

    setTimeout(() => {
      setIndex(nextIdx)
      setIsSpinning(false)
      AudioSFXManager.playChime()
    }, 1200)
  }

  const current = PROPHECIES[index]

  const handleEnter = () => {
    AudioSFXManager.playPortalWarp()
    triggerTransition(() => {
      navigate(current.route)
    })
  }

  return (
    <div className="relative w-full max-w-4xl mx-auto rounded-2xl border border-stone-grey/30 bg-charcoal/80 backdrop-blur-xl p-8 lg:p-12 overflow-hidden shadow-2xl">
      {/* Dynamic atmospheric background glow */}
      <div 
        className="absolute -right-20 -top-20 w-80 h-80 rounded-full blur-[100px] pointer-events-none transition-all duration-1000"
        style={{ background: current.accent, opacity: 0.12 }}
      />
      <div 
        className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full blur-[100px] pointer-events-none transition-all duration-1000"
        style={{ background: current.accent, opacity: 0.08 }}
      />

      <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 lg:gap-12">
        {/* Left: Rotating Celestial Wheel */}
        <div className="relative flex-shrink-0 flex items-center justify-center w-[200px] h-[200px] sm:w-[240px] sm:h-[240px]">
          {/* Glow border ring */}
          <div 
            className="absolute inset-0 rounded-full border border-dashed transition-all duration-1200"
            style={{
              borderColor: current.accent,
              filter: `drop-shadow(0 0 10px ${current.accent})`,
              boxShadow: `inset 0 0 20px ${current.accent}22`,
              transform: isSpinning ? 'rotate(360deg)' : 'rotate(0)',
              transitionTimingFunction: 'cubic-bezier(0.2, 0.8, 0.2, 1)'
            }}
          />

          {/* Astrolabe SVG Dial */}
          <svg
            className={`w-full h-full p-4 transition-transform duration-1200 ease-out ${isSpinning ? 'animate-spin' : ''}`}
            viewBox="0 0 100 100"
            fill="none"
          >
            <circle cx="50" cy="50" r="46" stroke="rgba(200, 162, 74, 0.2)" strokeWidth="0.5" />
            <circle cx="50" cy="50" r="38" stroke={current.accent} strokeWidth="0.75" strokeDasharray="3 3" opacity="0.6" />
            <circle cx="50" cy="50" r="28" stroke="rgba(200, 162, 74, 0.3)" strokeWidth="0.5" />
            <line x1="50" y1="4" x2="50" y2="96" stroke="rgba(200, 162, 74, 0.2)" strokeWidth="0.5" />
            <line x1="4" y1="50" x2="96" y2="50" stroke="rgba(200, 162, 74, 0.2)" strokeWidth="0.5" />
            {/* Runic notches */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <circle
                key={deg}
                cx={50 + 42 * Math.cos((deg * Math.PI) / 180)}
                cy={50 + 42 * Math.sin((deg * Math.PI) / 180)}
                r="1.5"
                fill={current.accent}
              />
            ))}
          </svg>

          {/* Center Consult Button */}
          <button
            onClick={consultOracle}
            disabled={isSpinning}
            className="absolute inset-[30%] rounded-full bg-void border border-stone-grey/40 hover:border-gold transition-all duration-300 flex flex-col items-center justify-center gap-1 group shadow-lg hover:scale-105 active:scale-95 disabled:opacity-60"
            title="Spin the Astrolabe Wheel"
          >
            <Sparkles 
              className={`w-5 h-5 text-gold transition-transform duration-500 ${isSpinning ? 'rotate-180 scale-125' : 'group-hover:rotate-12'}`} 
            />
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-sand group-hover:text-stone-white">
              {isSpinning ? 'Divining' : 'Consult'}
            </span>
          </button>
        </div>

        {/* Right: Prophecy Details */}
        <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-stone-grey/40 bg-void/50 text-[11px] font-mono uppercase tracking-[0.14em] text-sand mb-3">
            <Compass className="w-3.5 h-3.5 text-gold" />
            <span>{current.genre}</span>
          </div>

          <h3 className="font-heading text-2xl sm:text-3xl text-stone-white mb-2 tracking-wide font-normal">
            {current.title}
          </h3>

          <p className="font-body text-sand text-[14px] leading-relaxed mb-4 max-w-lg">
            {current.desc}
          </p>

          <blockquote className="italic font-serif text-[13px] text-sand/80 border-l-2 pl-3 py-1 mb-6 border-gold/40 max-w-md">
            "{current.whisper}"
          </blockquote>

          <button
            onClick={handleEnter}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-gold/30 bg-gold/10 hover:bg-gold/20 text-gold font-body text-[13px] uppercase tracking-[0.1em] transition-all duration-300 group shadow-md hover:shadow-gold/10"
          >
            <span>Seek This Destiny</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  )
}