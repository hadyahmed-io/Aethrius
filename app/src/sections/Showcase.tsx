import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { gsap, useGSAP } from '../hooks/useGSAP'
import SacredSectionHeader from '../components/SacredSectionHeader'
import StoryArtifact from '../components/ui/StoryArtifact'
import { useStoryPortal } from '../components/ui/StoryPortalTransition'
import ArcaneButton from '../components/ArcaneButton'
import AudioSFXManager from '../lib/audioSFX'

const FEATURED_CHRONICLES = [
  {
    id: 'dominion-of-death',
    name: 'The Dominion of Death',
    genre: 'Dark Fantasy',
    creator: '@soulweaver',
    desc: 'The pale sovereign of eternal rest watching over the silent archives of fallen realms where time itself has dissolved.',
    image: '/assets/death.png',
    accent: '#A0AEC0',
    stats: { views: '15.8K', likes: '4.9K', chars: '999' },
    preview: {
      mood: 'Grim & Majestic',
      world: 'The Silent Catacombs',
      emotion: 'Awe',
      atmosphere: 'Pale Mist & Skeletal Scepters',
      duration: '20 min read',
      energy: 'Descending',
    }
  },
  {
    id: 'eclipse-aethelgard',
    name: 'The Eclipse of Aethelgard',
    genre: 'Dark Fantasy',
    creator: '@veilmaster',
    desc: 'Sirius draws his dark steel blade under the bruised crimson sky of Mt. Thara, tracing the remnants of fallen kings.',
    image: '/assets/knight-gothic-fortress.png',
    accent: '#B0122A',
    stats: { views: '1.2K', likes: '312', chars: '892' },
    preview: {
      mood: 'Dark & Melancholic',
      world: 'Mt. Thara',
      emotion: 'Dread',
      atmosphere: 'Volcanic Ash & Cursed Gateways',
      duration: '12 min read',
      energy: 'Descending',
    }
  },
  {
    id: 'stardust-vaults',
    name: 'The Stardust Vaults',
    genre: 'Cosmic Fantasy',
    creator: '@deepdiver',
    desc: 'Explore the infinite stardust libraries of the Astral Nexus suspended in the cold velvet constellation pathways.',
    image: '/assets/moonlit-ruined-citadel.png',
    accent: '#67DFFF',
    stats: { views: '8.9K', likes: '2.1K', chars: '423' },
    preview: {
      mood: 'Ethereal & Astronomical',
      world: 'Astral Nexus',
      emotion: 'Awe',
      atmosphere: 'Cosmic Stellar Winds',
      duration: '18 min read',
      energy: 'Ascending',
    }
  },
  {
    id: 'waking-runes',
    name: 'Waking the Runes',
    genre: 'Forbidden Archive',
    creator: '@mindweaver',
    desc: 'Sacred incantations trace concentric vector fields to unlock the transdimensional geometric portals of Solaria.',
    image: '/assets/warrior-blood-moon.png',
    accent: '#8B6CFF',
    stats: { views: '6.3K', likes: '1.8K', chars: '678' },
    preview: {
      mood: 'Mystic & Esoteric',
      world: 'Solaria Citadel',
      emotion: 'Curiosity',
      atmosphere: 'Geometric Runes & Shifting Stone',
      duration: '15 min read',
      energy: 'Stable',
    }
  },
  {
    id: 'mournful-silence',
    name: 'The Mournful Silence',
    genre: 'Mythological',
    creator: '@lastscribe',
    desc: 'Melancholy fog settles over the copper dunes of Solitude Sands as Kaelen kneels over the ruins of forgotten sagas.',
    image: '/assets/warrior-blood-moon-alt.png',
    accent: '#D5B26C',
    stats: { views: '9.2K', likes: '2.7K', chars: '567' },
    preview: {
      mood: 'Tragic & Sacred',
      world: 'Solitude Sands',
      emotion: 'Sorrow',
      atmosphere: 'Copper Dunes & Melancholy Fog',
      duration: '10 min read',
      energy: 'Descending',
    }
  }
]

