import { useState } from 'react'
import SacredSectionHeader from '../components/SacredSectionHeader'
import { Award, Compass, Flame } from 'lucide-react'

const LEGENDS = [
  {
    rank: 2,
    title: "Aethelgard: Golden Age",
    genre: "High Fantasy",
    views: "89.2K",
    accent: "#C8A24A",
    pedestalHeight: "h-32 sm:h-40",
    image: "/assets/world-aethelgard.jpg",
    desc: "A golden empire where dragon-blooded knights duel for honor in floating coloseums.",
  },
  {
    rank: 1,
    title: "The Shattered Veil",
    genre: "Dark Fantasy",
    views: "142.8K",
    accent: "#7A3DF0",
    pedestalHeight: "h-44 sm:h-52",
    image: "/assets/world-shattered-veil.jpg",
    desc: "The forbidden chronicle of the void fracture where the dead rule kingdoms of bone.",
  },
  {
    rank: 3,
    title: "Neon Jannah",
    genre: "Cyberpunk",
    views: "74.1K",
    accent: "#4CC9F0",
    pedestalHeight: "h-24 sm:h-32",
    image: "/assets/world-neon-jannah.jpg",
    desc: "Cybernetic faith and corporate warfare amidst glowing holograms of futuristic minarets.",
  }
]

export default function HallOfLegends() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  return (
    <section id="legends" className="relative w-full py-32 lg:py-40 bg-void overflow-hidden">
      {/* Dynamic volumetric spotlight overlay depending on hover */}
      <div 
        className="absolute inset-x-0 top-0 h-[600px] pointer-events-none transition-all duration-[1000ms] opacity-30"
        style={{
          background: hoveredIdx !== null 
            ? `radial-gradient(ellipse 40% 50% at ${hoveredIdx === 0 ? '25%' : hoveredIdx === 1 ? '50%' : '75%'} 0%, ${LEGENDS[hoveredIdx].accent}33 0%, rgba(5,5,8,0) 80%)`
            : 'radial-gradient(ellipse 50% 50% at 50% 0%, rgba(200, 162, 74, 0.08) 0%, rgba(5,5,8,0) 80%)'
        }}
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-12 flex flex-col items-center">
        <SacredSectionHeader
          eyebrow="[ 006 ] — HALL OF LEGENDS"
          title="The Sovereign Chronicles"
          subtitle="Ascend the obsidian podium where the most celebrated narratives in the cosmos are eternally enshrined."
        />

        {/* 3 Pedestals (Rank 2 - Silver/Gold Left, Rank 1 - Center Tall Void/Violet, Rank 3 - Bronze/Cyan Right) */}
        <div className="mt-20 w-full grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 items-end">
          {LEGENDS.map((legend, idx) => {
            const isHovered = hoveredIdx === idx
            return (
              <div
                key={legend.title}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="relative flex flex-col items-center group cursor-pointer"
              >
                {/* Crown badge / Rank seal */}
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center mb-6 transition-transform duration-500 group-hover:scale-110"
                  style={{
                    backgroundColor: `${legend.accent}20`,
                    border: `1px solid ${legend.accent}60`,
                    boxShadow: isHovered ? `0 0 20px ${legend.accent}40` : 'none'
                  }}
                >
                  {legend.rank === 1 ? (
                    <Award className="w-6 h-6 text-gold" />
                  ) : legend.rank === 2 ? (
                    <Compass className="w-5 h-5 text-sand" />
                  ) : (
                    <Flame className="w-5 h-5 text-sand" />
                  )}
                </div>

                {/* Card artwork container */}
                <div className="w-full relative rounded-2xl overflow-hidden border border-stone-grey/30 bg-charcoal/60 backdrop-blur-md transition-all duration-500 group-hover:border-gold/50 group-hover:-translate-y-2 shadow-2xl">
                  <div className="aspect-[4/3] w-full overflow-hidden relative">
                    <img
                      src={legend.image}
                      alt={legend.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/40 to-transparent" />
                    
                    {/* Views & genre badges */}
                    <div className="absolute top-4 left-4 right-4 flex justify-between items-center text-xs font-mono">
                      <span className="px-2.5 py-1 rounded-full bg-void/80 border border-stone-grey/40 text-sand uppercase tracking-wider">
                        {legend.genre}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-void/80 border border-stone-grey/40 text-gold font-bold">
                        {legend.views}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="font-heading text-xl text-stone-white mb-2 group-hover:text-gold transition-colors">
                      {legend.title}
                    </h3>
                  </div>
                </div>

                {/* Pedestal block */}
                <div
                  className={`w-full mt-4 rounded-xl border border-stone-grey/20 bg-void/90 flex flex-col items-center justify-center ${legend.pedestalHeight} transition-all duration-500 relative overflow-hidden`}
                  style={{
                    boxShadow: isHovered ? `0 10px 30px ${legend.accent}15` : 'none',
                  }}
                >
                  {/* Decorative pedestal runes */}
                  <div 
                    className="font-mono text-[10px] sm:text-[11px] tracking-[0.3em] transition-colors duration-500"
                    style={{ color: isHovered ? legend.accent : 'rgba(216,210,196,0.25)' }}
                  >
                    ᚠᚢᚦᚨᚲᚷ
                  </div>

                  {/* Engraved Crown/Flame Icon */}
                  <div className="mt-2 text-stone-grey/40 group-hover:text-gold/40 transition-colors duration-500">
                    {legend.rank === 1 ? <Award size={20} className="animate-pulse" /> : <Flame size={18} />}
                  </div>

                  {/* Gold border strip */}
                  <div className="absolute top-0 inset-x-0 h-[1.5px]" style={{ backgroundColor: legend.accent }} />
                </div>

                {/* Description under the pedestal */}
                <div 
                  className="mt-4 px-4 max-w-[240px] text-center transition-all duration-[600ms]"
                  style={{
                    opacity: isHovered ? 1 : 0.4,
                    transform: isHovered ? 'translateY(0)' : 'translateY(5px)'
                  }}
                >
                  <p className="font-body text-[13px] text-sand leading-relaxed font-light">
                    {legend.desc}
                  </p>
                  <span className="font-mono text-[10px] text-cyan/70 mt-2 block tracking-wider uppercase">
                    {legend.views} SCRIBED READS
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