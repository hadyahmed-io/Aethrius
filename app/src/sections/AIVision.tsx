import { useRef, useState } from 'react'
import { gsap, useGSAP } from '../hooks/useGSAP'
import SacredSectionHeader from '../components/SacredSectionHeader'

export default function AIVision() {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const sketchRef = useRef<SVGSVGElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const [phaseText, setPhaseText] = useState('Neural Sketch Synthesis')

  useGSAP(() => {
    if (!sectionRef.current || !canvasRef.current || !imageRef.current || !sketchRef.current || !progressRef.current) return

    const paths = sketchRef.current.querySelectorAll('path')
    paths.forEach((path) => {
      const length = (path as SVGPathElement).getTotalLength?.() || 500
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length })
    })

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top 75%',
        end: 'bottom 25%',
        scrub: 1,
        onUpdate: (self) => {
          const p = self.progress
          if (p < 0.25) {
            setPhaseText('Phase I: Architectural Vector Mapping')
          } else if (p < 0.6) {
            setPhaseText('Phase II: Spectral Inking & Form Generation')
          } else {
            setPhaseText('Phase III: The Monarch of Death — Manifested')
          }
        }
      },
    })

    // Phase 1 -> 2: Sketch lines draw in (0 to 0.4)
    paths.forEach((path) => {
      tl.to(path, { strokeDashoffset: 0, duration: 0.35, ease: 'none' }, 0.05)
    })

    // Phase 3: Death Image fades in dramatically (0.3 to 0.75)
    tl.fromTo(
      imageRef.current,
      { opacity: 0, scale: 1.05, filter: 'contrast(120%) brightness(0.6)' },
      { opacity: 1, scale: 1, filter: 'contrast(100%) brightness(1)', duration: 0.4, ease: 'power2.out' },
      0.3
    )

    // Phase 4: Sketch fades out smoothly (0.45 to 0.75)
    tl.to(sketchRef.current, { opacity: 0, duration: 0.25, ease: 'none' }, 0.45)

    // Progress bar (0 to 1)
    tl.to(progressRef.current, { scaleX: 1, duration: 1, ease: 'none' }, 0)
  }, { scope: sectionRef })

  return (
    <section id="aivision" ref={sectionRef} className="py-24 relative bg-void">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 flex flex-col items-center">
        <SacredSectionHeader
          eyebrow="[ 004 ] — VISION ENGINE"
          title="From Thought to Canvas"
          subtitle="Watch neural generative architectures weave dark fantasy narratives into living reality in real-time."
        />

        <div
          ref={canvasRef}
          onClick={() => {
            if (imageRef.current) {
              imageRef.current.style.opacity = '1'
              imageRef.current.style.transform = 'scale(1)'
            }
            if (sketchRef.current) sketchRef.current.style.opacity = '0'
            if (progressRef.current) progressRef.current.style.transform = 'scaleX(1)'
            setPhaseText('Phase III: The Monarch of Death — Manifested')
          }}
          className="mt-12 relative w-[90vw] max-w-[850px] mx-auto aspect-[16/10] rounded-xl overflow-hidden border border-[#D5B26C]/30 bg-[#0B0F1A] shadow-[0_20px_70px_rgba(0,0,0,0.8)] cursor-pointer group"
        >
          {/* Sketch vector overlay */}
          <svg
            ref={sketchRef}
            className="absolute inset-0 w-full h-full p-8 pointer-events-none z-10 transition-opacity duration-500"
            viewBox="0 0 800 450"
            fill="none"
          >
            <path d="M50 400 L100 250 L150 320 L200 200 L280 280 L350 180 L400 260" stroke="#8C6B3D" strokeWidth="1.5" fill="none" opacity="0.8" />
            <path d="M450 300 L520 180 L580 260 L650 160 L720 280 L780 400" stroke="#8C6B3D" strokeWidth="1.5" fill="none" opacity="0.8" />
            <path d="M100 400 Q150 360 200 380 Q250 340 350 370 Q450 330 550 370 Q650 340 750 400" stroke="#5E4324" strokeWidth="1.2" fill="none" />
            <path d="M200 100 Q300 60 400 100 Q500 60 600 100" stroke="#8C6B3D" strokeWidth="1" fill="none" opacity="0.6" />
            <path d="M600 50 L680 120" stroke="#D5B26C" strokeWidth="1.5" fill="none" opacity="0.7" />
          </svg>

          {/* Final image: Death */}
          <img
            ref={imageRef}
            src="/assets/death.png"
            alt="Dark Fantasy Death"
            onError={(e) => {
              const target = e.currentTarget
              if (!target.src.includes('death.jpg')) {
                target.src = '/assets/death.jpg'
              }
            }}
            className="absolute inset-0 w-full h-full object-cover z-20 pointer-events-none"
            style={{ opacity: 0 }}
          />

          {/* Ambient Dark Fantasy Frame Overlay */}
          <div className="absolute inset-0 border border-[#D5B26C]/20 rounded-xl pointer-events-none z-30 shadow-[inset_0_0_50px_rgba(0,0,0,0.6)]" />

          {/* Click to Reveal Badge */}
          <div className="absolute top-4 right-4 z-40 bg-[#07090F]/80 backdrop-blur-md px-3 py-1 rounded-full border border-[#D5B26C]/25 text-[11px] font-mono text-[#D5B26C] opacity-75 group-hover:opacity-100 transition-opacity">
            Scroll or Click to Reveal
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-6 w-[280px] h-[3px] bg-[#161B26] border border-[#D5B26C]/20 rounded-full overflow-hidden">
          <div
            ref={progressRef}
            className="h-full bg-gradient-to-r from-[#8C6B3D] via-[#D5B26C] to-[#F3E5AB] origin-left"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        <p className="mt-4 font-mono text-[12px] uppercase tracking-[0.12em] text-[#D5B26C]">
          {phaseText}
        </p>
      </div>
    </section>
  )
}
