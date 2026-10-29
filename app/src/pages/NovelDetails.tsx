import { useParams, Link } from 'react-router'
import NavigationHeader from '../components/NavigationHeader'
import PageReveal from '../components/ui/PageReveal'
import { BookOpen, Eye, Heart, ArrowLeft, Calendar, User } from 'lucide-react'

const NOVELS_DATABASE: Record<string, any> = {
  'eclipse-aethelgard': {
    id: 'eclipse-aethelgard',
    title: 'The Eclipse of Aethelgard',
    genre: 'Dark Fantasy',
    creator: '@veilmaster',
    desc: 'Sirius draws his dark steel blade under the bruised crimson sky of Mt. Thara, tracing the remnants of fallen kings in a kingdom suffocated by ash and magic.',
    coverImageUrl: '/assets/knight-gothic-fortress.png',
    views: '1,240',
    likes: '312',
    publishedDate: '2026-05-18',
    color: '#B0122A',
    chapters: [
      { id: 'eclipse-aethelgard', num: 'I', title: 'The Ash of Fallen Kings' }
    ]
  },
  'stardust-vaults': {
    id: 'stardust-vaults',
    title: 'The Stardust Vaults',
    genre: 'Cosmic Ascension',
    creator: '@deepdiver',
    desc: 'Explore the infinite stardust libraries of the Astral Nexus suspended in the cold velvet constellation pathways, tracing records of dead stars.',
    coverImageUrl: '/assets/moonlit-ruined-citadel.png',
    views: '8,900',
    likes: '2,110',
    publishedDate: '2026-05-22',
    color: '#4CC9F0',
    chapters: [
      { id: 'stardust-vaults', num: 'II', title: 'The Orbital Vaults' }
    ]
  },
  'waking-runes': {
    id: 'waking-runes',
    title: 'Waking the Runes',
    genre: 'Mystery & Magic',
    creator: '@mindweaver',
    desc: 'Sacred incantations trace concentric vector fields to unlock the transdimensional geometric portals of Solaria, bridging the physical and ethereal planes.',
    coverImageUrl: '/assets/warrior-blood-moon.png',
    views: '6,340',
    likes: '1,890',
    publishedDate: '2026-05-24',
    color: '#7A3DF0',
    chapters: [
      { id: 'waking-runes', num: 'III', title: 'The Sacred Incantations' }
    ]
  },
  'mournful-silence': {
    id: 'mournful-silence',
    title: 'The Mournful Silence',
    genre: 'Tragic Emotion',
    creator: '@lastscribe',
    desc: 'Melancholy fog settles over the copper dunes of Solitude Sands as Kaelen kneels over the ruins of forgotten sagas.',
    coverImageUrl: '/assets/warrior-blood-moon-alt.png',
    views: '9,200',
    likes: '2,700',
    publishedDate: '2026-05-28',
    color: '#C8A24A',
    chapters: [
      { id: 'mournful-silence', num: 'IV', title: 'The Copper Dunes' }
    ]
  }
}

export default function NovelDetails() {
  const { id } = useParams()
  const currentId = id || 'eclipse-aethelgard'
  const novel = NOVELS_DATABASE[currentId] || NOVELS_DATABASE['eclipse-aethelgard']

  return (
    <PageReveal>
      <div className="reveal-layer-struct">
        <NavigationHeader />
      </div>
      <div className="reveal-layer-env min-h-screen bg-void pt-[120px] px-4 sm:px-6 lg:px-12 pb-24 relative overflow-hidden">
        {/* Subtle glow */}
        <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-[#C8A24A]/2 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-[1000px] mx-auto relative z-10 reveal-layer-content">
          <Link 
            to="/library" 
            className="inline-flex items-center gap-2 text-sand hover:text-stone-white font-mono text-[11px] uppercase tracking-wider mb-8 transition-colors"
          >
            <ArrowLeft size={12} /> Return to Library
          </Link>

          <div className="flex flex-col md:flex-row gap-10 lg:gap-16 mt-4">
            {/* Book Cover */}
            <div className="w-full md:w-[280px] shrink-0">
              <div className="w-full aspect-[2/3] rounded-2xl overflow-hidden border border-stone-grey/20 shadow-2xl relative bg-obsidian">
                <img
                  src={novel.coverImageUrl}
                  alt={novel.title}
                  className="w-full h-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              </div>
            </div>

            {/* Novel Info Panel */}
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span
                  className="font-mono text-[9px] uppercase tracking-widest px-2.5 py-0.5 rounded border bg-void/50"
                  style={{ color: novel.color, borderColor: novel.color + '44' }}
                >
                  {novel.genre}
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[10px] text-stone-grey">
                  <User size={11} /> {novel.creator}
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[10px] text-stone-grey">
                  <Calendar size={11} /> {novel.publishedDate}
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[10px] text-stone-grey">
                  <Eye size={11} /> {novel.views}
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[10px] text-stone-grey">
                  <Heart size={11} /> {novel.likes}
                </span>
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl text-stone-white mb-4 tracking-wide">
                {novel.title}
              </h1>

              <p className="font-body text-sand text-[14px] leading-relaxed mb-6 max-w-[650px] font-light">
                {novel.desc}
              </p>

              <div className="mt-8 p-6 rounded-2xl border border-stone-grey/20 bg-obsidian/45 backdrop-blur-xl relative overflow-hidden group">
                <div
                  className="absolute top-0 right-0 w-32 h-32 rounded-full blur-2xl opacity-10 pointer-events-none transition-all duration-500 group-hover:opacity-20 animate-pulse"
                  style={{ backgroundColor: novel.color }}
                />

                <h3 className="font-display text-[15px] uppercase tracking-wider text-sand mb-2">
                  Atmospheric Reader Mode
                </h3>
                <p className="font-body text-[13px] text-stone-grey/95 leading-relaxed mb-6 font-light">
                  Enter the living narrative sanctuary. Ambiance, visual overlays, particle fields, and real-time audio drones synthesize dynamically with the emotional state of each paragraph as you read.
                </p>

                <div className="reveal-layer-interact inline-block mt-4">
                  <Link 
                    to={`/read/${currentId}`}
                    className="relative overflow-hidden group/btn inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl text-stone-white font-mono text-[11px] uppercase tracking-widest transition-all duration-300 hover:shadow-[0_0_20px_rgba(255,255,255,0.05)] cursor-pointer"
                    style={{
                      background: `linear-gradient(135deg, ${novel.color}dd 0%, ${novel.color}99 100%)`,
                      boxShadow: `0 0 15px ${novel.color}22`
                    }}
                  >
                    <BookOpen size={13} className="text-stone-white animate-pulse" />
                    <span>Begin Narrative Read</span>
                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageReveal>
  )
}