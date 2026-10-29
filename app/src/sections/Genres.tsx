import { useRef, useState } from 'react'
import { gsap, useGSAP } from '../hooks/useGSAP'
import SacredSectionHeader from '../components/SacredSectionHeader'
import AudioSFXManager from '../lib/audioSFX'

const REALMS = [
  {
    id: 'dark-fantasy',
    name: 'Dark Fantasy',
    environment: 'Ash · Fog · Ruins',
    accent: '#B0122A',
    desc: 'Ancient curses, decaying empires, and tragic characters wandering under bruised crimson skies ofMt. Thara.',
    sigil: 'ᚦ',
  },
  {
    id: 'cosmic',
    name: 'Cosmic Fantasy',
    environment: 'Stars · Geometry · Orbit',
    accent: '#67DFFF',
    desc: 'Astral nexus libraries, clockwork celestial alignments, and geometric portals suspended in the velvet deep.',
    sigil: 'ᛇ',
  },
  {
    id: 'mythological',
    name: 'Mythological',
    environment: 'Gold · Architecture · Light',
    accent: '#D5B26C',
    desc: 'Sacred imperial cities, holy white sanctuaries, and solar halos built by ancient stellar deities.',
    sigil: 'ᚠ',
  },
  {
    id: 'forbidden',
    name: 'Forbidden Archive',
    environment: 'Silence · Runes · Darkness',
    accent: '#8B6CFF',
    desc: 'The deep void where memory sleeps, illuminated only by shifting purple runes and silent whispers.',
    sigil: 'ᛈ',
  },
]

export default function Genres() {
  const ref = useRef<HTMLElement>(null)
  const [activeRealm, setActiveRealm] = useState('cosmic')

  useGSAP(() => {
    if (!ref.current) return
    const cards = ref.current.querySelectorAll('.realm-card-item')
    gsap.fromTo(
      cards,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: ref.current,
          start: 'top 75%',
        },
      }
    )
  }, [])

  const handleRealmTravel = (realmId: string) => {
    setActiveRealm(realmId)
    window.dispatchEvent(new CustomEvent('realm-change', { detail: realmId }))
    AudioSFXManager.playMysticHover()
  }

  return (
    <section id="genres" ref={ref} className="relative w-full py-32 lg:py-40">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-void/40 to-transparent pointer-events-none" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-12">
        <SacredSectionHeader
          eyebrow="[ 002 ] — LAYER III"
          title="The Realms of Travel"
          subtitle="Do not filter stories. Travel through dimensions. Select a realm to align the observatory."
          align="left"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
          {REALMS.map((realm) => {
            const isActive = activeRealm === realm.id
            return (
              <div
                key={realm.id}
                onClick={() => handleRealmTravel(realm.id)}
                onMouseEnter={() => handleRealmTravel(realm.id)}
                className={`realm-card-item opacity-0 group p-8 rounded-2xl border transition-all duration-500 cursor-pointer flex flex-col justify-between min-h-[340px] ${
                  isActive
                    ? 'bg-obsidian/60 border-stone-white/20 shadow-[0_15px_30px_rgba(0,0,0,0.4)]'
                    : 'bg-transparent border-stone-grey/25 hover:border-stone-white/10'
                }`}
                style={{
                  boxShadow: isActive ? `0 0 25px ${realm.accent}15` : 'none',
                }}
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span 
                      className="font-runic text-[22px] transition-colors duration-300"
                      style={{ color: isActive ? realm.accent : '#C9D0D9' }}
                    >
                      {realm.sigil}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-widest text-sand opacity-65">
                      {realm.environment}
                    </span>
                  </div>

                  <h3 className="font-display text-[20px] tracking-wide text-stone-white mb-4 group-hover:text-white transition-colors">
                    {realm.name}
                  </h3>
                  <p className="font-reading text-[14px] leading-relaxed opacity-75">
                    {realm.desc}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-stone-grey/10 flex items-center justify-between">
                  <span className="font-mono text-[10px] text-cyan opacity-80">
                    {isActive ? 'OBSERVATORY ALIGNED' : 'ALIGN DIMENSION'}
                  </span>
                  <span 
                    className="text-[14px] transition-transform duration-300 group-hover:translate-x-1"
                    style={{ color: realm.accent }}
                  >
                    &rarr;
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
