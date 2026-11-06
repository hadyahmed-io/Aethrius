import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { ArrowLeft, Sparkles, BookOpen, UserCheck, ShieldCheck, Feather, Compass, CheckCircle2 } from 'lucide-react'

interface ArchivistPersona {
  id: string
  name: string
  role: string
  order: string
  email: string
  quote: string
  color: string
  accentBg: string
}

const DEMO_PERSONAS: ArchivistPersona[] = [
  {
    id: 'eldrin',
    name: 'Eldrin the Astral Seeker',
    role: 'Grand Architect of the Spire',
    order: 'Order of the Silver Quill',
    email: 'veilmaster@aetherius.io',
    quote: 'The spire does not collapse so long as memory is tended.',
    color: '#C8A24A',
    accentBg: 'rgba(200, 162, 74, 0.1)',
  },
  {
    id: 'lyra',
    name: 'Lyra Starweaver',
    role: 'High Loremistress of the Vaults',
    order: 'Circle of Midnight Ink',
    email: 'lyra@aetherius.realm',
    quote: 'Every silence between stanzas conceals an ancient civilization.',
    color: '#8B5CF6',
    accentBg: 'rgba(139, 92, 246, 0.1)',
  },
  {
    id: 'kaelen',
    name: 'Kaelen Voidstrider',
    role: 'Chronicle Scribe of Midnight',
    order: 'Guild of the Unbroken Ledger',
    email: 'kael@aetherius.realm',
    quote: 'To write is to strike a match inside the deep abyss.',
    color: '#2EE6A6',
    accentBg: 'rgba(46, 230, 166, 0.1)',
  },
  {
    id: 'aurelia',
    name: 'Aurelia Sunfeather',
    role: 'Celestial Cartographer of the Spheres',
    order: 'Navigators of the Eternal Sea',
    email: 'aurelia@aetherius.realm',
    quote: 'The stars shift by fractions; only the chronicles remain steadfast.',
    color: '#F59E0B',
    accentBg: 'rgba(245, 158, 11, 0.1)',
  },
]

