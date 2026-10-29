import { useEffect, useState, useRef } from 'react'
import { Link, useLocation } from 'react-router'
import { Menu, X, LogOut, User as UserIcon, Volume2, VolumeX, Sparkles, Map, BookOpen, Compass } from 'lucide-react'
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

      // Oscillator 1: Triangle wave at C2 (65.41 Hz) - deep low hum
      this.osc1 = this.ctx.createOscillator()
      this.osc1.type = 'triangle'
      this.osc1.frequency.value = 65.41

      // Oscillator 2: Sine wave detuned slightly at 65.8Hz for beating effects
      this.osc2 = this.ctx.createOscillator()
      this.osc2.type = 'sine'
      this.osc2.frequency.value = 65.80

      // Filter: Low pass to create a sub-bass cinematic resonance
      this.filter = this.ctx.createBiquadFilter()
      this.filter.type = 'lowpass'
      this.filter.frequency.value = 110
      this.filter.Q.value = 2.5

      // Gain: Overall volume control
      this.gain = this.ctx.createGain()
      this.gain.gain.setValueAtTime(0, this.ctx.currentTime)
      this.gain.gain.linearRampToValueAtTime(0.18, this.ctx.currentTime + 3.0)

      // LFO: Modulation of filter frequency for a breathing swell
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
        this.gain.gain.linearRampToValueAtTime(0, time + 1.0)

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
          } catch (e) {}
        }, 1100)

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
  { label: 'GENESIS', href: '#philosophy', isHash: true },
  { label: 'REALMS', href: '#genres', isHash: true },
  { label: 'ARCHIVES', href: '/library', isHash: false },
  { label: 'WORLD MAP', href: '/world-map', isHash: false },
  { label: 'SANCTUM', href: '/sanctum', isHash: false },
  { label: 'PLAYGROUND', href: '/playground', isHash: false },
]

