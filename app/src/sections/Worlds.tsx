import { useRef, useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import { gsap, useGSAP } from '../hooks/useGSAP'
import SacredSectionHeader from '../components/SacredSectionHeader'
import ArcaneButton from '../components/ArcaneButton'
import StoryArtifact from '../components/ui/StoryArtifact'
import { worldApi, novelApi, type WorldStats, type Novel } from '../lib/api'

const ACCENTS = ['#C8A24A', '#B0122A', '#2EE6A6', '#4CC9F0', '#8B6CFF', '#E2D9C8']

export default function Worlds() {
  const ref = useRef<HTMLElement>(null)
  const navigate = useNavigate()
  const [stats, setStats] = useState<WorldStats>({
    totalWorlds: 3,
    totalCharacters: 5,
    totalBooks: 15,
    totalReadableBooks: 11,
    totalChapters: 145,
    totalGenres: 5,
  })
  const [novels, setNovels] = useState<Novel[]>([])

  useEffect(() => {
    let active = true
    worldApi
      .getStats()
      .then((res) => {
        if (active && res.data) setStats(res.data)
      })
      .catch(() => {})

    novelApi
      .list({ limit: 6, sort: 'recent' })
      .then((res) => {
        if (active && res.data?.novels) setNovels(res.data.novels.slice(0, 6))
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [])

  useGSAP(() => {
    if (!ref.current) return
    const cards = ref.current.querySelectorAll('.world-card')
    if (cards.length === 0) return
    gsap.fromTo(
      cards,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: ref.current, start: 'top 80%' },
      }
    )
  }, [novels.length])

  const liveMetrics = [
    { value: stats.totalBooks, label: 'ARCHIVED VOLUMES', color: '#C8A24A' },
    { value: stats.totalReadableBooks, label: 'FULL-TEXT EDITIONS', color: '#2EE6A6' },
    { value: stats.totalChapters, label: 'PERSISTED CHAPTERS', color: '#4CC9F0' },
    { value: stats.totalWorlds, label: 'LIVING REALMS', color: '#B0122A' },
  ]

  return (
    <section id="worlds" ref={ref} className="relative w-full py-24 lg:py-32">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(135deg, rgba(200, 162, 74, 0.03), rgba(11, 13, 20, 0.6))',
        }}
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-12">
        <SacredSectionHeader
          eyebrow="[ 008 ] — VERIFIED ARCHIVE TELEMETRY"
          title="The Living Library & Realms"
          subtitle="Live statistics and indexed literary works persisted inside the Aetherius database."
        />

        {/* Honest Database Metrics Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 max-w-4xl mx-auto mt-10 mb-16">
          {liveMetrics.map((stat) => (
            <div
              key={stat.label}
              className="p-6 rounded-2xl border border-white/10 bg-[#0B0D14]/85 text-center shadow-lg"
            >
              <span
                className="font-display text-3xl sm:text-4xl block"
                style={{ color: stat.color }}
              >
                {stat.value.toLocaleString()}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9C9384] mt-2 block">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        {/* Real Books Grid */}
        <div className="worlds-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {novels.map((novel, idx) => (
            <div
              key={novel.id}
              onClick={() => navigate(`/novel/${novel.id}`)}
              className="world-card cursor-pointer"
            >
              <StoryArtifact
                name={novel.title}
                genre={novel.genre}
                creator={novel.authorName || novel.author?.name || 'Archivist'}
                desc={novel.synopsis}
                image={novel.coverImageUrl || '/assets/dark-fantasy/cover-1.jpg'}
                accent={ACCENTS[idx % ACCENTS.length]}
                stats={{
                  views: novel.views.toLocaleString(),
                  likes: novel.likes.toLocaleString(),
                  chars: novel.isFullTextAvailable
                    ? `${novel._count?.chapters || 1} Ch.`
                    : 'Catalog',
                }}
              />
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-center gap-4">
          <ArcaneButton
            variant="primary"
            large
            magical
            onClick={() => navigate('/library')}
          >
            Browse Complete Archive →
          </ArcaneButton>
          <ArcaneButton
            variant="secondary"
            large
            onClick={() => navigate('/world-map')}
          >
            Explore Eternal Sea Map →
          </ArcaneButton>
        </div>
      </div>
    </section>
  )
}
