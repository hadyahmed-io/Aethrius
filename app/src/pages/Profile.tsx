import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import {
  ScrollText,
  LogOut,
  Compass,
  BookOpen,
  Bookmark,
  Heart,
  ChevronRight,
} from 'lucide-react'
import { useStoryPortal } from '../components/ui/StoryPortalTransition'
import NavigationHeader from '../components/NavigationHeader'
import AudioSFXManager from '../lib/audioSFX'
import {
  bookApi,
  type ReadingProgressItem,
  type BookmarkItem,
} from '../lib/api'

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
    desc: 'Granted to Seekers who have traversed Gothic and Dark Fantasy chronicles.',
    icon: '👑',
    rarity: 'MYSTICAL',
    color: '#B0122A',
  },
  {
    name: 'Chronometer Ring',
    desc: 'Uncovered inside the stardust vaults of the Astral Nexus.',
    icon: '💍',
    rarity: 'CELESTIAL',
    color: '#4CC9F0',
  },
  {
    name: 'Eldritch Lantern',
    desc: 'Illuminates hidden runic paths in forbidden literary archives.',
    icon: '🏮',
    rarity: 'ARCANE',
    color: '#2EE6A6',
  },
  {
    name: 'Aetherius Compass',
    desc: 'Aligns the traveler with the clockwork orbits of the Eternal Sea map.',
    icon: '🧭',
    rarity: 'LEGENDARY',
    color: '#C8A24A',
  },
]

