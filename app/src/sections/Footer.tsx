import { useRef } from 'react'
import { Link, useNavigate } from 'react-router'
import { gsap, useGSAP } from '../hooks/useGSAP'
import ArcaneButton from '../components/ArcaneButton'

type FooterLink =
  | { label: string; kind: 'section'; target: string }
  | { label: string; kind: 'route'; target: string }
  | { label: string; kind: 'external'; target: string }

const NAV_COLS: { header: string; links: FooterLink[] }[] = [
  {
    header: 'DISCOVER',
    links: [
      { label: 'Philosophy', kind: 'section', target: 'philosophy' },
      { label: 'Genres', kind: 'section', target: 'genres' },
      { label: 'Featured Chronicles', kind: 'section', target: 'showcase' },
      { label: 'Hall of Legends', kind: 'section', target: 'legends' },
    ],
  },
  {
    header: 'ARCHIVE',
    links: [
      { label: 'Living Library', kind: 'route', target: '/library' },
      { label: 'Realms Map', kind: 'route', target: '/world-map' },
      { label: 'Companion Sanctum', kind: 'route', target: '/sanctum' },
      { label: 'Scriptorium', kind: 'route', target: '/publish' },
    ],
  },
  {
    header: 'SANCTUARY',
    links: [
      { label: 'My Shelf', kind: 'route', target: '/shelf' },
      { label: 'Companion Sanctum', kind: 'route', target: '/sanctum' },
      { label: 'Realms Map', kind: 'route', target: '/world-map' },
      { label: 'Archivist Ledger', kind: 'route', target: '/profile' },
    ],
  },
  {
    header: 'SOURCES',
    links: [
      { label: 'Project Gutenberg', kind: 'external', target: 'https://www.gutenberg.org' },
      { label: 'Gutendex API', kind: 'external', target: 'https://gutendex.com' },
      { label: 'Open Library', kind: 'external', target: 'https://openlibrary.org' },
      { label: 'GitHub Repository', kind: 'external', target: 'https://github.com/hadyahmed-io/Aethrius' },
    ],
  },
]

const linkClass =
  'font-body text-[14px] text-sand hover:text-stone-white transition-colors duration-300 relative group text-left cursor-pointer'

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

export default function Footer() {
  const ref = useRef<HTMLElement>(null)
  const navigate = useNavigate()

  useGSAP(() => {
    if (!ref.current) return
    const els = ref.current.querySelectorAll('.footer-animate')
    gsap.fromTo(
      els,
      { opacity: 0, y: 20 },
      {
        opacity: 1, y: 0, duration: 0.6, stagger: 0.15, ease: 'power3.out',
        scrollTrigger: { trigger: ref.current, start: 'top 85%' },
      }
    )
  }, [])

  const splitChars = (text: string) =>
    text.split('').map((c, i) => (
      <span key={i} className="inline-block">{c === ' ' ? '\u00A0' : c}</span>
    ))

  const underline = (
    <span className="absolute -bottom-0.5 left-0 w-0 h-[1px] bg-stone-white transition-all duration-300 group-hover:w-full" />
  )

  return (
    <footer id="footer" ref={ref} className="relative w-full overflow-hidden">
      {/* Top gradient border */}
      <div className="absolute top-0 left-0 right-0 h-[1px]" style={{ background: 'linear-gradient(90deg, transparent, #C8A24A, #2EE6A6, transparent)' }} />

      {/* CTA Zone */}
      <div className="relative z-10 py-16 sm:py-24 lg:py-40 px-4 sm:px-6 text-center">
        <div className="max-w-[800px] mx-auto">
          <h2
            className="footer-animate font-display text-[clamp(36px,5vw,72px)] uppercase tracking-[0.03em] leading-[1.0] text-stone-white"
            style={{ textShadow: '0 0 60px rgba(200, 162, 74, 0.3)' }}
          >
            {splitChars('STEP INTO THE INFINITE')}
          </h2>
          <p className="footer-animate mt-4 sm:mt-6 font-body text-[16px] sm:text-[18px] lg:text-[20px] font-light text-sand max-w-[480px] mx-auto">
            Your universe awaits. Every choice echoes through eternity.
          </p>
          <div className="footer-animate mt-10">
            <ArcaneButton
              variant="primary"
              magical
              large
              onClick={() => navigate('/sanctum')}
              className="cursor-pointer"
            >
              Begin Your Journey
            </ArcaneButton>
          </div>
          <div className="footer-animate mt-5">
            <button
              onClick={() => navigate('/world-map')}
              className="font-body text-[15px] text-sand hover:text-stone-white transition-colors duration-300 relative group cursor-pointer"
            >
              Explore the Realms Map →
              {underline}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Grid */}
      <div className="relative z-10 bg-[rgba(5,5,8,0.85)] backdrop-blur-lg border-t border-stone-grey/15">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-16">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-10">
            {/* Brand */}
            <div className="col-span-2 md:col-span-3 lg:col-span-1">
              <div className="flex items-center gap-3">
                <svg width="48" height="48" viewBox="0 0 36 36" fill="none" className="drop-shadow-[0_0_6px_rgba(200,162,74,0.3)]">
                  <path d="M18 2L6 10V26L18 34L30 26V10L18 2Z" stroke="#C8A24A" strokeWidth="1.5" fill="none"/>
                  <path d="M18 6L10 11.5V22.5L18 28L26 22.5V11.5L18 6Z" stroke="#C8A24A" strokeWidth="1" fill="none" opacity="0.6"/>
                  <path d="M18 10L14 13V19L18 22L22 19V13L18 10Z" stroke="#C8A24A" strokeWidth="1" fill="rgba(200,162,74,0.15)"/>
                  <circle cx="18" cy="16" r="2" fill="#C8A24A"/>
                </svg>
                <span className="font-display text-[18px] text-stone-white tracking-[0.05em]">AETHERIUS</span>
              </div>
              <p className="font-body text-[14px] text-sand mt-3 max-w-[240px]">
                The Infinite Living Archive. Living Worlds, Not Static Texts.
              </p>
            </div>

            {/* Nav columns */}
            {NAV_COLS.map((col) => (
              <div key={col.header}>
                <h4 className="font-mono text-[12px] uppercase tracking-[0.1em] text-[#C8A24A] mb-4">
                  {col.header}
                </h4>
                <ul className="flex flex-col gap-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.kind === 'route' ? (
                        <Link to={link.target} className={linkClass}>
                          {link.label}
                          {underline}
                        </Link>
                      ) : link.kind === 'external' ? (
                        <a href={link.target} target="_blank" rel="noopener noreferrer" className={linkClass}>
                          {link.label} ↗
                          {underline}
                        </a>
                      ) : (
                        <button onClick={() => scrollToSection(link.target)} className={linkClass}>
                          {link.label}
                          {underline}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="relative z-10 bg-[rgba(5,5,8,0.9)] border-t border-stone-grey/10">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-body text-[13px] text-stone-grey">
            © {new Date().getFullYear()} Hady Ahmed · Open source under the MIT License · Public-domain texts courtesy of Project Gutenberg
          </span>
          <a
            href="https://github.com/hadyahmed-io"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Hady Ahmed on GitHub"
            className="text-stone-grey hover:text-stone-white transition-colors duration-300 hover:scale-110 transform"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
            </svg>
          </a>
        </div>
      </div>
    </footer>
  )
}
