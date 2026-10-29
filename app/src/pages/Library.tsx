import { Link } from 'react-router'
import NavigationHeader from '../components/NavigationHeader'
import { Eye, Heart, BookOpen } from 'lucide-react'

const MOCK_NOVELS = [
  {
    id: 'eclipse-aethelgard',
    title: 'The Eclipse of Aethelgard',
    genre: 'Dark Fantasy',
    creator: '@veilmaster',
    desc: 'Sirius draws his dark steel blade under the bruised crimson sky of Mt. Thara, tracing the remnants of fallen kings.',
    coverImageUrl: '/assets/knight-gothic-fortress.png',
    chaptersCount: 3,
    views: '1.2K',
    likes: '312',
    color: '#B0122A'
  },
  {
    id: 'stardust-vaults',
    title: 'The Stardust Vaults',
    genre: 'Cosmic Ascension',
    creator: '@deepdiver',
    desc: 'Explore the infinite stardust libraries of the Astral Nexus suspended in the cold velvet constellation pathways.',
    coverImageUrl: '/assets/moonlit-ruined-citadel.png',
    chaptersCount: 3,
    views: '8.9K',
    likes: '2.1K',
    color: '#4CC9F0'
  },
  {
    id: 'waking-runes',
    title: 'Waking the Runes',
    genre: 'Mystery & Magic',
    creator: '@mindweaver',
    desc: 'Sacred incantations trace concentric vector fields to unlock the transdimensional geometric portals of Solaria.',
    coverImageUrl: '/assets/warrior-blood-moon.png',
    chaptersCount: 3,
    views: '6.3K',
    likes: '1.8K',
    color: '#7A3DF0'
  },
  {
    id: 'mournful-silence',
    title: 'The Mournful Silence',
    genre: 'Tragic Emotion',
    creator: '@lastscribe',
    desc: 'Melancholy fog settles over the copper dunes of Solitude Sands as Kaelen kneels over the ruins of forgotten sagas.',
    coverImageUrl: '/assets/warrior-blood-moon-alt.png',
    chaptersCount: 3,
    views: '9.2K',
    likes: '2.7K',
    color: '#C8A24A'
  }
]

export default function Library() {
  return (
    <>
      <NavigationHeader />
      <div className="min-h-screen bg-void pt-[120px] px-4 sm:px-6 lg:px-12 pb-24 relative overflow-hidden">
        {/* Ambient background blur */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#7A3DF0]/3 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-[1440px] mx-auto relative z-10">
          <div className="mb-12">
            <span className="font-mono text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-[#C8A24A] block mb-3 drop-shadow-[0_0_10px_rgba(200,162,74,0.3)]">
              [ 005 ] — CITADEL ARCHIVES
            </span>
            <h1 className="font-display text-[32px] sm:text-[48px] text-stone-white mb-3">The Grand Library</h1>
            <p className="font-body text-[14px] sm:text-[16px] text-sand opacity-80 max-w-2xl font-light">
              Explore tales and sagas written by scribes across the five realms of the cosmic alignment.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {MOCK_NOVELS.map((novel) => (
              <div 
                key={novel.id}
                className="bg-obsidian/45 backdrop-blur-xl border border-stone-grey/25 rounded-2xl overflow-hidden flex flex-col group hover:border-stone-grey/40 hover:shadow-[0_15px_30px_rgba(0,0,0,0.35)] transition-all duration-300 min-h-[360px]"
              >
                {/* Cover Image */}
                <div className="h-48 w-full relative overflow-hidden bg-void">
                  <img 
                    src={novel.coverImageUrl} 
                    alt={novel.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-60"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050508] via-[#050508]/40 to-transparent" />
                  
                  {/* Genre Tag */}
                  <div className="absolute bottom-4 left-5 z-10">
                    <span 
                      className="font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded border bg-void/80"
                      style={{ color: novel.color, borderColor: novel.color + '55' }}
                    >
                      {novel.genre}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col">
                  <span className="font-mono text-[9px] text-[#C8A24A] tracking-wider uppercase mb-1">
                    {novel.creator}
                  </span>
                  <h3 className="font-display text-[18px] text-stone-white mb-2 leading-snug group-hover:text-cyan transition-colors">
                    {novel.title}
                  </h3>
                  <p className="font-body text-[13px] text-sand/80 font-light line-clamp-3 mb-6 leading-relaxed flex-1">
                    {novel.desc}
                  </p>

                  {/* Info stats */}
                  <div className="flex items-center justify-between border-t border-stone-grey/10 pt-4 mt-auto">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] text-sand">
                        <Eye size={12} className="opacity-70 text-cyan" />
                        <span>{novel.views}</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono text-[10px] text-sand">
                        <Heart size={12} className="opacity-70 text-[#B0122A]" />
                        <span>{novel.likes}</span>
                      </div>
                    </div>

                    <Link 
                      to={`/novel/${novel.id}`}
                      className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#2EE6A6] uppercase tracking-wider hover:text-stone-white transition-colors"
                    >
                      <BookOpen size={12} />
                      <span>READ TALE</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