export default function Profile() {
  const { user, logout, isLoading, updateUserSettings } = useAuth()
  const navigate = useNavigate()
  const { triggerTransition } = useStoryPortal()

  const [alignment, setAlignment] = useState<'celestial' | 'abyssal' | 'gilded'>('gilded')
  const [progressList, setProgressList] = useState<ReadingProgressItem[]>([])
  const [favoritesList, setFavoritesList] = useState<any[]>([])
  const [bookmarksList, setBookmarksList] = useState<BookmarkItem[]>([])
  const [loadingLedger, setLoadingLedger] = useState(true)

  useEffect(() => {
    if (!isLoading && !user) {
      navigate('/login')
    }
  }, [isLoading, user, navigate])

  useEffect(() => {
    if (user?.settings) {
      try {
        const parsed =
          typeof user.settings === 'string' ? JSON.parse(user.settings) : user.settings
        const saved = parsed?.alignment
        if (saved === 'celestial' || saved === 'abyssal' || saved === 'gilded') {
          setAlignment(saved)
        }
      } catch {
        // ignore invalid JSON
      }
    }
  }, [user])

  useEffect(() => {
    if (!user) return
    let active = true
    setLoadingLedger(true)
    Promise.all([
      bookApi.getProgress(),
      bookApi.getFavorites(),
      bookApi.getBookmarks(),
    ])
      .then(([progRes, favRes, bmRes]) => {
        if (!active) return
        setProgressList(progRes.data?.progress || [])
        setFavoritesList(favRes.data?.favorites || [])
        setBookmarksList(bmRes.data?.bookmarks || [])
      })
      .finally(() => {
        if (active) setLoadingLedger(false)
      })
    return () => {
      active = false
    }
  }, [user])

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-[#070709] flex items-center justify-center">
        <div className="text-[#C8A24A] font-display uppercase tracking-[0.25em] text-xs animate-pulse">
          Summoning Identity Ledger...
        </div>
      </div>
    )
  }

  const handleAlignmentChange = async (mode: 'celestial' | 'abyssal' | 'gilded') => {
    setAlignment(mode)
    AudioSFXManager.playSelect()
    try {
      await updateUserSettings({ settings: { alignment: mode } })
    } catch {
      // ignore
    }
  }

  const handleLogout = async () => {
    await logout()
    AudioSFXManager.playSelect()
    triggerTransition(() => {
      navigate('/')
    })
  }

  const alignmentThemes = {
    celestial: {
      name: 'The Celestial Void',
      title: 'ASTRAL SURVEYOR',
      accent: '#4CC9F0',
      aura: 'border-[#4CC9F0]/40 shadow-[0_0_50px_rgba(76,201,240,0.12)]',
    },
    abyssal: {
      name: 'The Abyssal Core',
      title: 'CHRONICLE WEAVER',
      accent: '#B0122A',
      aura: 'border-[#B0122A]/40 shadow-[0_0_50px_rgba(176,18,42,0.18)]',
    },
    gilded: {
      name: 'The Gilded Archive',
      title: 'SOVEREIGN ARCHIVIST',
      accent: '#C8A24A',
      aura: 'border-[#C8A24A]/40 shadow-[0_0_50px_rgba(200,162,74,0.15)]',
    },
  }

  const theme = alignmentThemes[alignment]

  return (
    <>
      <NavigationHeader />
      <div className="min-h-screen bg-[#070709] pt-[115px] px-4 sm:px-6 lg:px-12 pb-24 relative overflow-hidden">
        <div
          className="absolute top-0 right-1/4 w-[520px] h-[520px] rounded-full blur-[140px] pointer-events-none transition-all duration-1000 opacity-20"
          style={{ background: theme.accent }}
        />

        <div className="max-w-6xl mx-auto relative z-10">
          {/* Header section */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-white/10 pb-8 mb-12 gap-6">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#C8A24A] block mb-2">
                [ ARCHIVIST SANCTUM ] — PERSONAL LEDGER
              </span>
              <h1 className="font-display text-3xl sm:text-4xl text-[#E2D9C8]">
                Identity &amp; Reading Ledger
              </h1>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#E2D9C8] hover:text-[#B0122A] transition-colors border border-white/15 rounded-full px-5 py-2.5 hover:border-[#B0122A]/50 cursor-pointer"
            >
              <LogOut size={14} />
              <span>Sign Out of Archive</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Left Column - Profile Card & Alignment */}
            <div className="lg:col-span-1 space-y-6">
              <div
                className={`bg-[#0B0D14]/90 border rounded-3xl p-8 flex flex-col items-center text-center relative overflow-hidden transition-all duration-700 ${theme.aura}`}
              >
                <div className="relative w-36 h-36 mb-6 flex items-center justify-center">
                  <svg
                    className="absolute w-full h-full animate-spin-cw-slow opacity-60"
                    viewBox="0 0 100 100"
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r="48"
                      fill="none"
                      stroke={theme.accent}
                      strokeWidth="0.8"
                      strokeDasharray="3 6"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="44"
                      fill="none"
                      stroke={theme.accent}
                      strokeWidth="0.3"
                    />
                  </svg>

                  <div className="w-28 h-28 rounded-full border border-white/15 overflow-hidden bg-[#111522] relative z-10 flex items-center justify-center text-[#E2D9C8] text-3xl font-display uppercase">
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      user.name.charAt(0)
                    )}
                  </div>
                </div>

                <h3 className="font-display text-xl text-[#E2D9C8] tracking-wide mb-1">
                  {user.name}
                </h3>
                <span className="font-mono text-[11px] text-[#9C9384] mb-4">
                  {user.email}
                </span>

                <div className="w-full border-t border-white/10 pt-4 mt-2">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-[#9C9384] block mb-1">
                    Archival Title
                  </span>
                  <span
                    className="font-display text-xs uppercase tracking-widest"
                    style={{ color: theme.accent }}
                  >
                    {theme.title}
                  </span>
                </div>

                <div className="w-full grid grid-cols-3 gap-2 mt-6 pt-4 border-t border-white/10 text-center">
                  <div>
                    <span className="font-display text-lg text-[#E2D9C8] block">
                      {progressList.length}
                    </span>
                    <span className="font-mono text-[9px] uppercase text-[#9C9384]">
                      Active Reads
                    </span>
                  </div>
                  <div>
                    <span className="font-display text-lg text-[#C8A24A] block">
                      {favoritesList.length}
                    </span>
                    <span className="font-mono text-[9px] uppercase text-[#9C9384]">
                      Saved Books
                    </span>
                  </div>
                  <div>
                    <span className="font-display text-lg text-[#2EE6A6] block">
                      {bookmarksList.length}
                    </span>
                    <span className="font-mono text-[9px] uppercase text-[#9C9384]">
                      Bookmarks
                    </span>
                  </div>
                </div>
              </div>

              {/* Alignment Selector */}
              <div className="bg-[#0B0D14]/90 border border-white/10 rounded-3xl p-6">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C8A24A] block mb-4">
                  SANCTUM AURA ALIGNMENT
                </span>

                <div className="flex flex-col gap-2.5">
                  {(['gilded', 'celestial', 'abyssal'] as const).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => handleAlignmentChange(mode)}
                      className={`w-full text-left px-4 py-3 rounded-xl border font-mono text-xs uppercase tracking-wider transition-all cursor-pointer ${
                        alignment === mode
                          ? 'bg-[#111522] border-[#C8A24A]/60 text-[#E2D9C8]'
                          : 'bg-transparent border-white/10 text-[#9C9384] hover:text-[#E2D9C8]'
                      }`}
                    >
                      {alignmentThemes[mode].name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column - Active Reading History, Saved Favorites, Bookmarks & Relics */}
            <div className="lg:col-span-2 space-y-8">
              {/* Reading History Ledger */}
              <div className="bg-[#0B0D14]/90 border border-white/10 rounded-3xl p-6 sm:p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <Compass size={16} className="text-[#C8A24A]" />
                    <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#C8A24A]">
                      READING JOURNEY LEDGER
                    </span>
                  </div>
                  <Link
                    to="/library"
                    className="font-mono text-[11px] text-[#9C9384] hover:text-[#C8A24A]"
                  >
                    Open Library →
                  </Link>
                </div>

                {loadingLedger ? (
                  <p className="font-mono text-xs text-[#9C9384] py-8 text-center">
                    Synchronizing reading records...
                  </p>
                ) : progressList.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center border border-dashed border-white/10 rounded-2xl">
                    <BookOpen size={24} className="text-[#C8A24A]/60 mb-3" />
                    <p className="font-display text-sm text-[#E2D9C8] uppercase tracking-wider mb-1">
                      No Active Reading Sessions Yet
                    </p>
                    <p className="font-body text-xs text-[#9C9384] max-w-sm mb-4">
                      Open any full-text volume in the Living Library to automatically record your reading progress and chapter position.
                    </p>
                    <Link
                      to="/library"
                      className="px-5 py-2.5 rounded-xl bg-[#C8A24A] text-[#070709] font-mono text-xs uppercase tracking-widest font-semibold"
                    >
                      Browse Readable Books
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {progressList.map((prog) => (
                      <Link
                        key={prog.id}
                        to={`/read/${prog.chapterId}?para=${prog.paragraphIndex}`}
                        className="flex items-center justify-between p-4 rounded-2xl border border-white/10 bg-[#111522]/70 hover:border-[#C8A24A]/40 transition-all group"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          {prog.novel?.coverImageUrl && (
                            <img
                              src={prog.novel.coverImageUrl}
                              alt={prog.novel.title}
                              className="w-12 h-16 rounded-lg object-cover shrink-0 border border-white/10"
                            />
                          )}
                          <div className="min-w-0">
                            <h4 className="font-display text-base text-[#E2D9C8] group-hover:text-[#C8A24A] transition-colors truncate">
                              {prog.novel?.title || 'Archived Volume'}
                            </h4>
                            <p className="font-mono text-xs text-[#9C9384] truncate">
                              {prog.chapter
                                ? `Chapter ${prog.chapter.chapterNumber}: ${prog.chapter.title}`
                                : `Paragraph ${prog.paragraphIndex + 1}`}
                            </p>
                            <div className="flex items-center gap-2 mt-1.5">
                              <div className="w-28 h-1.5 rounded-full bg-white/10 overflow-hidden">
                                <div
                                  className="h-full bg-[#2EE6A6]"
                                  style={{ width: `${Math.min(100, prog.scrollPercentage)}%` }}
                                />
                              </div>
                              <span className="font-mono text-[10px] text-[#2EE6A6]">
                                {Math.round(prog.scrollPercentage)}%
                              </span>
                            </div>
                          </div>
                        </div>

                        <ChevronRight
                          size={18}
                          className="text-[#9C9384] group-hover:text-[#C8A24A] shrink-0"
                        />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Saved Favorites & Bookmarks Grid */}
              {(favoritesList.length > 0 || bookmarksList.length > 0) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Favorites */}
                  <div className="bg-[#0B0D14]/90 border border-white/10 rounded-3xl p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Heart size={15} className="text-[#B0122A]" />
                      <span className="font-mono text-xs uppercase tracking-widest text-[#E2D9C8]">
                        Saved Volumes ({favoritesList.length})
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {favoritesList.slice(0, 5).map((fav: any) => (
                        <Link
                          key={fav.id}
                          to={`/novel/${fav.novelId}`}
                          className="block p-3 rounded-xl bg-[#111522]/70 border border-white/5 hover:border-[#C8A24A]/40 transition-colors"
                        >
                          <span className="font-display text-sm text-[#E2D9C8] block truncate">
                            {fav.novel?.title || 'Saved Chronicle'}
                          </span>
                          <span className="font-mono text-[10px] text-[#9C9384]">
                            {fav.novel?.authorName || fav.novel?.genre}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Bookmarks */}
                  <div className="bg-[#0B0D14]/90 border border-white/10 rounded-3xl p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Bookmark size={15} className="text-[#C8A24A]" />
                      <span className="font-mono text-xs uppercase tracking-widest text-[#E2D9C8]">
                        Recent Bookmarks ({bookmarksList.length})
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {bookmarksList.slice(0, 5).map((bm) => (
                        <Link
                          key={bm.id}
                          to={`/read/${bm.chapterId}?para=${bm.paragraphIndex}`}
                          className="block p-3 rounded-xl bg-[#111522]/70 border border-white/5 hover:border-[#C8A24A]/40 transition-colors"
                        >
                          <span className="font-mono text-xs text-[#C8A24A] block truncate">
                            {bm.note || `Paragraph ${bm.paragraphIndex + 1}`}
                          </span>
                          {bm.excerpt && (
                            <span className="font-body text-xs text-[#9C9384] line-clamp-1 italic">
                              "{bm.excerpt}"
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Artifacts Relics Locker */}
              <div className="bg-[#0B0D14]/90 border border-white/10 rounded-3xl p-6 sm:p-8">
                <div className="flex items-center gap-2 mb-6">
                  <ScrollText size={16} className="text-[#C8A24A]" />
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#C8A24A]">
                    ARCHIVAL INSIGNIA &amp; RELICS
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {RELICS_DATABASE.map((relic) => (
                    <div
                      key={relic.name}
                      className="border border-white/10 rounded-2xl p-4 bg-[#111522]/60 flex items-start gap-4"
                    >
                      <div className="text-2xl mt-0.5">{relic.icon}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-display text-sm text-[#E2D9C8]">{relic.name}</h4>
                          <span
                            className="font-mono text-[9px] px-2 py-0.5 rounded border"
                            style={{
                              color: relic.color,
                              borderColor: relic.color + '44',
                              backgroundColor: relic.color + '15',
                            }}
                          >
                            {relic.rarity}
                          </span>
                        </div>
                        <p className="font-body text-xs text-[#9C9384] leading-relaxed">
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
