import { useEffect, useState, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import {
  Menu,
  X,
  LogOut,
  User as UserIcon,
  Volume2,
  VolumeX,
  Sparkles,
  Compass,
  PenTool,
  BookOpen,
  Bookmark,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import CosmicTime from './ui/CosmicTime'

class CosmicHumSynthesizer {
  private ctx: AudioContext | null = null
  private osc1: OscillatorNode | null = null
  private osc2: OscillatorNode | null = null
  private filter: BiquadFilterNode | null = null
  private gain: GainNode | null = null
  private lfo: OscillatorNode | null = null
  private lfoGain: GainNode | null = null

  start() {
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)()

      this.osc1 = this.ctx.createOscillator()
      this.osc1.type = 'triangle'
      this.osc1.frequency.value = 65.41

      this.osc2 = this.ctx.createOscillator()
      this.osc2.type = 'sine'
      this.osc2.frequency.value = 65.8

      this.filter = this.ctx.createBiquadFilter()
      this.filter.type = 'lowpass'
      this.filter.frequency.value = 110
      this.filter.Q.value = 2.5

      this.gain = this.ctx.createGain()
      this.gain.gain.setValueAtTime(0, this.ctx.currentTime)
      this.gain.gain.linearRampToValueAtTime(0.16, this.ctx.currentTime + 2.5)

      this.lfo = this.ctx.createOscillator()
      this.lfo.frequency.value = 0.15
      this.lfoGain = this.ctx.createGain()
      this.lfoGain.gain.value = 25

      this.lfo.connect(this.lfoGain)
      this.lfoGain.connect(this.filter.frequency)

      this.osc1.connect(this.filter)
      this.osc2.connect(this.filter)
      this.filter.connect(this.gain)
      this.gain.connect(this.ctx.destination)

      this.osc1.start()
      this.osc2.start()
      this.lfo.start()
    } catch (e) {
      console.warn('Failed to initialize Cosmic Hum Synthesizer', e)
    }
  }

  stop() {
    if (this.gain && this.ctx) {
      try {
        const time = this.ctx.currentTime
        this.gain.gain.setValueAtTime(this.gain.gain.value, time)
        this.gain.gain.linearRampToValueAtTime(0, time + 0.8)

        const o1 = this.osc1
        const o2 = this.osc2
        const lf = this.lfo
        const cx = this.ctx

        setTimeout(() => {
          try {
            o1?.stop()
            o2?.stop()
            lf?.stop()
            cx?.close()
          } catch {
            // ignore
          }
        }, 900)

        this.osc1 = null
        this.osc2 = null
        this.filter = null
        this.gain = null
        this.lfo = null
        this.lfoGain = null
        this.ctx = null
      } catch (err) {
        console.error(err)
      }
    }
  }
}

const NAV_LINKS = [
  { label: 'ARCHIVE', href: '/library', isHash: false },
  { label: 'MY SHELF', href: '/shelf', isHash: false },
  { label: 'SANCTUM', href: '/sanctum', isHash: false },
  { label: 'REALMS MAP', href: '/world-map', isHash: false },
  { label: 'SCRIPTORIUM', href: '/publish', isHash: false },
]

