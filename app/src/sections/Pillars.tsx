import { useRef } from 'react'
import { Link } from 'react-router'
import { BookOpen, Sparkles, Compass, Feather, Flame, Shield, ArrowRight } from 'lucide-react'
import { gsap, useGSAP } from '../hooks/useGSAP'
import SacredSectionHeader from '../components/SacredSectionHeader'

const PILLARS = [
  {
    index: 'I',
    title: 'The Infinite Library',
    tagline: 'Real Public-Domain & World Classics',
    description:
      'Curated volumes directly connected to Project Gutenberg and Open Library. Explore ancient gothic manuscripts, cosmic voyages, romantic epics, and philosophical treatises preserved in high-fidelity full text.',
    icon: BookOpen,
    accent: '#C8A24A',
    badge: 'ARCHIVE CURATION',
    link: '/library',
    linkText: 'Enter Archive',
    metrics: ['70,000+ Available Tomes', 'Verified Full Texts', 'Authentic Literary Canons'],
  },
  {
    index: 'II',
    title: 'The Atmospheric Reader',
    tagline: 'Obsidian Night, Parchment & Sepia',
    description:
      'An intimate reading sanctuary engineered for immersion. Switch between Obsidian Night, Ancient Parchment, and Midnight Sepia themes, tune ambient procedural soundscapes, and read distraction-free.',
    icon: Compass,
    accent: '#2EE6A6',
    badge: 'SANCTUARY ENGINE',
    link: '/library',
    linkText: 'Open a Tome',
    metrics: ['3 Sensory Reading Themes', 'Web Audio Ambience', 'Precise Coordinate Resuming'],
  },
  {
    index: 'III',
    title: 'The Living Companion',
    tagline: 'Celestial Familiars & Deep Bond',
    description:
      'Awaken an ancient familiar that accompanies your reading odyssey. 5 celestial species and 8 unique personality traits that react to your reading milestones, share meditative reflections, and record memories.',
    icon: Sparkles,
    accent: '#B0122A',
    badge: 'CELESTIAL BOND',
    link: '/sanctum',
    linkText: 'Visit Sanctum',
    metrics: ['5 Mythical Species', '5 Affinity Progression Tiers', 'Book of Eternal Memories'],
  },
]

export default function Pillars() {
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (!sectionRef.current) return
      const cards = sectionRef.current.querySelectorAll('.pillar-card')
      gsap.fromTo(
        cards,
        { opacity: 0, y: 35 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.18,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        }
      )
    },
    { scope: sectionRef }
  )

  return (
    <section id="pillars" ref={sectionRef} className="py-24 relative bg-[#070709] overflow-hidden">
      {/* Subtle background ambient glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-[#C8A24A]/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[300px] h-[300px] bg-[#2EE6A6]/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-10 right-10 w-[300px] h-[300px] bg-[#B0122A]/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 flex flex-col items-center relative z-10">
        <SacredSectionHeader
          eyebrow="[ 004 ] — THREE PILLARS OF AETHERIUS"
          title="Living Worlds, Not Static Texts"
          subtitle="Aetherius harmonizes genuine literature, sensory immersion, and an evolving virtual companion into a singular literary sanctuary."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12 w-full">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon
            return (
              <div
                key={pillar.title}
                className="pillar-card opacity-0 rounded-3xl border border-[#C8A24A]/20 bg-[#0B0D14]/80 backdrop-blur-xl p-8 flex flex-col justify-between group hover:border-[#C8A24A]/50 transition-all duration-500 hover:shadow-[0_12px_45px_rgba(0,0,0,0.8)] relative overflow-hidden"
              >
                {/* Top glow accent */}
                <div
                  className="absolute top-0 left-0 right-0 h-[2px] transition-opacity duration-500 opacity-60 group-hover:opacity-100"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${pillar.accent}, transparent)`,
                  }}
                />

                <div>
                  {/* Badge & Index */}
                  <div className="flex items-center justify-between mb-6">
                    <span
                      className="px-3 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase border"
                      style={{
                        borderColor: `${pillar.accent}40`,
                        backgroundColor: `${pillar.accent}12`,
                        color: pillar.accent,
                      }}
                    >
                      {pillar.badge}
                    </span>
                    <span className="font-display text-2xl text-[#9C9384]/40 font-bold tracking-widest">
                      {pillar.index}
                    </span>
                  </div>

                  {/* Icon & Title */}
                  <div className="flex items-center gap-3.5 mb-3">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center border transition-transform duration-500 group-hover:scale-110"
                      style={{
                        borderColor: `${pillar.accent}50`,
                        backgroundColor: `${pillar.accent}15`,
                        color: pillar.accent,
                      }}
                    >
                      <Icon size={22} />
                    </div>
                    <div>
                      <h3 className="font-display text-xl text-[#E2D9C8] font-semibold group-hover:text-white transition-colors">
                        {pillar.title}
                      </h3>
                      <p className="font-mono text-xs text-[#C8A24A]/80 tracking-wider">
                        {pillar.tagline}
                      </p>
                    </div>
                  </div>

                  <p className="font-body text-sm leading-relaxed text-[#9C9384] mt-4 mb-6">
                    {pillar.description}
                  </p>

                  {/* Metrics list */}
                  <ul className="space-y-2 mb-8 pt-4 border-t border-white/5">
                    {pillar.metrics.map((m) => (
                      <li
                        key={m}
                        className="flex items-center gap-2 text-xs font-mono text-[#E2D9C8]/80"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: pillar.accent }}
                        />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Bottom Action Link */}
                <Link
                  to={pillar.link}
                  className="inline-flex items-center justify-between w-full px-5 py-3 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] text-xs font-mono uppercase tracking-widest text-[#E2D9C8] group-hover:border-[#C8A24A]/40 transition-all cursor-pointer"
                >
                  <span>{pillar.linkText}</span>
                  <ArrowRight
                    size={15}
                    className="text-[#C8A24A] group-hover:translate-x-1 transition-transform"
                  />
                </Link>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
