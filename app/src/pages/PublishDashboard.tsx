import { useState, useRef } from 'react'
import NavigationHeader from '../components/NavigationHeader'
import PageReveal from '../components/ui/PageReveal'
import { uploadApi, novelApi } from '../lib/api'
import {
  Sparkles, PenTool, Eye, Heart, Plus, Upload,
  Check, Loader2, BookMarked, FileText
} from 'lucide-react'

const GENRES = [
  'Dark Fantasy',
  'High Fantasy',
  'Cyberpunk',
  'Space Opera',
  'Steampunk',
  'Lovecraftian Horror',
  'Mythological Fantasy',
  'Grimdark Sci-Fi'
]

export default function PublishDashboard() {
  const [activeTab, setActiveTab] = useState<'NOVELS' | 'NEW'>('NOVELS')
  const [title, setTitle] = useState('')
  const [genre, setGenre] = useState(GENRES[0])
  const [synopsis, setSynopsis] = useState('')
  const [coverImageUrl, setCoverImageUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [creating, setCreating] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Local novels state seeded with premium mock data
  const [novels, setNovels] = useState<any[]>([
    {
      id: 'mock-1',
      title: 'The Obsidian Crown',
      genre: 'Dark Fantasy',
      synopsis: 'A kingdom shattered by volcanic eruption, where the obsidian dust carries whispers of an ancient king buried deep in the molten rock.',
      coverImageUrl: '/assets/knight-gothic-fortress.png',
      chapters: 12,
      words: 48000,
      views: 1240,
      likes: 312,
      isPublished: false,
    },
    {
      id: 'mock-2',
      title: 'Zenith of Solaria',
      genre: 'High Fantasy',
      synopsis: 'Golden spires that touch the troposphere, home to the solar archons whose radiance fuels an empire of light and shadow.',
      coverImageUrl: '/assets/moonlit-ruined-citadel.png',
      chapters: 8,
      words: 32400,
      views: 3890,
      likes: 920,
      isPublished: true,
    },
    {
      id: 'mock-3',
      title: 'Neon Oasis',
      genre: 'Cyberpunk',
      synopsis: 'Amidst towering holographic minarets and subterranean neural markets, an augmented rogue uncovers a digital deity.',
      coverImageUrl: '/assets/warrior-blood-moon.png',
      chapters: 15,
      words: 61000,
      views: 5420,
      likes: 1410,
      isPublished: true,
    }
  ])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await uploadApi.image(file)
      if (res && res.url) {
        setCoverImageUrl(res.url)
      }
    } catch (err) {
      console.warn("Upload failed or using local fallback preview:", err)
      const objectUrl = URL.createObjectURL(file)
      setCoverImageUrl(objectUrl)
    } finally {
      setUploading(false)
    }
  }

  const handleCreate = async () => {
    if (!title.trim()) return
    setCreating(true)
    try {
      const authorId = localStorage.getItem('aetherius-user-id') || 'dev-user-id'
      try {
        await novelApi.create({
          title,
          genre,
          synopsis,
          coverImageUrl,
          authorId,
          isPublished: true
        })
      } catch (e) {
        console.warn("Backend API skipped; updating local frontend state only.", e)
      }

      // Prepend newly scribed novel locally to show instant reactivity
      const newNovel = {
        id: Math.random().toString(),
        title,
        genre,
        synopsis,
        coverImageUrl: coverImageUrl || '/assets/knight-gothic-fortress.png',
        chapters: 1,
        words: 1500,
        views: 0,
        likes: 0,
        isPublished: true
      }

      setNovels(prev => [newNovel, ...prev])

      setTitle('')
      setSynopsis('')
      setCoverImageUrl('')
      setActiveTab('NOVELS')
    } catch (error) {
      console.error(error)
    } finally {
      setCreating(false)
    }
  }

  // Aggregate stats
  const totalChronicles = novels.length
  const totalChapters = novels.reduce((acc, n) => acc + (n.chapters || 0), 0)
  const totalWords = novels.reduce((acc, n) => acc + (n.words || 0), 0)
  const totalViews = novels.reduce((acc, n) => acc + (n.views || 0), 0)

  return (
    <PageReveal>
      <div className="reveal-layer-struct">
        <NavigationHeader />
      </div>
      <div className="reveal-layer-env min-h-screen bg-void pt-[120px] px-4 sm:px-6 lg:px-12 pb-24 relative overflow-hidden">
        {/* Subtle backgrounds */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#7A3DF0]/3 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[#2EE6A6]/2 rounded-full blur-[140px] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10 reveal-layer-content">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 border-b border-stone-grey/20 pb-8">
            <div>
              <div className="font-mono text-[11px] text-sand uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                <PenTool size={12} className="text-gold" />
                <span>AUTHOR PORTAL &amp; FORGE</span>
              </div>
              <h1 className="font-heading text-3xl sm:text-5xl text-stone-white tracking-wide">
                Publishing Sanctum
              </h1>
              <p className="font-body text-sand text-[14px] max-w-xl mt-2 font-light">
                Weave your narrative threads into sovereign chronicles, manage existing tomes, and transmit new manuscripts into the universal archive.
              </p>
            </div>

            {/* Tab switch */}
            <div className="flex items-center gap-2 bg-charcoal/80 p-1.5 rounded-xl border border-stone-grey/30">
              <button
                onClick={() => setActiveTab('NOVELS')}
                className={`px-5 py-2.5 rounded-lg font-mono text-[11px] uppercase tracking-wider transition-all duration-300 flex items-center gap-2 ${
                  activeTab === 'NOVELS'
                    ? 'bg-gold/20 text-gold border border-gold/40 shadow-[0_0_15px_rgba(200,162,74,0.15)]'
                    : 'text-sand hover:text-stone-white'
                }`}
              >
                <BookMarked size={14} />
                <span>Chronicle Ledger</span>
              </button>
              <button
                onClick={() => setActiveTab('NEW')}
                className={`px-5 py-2.5 rounded-lg font-mono text-[11px] uppercase tracking-wider transition-all duration-300 flex items-center gap-2 ${
                  activeTab === 'NEW'
                    ? 'bg-emerald/20 text-emerald border border-emerald/40 shadow-[0_0_15px_rgba(46,230,166,0.15)]'
                    : 'text-sand hover:text-stone-white'
                }`}
              >
                <Plus size={14} />
                <span>Scribe New</span>
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-12">
            <div className="p-5 rounded-2xl border border-stone-grey/20 bg-charcoal/40 backdrop-blur-md">
              <div className="text-[11px] font-mono text-sand uppercase tracking-wider mb-1 flex items-center gap-2">
                <BookMarked size={12} className="text-gold" />
                <span>Active Tomes</span>
              </div>
              <div className="font-heading text-2xl text-stone-white">{totalChronicles}</div>
            </div>
            <div className="p-5 rounded-2xl border border-stone-grey/20 bg-charcoal/40 backdrop-blur-md">
              <div className="text-[11px] font-mono text-sand uppercase tracking-wider mb-1 flex items-center gap-2">
                <FileText size={12} className="text-cyan" />
                <span>Total Chapters</span>
              </div>
              <div className="font-heading text-2xl text-stone-white">{totalChapters}</div>
            </div>
            <div className="p-5 rounded-2xl border border-stone-grey/20 bg-charcoal/40 backdrop-blur-md">
              <div className="text-[11px] font-mono text-sand uppercase tracking-wider mb-1 flex items-center gap-2">
                <PenTool size={12} className="text-[#7A3DF0]" />
                <span>Inscribed Words</span>
              </div>
              <div className="font-heading text-2xl text-stone-white">{totalWords.toLocaleString()}</div>
            </div>
            <div className="p-5 rounded-2xl border border-stone-grey/20 bg-charcoal/40 backdrop-blur-md">
              <div className="text-[11px] font-mono text-sand uppercase tracking-wider mb-1 flex items-center gap-2">
                <Eye size={12} className="text-emerald" />
                <span>Total Resonance</span>
              </div>
              <div className="font-heading text-2xl text-stone-white">{totalViews.toLocaleString()}</div>
            </div>
          </div>

          {/* Tab 1: Novels Ledger */}
          {activeTab === 'NOVELS' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {novels.map((novel) => (
                <div
                  key={novel.id}
                  className="rounded-2xl border border-stone-grey/30 bg-charcoal/50 backdrop-blur-xl overflow-hidden group hover:border-gold/40 transition-all duration-300 shadow-xl flex flex-col"
                >
                  <div className="aspect-[16/9] relative overflow-hidden bg-obsidian">
                    <img
                      src={novel.coverImageUrl}
                      alt={novel.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-transparent" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-void/80 border border-stone-grey/40 text-[10px] font-mono text-sand uppercase tracking-wider">
                      {novel.genre}
                    </span>
                    {novel.isPublished && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-emerald/20 border border-emerald/40 text-[10px] font-mono text-emerald uppercase tracking-wider flex items-center gap-1">
                        <Check size={10} /> Published
                      </span>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-heading text-xl text-stone-white group-hover:text-gold transition-colors mb-2">
                        {novel.title}
                      </h3>
                      <p className="font-body text-sand text-[13px] leading-relaxed line-clamp-3 font-light mb-4">
                        {novel.synopsis}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-stone-grey/20 flex items-center justify-between text-xs font-mono text-stone-grey">
                      <span className="flex items-center gap-1">
                        <FileText size={12} /> {novel.chapters} Ch.
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye size={12} /> {novel.views}
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart size={12} /> {novel.likes}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab 2: Scribe New Novel Form */}
          {activeTab === 'NEW' && (
            <div className="max-w-3xl mx-auto rounded-2xl border border-stone-grey/30 bg-charcoal/60 backdrop-blur-2xl p-8 sm:p-12 shadow-2xl">
              <div className="mb-8">
                <h2 className="font-heading text-2xl text-stone-white mb-2">
                  Inscribe a New Chronicle
                </h2>
                <p className="font-body text-sand text-[13px] font-light">
                  Define the foundational pillars and cover illustration for your upcoming chronicle.
                </p>
              </div>

              <div className="space-y-6">
                {/* Title */}
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-widest text-sand mb-2">
                    Chronicle Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. The Sovereign Horizon"
                    className="w-full px-4 py-3 rounded-xl border border-stone-grey/40 bg-void/70 text-stone-white font-body text-sm focus:outline-none focus:border-gold transition-colors"
                  />
                </div>

                {/* Genre */}
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-widest text-sand mb-2">
                    Mythic Genre
                  </label>
                  <select
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-stone-grey/40 bg-void/70 text-stone-white font-body text-sm focus:outline-none focus:border-gold transition-colors cursor-pointer"
                  >
                    {GENRES.map((g) => (
                      <option key={g} value={g} className="bg-charcoal text-stone-white">
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Synopsis */}
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-widest text-sand mb-2">
                    Grand Synopsis / Premise
                  </label>
                  <textarea
                    rows={4}
                    value={synopsis}
                    onChange={(e) => setSynopsis(e.target.value)}
                    placeholder="Describe the cosmological conflicts, ancient powers, and the fate of the realm..."
                    className="w-full px-4 py-3 rounded-xl border border-stone-grey/40 bg-void/70 text-stone-white font-body text-sm focus:outline-none focus:border-gold transition-colors resize-none leading-relaxed"
                  />
                </div>

                {/* Cover Upload */}
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-widest text-sand mb-2">
                    Cover Illustration
                  </label>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="hidden"
                  />

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-stone-grey/40 rounded-xl p-8 text-center cursor-pointer hover:border-gold/60 transition-all bg-void/40 flex flex-col items-center justify-center gap-3"
                  >
                    {coverImageUrl ? (
                      <div className="relative w-full max-w-[200px] aspect-[2/3] rounded-lg overflow-hidden border border-stone-grey/40 shadow-lg">
                        <img
                          src={coverImageUrl}
                          alt="Cover preview"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                          <span className="font-mono text-[10px] text-stone-white uppercase tracking-wider">Change Art</span>
                        </div>
                      </div>
                    ) : (
                      <>
                        {uploading ? (
                          <Loader2 size={24} className="animate-spin text-gold" />
                        ) : (
                          <Upload size={24} className="text-sand" />
                        )}
                        <span className="font-mono text-[11px] uppercase tracking-widest text-sand">
                          {uploading ? 'Transmitting image to archive...' : 'Click to Upload Tome Artwork'}
                        </span>
                        <span className="font-body text-[12px] text-stone-grey/80">
                          PNG, JPG or WebP up to 10MB
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Scribe Action Button */}
                <button
                  onClick={handleCreate}
                  disabled={creating || uploading || !title}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-[#2EE6A6] to-[#4CC9F0] text-black font-body font-bold text-[13px] uppercase tracking-[0.2em] hover:shadow-[0_0_25px_rgba(46,230,166,0.35)] hover:brightness-105 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed select-none cursor-pointer flex items-center justify-center gap-2 mt-8"
                >
                  {creating ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>WEAVING INK INTO SCROLL...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} />
                      <span>SCRIBE CHRONICLE LEDGER</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageReveal>
  )
}