export default function NavigationHeader() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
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
    const onScroll = () => setScrolled(window.scrollY > 100)
    window.addEventListener('scroll', onScroll, { passive: true })

    const handleFirstInteraction = () => {
      if (soundOn && !synthRef.current) {
        synthRef.current = new CosmicHumSynthesizer()
        synthRef.current.start()
      }
      window.removeEventListener('click', handleFirstInteraction)
    }
    window.addEventListener('click', handleFirstInteraction)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('click', handleFirstInteraction)
      if (synthRef.current) {
        synthRef.current.stop()
      }
    }
  }, [soundOn])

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

  const handleNavClick = (link: typeof NAV_LINKS[0]) => {
    setMobileOpen(false)
    if (link.isHash) {
      if (isHome) {
        const el = document.querySelector(link.href)
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      } else {
        window.location.href = '/' + link.href
      }
    }
  }

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[100] h-[68px] flex items-center transition-all duration-500 ${
          scrolled
            ? 'bg-[#07090F]/95 backdrop-blur-xl border-b border-[#D5B26C]/25 shadow-[0_8px_32px_rgba(0,0,0,0.9)]'
            : 'bg-[#07090F]/80 backdrop-blur-md border-b border-[#D5B26C]/10'
        }`}
      >
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <svg width="34" height="34" viewBox="0 0 36 36" fill="none" className="drop-shadow-[0_0_10px_rgba(213,178,108,0.5)] group-hover:scale-105 transition-transform duration-300">
              <path d="M18 2L6 10V26L18 34L30 26V10L18 2Z" stroke="#D5B26C" strokeWidth="1.5" fill="none"/>
              <path d="M18 6L10 11.5V22.5L18 28L26 22.5V11.5L18 6Z" stroke="#D5B26C" strokeWidth="1" fill="none" opacity="0.6"/>
              <path d="M18 10L14 13V19L18 22L22 19V13L18 10Z" stroke="#D5B26C" strokeWidth="1" fill="rgba(213,178,108,0.15)"/>
              <circle cx="18" cy="16" r="2" fill="#D5B26C"/>
            </svg>
            <span className="font-display text-[15px] uppercase tracking-[0.2em] font-semibold text-stone-white group-hover:text-[#D5B26C] transition-colors whitespace-nowrap">
              AETHERIUS
            </span>
          </Link>

          {/* Center Nav - Harmonious Desktop Capsule */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-7 px-6 py-2 rounded-full bg-[#101625]/80 border border-[#D5B26C]/15 shadow-[0_4px_20px_rgba(0,0,0,0.5)] backdrop-blur-md">
            {NAV_LINKS.map((link) =>
              link.isHash ? (
                <button
                  key={link.label}
                  onClick={() => handleNavClick(link)}
                  className="font-body text-[12px] uppercase tracking-[0.14em] font-medium text-sand/75 hover:text-[#D5B26C] transition-colors duration-200 whitespace-nowrap cursor-pointer relative group"
                >
                  {link.label}
                  <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-[#D5B26C] transition-all duration-300 group-hover:w-full" />
                </button>
              ) : (
                <Link
                  key={link.label}
                  to={link.href}
                  className="font-body text-[12px] uppercase tracking-[0.14em] font-medium text-sand/75 hover:text-[#D5B26C] transition-colors duration-200 whitespace-nowrap relative group"
                >
                  {link.label}
                  <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-[#D5B26C] transition-all duration-300 group-hover:w-full" />
                </Link>
              )
            )}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Cosmic Time Widget */}
            <div className="hidden xl:block">
              <CosmicTime />
            </div>

            {/* Quality Mode Toggle */}
            <button
              onClick={toggleQuality}
              title={`Toggle Performance Mode (Current: ${qualityMode.toUpperCase()})`}
              className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full border border-[#D5B26C]/20 bg-[#101625]/60 text-[10px] font-mono tracking-wider text-[#D5B26C]/90 hover:text-[#D5B26C] hover:border-[#D5B26C]/50 transition-all cursor-pointer whitespace-nowrap"
            >
              {qualityMode === 'grand' ? '⚡ GRAND' : '🌙 LESSER'}
            </button>

            {/* Sound Toggle */}
            <button
              onClick={toggleSound}
              title={soundOn ? 'Silence Cosmic Ambient Hum' : 'Awaken Cosmic Ambient Hum'}
              className="p-2 rounded-full border border-stone-grey/20 text-sand/80 hover:text-[#D5B26C] hover:border-[#D5B26C]/40 hover:bg-stone-grey/10 transition-colors cursor-pointer"
            >
              {soundOn ? <Volume2 size={16} className="text-[#D5B26C]" /> : <VolumeX size={16} />}
            </button>

            {/* User Profile / Auth */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 p-1 pl-2 rounded-full border border-stone-grey/20 hover:border-[#D5B26C]/40 transition-colors cursor-pointer"
                >
                  <span className="font-body text-[12px] text-sand hidden md:inline">{user.name || 'Traveler'}</span>
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name || 'User'} className="w-7 h-7 rounded-full object-cover border border-[#D5B26C]/40" />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-[#D5B26C]/20 flex items-center justify-center text-[#D5B26C]">
                      <UserIcon size={14} />
                    </div>
                  )}
                </button>

                {/* Dropdown Menu */}
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-48 py-2 rounded-xl border border-stone-grey/20 bg-[#07090F]/95 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.9)] z-50 animate-fade-in">
                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="w-full text-left px-4 py-2 flex items-center gap-2 font-body text-[13px] text-sand hover:text-stone-white hover:bg-stone-grey/10 transition-colors"
                    >
                      <UserIcon size={15} />
                      Profile Ledger
                    </Link>
                    <Link
                      to="/sanctum"
                      onClick={() => setProfileOpen(false)}
                      className="w-full text-left px-4 py-2 flex items-center gap-2 font-body text-[13px] text-[#D5B26C] hover:bg-[#D5B26C]/10 transition-colors border-t border-stone-grey/10 mt-1 pt-2"
                    >
                      <Sparkles size={15} />
                      Companion Sanctum
                    </Link>
                    <Link
                      to="/world-map"
                      onClick={() => setProfileOpen(false)}
                      className="w-full text-left px-4 py-2 flex items-center gap-2 font-body text-[13px] text-sand hover:text-stone-white hover:bg-stone-grey/10 transition-colors"
                    >
                      <Compass size={15} />
                      Eternal Sea Chart
                    </Link>
                    <button
                      onClick={() => {
                        logout()
                        setProfileOpen(false)
                      }}
                      className="w-full text-left px-4 py-2 flex items-center gap-2 font-body text-[13px] text-red-400/80 hover:text-red-400 hover:bg-red-400/5 transition-colors border-t border-stone-grey/10 mt-1 pt-2 cursor-pointer"
                    >
                      <LogOut size={15} />
                      Leave the Void
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="px-4 py-1.5 rounded-full border border-[#D5B26C]/30 bg-[#D5B26C]/10 hover:bg-[#D5B26C]/20 font-body text-[13px] text-[#D5B26C] uppercase tracking-wider transition-all"
              >
                Enter Archive
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg text-sand hover:text-stone-white cursor-pointer"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[99] bg-[#050508]/95 backdrop-blur-2xl flex flex-col pt-24 px-8 pb-8 lg:hidden animate-fade-in">
          <nav className="flex flex-col gap-6 items-center">
            {NAV_LINKS.map((link) =>
              link.isHash ? (
                <button
                  key={link.label}
                  onClick={() => handleNavClick(link)}
                  className="font-display text-[18px] uppercase tracking-[0.15em] text-sand hover:text-[#D5B26C] transition-colors"
                >
                  {link.label}
                </button>
              ) : (
                <Link
                  key={link.label}
                  to={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="font-display text-[18px] uppercase tracking-[0.15em] text-sand hover:text-[#D5B26C] transition-colors"
                >
                  {link.label}
                </Link>
              )
            )}
            <div className="w-24 h-[1px] bg-[#D5B26C]/20 my-2" />
            <button
              onClick={toggleQuality}
              className="px-4 py-2 rounded border border-[#D5B26C]/30 text-xs font-mono tracking-widest text-[#D5B26C]"
            >
              {qualityMode === 'grand' ? '⚡ GRAND MAGIC' : '🌙 LESSER MAGIC'}
            </button>
          </nav>
        </div>
      )}
    </>
  )
}