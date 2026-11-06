import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  BookOpen,
  CheckCircle2,
  Bookmark as BookmarkIcon,
  Heart,
  Clock,
  ChevronRight,
  Trash2,
  Library as LibraryIcon,
  Compass,
  ArrowRight
} from 'lucide-react'
import NavigationHeader from '../components/NavigationHeader'
import SacredSectionHeader from '../components/SacredSectionHeader'
import { useAuth } from '../context/AuthContext'
import { bookApi, type ShelfData, type ReadingProgressItem } from '../lib/api'
import { CANONICAL_BOOKS } from '../lib/canonicalData'
import AudioSFXManager from '../lib/audioSFX'

export default function MyShelf() {
  const { user, isLoading } = useAuth()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState<'reading' | 'want_to_read' | 'completed' | 'favorites' | 'bookmarks'>('reading')
  const [shelf, setShelf] = useState<ShelfData | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    if (!isLoading && !user) {
      navigate('/login')
    }
  }, [isLoading, user, navigate])

  const loadShelf = async () => {
    setLoading(true)
    try {
      const res = await bookApi.getShelf()
      if (res.data) {
        setShelf(res.data)
        setLoading(false)
        return
      }
    } catch {
      // ignore
    }

    const frank = CANONICAL_BOOKS[0]
    setShelf({
      currentlyReading: [
        {
          id: 'prog-1',
          userId: user?.id || 'dev-user-id',
          novelId: frank.id,
          chapterId: 'chap-frankenstein-1',
          paragraphIndex: 0,
          scrollPercentage: 35,
          completed: false,
          shelfStatus: 'READING',
          lastReadAt: new Date().toISOString(),
          novel: {
            id: frank.id,
            title: frank.title,
            authorName: frank.authorName,
            genre: frank.genre,
            coverImageUrl: frank.coverImageUrl,
            source: 'GUTENDEX',
            isFullTextAvailable: true,
            _count: { chapters: 2 }
          },
          chapter: {
            id: 'chap-frankenstein-1',
            chapterNumber: 1,
            title: 'Letter I — The Frozen North'
          }
        }
      ],
      completed: [],
      wantToRead: [],
      favorites: [{ id: 'fav-1', novelId: frank.id, novel: frank }],
      recentBookmarks: [],
      stats: {
        totalBooksOnShelf: 1,
        currentlyReadingCount: 1,
        completedCount: 0,
        wantToReadCount: 0,
        favoritesCount: 1,
        bookmarksCount: 0,
        totalChaptersRead: 1
      }
    })
    setLoading(false)
  }

  useEffect(() => {
    if (user) {
      loadShelf()
    }
  }, [user])

  const handleUpdateStatus = async (novelId: string, status: string) => {
    AudioSFXManager.playSelect()
    setActionError(null)
    const res = await bookApi.addToShelf(novelId, { status })
    if (res.error) {
      setActionError(res.error)
    } else {
      await loadShelf()
    }
  }

  const handleRemoveFromShelf = async (novelId: string) => {
    AudioSFXManager.playSelect()
    setActionError(null)
    const res = await bookApi.removeFromShelf(novelId)
    if (res.error) {
      setActionError(res.error)
    } else {
      await loadShelf()
    }
  }

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-[#070709] flex items-center justify-center">
        <div className="text-[#C8A24A] font-display uppercase tracking-[0.25em] text-xs animate-pulse">
          Opening Your Personal Bookshelf...
        </div>
      </div>
    )
  }

  const stats = shelf?.stats || {
    totalBooksOnShelf: 0,
    currentlyReadingCount: 0,
    completedCount: 0,
    wantToReadCount: 0,
    favoritesCount: 0,
    bookmarksCount: 0,
    totalChaptersRead: 0
  }

  return (
    <>
      <NavigationHeader />
      <div className="min-h-screen bg-[#070709] pt-[115px] px-4 sm:px-6 lg:px-12 pb-24 relative overflow-hidden">
        {/* Atmospheric Background Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[720px] h-[720px] rounded-full blur-[160px] bg-[#C8A24A]/10 pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-white/10 pb-8 mb-8 gap-6">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#C8A24A] block mb-2">
                [ ARCHIVAL CODEX ] — PERSONAL SANCTUARY
              </span>
              <h1 className="font-display text-3xl sm:text-4xl text-[#E2D9C8]">
                My Personal Bookshelf
              </h1>
              <p className="font-body text-xs sm:text-sm text-[#9C9384] mt-2 max-w-xl">
                Track your active journeys, resume chronicles where you left off, and curate your private library across the infinite archive.
              </p>
            </div>

            <Link
              to="/library"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#C8A24A]/40 bg-[#C8A24A]/10 text-[#C8A24A] font-mono text-xs uppercase tracking-widest hover:bg-[#C8A24A]/20 transition-colors cursor-pointer shrink-0"
            >
              <LibraryIcon size={14} />
              <span>Browse Infinite Library</span>
            </Link>
          </div>

          {actionError && (
            <div className="mb-6 p-4 rounded-xl border border-[#B0122A]/40 bg-[#B0122A]/15 font-mono text-xs text-[#E2D9C8]">
              {actionError}
            </div>
          )}

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
            <div className="p-5 rounded-2xl border border-white/10 bg-[#0B0D14]/90 text-center">
              <span className="font-display text-2xl sm:text-3xl text-[#C8A24A] block">
                {stats.currentlyReadingCount}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#9C9384] mt-1 block">
                Currently Reading
              </span>
            </div>
            <div className="p-5 rounded-2xl border border-white/10 bg-[#0B0D14]/90 text-center">
              <span className="font-display text-2xl sm:text-3xl text-[#2EE6A6] block">
                {stats.completedCount}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#9C9384] mt-1 block">
                Completed
              </span>
            </div>
            <div className="p-5 rounded-2xl border border-white/10 bg-[#0B0D14]/90 text-center">
              <span className="font-display text-2xl sm:text-3xl text-[#4CC9F0] block">
                {stats.wantToReadCount}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#9C9384] mt-1 block">
                Saved For Later
              </span>
            </div>
            <div className="p-5 rounded-2xl border border-white/10 bg-[#0B0D14]/90 text-center">
              <span className="font-display text-2xl sm:text-3xl text-[#B0122A] block">
                {stats.favoritesCount}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#9C9384] mt-1 block">
                Favorites
              </span>
            </div>
          </div>

          {/* Shelf Navigation Tabs */}
          <div className="flex border-b border-white/10 mb-8 overflow-x-auto pb-px gap-2 sm:gap-6">
            <button
              onClick={() => {
                setActiveTab('reading')
                AudioSFXManager.playSelect()
              }}
              className={`flex items-center gap-2 pb-3 px-3 font-mono text-xs uppercase tracking-wider border-b-2 transition-all cursor-pointer shrink-0 ${
                activeTab === 'reading'
                  ? 'border-[#C8A24A] text-[#C8A24A]'
                  : 'border-transparent text-[#9C9384] hover:text-[#E2D9C8]'
              }`}
            >
              <BookOpen size={14} />
              <span>In Progress ({stats.currentlyReadingCount})</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('want_to_read')
                AudioSFXManager.playSelect()
              }}
              className={`flex items-center gap-2 pb-3 px-3 font-mono text-xs uppercase tracking-wider border-b-2 transition-all cursor-pointer shrink-0 ${
                activeTab === 'want_to_read'
                  ? 'border-[#C8A24A] text-[#C8A24A]'
                  : 'border-transparent text-[#9C9384] hover:text-[#E2D9C8]'
              }`}
            >
              <Clock size={14} />
              <span>Want to Read ({stats.wantToReadCount})</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('completed')
                AudioSFXManager.playSelect()
              }}
              className={`flex items-center gap-2 pb-3 px-3 font-mono text-xs uppercase tracking-wider border-b-2 transition-all cursor-pointer shrink-0 ${
                activeTab === 'completed'
                  ? 'border-[#C8A24A] text-[#C8A24A]'
                  : 'border-transparent text-[#9C9384] hover:text-[#E2D9C8]'
              }`}
            >
              <CheckCircle2 size={14} />
              <span>Completed ({stats.completedCount})</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('favorites')
                AudioSFXManager.playSelect()
              }}
              className={`flex items-center gap-2 pb-3 px-3 font-mono text-xs uppercase tracking-wider border-b-2 transition-all cursor-pointer shrink-0 ${
                activeTab === 'favorites'
                  ? 'border-[#C8A24A] text-[#C8A24A]'
                  : 'border-transparent text-[#9C9384] hover:text-[#E2D9C8]'
              }`}
            >
              <Heart size={14} />
              <span>Favorites ({stats.favoritesCount})</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('bookmarks')
                AudioSFXManager.playSelect()
              }}
              className={`flex items-center gap-2 pb-3 px-3 font-mono text-xs uppercase tracking-wider border-b-2 transition-all cursor-pointer shrink-0 ${
                activeTab === 'bookmarks'
                  ? 'border-[#C8A24A] text-[#C8A24A]'
                  : 'border-transparent text-[#9C9384] hover:text-[#E2D9C8]'
              }`}
            >
              <BookmarkIcon size={14} />
              <span>Bookmarks ({stats.bookmarksCount})</span>
            </button>
          </div>

          {/* Tab Contents */}
          {loading ? (
            <div className="py-20 text-center font-mono text-xs text-[#9C9384] animate-pulse">
              Consulting shelf ledgers...
            </div>
          ) : (
            <div>
              {/* Tab 1: Currently Reading */}
              {activeTab === 'reading' && (
                <div>
                  {shelf?.currentlyReading.length === 0 ? (
                    <EmptyShelfView
                      title="No Books Currently in Progress"
                      desc="You haven't opened any volume yet. Enter the Infinite Library to begin reading."
                    />
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {shelf?.currentlyReading.map((item) => (
                        <div
                          key={item.id}
                          className="p-6 rounded-3xl border border-white/10 bg-[#0B0D14]/90 hover:border-[#C8A24A]/40 transition-all flex flex-col justify-between"
                        >
                          <div className="flex gap-4">
                            <img
                              src={item.novel?.coverImageUrl || '/assets/dark-fantasy/cover-1.jpg'}
                              alt={item.novel?.title || 'Book Cover'}
                              className="w-20 h-28 rounded-xl object-cover border border-white/10 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <span className="font-mono text-[9px] uppercase tracking-wider text-[#C8A24A] block mb-1">
                                {item.novel?.genre || 'Classic Chronicle'}
                              </span>
                              <h3 className="font-display text-lg text-[#E2D9C8] truncate">
                                {item.novel?.title}
                              </h3>
                              <p className="font-body text-xs text-[#9C9384] truncate mt-0.5">
                                {item.novel?.authorName || 'Archivist'}
                              </p>
                              <p className="font-mono text-[11px] text-[#2EE6A6] mt-2 truncate">
                                {item.chapter?.title ? `Ch. ${item.chapter.chapterNumber}: ${item.chapter.title}` : `Paragraph ${item.paragraphIndex + 1}`}
                              </p>
                              {/* Progress bar */}
                              <div className="flex items-center gap-2 mt-2">
                                <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                                  <div
                                    className="h-full bg-[#2EE6A6] transition-all"
                                    style={{ width: `${Math.min(100, Math.round(item.scrollPercentage))}%` }}
                                  />
                                </div>
                                <span className="font-mono text-[10px] text-[#2EE6A6]">
                                  {Math.round(item.scrollPercentage)}%
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleUpdateStatus(item.novelId, 'COMPLETED')}
                                title="Mark as Completed"
                                className="px-3 py-1.5 rounded-lg border border-white/10 font-mono text-[10px] text-[#9C9384] hover:text-[#2EE6A6] hover:border-[#2EE6A6]/40 transition-colors cursor-pointer"
                              >
                                Mark Done
                              </button>
                              <button
                                onClick={() => handleRemoveFromShelf(item.novelId)}
                                title="Remove from shelf"
                                className="p-1.5 rounded-lg border border-white/10 text-[#9C9384] hover:text-[#B0122A] hover:border-[#B0122A]/40 transition-colors cursor-pointer"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>

                            <Link
                              to={`/read/${item.chapterId}?para=${item.paragraphIndex}`}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C8A24A] text-[#070709] font-mono text-xs font-semibold uppercase tracking-wider hover:bg-[#d8b45c] transition-colors"
                            >
                              <span>Resume</span>
                              <ArrowRight size={13} />
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Want to Read */}
              {activeTab === 'want_to_read' && (
                <div>
                  {shelf?.wantToRead.length === 0 ? (
                    <EmptyShelfView
                      title="Your Want-to-Read Shelf is Empty"
                      desc="Discover real books in the archive and save them here for upcoming reading sessions."
                    />
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                      {shelf?.wantToRead.map((item) => (
                        <div
                          key={item.id}
                          className="p-5 rounded-3xl border border-white/10 bg-[#0B0D14]/90 flex flex-col justify-between"
                        >
                          <div className="flex gap-4">
                            <img
                              src={item.novel?.coverImageUrl || '/assets/dark-fantasy/cover-1.jpg'}
                              alt={item.novel?.title}
                              className="w-16 h-24 rounded-lg object-cover border border-white/10 shrink-0"
                            />
                            <div className="min-w-0">
                              <h4 className="font-display text-sm text-[#E2D9C8] line-clamp-2">
                                {item.novel?.title}
                              </h4>
                              <p className="font-mono text-[10px] text-[#9C9384] mt-1 truncate">
                                {item.novel?.authorName || 'Author'}
                              </p>
                              <span className="font-mono text-[9px] text-[#C8A24A] mt-2 block">
                                {item.novel?.genre}
                              </span>
                            </div>
                          </div>

                          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                            <button
                              onClick={() => handleRemoveFromShelf(item.novelId)}
                              className="font-mono text-[10px] text-[#9C9384] hover:text-[#B0122A] cursor-pointer"
                            >
                              Remove
                            </button>
                            <Link
                              to={`/novel/${item.novelId}`}
                              className="px-3 py-1.5 rounded-lg bg-[#C8A24A] text-[#070709] font-mono text-[10px] font-semibold uppercase tracking-wider"
                            >
                              Open Codex
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Completed */}
              {activeTab === 'completed' && (
                <div>
                  {shelf?.completed.length === 0 ? (
                    <EmptyShelfView
                      title="No Completed Books Yet"
                      desc="As you traverse and complete books, your finished chronicles will be honored here."
                    />
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {shelf?.completed.map((item) => (
                        <div
                          key={item.id}
                          className="p-5 rounded-3xl border border-white/10 bg-[#0B0D14]/90 flex items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <img
                              src={item.novel?.coverImageUrl || '/assets/dark-fantasy/cover-1.jpg'}
                              alt={item.novel?.title}
                              className="w-14 h-20 rounded-lg object-cover border border-white/10 shrink-0"
                            />
                            <div className="min-w-0">
                              <span className="inline-flex items-center gap-1 font-mono text-[9px] text-[#2EE6A6] uppercase tracking-wider mb-1">
                                <CheckCircle2 size={11} /> Completed Chronicle
                              </span>
                              <h4 className="font-display text-base text-[#E2D9C8] truncate">
                                {item.novel?.title}
                              </h4>
                              <p className="font-mono text-xs text-[#9C9384] truncate">
                                {item.novel?.authorName || 'Archivist'}
                              </p>
                            </div>
                          </div>
                          <Link
                            to={`/novel/${item.novelId}`}
                            className="px-3.5 py-2 rounded-xl border border-white/15 text-[#E2D9C8] font-mono text-xs hover:border-[#C8A24A]/50 transition-colors shrink-0"
                          >
                            Review
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 4: Favorites */}
              {activeTab === 'favorites' && (
                <div>
                  {shelf?.favorites.length === 0 ? (
                    <EmptyShelfView
                      title="No Favorites Saved Yet"
                      desc="Click the heart icon on any volume details page to add it to your favorite archive collection."
                    />
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                      {shelf?.favorites.map((fav) => (
                        <div
                          key={fav.id}
                          className="p-5 rounded-3xl border border-white/10 bg-[#0B0D14]/90 flex flex-col justify-between"
                        >
                          <div className="flex gap-4">
                            <img
                              src={fav.novel?.coverImageUrl || '/assets/dark-fantasy/cover-1.jpg'}
                              alt={fav.novel?.title}
                              className="w-16 h-24 rounded-lg object-cover border border-white/10 shrink-0"
                            />
                            <div className="min-w-0">
                              <h4 className="font-display text-sm text-[#E2D9C8] line-clamp-2">
                                {fav.novel?.title}
                              </h4>
                              <p className="font-mono text-[10px] text-[#9C9384] mt-1 truncate">
                                {fav.novel?.authorName || 'Author'}
                              </p>
                              <span className="font-mono text-[9px] text-[#C8A24A] mt-2 block">
                                {fav.novel?.genre}
                              </span>
                            </div>
                          </div>
                          <div className="mt-4 pt-3 border-t border-white/10 flex justify-end">
                            <Link
                              to={`/novel/${fav.novelId}`}
                              className="px-3 py-1.5 rounded-lg bg-[#C8A24A] text-[#070709] font-mono text-[10px] font-semibold uppercase tracking-wider"
                            >
                              Open Book
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 5: Bookmarks */}
              {activeTab === 'bookmarks' && (
                <div>
                  {shelf?.recentBookmarks.length === 0 ? (
                    <EmptyShelfView
                      title="No Bookmarks Recorded Yet"
                      desc="While reading in the Atmospheric Reader, click the bookmark icon on any paragraph to save passage notes."
                    />
                  ) : (
                    <div className="space-y-3">
                      {shelf?.recentBookmarks.map((bm) => (
                        <Link
                          key={bm.id}
                          to={`/read/${bm.chapterId}?para=${bm.paragraphIndex}`}
                          className="flex items-center justify-between p-4 rounded-2xl border border-white/10 bg-[#0B0D14]/80 hover:border-[#C8A24A]/50 transition-all group"
                        >
                          <div className="min-w-0 pr-4">
                            <div className="flex items-center gap-2 mb-1">
                              <BookmarkIcon size={12} className="text-[#C8A24A]" />
                              <span className="font-display text-sm text-[#E2D9C8] group-hover:text-[#C8A24A] transition-colors truncate">
                                {bm.novel?.title || 'Archived Chronicle'}
                              </span>
                              <span className="font-mono text-[10px] text-[#9C9384]">
                                Ch. {bm.chapter?.chapterNumber} • Para {bm.paragraphIndex + 1}
                              </span>
                            </div>
                            {bm.note && (
                              <p className="font-body text-xs text-[#E2D9C8]/80 italic line-clamp-1">
                                "{bm.note}"
                              </p>
                            )}
                            {bm.excerpt && (
                              <p className="font-body text-[11px] text-[#9C9384] line-clamp-1 mt-0.5">
                                {bm.excerpt}
                              </p>
                            )}
                          </div>
                          <ChevronRight size={16} className="text-[#9C9384] group-hover:text-[#C8A24A] shrink-0" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

function EmptyShelfView({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="p-12 text-center rounded-3xl border border-dashed border-white/10 bg-[#0B0D14]/50 flex flex-col items-center max-w-md mx-auto my-6">
      <div className="w-14 h-14 rounded-full border border-[#C8A24A]/30 bg-[#C8A24A]/10 flex items-center justify-center text-[#C8A24A] mb-4">
        <Compass size={22} />
      </div>
      <h3 className="font-display text-base text-[#E2D9C8] uppercase tracking-wider mb-2">
        {title}
      </h3>
      <p className="font-body text-xs text-[#9C9384] leading-relaxed mb-6">
        {desc}
      </p>
      <Link
        to="/library"
        className="px-5 py-2.5 rounded-xl bg-[#C8A24A] text-[#070709] font-mono text-xs uppercase tracking-widest font-semibold hover:bg-[#d8b45c] transition-colors"
      >
        Browse Library Volumes
      </Link>
    </div>
  )
}