export default function Showcase() {
  const sectionRef = useRef<HTMLElement>(null)
  const navigate = useNavigate()
  const { triggerTransition } = useStoryPortal()
  const [activeStoryIdx, setActiveStoryIdx] = useState(0)

  useGSAP(() => {
    if (!sectionRef.current) return
    gsap.fromTo(
      sectionRef.current.querySelectorAll('.chronicle-fade'),
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 70%',
        },
      }
    )
  }, [])

  const handlePortalEnter = (storyId: string) => {
    AudioSFXManager.playSelect()
    triggerTransition(() => {
      navigate(`/read/${storyId}`)
    })
  }

  const activeStory = FEATURED_CHRONICLES[activeStoryIdx]

  return (
    <section
      id="showcase"
      ref={sectionRef}
      className="relative w-full py-32 lg:py-40 overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#101625]/20 to-transparent pointer-events-none" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-12">
        <SacredSectionHeader
          eyebrow="[ 003 ] — LAYER IV"
          title="Featured Chronicles"
          subtitle="Explore stories as ancient artifacts. Hover or select a grimoire to align the portal."
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mt-16 items-start">
          {/* Artifacts Grid */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-8 chronicle-fade">
            {FEATURED_CHRONICLES.map((chronicle, idx) => (
              <div
                key={chronicle.id}
                onMouseEnter={() => {
                  setActiveStoryIdx(idx)
                  AudioSFXManager.playMysticHover()
                }}
                onClick={() => setActiveStoryIdx(idx)}
                className={`transition-all duration-300 rounded-2xl p-2 ${
                  activeStoryIdx === idx ? 'bg-obsidian/40 shadow-[0_0_20px_rgba(213,178,108,0.06)]' : 'opacity-80'
                }`}
              >
                <StoryArtifact {...chronicle} />
              </div>
            ))}
          </div>

          {/* Detailed Oracle Preview Panel */}
          <div className="chronicle-fade bg-obsidian/45 border border-stone-grey/25 rounded-2xl p-8 flex flex-col justify-between min-h-[460px] relative">
            {/* Ambient Accent Glow */}
            <div
              className="absolute -top-12 -right-12 w-[180px] h-[180px] rounded-full pointer-events-none opacity-20 blur-[50px] transition-all duration-700"
              style={{ background: activeStory.accent }}
            />

            <div>
              <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-cyan block mb-2">
                — CHRONICLE COGNITION PREVIEW
              </span>
              <h3 className="font-display text-[22px] text-stone-white mb-6 leading-tight tracking-wide border-b border-stone-grey/10 pb-4">
                {activeStory.name}
              </h3>

              <div className="space-y-4">
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-sand block">Realm Mode</span>
                  <span className="font-display text-[12px] text-stone-white uppercase">{activeStory.genre}</span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-sand block">Mood Theme</span>
                    <span className="font-body text-[13px] text-stone-white/90 font-light">{activeStory.preview.mood}</span>
                  </div>
                  <div>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-sand block">World Hub</span>
                    <span className="font-body text-[13px] text-stone-white/90 font-light">{activeStory.preview.world}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-sand block">Aura Emotion</span>
                    <span className="font-body text-[13px] text-stone-white/90 font-light">{activeStory.preview.emotion}</span>
                  </div>
                  <div>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-sand block">Cosmic Energy</span>
                    <span className="font-body text-[13px] text-stone-white/90 font-light">{activeStory.preview.energy}</span>
                  </div>
                </div>

                <div>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-sand block">Atmospheric Seal</span>
                  <span className="font-body text-[13px] text-stone-white/80 font-light italic">{activeStory.preview.atmosphere}</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-stone-grey/10">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[10px] text-sand opacity-60">Estimated traversal duration:</span>
                <span className="font-mono text-[10px] text-[#D5B26C]">{activeStory.preview.duration}</span>
              </div>

              <ArcaneButton
                onClick={() => handlePortalEnter(activeStory.id)}
                fullWidth
                variant="primary"
                magical
              >
                ENTER PORTAL
              </ArcaneButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
