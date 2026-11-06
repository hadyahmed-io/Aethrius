import { useRef } from 'react'
import { gsap, useGSAP } from '../hooks/useGSAP'
import RunicDivider from '../components/RunicDivider'

export default function Philosophy() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(() => {
    if (!ref.current) return
    const els = ref.current.querySelectorAll('.phil-animate')
    gsap.fromTo(
      els,
      { opacity: 0, y: 20 },
      {
        opacity: 1, y: 0, duration: 0.7, stagger: 0.2, ease: 'power3.out',
        scrollTrigger: { trigger: ref.current, start: 'top 80%' },
      }
    )
  }, [])

  const splitChars = (text: string) =>
    text.split('').map((c, i) => (
      <span key={i} className="inline-block">{c === ' ' ? '\u00A0' : c}</span>
    ))

  return (
    <section id="philosophy" ref={ref} className="relative w-full py-32 lg:py-40">
      <div className="absolute inset-0" style={{ background: 'rgba(120, 160, 200, 0.04)' }} />
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-12 flex flex-col items-center text-center">
        <span className="phil-animate font-mono text-[12px] uppercase tracking-[0.1em] text-cyan opacity-0">
          [ 001 ] — THE CREED
        </span>

        <h2 className="phil-animate font-display text-[clamp(32px,5vw,64px)] uppercase tracking-[0.04em] leading-[1.1] text-stone-white mt-8 opacity-0"
          style={{ textShadow: '0 0 30px rgba(200, 162, 74, 0.1)' }}>
          {splitChars('Stories are not written. They are lived.')}
        </h2>

        <RunicDivider 
          variant="gold" 
          width="max-w-[300px]" 
          className="phil-animate opacity-0 mt-10" 
        />

        <p className="phil-animate font-body text-[18px] sm:text-[20px] font-light leading-[1.8] text-sand max-w-[680px] mt-10 opacity-0">
          Literature is never merely static ink upon brittle parchment. It is an immortal realm of thought, philosophy, and untamed human imagination. Within Aetherius, centuries of timeless storytelling converge with atmospheric soundscapes, living companions, and sacred archives. You do not merely turn a page; you step across the threshold into a living world.
        </p>
      </div>
    </section>
  )
}
