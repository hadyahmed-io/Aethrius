import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import SacredSectionHeader from '../components/SacredSectionHeader'
import { Award, Compass, Flame } from 'lucide-react'
import { novelApi, type Novel } from '../lib/api'

const PEDESTAL_CONFIG = [
  { rank: 2, accent: '#C8A24A', pedestalHeight: 'h-32 sm:h-40' },
  { rank: 1, accent: '#2EE6A6', pedestalHeight: 'h-44 sm:h-52' },
  { rank: 3, accent: '#4CC9F0', pedestalHeight: 'h-24 sm:h-32' },
]

export default function HallOfLegends() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const [topNovels, setTopNovels] = useState<Novel[]>([])
  const navigate = useNavigate()

  useEffect(() => {
    let active = true
    novelApi
      .list({ sort: 'popular', availability: 'READABLE', limit: 3 })
      .then((res) => {
        const list = res.data?.novels || []
        if (active && list.length >= 3) {
          // Arrange as [Rank 2, Rank 1, Rank 3] for podium layout
          setTopNovels([list[1], list[0], list[2]])
        } else if (active) {
          setTopNovels(list)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  if (topNovels.length === 0) return null

  return (
    <section id="legends" className="relative w-full py-28 lg:py-36 bg-[#070709] overflow-hidden">
      <div
        className="absolute inset-x-0 top-0 h-[550px] pointer-events-none transition-all duration-1000 opacity-30"
        style={{
          background:
            hoveredIdx !== null
              ? `radial-gradient(ellipse 40% 50% at ${
                  hoveredIdx === 0 ? '25%' : hoveredIdx === 1 ? '50%' : '75%'
                } 0%, ${PEDESTAL_CONFIG[hoveredIdx]?.accent || '#C8A24A'}33 0%, rgba(7,7,9,0) 80%)`
              : 'radial-gradient(ellipse 50% 50% at 50% 0%, rgba(200, 162, 74, 0.08) 0%, rgba(7,7,9,0) 80%)',
        }}
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-12 flex flex-col items-center">
        <SacredSectionHeader
          eyebrow="[ 006 ] — HALL OF LEGENDS"
          title="Most Acclaimed Archive Volumes"
          subtitle="The highest-resonating literary chronicles in the Aetherius Archive, ranked by reader engagement."
        />

        <div className="mt-16 w-full grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 items-end">
          {topNovels.map((novel, idx) => {
            const cfg = PEDESTAL_CONFIG[idx] || PEDESTAL_CONFIG[0]
            const isHovered = hoveredIdx === idx
            return (
              <div
                key={novel.id}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => navigate(`/novel/${novel.id}`)}
                className="relative flex flex-col items-center group cursor-pointer"
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center mb-5 transition-transform duration-500 group-hover:scale-110"
                  style={{
                    backgroundColor: `${cfg.accent}20`,
                    border: `1px solid ${cfg.accent}60`,
                    boxShadow: isHovered ? `0 0 20px ${cfg.accent}40` : 'none',
                  }}
                >
                  {cfg.rank === 1 ? (
                    <Award className="w-6 h-6 text-[#C8A24A]" />
                  ) : cfg.rank === 2 ? (
                    <Compass className="w-5 h-5 text-[#E2D9C8]" />
                  ) : (
                    <Flame className="w-5 h-5 text-[#E2D9C8]" />
                  )}
                </div>

                <div className="w-full relative rounded-2xl overflow-hidden border border-white/10 bg-[#0B0D14] transition-all duration-500 group-hover:border-[#C8A24A]/50 group-hover:-translate-y-2 shadow-2xl">
                  <div className="aspect-[4/3] w-full overflow-hidden relative bg-[#111522]">
                    <img
                      src={novel.coverImageUrl || '/assets/dark-fantasy/cover-1.jpg'}
                      alt={novel.title}
                      onError={(e) => {
                        ;(e.currentTarget as HTMLImageElement).src = '/assets/dark-fantasy/cover-1.jpg'
                      }}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D14] via-[#0B0D14]/30 to-transparent" />

                    <div className="absolute top-4 left-4 right-4 flex justify-between items-center text-xs font-mono">
                      <span className="px-2.5 py-1 rounded-full bg-[#070709]/85 border border-white/15 text-[#E2D9C8] uppercase tracking-wider">
                        {novel.genre}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[#070709]/85 border border-[#C8A24A]/35 text-[#C8A24A] font-bold">
                        {novel.views.toLocaleString()} views
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#9C9384] block mb-1">
                      {novel.authorName || novel.author?.name || 'Archivist'}
                    </span>
                    <h3 className="font-display text-xl text-[#E2D9C8] group-hover:text-[#C8A24A] transition-colors line-clamp-1">
                      {novel.title}
                    </h3>
                  </div>
                </div>

                <div
                  className={`w-full mt-4 rounded-xl border border-white/10 bg-[#0B0D14]/90 flex flex-col items-center justify-center ${cfg.pedestalHeight} transition-all duration-500 relative overflow-hidden`}
                >
                  <div
                    className="font-mono text-[11px] tracking-[0.3em] transition-colors duration-500"
                    style={{ color: isHovered ? cfg.accent : 'rgba(226,217,200,0.35)' }}
                  >
                    RANK #{cfg.rank}
                  </div>
                  <div className="mt-2 font-mono text-[10px] text-[#9C9384]">
                    {novel._count?.chapters || 1} Chapters • {novel.likes} Likes
                  </div>
                  <div
                    className="absolute top-0 inset-x-0 h-[1.5px]"
                    style={{ backgroundColor: cfg.accent }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
