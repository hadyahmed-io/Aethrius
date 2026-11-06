import { useRef, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { gsap } from '../hooks/useGSAP'
import Hero3DScene from '../components/Hero3DScene'
import AudioSFXManager from '../lib/audioSFX'
import ArcaneButton from '../components/ArcaneButton'

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  useEffect(() => {
    document.fonts.ready.then(() => setReady(true))
  }, [])

  useEffect(() => {
    if (!ready || !contentRef.current) return

    const tl = gsap.timeline()
    const chars = contentRef.current.querySelectorAll('.hero-char')
    const fades = contentRef.current.querySelectorAll('.hero-fade')

    tl.fromTo(
      chars,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.03, ease: 'power3.out' },
      0.3
    )

    tl.fromTo(
      fades,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.18, ease: 'power2.out' },
      0.6
    )

    return () => {
      tl.kill()
    }
  }, [ready])

  const handlePortalTransition = (target: string) => {
    window.dispatchEvent(new CustomEvent('hero-warp'))

    if (contentRef.current) {
      gsap.to(contentRef.current, {
        opacity: 0,
        scale: 0.94,
        duration: 0.9,
        ease: 'power3.inOut',
      })
    }

    setTimeout(() => {
      navigate(target)
    }, 950)
  }

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative w-full min-h-[115dvh] flex items-center justify-center overflow-hidden bg-[#070709]"
    >
      {/* 3D Celestial Orb & Library Scene */}
      {!isMobile && <Hero3DScene />}

      {/* Atmospheric Vignette & Radial Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 45%, rgba(200, 162, 74, 0.08) 0%, rgba(11, 13, 20, 0.65) 55%, rgba(7, 7, 9, 0.96) 100%)',
          zIndex: 1,
        }}
      />

      {/* Bottom transition fog */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[22vh] pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, #070709 100%)',
          zIndex: 1,
        }}
      />

      {/* Content */}
      <div
        className="relative flex flex-col items-center justify-center pt-28 pb-16 px-6 w-full"
        style={{ zIndex: 2 }}
      >
        <div className="max-w-[1040px] mx-auto text-center will-change-transform" ref={contentRef}>
          <p className="hero-fade font-mono text-[11px] md:text-[12px] uppercase tracking-[0.38em] text-[#C8A24A] mb-5">
            AETHERIUS — THE INFINITE LIVING ARCHIVE
          </p>

          <h1 className="hero-fade font-display text-[38px] sm:text-[52px] md:text-[68px] lg:text-[86px] leading-[1.04] text-[#E2D9C8] mb-6 tracking-wide">
            AETHERIUS
            <span className="block text-[22px] sm:text-[32px] md:text-[42px] lg:text-[52px] mt-3 text-transparent bg-clip-text bg-gradient-to-r from-[#C8A24A] via-[#E2D9C8] to-[#C8A24A]">
              Living Worlds, Not Static Texts.
            </span>
          </h1>

          <p className="hero-fade font-body text-[15px] md:text-[18px] text-[#E2D9C8]/80 max-w-[700px] mx-auto mb-10 leading-relaxed font-light">
            Step inside an ancient cosmic sanctuary uniting unabridged public-domain literature from Project Gutenberg and Open Library with atmospheric soundscapes, interactive realms, and celestial companion bonds.
          </p>

          <div className="hero-fade flex flex-col sm:flex-row items-center justify-center gap-5 w-full sm:w-auto">
            <ArcaneButton
              onClick={() => handlePortalTransition('/library')}
              large
              variant="primary"
              magical
              onMouseEnter={() => AudioSFXManager.playMysticHover()}
            >
              ENTER THE ARCHIVE
            </ArcaneButton>

            <ArcaneButton
              onClick={() => handlePortalTransition('/world-map')}
              large
              variant="secondary"
              onMouseEnter={() => AudioSFXManager.playMysticHover()}
            >
              EXPLORE THE REALMS
            </ArcaneButton>
          </div>
        </div>
      </div>
    </section>
  )
}
