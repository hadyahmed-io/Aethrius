import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { ScrollText, LogOut, Compass } from 'lucide-react'
import { useStoryPortal } from '../components/ui/StoryPortalTransition'
import NavigationHeader from '../components/NavigationHeader'
import AudioSFXManager from '../lib/audioSFX'

interface Relic {
  name: string
  desc: string
  icon: string
  rarity: string
  color: string
}

const RELICS_DATABASE: Relic[] = [
  {
    name: 'Obsidian Crown',
    desc: 'Granted to Seekers who have traversed deep dark chronicles.',
    icon: '👑',
    rarity: 'MYSTICAL',
    color: '#B0122A'
  },
  {
    name: 'Chronometer Ring',
    desc: 'Uncovered inside the stardust vaults of the Astral Nexus.',
    icon: '💍',
    rarity: 'CELESTIAL',
    color: '#67DFFF'
  },
  {
    name: 'Eldritch Lantern',
    desc: 'Illuminates hidden runic paths in forbidden zones.',
    icon: '🏮',
    rarity: 'ARCANE',
    color: '#8B6CFF'
  },
  {
    name: 'Aetherius Compass',
    desc: 'Aligns the traveler with the clockwork orbits of the map.',
    icon: '🧭',
    rarity: 'LEGENDARY',
    color: '#D5B26C'
  }
]

