import { useRef } from 'react'
import { gsap, useGSAP } from '../hooks/useGSAP'
import SacredSectionHeader from '../components/SacredSectionHeader'
import ArcaneButton from '../components/ArcaneButton'
import StoryArtifact from '../components/ui/StoryArtifact'

const STATS = [
  { value: 12847, label: 'NOVELS PUBLISHED', color: '#2EE6A6' },
  { value: 3.2, label: 'CHAPTERS WRITTEN', suffix: 'M', color: '#4CC9F0' },
  { value: 892, label: 'ACTIVE READERS', suffix: 'K', color: '#7A3DF0' },
  { value: 156, label: 'GENRES EXPLORED', color: '#C8A24A' },
]

const WORLDS = [
  {
    name: 'The Shattered Veil',
    genre: 'Dark Fantasy',
    creator: '@veilmaster',
    desc: 'A silent vigil over the blackened gothic fortress where the barrier between mortality and darkness has fractured.',
    stats: { views: '12.4K', likes: '3.2K', chars: '892' },
    image: '/assets/knight-gothic-fortress.png',
    accent: '#8B6CFF',
  },
  {
    name: 'Citadel of the Moonlit Knight',
    genre: 'Dark Fantasy',
    creator: '@loremistress',
    desc: 'A solitary champion stands before the ruined citadel bathed in cold lunar luminescence, guarding forgotten thrones.',
    stats: { views: '8.7K', likes: '2.1K', chars: '567' },
    image: '/assets/moonlit-ruined-citadel.png',
    accent: '#D5B26C',
  },
  {
    name: 'The Blood Moon Domain',
    genre: 'Dark Fantasy',
    creator: '@bloodsworn',
    desc: 'Under a bruised crimson eclipse, an armored wanderer treads across forsaken lands where shadows hunt the living.',
    stats: { views: '9.2K', likes: '2.7K', chars: '678' },
    image: '/assets/warrior-blood-moon.png',
    accent: '#B0122A',
  },
  {
    name: "The Shadow Lord's Abyss",
    genre: 'Dark Fantasy',
    creator: '@deepdiver',
    desc: 'The final confrontation in the sunken catacombs as a lone knight draws steel against the towering primordial sovereign.',
    stats: { views: '6.3K', likes: '1.8K', chars: '423' },
    image: '/assets/knight-shadow-lord.png',
    accent: '#4CC9F0',
  },
  {
    name: 'Ashes of the Crimson Moon',
    genre: 'Dark Fantasy',
    creator: '@lastscribe',
    desc: 'Desolate ruins and scorched monuments beneath the eternal bleeding moon, where ancient vows refuse to die.',
    stats: { views: '5.1K', likes: '1.4K', chars: '312' },
    image: '/assets/warrior-blood-moon-alt.png',
    accent: '#E06C75',
  },
  {
    name: 'The Dominion of Death',
    genre: 'Dark Fantasy',
    creator: '@soulweaver',
    desc: 'The pale sovereign of eternal rest watching over the silent archives of fallen realms where time itself has dissolved.',
    stats: { views: '15.8K', likes: '4.9K', chars: '999' },
    image: '/assets/death.png',
    accent: '#A0AEC0',
  },
]

export default function Worlds() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(() => {
    if (!ref.current) return

    // Animate stats
    const statEls = ref.current.querySelectorAll('.stat-value')
    statEls.forEach((el, i) => {
      const target = parseFloat(el.getAttribute('data-value') || '0')
      const isDecimal = target % 1 !== 0
      const obj = { val: 0 }
      gsap.to(obj, {
        val: target,
        duration: 1.5,
        delay: i * 0.2,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
        onUpdate: () => {
          el.textContent = isDecimal ? obj.val.toFixed(1) : Math.floor(obj.val).toLocaleString()
        },
      })
    })

    // Animate cards
    const cards = ref.current.querySelectorAll('.world-card')
    gsap.fromTo(
      cards,
      { opacity: 0, y: 40, scale: 0.96 },
      {
        opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.15, ease: 'power3.out',
        scrollTrigger: { trigger: ref.current.querySelector('.worlds-grid'), start: 'top 85%' },
      }
    )
  }, [])

  return (
    <section id="worlds" ref={ref} className="relative w-full py-24 lg:py-32">
      <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(78, 200, 255, 0.04), rgba(122, 61, 240, 0.04))' }} />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-12">
        <SacredSectionHeader
          eyebrow="[ 008 ] — CITADEL"
          title="Community Novels"
          subtitle="Universes built by dreamers, explorers, and storytellers"
        />

        {/* Stats Bar */}
        <div className="flex flex-wrap justify-center gap-4 sm:gap-8 lg:gap-16 mt-8 mb-16">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="flex items-baseline justify-center gap-0.5">
                <span
                  className="stat-value font-display text-[24px] sm:text-[30px] lg:text-[36px] font-normal"
                  style={{ color: stat.color }}
                  data-value={stat.value}
                >
                  0
                </span>
                {stat.suffix && (
                  <span className="font-display text-[20px]" style={{ color: stat.color }}>
                    {stat.suffix}
                  </span>
                )}
              </div>
              <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-sand mt-2 block">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        {/* Worlds Grid */}
        <div className="worlds-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {WORLDS.map((world) => (
            <div key={world.name} className="world-card opacity-0">
              <StoryArtifact {...world} />
            </div>
          ))}
        </div>



        <div className="mt-20 text-center">
          <ArcaneButton variant="secondary" large>
            Explore All Worlds →
          </ArcaneButton>
        </div>
      </div>
    </section>
  )
}
