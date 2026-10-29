import { useRef } from 'react'
import { useGSAP } from '../hooks/useGSAP'
import gsap from 'gsap'

interface Props {
  eyebrow: string
  title: string
  subtitle: string
  align?: 'center' | 'left'
}

export default function SacredSectionHeader({ eyebrow, title, subtitle, align = 'center' }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    if (!ref.current) return
    const els = ref.current.querySelectorAll('.sacred-animate')
    gsap.fromTo(
      els,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.15,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: ref.current,
          start: 'top 85%',
        },
      }
    )
  }, [ref])

  return (
    <div
      ref={ref}
      className={`flex flex-col gap-4 mb-8 sm:mb-12 lg:mb-16 ${align === 'center' ? 'items-center text-center' : 'items-start text-left'}`}
    >
      <span className="sacred-animate font-mono text-[12px] uppercase tracking-[0.1em] text-cyan drop-shadow-[0_0_10px_rgba(78,201,240,0.5)] opacity-0">
        {eyebrow}
      </span>
      <h2 className="sacred-animate font-display text-[clamp(32px,4vw,64px)] uppercase tracking-[0.02em] leading-[1.0] text-stone-white opacity-0">
        {title}
      </h2>
      <p className="sacred-animate font-body text-[16px] sm:text-[18px] lg:text-[20px] font-light leading-[1.7] text-sand max-w-[600px] opacity-0">
        {subtitle}
      </p>
      <div className="sacred-animate flex items-center gap-0 opacity-0">
        <div className="w-[28px] h-[1px] bg-stone-grey/60" />
        <div className="w-1 h-1 rounded-full bg-emerald" />
        <div className="w-[28px] h-[1px] bg-stone-grey/60" />
      </div>
    </div>
  )
}