export default function Profile() {
  const { user, logout, isLoading } = useAuth()
  const navigate = useNavigate()
  const { triggerTransition } = useStoryPortal()

  const [alignment, setAlignment] = useState<'celestial' | 'abyssal' | 'gilded'>('celestial')

  useEffect(() => {
    if (!isLoading && !user) {
      navigate('/login')
    }
  }, [isLoading, user, navigate])

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <div className="text-sand font-display uppercase tracking-[0.25em] text-xs animate-pulse">
          Summoning Identity Ledger...
        </div>
      </div>
    )
  }

  const handleLogout = () => {
    logout()
    AudioSFXManager.playSelect()
    triggerTransition(() => {
      navigate('/')
    })
  }

  const alignmentThemes = {
    celestial: {
      name: 'The Celestial Void',
      title: 'ASTRAL SURVEYOR',
      accent: '#67DFFF',
      aura: 'border-[#67DFFF]/40 shadow-[0_0_50px_rgba(103,223,255,0.15)]',
      glow: 'rgba(103, 223, 255, 0.25)',
      sigilText: 'ᚠᚢᚦᚨᚲᚷᚹᚺᚾᛁᛃᛇ'
    },
    abyssal: {
      name: 'The Abyssal Core',
      title: 'CHRONICLE WEAVER',
      accent: '#B0122A',
      aura: 'border-[#B0122A]/40 shadow-[0_0_50px_rgba(176,18,42,0.2)]',
      glow: 'rgba(176, 18, 42, 0.3)',
      sigilText: 'ᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ'
    },
    gilded: {
      name: 'The Gilded Throne',
      title: 'DIVINE ARCHITECT',
      accent: '#D5B26C',
      aura: 'border-[#D5B26C]/40 shadow-[0_0_50px_rgba(213,178,108,0.15)]',
      glow: 'rgba(213, 178, 108, 0.25)',
      sigilText: 'ᚠᚢᚦᚨᚲᚷᚹᚺᚾᛁᛃᛇ'
    }
  }

  const theme = alignmentThemes[alignment]

  return (
    <>
      <NavigationHeader />
      <div className="min-h-screen bg-void pt-[120px] px-4 sm:px-6 lg:px-12 pb-24 relative overflow-hidden">
        {/* Ambient aura glow dynamically reacting to selection */}
        <div 
          className="absolute top-0 right-1/4 w-[600px] h-[600px] rounded-full blur-[140px] pointer-events-none transition-all duration-[1.2s] opacity-25"
          style={{ background: theme.accent }}
        />

        <div className="max-w-6xl mx-auto relative z-10">
          
          {/* Header section */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-stone-grey/15 pb-8 mb-12 gap-6">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#D5B26C] block mb-2">
                [ LAYER I ] — THE OBSERVATORY
              </span>
              <h1 className="font-display text-[32px] sm:text-[42px] text-stone-white">Identity Ledger</h1>
            </div>
            
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-sand hover:text-stone-white transition-colors border border-stone-grey/30 rounded-full px-5 py-2 hover:border-[#B0122A]/40"
            >
              <LogOut size={14} />
              Sever Connection
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            
            {/* Left Column - Wanderer Profile Card */}
            <div className="lg:col-span-1 space-y-8">
              <div 
                className={`bg-obsidian/45 border rounded-2xl p-8 flex flex-col items-center text-center relative overflow-hidden transition-all duration-[800ms] ${theme.aura}`}
              >
                {/* Profile Image Frame with concentric rings */}
                <div className="relative w-40 h-40 mb-6 flex items-center justify-center">
                  {/* Concentric Runic SVG border ring */}
                  <svg className="absolute w-full h-full animate-spin-cw-slow opacity-60" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="48" fill="none" stroke={theme.accent} strokeWidth="0.8" strokeDasharray="3 6" />
                    <circle cx="50" cy="50" r="44" fill="none" stroke={theme.accent} strokeWidth="0.3" />
                  </svg>

                  <div className="w-32 h-32 rounded-full border border-stone-grey/30 overflow-hidden bg-void relative z-10 flex items-center justify-center text-stone-white text-3xl font-display uppercase">
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      user.name.charAt(0)
                    )}
                  </div>
                </div>

                <h3 className="font-display text-[20px] text-stone-white tracking-wide leading-tight mb-1">
                  {user.name}
                </h3>
                <span className="font-mono text-[10px] text-sand opacity-60 uppercase mb-4 tracking-wider">
                  {user.email}
                </span>

                <div className="w-full border-t border-stone-grey/10 pt-4 mt-2">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-sand block mb-1">Current Aura</span>
                  <span className="font-display text-[12px] uppercase tracking-widest" style={{ color: theme.accent }}>
                    {theme.title}
                  </span>
                </div>

                <div className="w-full grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-stone-grey/10 text-left">
                  <div>
                    <span className="font-mono text-[8px] uppercase tracking-wider text-sand block">Archive Rank</span>
                    <span className="font-display text-[11px] text-stone-white uppercase">Wanderer</span>
                  </div>
                  <div>
                    <span className="font-mono text-[8px] uppercase tracking-wider text-sand block">Align Node</span>
                    <span className="font-display text-[11px] text-stone-white uppercase">{alignment}</span>
                  </div>
                </div>
              </div>

              {/* Alignments Toggles */}
              <div className="bg-obsidian/45 border border-stone-grey/25 rounded-2xl p-6">
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#D5B26C] block mb-4">
                  ALIGN REALM COGNITION
                </span>
                
                <div className="flex flex-col gap-3">
                  {(['celestial', 'abyssal', 'gilded'] as const).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => {
                        setAlignment(mode)
                        AudioSFXManager.playSelect()
                      }}
                      className={`w-full text-left px-5 py-3 rounded-xl border font-display text-[11px] uppercase tracking-wider transition-all duration-300 ${
                        alignment === mode
                          ? 'bg-obsidian border-stone-white/20 text-stone-white'
                          : 'bg-transparent border-stone-grey/15 text-sand/65 hover:border-stone-white/10 hover:text-stone-white'
                      }`}
                    >
                      {mode} alignment
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column - Ledgers & Relics */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Journey History Ledger */}
              <div className="bg-obsidian/45 border border-stone-grey/25 rounded-2xl p-8">
                <div className="flex items-center gap-2 mb-6">
                  <Compass size={16} className="text-[#D5B26C]" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D5B26C]">
                    JOURNEY LEDGER (HISTORY)
                  </span>
                </div>

                {/* Empty State */}
                <div className="flex flex-col items-center justify-center py-12 text-center border border-dashed border-stone-grey/15 rounded-xl">
                  <span className="font-runic text-[22px] text-sand/35 mb-4">ᛉ</span>
                  <p className="font-display text-[13px] text-stone-white uppercase tracking-wider mb-1">
                    Your journey has not begun
                  </p>
                  <p className="font-reading text-[12px] text-sand/60 max-w-xs leading-relaxed">
                    Traverse deep story portals in the archives to build your journey ledger records.
                  </p>
                </div>
              </div>

              {/* Artifacts Relics Locker */}
              <div className="bg-obsidian/45 border border-stone-grey/25 rounded-2xl p-8">
                <div className="flex items-center gap-2 mb-6">
                  <ScrollText size={16} className="text-[#D5B26C]" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D5B26C]">
                    RECOVERY RELICS (ARTIFACTS)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {RELICS_DATABASE.map((relic) => (
                    <div 
                      key={relic.name} 
                      className="border border-stone-grey/20 rounded-xl p-5 bg-void/30 flex items-start gap-4 hover:border-stone-white/10 transition-colors"
                    >
                      <div className="text-3xl filter drop-shadow-[0_0_8px_rgba(255,255,255,0.05)] mt-1">
                        {relic.icon}
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <h4 className="font-display text-[13px] text-stone-white leading-none">
                            {relic.name}
                          </h4>
                          <span 
                            className="font-mono text-[8px] px-1.5 py-0.5 rounded border"
                            style={{ color: relic.color, borderColor: relic.color + '44', backgroundColor: relic.color + '0a' }}
                          >
                            {relic.rarity}
                          </span>
                        </div>
                        <p className="font-reading text-[12px] opacity-75 font-light leading-relaxed">
                          {relic.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  )
}