export default function NavigationHeader() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const isHome = location.pathname === '/'

  const { user, logout } = useAuth()
  const [profileOpen, setProfileOpen] = useState(false)
  const [soundOn, setSoundOn] = useState(() => {
    return localStorage.getItem('aetherius-sound') === 'true'
  })
  const synthRef = useRef<CosmicHumSynthesizer | null>(null)
  const [qualityMode, setQualityMode] = useState<'lesser' | 'grand'>(() => {
    return (localStorage.getItem('aetherius-quality') as 'lesser' | 'grand') || 'grand'
  })

  const toggleQuality = () => {
    const nextQuality = qualityMode === 'grand' ? 'lesser' : 'grand'
    setQualityMode(nextQuality)
    localStorage.setItem('aetherius-quality', nextQuality)
    window.dispatchEvent(new CustomEvent('aetherius-quality-change', { detail: nextQuality }))
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', onScroll)
      if (synthRef.current) {
        synthRef.current.stop()
      }
    }
  }, [])

  const toggleSound = () => {
    if (!synthRef.current) {
      synthRef.current = new CosmicHumSynthesizer()
    }
    if (soundOn) {
      synthRef.current.stop()
      setSoundOn(false)
      localStorage.setItem('aetherius-sound', 'false')
    } else {
      synthRef.current.start()
      setSoundOn(true)
      localStorage.setItem('aetherius-sound', 'true')
    }
  }

  const handleNavClick = (link: (typeof NAV_LINKS)[0]) => {
    setMobileOpen(false)
    if (link.isHash) {
      if (isHome) {
        const el = document.querySelector(link.href)
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      } else {
        navigate('/' + link.href)
      }
    }
  }

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[100] h-[68px] flex items-center transition-all duration-500 ${
          scrolled
            ? 'bg-[#070709]/95 backdrop-blur-xl border-b border-[#C8A24A]/25 shadow-[0_8px_32px_rgba(0,0,0,0.9)]'
            : 'bg-[#070709]/80 backdrop-blur-md border-b border-[#C8A24A]/10'
        }`}
      >
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Official Brand Identity */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <svg
              width="34"
              height="34"
              viewBox="0 0 36 36"
              fill="none"
              className="drop-shadow-[0_0_10px_rgba(200,162,74,0.45)] group-hover:scale-105 transition-transform duration-300"
            >
              <path
                d="M18 2L6 10V26L18 34L30 26V10L18 2Z"
                stroke="#C8A24A"
                strokeWidth="1.5"
                fill="none"
              />
              <path
                d="M18 6L10 11.5V22.5L18 28L26 22.5V11.5L18 6Z"
                stroke="#C8A24A"
                strokeWidth="1"
                fill="none"
                opacity="0.6"
              />
              <path
                d="M18 10L14 13V19L18 22L22 19V13L18 10Z"
                stroke="#C8A24A"
                strokeWidth="1"
                fill="rgba(200,162,74,0.15)"
              />
              <circle cx="18" cy="16" r="2" fill="#C8A24A" />
            </svg>
            <div className="flex flex-col">
              <span className="font-display text-[15px] uppercase tracking-[0.22em] font-semibold text-[#E2D9C8] group-hover:text-[#C8A24A] transition-colors whitespace-nowrap leading-none">
                AETHERIUS
              </span>
              <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-[#9C9384] hidden sm:block mt-1">
                Infinite Living Archive
              </span>
            </div>
          </Link>

          {/* Center Nav Capsule */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-7 px-6 py-2 rounded-full bg-[#0B0D14]/90 border border-[#C8A24A]/15 shadow-[0_4px_20px_rgba(0,0,0,0.5)] backdrop-blur-md">
            {NAV_LINKS.map((link) => {
              const isActive =
                !link.isHash &&
                (location.pathname === link.href ||
                  (link.href !== '/' && location.pathname.startsWith(link.href)))

              return link.isHash ? (
                <button
                  key={link.label}
                  onClick={() => handleNavClick(link)}
                  className="font-mono text-[11px] uppercase tracking-[0.14em] font-medium text-[#E2D9C8]/75 hover:text-[#C8A24A] transition-colors duration-200 whitespace-nowrap cursor-pointer relative group"
                >
                  {link.label}
                </button>
              ) : (
                <Link
                  key={link.label}
                  to={link.href}
                  className={`font-mono text-[11px] uppercase tracking-[0.14em] font-medium transition-colors duration-200 whitespace-nowrap relative group ${
                    isActive ? 'text-[#C8A24A]' : 'text-[#E2D9C8]/75 hover:text-[#C8A24A]'
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute -bottom-1 left-0 h-[1.5px] bg-[#C8A24A] transition-all duration-300 ${
                      isActive ? 'w-full' : 'w-0 group-hover:w-full'
                    }`}
                  />
                </Link>
              )
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="hidden xl:block">
              <CosmicTime />
            </div>

            <button
              onClick={toggleQuality}
              title={`Toggle Performance Mode (Current: ${qualityMode.toUpperCase()})`}
              className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full border border-[#C8A24A]/20 bg-[#111522]/70 text-[10px] font-mono tracking-wider text-[#C8A24A] hover:border-[#C8A24A]/50 transition-all cursor-pointer whitespace-nowrap"
            >
              {qualityMode === 'grand' ? '⚡ GRAND' : '🌙 LESSER'}
            </button>

            <button
              onClick={toggleSound}
              title={soundOn ? 'Silence Cosmic Ambient Hum' : 'Awaken Cosmic Ambient Hum'}
              className="p-2 rounded-full border border-white/10 text-[#E2D9C8]/80 hover:text-[#C8A24A] hover:border-[#C8A24A]/40 transition-colors cursor-pointer"
            >
              {soundOn ? <Volume2 size={16} className="text-[#C8A24A]" /> : <VolumeX size={16} />}
            </button>

            {/* User Profile / Auth */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 p-1 pl-2.5 rounded-full border border-[#C8A24A]/25 bg-[#111522]/80 hover:border-[#C8A24A]/50 transition-colors cursor-pointer"
                >
                  <span className="font-mono text-[11px] text-[#E2D9C8] hidden md:inline">
                    {user.name || 'Archivist'}
                  </span>
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.name || 'User'}
                      className="w-7 h-7 rounded-full object-cover border border-[#C8A24A]/40"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-[#C8A24A]/20 flex items-center justify-center text-[#C8A24A]">
                      <UserIcon size={14} />
                    </div>
                  )}
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-52 py-2 rounded-2xl border border-[#C8A24A]/25 bg-[#0B0D14]/95 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.9)] z-50">
                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="w-full text-left px-4 py-2.5 flex items-center gap-2.5 font-mono text-xs text-[#E2D9C8] hover:text-[#C8A24A] hover:bg-white/5 transition-colors"
                    >
                      <UserIcon size={14} />
                      <span>Archivist Ledger</span>
                    </Link>
                    <Link
                      to="/shelf"
                      onClick={() => setProfileOpen(false)}
                      className="w-full text-left px-4 py-2.5 flex items-center gap-2.5 font-mono text-xs text-[#E2D9C8] hover:text-[#C8A24A] hover:bg-white/5 transition-colors"
                    >
                      <Bookmark size={14} />
                      <span>My Reading Shelf</span>
                    </Link>
                    <Link
                      to="/library"
                      onClick={() => setProfileOpen(false)}
                      className="w-full text-left px-4 py-2.5 flex items-center gap-2.5 font-mono text-xs text-[#E2D9C8] hover:text-[#C8A24A] hover:bg-white/5 transition-colors"
                    >
                      <BookOpen size={14} />
                      <span>Living Library</span>
                    </Link>
                    <Link
                      to="/publish"
                      onClick={() => setProfileOpen(false)}
                      className="w-full text-left px-4 py-2.5 flex items-center gap-2.5 font-mono text-xs text-[#E2D9C8] hover:text-[#C8A24A] hover:bg-white/5 transition-colors"
                    >
                      <PenTool size={14} />
                      <span>Scriptorium Studio</span>
                    </Link>
                    <Link
                      to="/sanctum"
                      onClick={() => setProfileOpen(false)}
                      className="w-full text-left px-4 py-2.5 flex items-center gap-2.5 font-mono text-xs text-[#C8A24A] hover:bg-[#C8A24A]/10 transition-colors border-t border-white/10 mt-1 pt-2.5"
                    >
                      <Sparkles size={14} />
                      <span>Companion Sanctum</span>
                    </Link>
                    <Link
                      to="/world-map"
                      onClick={() => setProfileOpen(false)}
                      className="w-full text-left px-4 py-2.5 flex items-center gap-2.5 font-mono text-xs text-[#E2D9C8] hover:text-[#C8A24A] hover:bg-white/5 transition-colors"
                    >
                      <Compass size={14} />
                      <span>Eternal Sea Chart</span>
                    </Link>
                    <button
                      onClick={async () => {
                        setProfileOpen(false)
                        await logout()
                      }}
                      className="w-full text-left px-4 py-2.5 flex items-center gap-2.5 font-mono text-xs text-[#B0122A] hover:bg-[#B0122A]/10 transition-colors border-t border-white/10 mt-1 pt-2.5 cursor-pointer"
                    >
                      <LogOut size={14} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="px-4 py-1.5 rounded-full border border-[#C8A24A]/40 bg-[#C8A24A]/15 hover:bg-[#C8A24A]/25 font-mono text-xs text-[#C8A24A] uppercase tracking-wider transition-all"
              >
                Archivist Persona
              </Link>
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg text-[#E2D9C8] hover:text-[#C8A24A] cursor-pointer"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[99] bg-[#070709]/98 backdrop-blur-2xl flex flex-col pt-24 px-8 pb-8 lg:hidden">
          <nav className="flex flex-col gap-6 items-center">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                onClick={() => setMobileOpen(false)}
                className="font-display text-lg uppercase tracking-[0.18em] text-[#E2D9C8] hover:text-[#C8A24A] transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="w-24 h-[1px] bg-[#C8A24A]/20 my-2" />
            <button
              onClick={toggleQuality}
              className="px-4 py-2 rounded-lg border border-[#C8A24A]/30 text-xs font-mono tracking-widest text-[#C8A24A]"
            >
              {qualityMode === 'grand' ? '⚡ GRAND MAGIC' : '🌙 LESSER MAGIC'}
            </button>
          </nav>
        </div>
      )}
    </>
  )
}
