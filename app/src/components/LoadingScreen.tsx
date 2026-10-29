import { useEffect, useState } from 'react'

interface Props {
  onComplete: () => void
}

const STATUS_MESSAGES = [
  'ALIGNING THE ASTROLOGICAL PLANES...',
  'CALIBRATING CELESTIAL ORBITS...',
  'WEAVING INTERSTELLAR TIMELINES...',
  'DECODING ANCIENT CONSTELLATIONS...',
  'AWAKENING AETHERIUS...',
  'OPENING THE GRAND LIBRARY...',
  'STABILIZING REALM CONNECTIONS...',
  'SUMMONING LOST CHRONICLES...',
]

export default function LoadingScreen({ onComplete }: Props) {
  const [visible, setVisible] = useState(true)
  const [fading, setFading] = useState(false)
  const [statusIndex, setStatusIndex] = useState(0)
  const [textFade, setTextFade] = useState(false)

  // Status message rotation
  useEffect(() => {
    const textInterval = setInterval(() => {
      setTextFade(true)
      setTimeout(() => {
        setStatusIndex((prev) => (prev + 1) % STATUS_MESSAGES.length)
        setTextFade(false)
      }, 200)
    }, 1800)

    // Complete loading after the sequence finishes
    const timer = setTimeout(() => {
      setFading(true)
      setTimeout(() => {
        setVisible(false)
        onComplete()
      }, 1000)
    }, 6200)

    return () => {
      clearInterval(textInterval)
      clearTimeout(timer)
    }
  }, [onComplete])

  if (!visible) return null

  return (
    <div
      className={`fixed inset-0 z-[10000] bg-void-black flex flex-col items-center justify-center transition-opacity duration-1000 overflow-hidden ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Background Deep Cosmic Nebulae & Drifting Particles */}
      <div className="absolute inset-0 pointer-events-none opacity-40">
        <div
          className="absolute inset-0 bg-radial-gradient"
          style={{
            background: 'radial-gradient(circle at 50% 50%, rgba(122, 61, 240, 0.15) 0%, rgba(14, 26, 43, 0.05) 50%, rgba(5, 5, 8, 1) 100%)',
          }}
        />
        {/* Soft floating blur spots to mimic shifting nebulae */}
        <div className="absolute top-1/4 left-1/3 w-96 h-96 rounded-full bg-violet/10 blur-[80px] animate-[float_10s_ease-in-out_infinite]" />
        <div className="absolute bottom-1/4 right-1/3 w-[400px] h-[400px] rounded-full bg-cyan/5 blur-[100px] animate-[float_14s_ease-in-out_infinite_reverse]" />
      </div>

      {/* Main Astrolabe Wrapper */}
      <div className="relative w-[320px] h-[320px] sm:w-[480px] sm:h-[480px] flex items-center justify-center">
        {/* Ambient Back Glow */}
        <div className="absolute w-[200px] h-[200px] sm:w-[300px] sm:h-[300px] rounded-full bg-[rgba(200,162,74,0.06)] filter blur-[50px] pointer-events-none" />

        <svg
          viewBox="0 0 500 500"
          className="w-full h-full select-none overflow-visible"
          style={{
            ['--heart-glow' as any]: 'rgba(200, 162, 74, 0.5)',
          }}
        >
          {/* Definitions */}
          <defs>
            <radialGradient id="heartGradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#4CC9F0" />
              <stop offset="60%" stopColor="#C8A24A" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#7A3DF0" stopOpacity="0" />
            </radialGradient>

            {/* Circular paths for texts */}
            {/* Note: Path d attributes define clockwise/counter-clockwise rings */}
            <path id="outerRingPath" d="M 250, 40 A 210, 210 0 1,1 249.9, 40" fill="none" />
            <path id="calibrationPath" d="M 250, 80 A 170, 170 0 1,0 250.1, 80" fill="none" />
          </defs>

          {/* ====================================================
              LAYER 1: Outer Celestial Ring (Runic / Zodiacs)
              ==================================================== */}
          <g className="animate-spin-cw-slow origin-center">
            {/* The structural border */}
            <circle cx="250" cy="250" r="210" stroke="#C8A24A" strokeWidth="1.5" opacity="0.6" />
            <circle cx="250" cy="250" r="215" stroke="#C8A24A" strokeWidth="0.5" opacity="0.3" />

            {/* Runic text moving along path */}
            <text fill="#C8A24A" fontSize="13" fontFamily="Cinzel, serif" letterSpacing="6" opacity="0.8">
              <textPath href="#outerRingPath" startOffset="0%">
                ᚛ ᚠ ᚢ ᚦ ᚨ ᚲ ᚷ ᚹ ᚺ ᚾ ᛁ ᛃ ᛇ ᛈ ᛉ ᛊ ᛏ ᛒ ᛖ ᛗ ᛚ ᛜ ᛞ ᛟ ᚜ ᚛ ᚠ ᚢ ᚦ ᚨ ᚲ ᚷ ᚹ ᚺ ᚾ ᛁ ᛃ ᛇ ᛈ ᛉ ᛊ ᛏ ᛒ ᛖ ᛗ ᛚ ᛜ ᛞ ᛟ ᚜
              </textPath>
            </text>
          </g>

          {/* ====================================================
              LAYER 2: Orbital Calibration Ring (Precision Lines)
              ==================================================== */}
          <g className="animate-spin-ccw origin-center">
            {/* Dial Tick marks */}
            <circle cx="250" cy="250" r="170" stroke="#4CC9F0" strokeWidth="1.2" strokeDasharray="3 7" opacity="0.75" />
            <circle cx="250" cy="250" r="174" stroke="#4CC9F0" strokeWidth="0.5" opacity="0.3" />

            {/* Coordinate markers */}
            <text fill="#4CC9F0" fontSize="7.5" fontFamily="monospace" letterSpacing="4.5" opacity="0.7">
              <textPath href="#calibrationPath" startOffset="0%">
                ASCENSION +45.289° LATITUDE 33.19° N AXIS-ALIGNMENT SEC 099 REALM ACTIVE STATE LORE COMPILING...
              </textPath>
            </text>
          </g>

          {/* ====================================================
              LAYER 3: Constellation Matrix
              ==================================================== */}
          <g className="animate-spin-cw origin-center" opacity="0.5">
            {/* Star grid lines */}
            <path
              d="M 250 120 L 330 200 L 290 320 L 190 310 L 160 190 Z M 250 120 L 290 320 M 330 200 L 190 310"
              stroke="#4CC9F0"
              strokeWidth="0.8"
              strokeDasharray="4 4"
            />
            {/* Faint orbiting rings */}
            <circle cx="250" cy="250" r="130" stroke="#7A3DF0" strokeWidth="0.8" strokeDasharray="10 15" />

            {/* Star node points (Glowing dots) */}
            <circle cx="250" cy="120" r="3" fill="#4CC9F0" className="animate-pulse" />
            <circle cx="330" cy="200" r="2.5" fill="#C8A24A" />
            <circle cx="290" cy="320" r="3" fill="#4CC9F0" />
            <circle cx="190" cy="310" r="2.5" fill="#7A3DF0" />
            <circle cx="160" cy="190" r="3" fill="#C8A24A" />
          </g>

          {/* ====================================================
              LAYER 4: Sacred Geometry Core
              ==================================================== */}
          <g className="animate-spin-ccw-slow origin-center" opacity="0.4">
            {/* Hexagonal intersections */}
            <polygon
              points="250,165 323.6,207.5 323.6,292.5 250,335 176.4,292.5 176.4,207.5"
              stroke="#7A3DF0"
              strokeWidth="1.2"
              fill="none"
            />
            <polygon
              points="250,165 323.6,207.5 323.6,292.5 250,335 176.4,292.5 176.4,207.5"
              stroke="#C8A24A"
              strokeWidth="0.8"
              fill="none"
              transform="rotate(30, 250, 250)"
            />
            <circle cx="250" cy="250" r="98" stroke="#7A3DF0" strokeWidth="1" />
          </g>

          {/* ====================================================
              LAYER 5: Celestial Heart (Center Orb & Volumetric Glow)
              ==================================================== */}
          <g transform="translate(250, 250)">
            {/* Volumetric glow background */}
            <circle cx="0" cy="0" r="50" fill="url(#heartGradient)" opacity="0.6" className="animate-heart-pulse" />

            {/* Orbiting core micro-particles */}
            <g className="animate-spin-cw">
              <circle cx="28" cy="-28" r="1.5" fill="#4CC9F0" opacity="0.8" />
              <circle cx="-32" cy="20" r="1.2" fill="#C8A24A" opacity="0.9" />
              <circle cx="10" cy="35" r="1" fill="#7A3DF0" />
            </g>

            {/* The physical core boundaries */}
            <circle cx="0" cy="0" r="16" stroke="#C8A24A" strokeWidth="1.5" fill="#0B0F1A" />
            <circle cx="0" cy="0" r="12" fill="#C8A24A" opacity="0.35" className="animate-ping" style={{ animationDuration: '3s' }} />

            {/* Glowing heart center */}
            <circle cx="0" cy="0" r="7.5" fill="#C8A24A" className="animate-heart-pulse" />
          </g>

          {/* Decorative astrological compass lines */}
          <line x1="250" y1="10" x2="250" y2="490" stroke="#C8A24A" strokeWidth="0.5" opacity="0.15" />
          <line x1="10" y1="250" x2="490" y2="250" stroke="#C8A24A" strokeWidth="0.5" opacity="0.15" />
        </svg>
      </div>

      {/* Dynamic Magical Status Text System */}
      <div className="mt-8 flex flex-col items-center gap-1 max-w-[340px] px-6 text-center">
        <p
          className={`font-display text-[13px] sm:text-[14px] uppercase tracking-[0.18em] text-[#C8A24A] animate-text-glance transition-opacity duration-300 ${
            textFade ? 'opacity-20' : 'opacity-100'
          }`}
          style={{
            textShadow: '0 0 10px rgba(200, 162, 74, 0.4)',
          }}
        >
          {STATUS_MESSAGES[statusIndex]}
        </p>
        <span className="font-mono text-[9px] text-cyan/50 tracking-[0.2em] uppercase mt-1 opacity-70">
          [ DEVRUN: ARCHIVE CONFIG OK ]
        </span>
      </div>
    </div>
  )
}
