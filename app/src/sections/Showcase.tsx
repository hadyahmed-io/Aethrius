import { useRef, useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import { gsap, useGSAP } from '../hooks/useGSAP'
import SacredSectionHeader from '../components/SacredSectionHeader'
import StoryArtifact from '../components/ui/StoryArtifact'
import { useStoryPortal } from '../components/ui/StoryPortalTransition'
import ArcaneButton from '../components/ArcaneButton'
import AudioSFXManager from '../lib/audioSFX'
import { novelApi, type Novel } from '../lib/api'

const ACCENT_PALETTE = ['#C8A24A', '#B0122A', '#2EE6A6', '#4CC9F0', '#8B6CFF', '#E2D9C8']

export default function Showcase() {
  const sectionRef = useRef<HTMLElement>(null)
  const navigate = useNavigate()
  const { triggerTransition } = useStoryPortal()
  const [books, setBooks] = useState<Novel[]>([])
  const [activeStoryIdx, setActiveStoryIdx] = useState(0)

  useEffect(() => {
    let active = true
    novelApi
      .list({ availability: 'READABLE', limit: 6, sort: 'popular' })
      .then((res) => {
        if (active && res.data?.novels && res.data.novels.length > 0) {
          setBooks(res.data.novels.slice(0, 6))
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  useGSAP(() => {
    if (!sectionRef.current) return
    gsap.fromTo(
      sectionRef.current.querySelectorAll('.chronicle-fade'),
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
        },
      }
    )
  }, [])

  const handleOpenBook = (novelId: string) => {
    AudioSFXManager.playSelect()
    triggerTransition(() => {
      navigate(`/novel/${novelId}`)
    })
  }

  const handleReadDirectly = (novelId: string) => {
    AudioSFXManager.playSelect()
    triggerTransition(() => {
      navigate(`/read/${novelId}`)
    })
  }

  const activeBook = books[activeStoryIdx] || books[0]

  return (
    <section
      id="showcase"
      ref={sectionRef}
      className="relative w-full py-28 lg:py-36 overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0B0D14]/40 to-transparent pointer-events-none" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-12">
        <SacredSectionHeader
          eyebrow="[ 003 ] — CURATED ARCHIVE VOLUMES"
          title="Featured Chronicles & Classics"
          subtitle="Real literary works and original chronicles stored in the Aetherius Archive. Select any volume to inspect its codex or enter the Atmospheric Reader."
        />

        {books.length > 0 && activeBook && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mt-14 items-start">
            {/* Artifacts Grid */}
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6 chronicle-fade">
              {books.map((book, idx) => {
                const accent = ACCENT_PALETTE[idx % ACCENT_PALETTE.length]
                return (
                  <div
                    key={book.id}
                    onMouseEnter={() => {
                      setActiveStoryIdx(idx)
                      AudioSFXManager.playMysticHover()
                    }}
                    onClick={() => handleOpenBook(book.id)}
                    className={`transition-all duration-300 rounded-2xl p-1.5 cursor-pointer ${
                      activeStoryIdx === idx
                        ? 'bg-[#111522]/80 ring-1 ring-[#C8A24A]/40 shadow-[0_0_25px_rgba(200,162,74,0.1)]'
                        : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    <StoryArtifact
                      name={book.title}
                      genre={book.genre}
                      creator={book.authorName || book.author?.name || 'Archivist'}
                      desc={book.synopsis}
                      image={book.coverImageUrl || '/assets/dark-fantasy/cover-1.jpg'}
                      accent={accent}
                      stats={{
                        views: book.views.toLocaleString(),
                        likes: book.likes.toLocaleString(),
                        chars: `${book._count?.chapters || 1} Ch.`,
                      }}
                    />
                  </div>
                )
              })}
            </div>

            {/* Detailed Archival Preview Panel */}
            <div className="chronicle-fade bg-[#0B0D14]/90 border border-[#C8A24A]/25 rounded-3xl p-8 flex flex-col justify-between min-h-[480px] relative shadow-2xl">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#C8A24A] block mb-2">
                  — ARCHIVAL CODEX TELEMETRY
                </span>
                <h3 className="font-display text-2xl text-[#E2D9C8] mb-3 leading-tight tracking-wide">
                  {activeBook.title}
                </h3>
                <p className="font-body text-sm text-[#9C9384] leading-relaxed mb-6 pb-5 border-b border-white/10 line-clamp-4">
                  {activeBook.synopsis}
                </p>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="font-mono text-[9px] uppercase tracking-wider text-[#9C9384] block">
                        Author
                      </span>
                      <span className="font-display text-xs text-[#E2D9C8]">
                        {activeBook.authorName || activeBook.author?.name || 'Archivist'}
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-[9px] uppercase tracking-wider text-[#9C9384] block">
                        Genre Classification
                      </span>
                      <span className="font-display text-xs text-[#C8A24A]">
                        {activeBook.genre}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="font-mono text-[9px] uppercase tracking-wider text-[#9C9384] block">
                        Source Provenance
                      </span>
                      <span className="font-mono text-xs text-[#2EE6A6]">
                        {activeBook.source === 'GUTENDEX'
                          ? 'Project Gutenberg'
                          : activeBook.source === 'OPEN_LIBRARY'
                            ? 'Open Library'
                            : 'Aetherius Original'}
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-[9px] uppercase tracking-wider text-[#9C9384] block">
                        Indexed Chapters
                      </span>
                      <span className="font-mono text-xs text-[#E2D9C8]">
                        {activeBook._count?.chapters || 1} Readable Chapters
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-[#9C9384] block">
                      Rights &amp; License
                    </span>
                    <span className="font-mono text-xs text-[#E2D9C8]/80">
                      {activeBook.license || 'Public Domain'} •{' '}
                      {activeBook.publishedYear ? `First Published ${activeBook.publishedYear}` : 'Verified Edition'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 space-y-3">
                <ArcaneButton
                  onClick={() => handleReadDirectly(activeBook.id)}
                  fullWidth
                  variant="primary"
                  magical
                >
                  READ IN SANCTUARY
                </ArcaneButton>

                <button
                  onClick={() => handleOpenBook(activeBook.id)}
                  className="w-full py-2.5 rounded-xl border border-white/10 text-[#9C9384] hover:text-[#E2D9C8] hover:border-[#C8A24A]/40 font-mono text-xs uppercase tracking-widest transition-colors cursor-pointer"
                >
                  Inspect Full Codex &amp; Chapters →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