export default function Login() {
  const { user, devLogin } = useAuth()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [selectedEmail, setSelectedEmail] = useState<string | null>(user?.email || null)

  const handleSelectPersona = async (persona: ArchivistPersona) => {
    setSelectedEmail(persona.email)
    setSubmitting(true)
    try {
      await devLogin(persona.email, persona.name)
      navigate('/library')
    } catch {
      // Keep on screen if failed
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#070709] flex items-center justify-center relative overflow-hidden px-4 py-16">
      {/* Atmospheric Artwork Backdrop */}
      <div
        className="absolute inset-0 z-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: 'url(/assets/death.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#070709]/85 via-[#0B0D14]/92 to-[#070709] pointer-events-none" />

      {/* Subtle Ambient Lighting */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-[#C8A24A]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#2EE6A6]/8 rounded-full blur-[140px] pointer-events-none" />

      {/* Main Archivist Persona Card */}
      <div className="relative z-10 w-full max-w-[580px] rounded-3xl aether-panel p-6 sm:p-10 shadow-[0_24px_80px_rgba(0,0,0,0.92)] border border-[#C8A24A]/25 backdrop-blur-2xl">
        <div className="mb-8 text-center">
          <Link
            to="/"
            aria-label="Return to Homepage"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#C8A24A]/25 bg-[#111522]/80 hover:border-[#C8A24A]/60 transition-colors mb-5 group cursor-pointer"
          >
            <ArrowLeft size={18} className="text-[#E2D9C8] group-hover:text-[#C8A24A] transition-colors" />
          </Link>

          <span className="font-mono text-[10px] uppercase tracking-[0.35em] text-[#C8A24A] block mb-2">
            AETHERIUS — ARCHIVIST COVENANT
          </span>
          <h1 className="font-display text-[26px] sm:text-[32px] uppercase tracking-[0.06em] text-[#F2ECE1] mb-2.5">
            Choose Your Persona
          </h1>
          <p className="font-body text-[13px] text-[#E2D9C8]/75 leading-relaxed max-w-md mx-auto">
            Select a chronicler identity to walk the archive. Your reading progress, paragraph bookmarks, and celestial familiar bonds will remain seamlessly preserved.
          </p>
        </div>

        {/* Current Active Persona Banner */}
        {user && (
          <div className="mb-6 p-4 rounded-2xl border border-[#2EE6A6]/40 bg-[#2EE6A6]/10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#2EE6A6]/20 border border-[#2EE6A6]/60 flex items-center justify-center text-[#2EE6A6] shrink-0">
                <UserCheck size={20} />
              </div>
              <div className="min-w-0">
                <span className="font-mono text-[9px] uppercase tracking-widest text-[#2EE6A6] block">
                  Active Archivist Persona
                </span>
                <p className="font-display text-sm text-[#F2ECE1] truncate font-semibold">{user.name}</p>
                <p className="font-mono text-[10px] text-[#E2D9C8]/60 truncate">{user.email}</p>
              </div>
            </div>
            <Link
              to="/library"
              className="px-4 py-2 rounded-xl bg-[#2EE6A6] text-[#070709] font-mono text-[11px] uppercase tracking-wider font-bold hover:brightness-110 transition shrink-0 cursor-pointer shadow-md"
            >
              Open Library
            </Link>
          </div>
        )}

        {/* Persona Cards Grid */}
        <div className="space-y-3 mb-6">
          {DEMO_PERSONAS.map((persona) => {
            const isActive = user?.email === persona.email
            const isTarget = selectedEmail === persona.email && submitting

            return (
              <button
                key={persona.email}
                type="button"
                disabled={submitting}
                onClick={() => handleSelectPersona(persona)}
                className={`w-full p-4 rounded-2xl border text-left transition-all duration-300 relative group cursor-pointer ${
                  isActive
                    ? 'border-[#2EE6A6] bg-[#2EE6A6]/8 shadow-[0_0_20px_rgba(46,230,166,0.15)] ring-1 ring-[#2EE6A6]/30'
                    : 'border-white/10 bg-[#111522]/70 hover:border-[#C8A24A]/60 hover:bg-[#111522]/95 hover:scale-[1.01]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border shadow-inner mt-0.5"
                      style={{
                        backgroundColor: persona.accentBg,
                        borderColor: `${persona.color}60`,
                        color: persona.color,
                      }}
                    >
                      {persona.id === 'eldrin' ? (
                        <BookOpen size={18} />
                      ) : persona.id === 'lyra' ? (
                        <Sparkles size={18} />
                      ) : persona.id === 'kaelen' ? (
                        <Feather size={18} />
                      ) : (
                        <Compass size={18} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-semibold text-[#F2ECE1] group-hover:text-[#C8A24A] transition-colors truncate">
                          {persona.name}
                        </span>
                        {isActive && (
                          <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-[#2EE6A6] bg-[#2EE6A6]/20 px-2 py-0.5 rounded-full border border-[#2EE6A6]/40">
                            <CheckCircle2 size={10} /> Active
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-[10px] text-[#C8A24A] uppercase tracking-wider mt-0.5">
                        {persona.role} · <span className="text-[#E2D9C8]/50">{persona.order}</span>
                      </p>
                      <p className="font-serif italic text-xs text-[#E2D9C8]/75 mt-1.5 leading-snug">
                        "{persona.quote}"
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 pt-1">
                    <span
                      className="inline-block px-3 py-1.5 rounded-lg font-mono text-[10px] uppercase tracking-wider font-semibold border transition-all"
                      style={{
                        borderColor: `${persona.color}50`,
                        color: persona.color,
                        backgroundColor: `${persona.color}15`,
                      }}
                    >
                      {isTarget ? 'Entering...' : isActive ? 'Selected' : 'Select'}
                    </span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {/* Portfolio Showcase Covenant Badge */}
        <div className="pt-4 border-t border-stone-grey/25 flex items-center justify-between text-[#E2D9C8]/60 font-mono text-[10px]">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-[#2EE6A6]" />
            <span>Open Portfolio Showcase</span>
          </span>
          <span className="text-[#C8A24A]">Zero Sign-In Friction</span>
        </div>
      </div>
    </div>
  )
}
