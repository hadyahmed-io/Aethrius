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

    // Eyebrow chars
    tl.fromTo(
      chars,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.03, ease: 'power3.out' },
      0.5
    )

    // Subtitle and CTAs
    tl.fromTo(
      fades,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.2, ease: 'power2.out' },
      1.0
    )

    // Scroll indicator
    tl.fromTo(
      '.scroll-ind',
      { opacity: 0 },
      { opacity: 1, duration: 0.5 },
      1.8
    )

    return () => { tl.kill() }
  }, [ready])

  const handlePortalTransition = (target: string) => {
    // Fire the Three.js camera warp zoom-in animation
    window.dispatchEvent(new CustomEvent('hero-warp'))
    
    // Zoom/fade content out
    if (contentRef.current) {
      gsap.to(contentRef.current, {
        opacity: 0,
        scale: 0.92,
        duration: 1.5,
        ease: 'power3.inOut'
      })
    }

    // Delay navigation so the animation can play fully
    setTimeout(() => {
      navigate(target)
    }, 1800)
  }

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative w-full min-h-[140dvh] flex items-center justify-center overflow-hidden bg-void-black"
    >
      {/* 3D Celestial Orb & Library Scene */}
      {!isMobile && <Hero3DScene />}

      {/* Background gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(16, 22, 37, 0.45) 0%, rgba(7, 9, 15, 0) 100%)',
          zIndex: 1,
        }}
      />

      {/* Bottom fog */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[20vh] pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, rgba(7, 9, 15, 0.98) 100%)',
          zIndex: 1,
        }}
      />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-24 pb-12 px-6" style={{ zIndex: 2 }}>
        <div className="max-w-[1000px] mx-auto text-center will-change-transform" ref={contentRef}>
          <p className="hero-fade font-mono text-[11px] md:text-[13px] uppercase tracking-[0.4em] text-cyan mb-8 drop-shadow-[0_0_12px_rgba(103,223,255,0.4)]">
            [ 000 ] — THE LIVING ARCHIVE
          </p>
          
          <h1 className="hero-fade font-display text-[36px] sm:text-[48px] md:text-[56px] lg:text-[80px] xl:text-[105px] leading-[1.05] text-stone-white mb-6 sm:mb-8 tracking-wide">
            ENTER THE <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D5B26C] via-[#E8D190] to-[#D5B26C] relative inline-block">
              LIVING ARCHIVE
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-[#E8D190] to-transparent mix-blend-overlay opacity-50 blur-[8px]" />
            </span>
          </h1>
          
          <p className="hero-fade font-body text-[16px] md:text-[19px] text-sand max-w-[660px] mx-auto mb-12 opacity-85 leading-relaxed font-light">
            Enter the Archive. Leave Reality. <br />
            A sacred cosmic machine built to preserve chronicles and realities woven by artificial intelligence.
          </p>
          
          <div className="hero-fade flex flex-col sm:flex-row items-center justify-center gap-6 w-full sm:w-auto">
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
              onClick={() => handlePortalTransition('/library')}
              large
              variant="secondary"
              onMouseEnter={() => AudioSFXManager.playMysticHover()}
            >
              SEEK THE CHRONICLES
            </ArcaneButton>
          </div>
        </div>
      </div>
    </section>
  )
}

