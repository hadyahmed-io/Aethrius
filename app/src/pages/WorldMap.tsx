import { useState, useEffect } from 'react'
import { BookOpen, Star, ArrowRight, Sparkles, Compass } from 'lucide-react'
import { useStoryPortal } from '../components/ui/StoryPortalTransition'
import { useNavigate, Link } from 'react-router'
import SacredSectionHeader from '../components/SacredSectionHeader'
import NavigationHeader from '../components/NavigationHeader'
import { worldApi, novelApi, type Novel, type World } from '../lib/api'

interface Realm {
  id: string
  name: string
  genre: string
  alignment: string
  themeColor: string
  description: string
  coordinates: string
  forbiddenLore: string
  x: number
  y: number
}

const DEFAULT_REALMS: Realm[] = [
  {
    id: 'obsidian-bastion',
    name: 'Aethelgard & The Obsidian Bastion',
    genre: 'Dark Fantasy',
    alignment: 'WESTERN PEAKS',
    themeColor: '#C8A24A',
    description:
      'Imposing black basalt towers rising from jagged mountain ridges beneath an eternal solar eclipse. Ancient subterranean vaults guard the charred relics of fallen kings.',
    coordinates: 'ARCHIVAL SECTOR 32° N / 64° W (Fictional Cartography)',
    forbiddenLore:
      'The deepest obsidian vault was never sealed from the outside; the ward-runes were carved from within by the last sovereign.',
    x: 20,
    y: 48,
  },
  {
    id: 'astral-nexus',
    name: 'The Eternal Sea & Sunken Archives',
    genre: 'Cosmic Horror',
    alignment: 'CENTRAL ABYSS',
    themeColor: '#4CC9F0',
    description:
      'An immense subterranean ocean stretching beneath crystalline vaults where forgotten civilizations recorded their prophecies in luminescent ink.',
    coordinates: 'ARCHIVAL ORIGIN 0° / 0° (Fictional Cartography)',
    forbiddenLore:
      'Deep beneath the sapphire waves of the central abyss, the ruins of the First Library hum with a crystalline vibration.',
    x: 50,
    y: 50,
  },
  {
    id: 'solaria',
    name: 'Citadel of the Northern Glacier',
    genre: 'Gothic Fiction',
    alignment: 'NORTHERN GLACIER',
    themeColor: '#60A5FA',
    description:
      'A colossal glacier of eternal winter in the far north. Snow-covered cathedrals and pale lanterns illuminate deep glacial fjords where polar expeditions vanish.',
    coordinates: 'ARCHIVAL SECTOR 78° N / 10° E (Fictional Cartography)',
    forbiddenLore:
      'The ice of the northern glacier preserves echoes of vessels and travelers who sought passage beyond the pole.',
    x: 50,
    y: 18,
  },
  {
    id: 'solitude-sands',
    name: 'The Gilded Archipelago',
    genre: 'Science Fiction',
    alignment: 'SOUTHERN REEF',
    themeColor: '#2EE6A6',
    description:
      'Clockwork observatories, temporal laboratories, and brass astrolabes perched above warm southern reefs where inventors chart the fourth dimension.',
    coordinates: 'ARCHIVAL SECTOR 45° S / 30° W (Fictional Cartography)',
    forbiddenLore:
      'The southern sea gates were forged by chronomancers to anchor timelines that drifted loose from history.',
    x: 34,
    y: 79,
  },
  {
    id: 'vapor-valley',
    name: 'The Crimson Mire & Styrian Woods',
    genre: 'Gothic Fiction',
    alignment: 'EASTERN FOG',
    themeColor: '#B0122A',
    description:
      'A cursed eastern woodland and Carpathian mountain pass shrouded in permanent nocturnal mist, ancient schlosses, and ruined chapels.',
    coordinates: 'ARCHIVAL SECTOR 15° S / 78° E (Fictional Cartography)',
    forbiddenLore:
      'The crimson lantern gleaming from the ruined chapel marks the domain of immortals who walk beneath the blood moon.',
    x: 80,
    y: 55,
  },
]

export default function WorldMap() {
  const [realms, setRealms] = useState<Realm[]>(DEFAULT_REALMS)
  const [selectedRealm, setSelectedRealm] = useState<Realm>(DEFAULT_REALMS[0])
  const [allNovels, setAllNovels] = useState<Novel[]>([])
  const { triggerTransition } = useStoryPortal()
  const navigate = useNavigate()

  useEffect(() => {
    let active = true
    Promise.all([
      worldApi.list(),
      novelApi.list({ limit: 50 }),
    ]).then(([worldRes, novelRes]) => {
      if (!active) return
      if (novelRes.data?.novels) {
        setAllNovels(novelRes.data.novels)
      }
      if (worldRes.data?.worlds && worldRes.data.worlds.length > 0) {
        const merged = [...DEFAULT_REALMS]
        worldRes.data.worlds.forEach((w: World, idx: number) => {
          if (idx < merged.length) {
            merged[idx] = {
              ...merged[idx],
              name: w.name || merged[idx].name,
              genre: w.genre || merged[idx].genre,
              description: w.premise || w.lore || merged[idx].description,
            }
          }
        })
        setRealms(merged)
        setSelectedRealm(merged[0])
      }
    })
    return () => {
      active = false
    }
  }, [])

  const matchingNovels = allNovels.filter(
    (n) =>
      n.genre.toLowerCase().includes(selectedRealm.genre.toLowerCase()) ||
      selectedRealm.genre.toLowerCase().includes(n.genre.toLowerCase())
  )

  const handleRealmSelect = (realm: Realm) => {
    setSelectedRealm(realm)
  }

  const enterRealmLibrary = () => {
    triggerTransition(() => {
      navigate(`/library?genre=${encodeURIComponent(selectedRealm.genre)}`)
    })
  }

  return (
    <div className="min-h-screen w-full bg-[#070709] relative overflow-hidden flex flex-col">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(17,21,34,0.5)_0%,rgba(7,7,9,1)_100%)] pointer-events-none" />

      <NavigationHeader />

      <div className="relative z-10 flex-1 max-w-[1440px] mx-auto w-full px-6 lg:px-12 pt-28 pb-16 flex flex-col">
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <SacredSectionHeader
            eyebrow="[ 017 ] — INTERACTIVE LITERARY CARTOGRAPHY"
            title="The Grand Chart of the Eternal Sea"
            subtitle="Select any realm node on the chart to inspect its lore and discover archived volumes associated with its domain."
          />
          <Link
            to="/library"
            className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#C8A24A]/40 bg-[#C8A24A]/10 text-[#C8A24A] font-mono text-xs uppercase tracking-widest hover:bg-[#C8A24A]/20 transition-colors shrink-0"
          >
            <BookOpen size={14} />
            <span>Explore Archive</span>
          </Link>
        </div>

        {/* Map Grid System */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch flex-1 min-h-[560px]">
          {/* Left Panel: Selected Realm Lore & Linked Books */}
          <div className="lg:col-span-1 flex flex-col justify-between p-6 sm:p-7 rounded-3xl border border-[#C8A24A]/25 bg-[#0B0D14]/90 backdrop-blur-xl relative overflow-hidden shadow-2xl z-20">
            <div
              className="absolute -top-24 -left-24 w-48 h-48 rounded-full blur-[80px] opacity-20 pointer-events-none"
              style={{ backgroundColor: selectedRealm.themeColor }}
            />

            <div>
              {/* Fictional Coordinates Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="font-mono text-[10px] text-[#9C9384] tracking-wider uppercase">
                  {selectedRealm.coordinates}
                </span>
                <span
                  className="font-mono text-[9px] px-2.5 py-0.5 rounded border tracking-wider shrink-0"
                  style={{
                    color: selectedRealm.themeColor,
                    borderColor: selectedRealm.themeColor + '40',
                    backgroundColor: selectedRealm.themeColor + '15',
                  }}
                >
                  {selectedRealm.alignment}
                </span>
              </div>

              {/* Title & Genre */}
              <div className="mt-5">
                <h2 className="font-display text-2xl text-[#E2D9C8] tracking-wide">
                  {selectedRealm.name}
                </h2>
                <p className="font-mono text-xs text-[#C8A24A] uppercase tracking-widest mt-1">
                  Domain Genre: {selectedRealm.genre}
                </p>
              </div>

              <p className="font-body text-sm text-[#E2D9C8]/85 leading-relaxed mt-4">
                {selectedRealm.description}
              </p>

              {/* Forbidden Lore Callout */}
              <div className="mt-5 p-4 rounded-2xl bg-[#111522] border border-[#C8A24A]/20">
                <div className="flex items-center gap-2 text-[#C8A24A] font-mono text-[10px] uppercase tracking-widest mb-1.5">
                  <Star size={11} />
                  <span>Archival Inscription</span>
                </div>
                <p className="font-body text-xs text-[#E2D9C8]/80 italic leading-relaxed">
                  "{selectedRealm.forbiddenLore}"
                </p>
              </div>

              {/* Matching Chronicles in this Realm */}
              <div className="mt-6 pt-5 border-t border-white/10">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#9C9384] block mb-3">
                  Resonant Volumes in Archive ({matchingNovels.length})
                </span>
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {(matchingNovels.length > 0 ? matchingNovels : allNovels).slice(0, 4).map((nov) => (
                    <Link
                      key={nov.id}
                      to={`/novel/${nov.id}`}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#111522]/80 border border-white/5 hover:border-[#C8A24A]/40 transition-colors"
                    >
                      <div className="min-w-0 pr-2">
                        <span className="font-display text-xs text-[#E2D9C8] block truncate">
                          {nov.title}
                        </span>
                        <span className="font-mono text-[10px] text-[#9C9384]">
                          {nov.authorName || nov.author?.name || 'Archivist'}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-[#2EE6A6] shrink-0">
                        {nov.isFullTextAvailable ? `${nov._count?.chapters || 1} Ch.` : 'Catalog'}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={enterRealmLibrary}
              className="mt-6 w-full py-3.5 px-5 rounded-xl bg-[#C8A24A] text-[#070709] hover:bg-[#d8b45c] font-mono text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer group"
            >
              <BookOpen size={14} />
              <span>Filter Library by {selectedRealm.genre}</span>
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Right Panel: Interactive SVG + Cartography Canvas */}
          <div className="lg:col-span-2 rounded-3xl border border-white/15 bg-[#05060A] relative overflow-hidden flex items-center justify-center min-h-[500px] shadow-2xl">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-1000"
              style={{
                backgroundImage: 'url(/assets/eternal-sea-map.png)',
                filter: 'brightness(0.32) contrast(1.2)',
              }}
            />

            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(7,7,9,0.88)_100%)] pointer-events-none" />

            {/* Compass Rose */}
            <div className="absolute top-6 right-6 pointer-events-none opacity-70 flex flex-col items-center">
              <Compass className="w-12 h-12 text-[#C8A24A]" />
              <span className="font-mono text-[9px] text-[#C8A24A] tracking-widest uppercase mt-1">
                FICTIONAL CHART
              </span>
            </div>

            <div className="absolute bottom-4 left-6 pointer-events-none font-mono text-[10px] text-[#9C9384]/70 tracking-widest uppercase">
              AETHERIUS COSMOLOGICALPROJECTION // FICTIONAL ARCHIVE COORDINATES
            </div>

            {/* SVG Interactive Realm Nodes Overlay */}
            <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-auto">
              {/* Constellation lines connecting realms to central origin */}
              {realms.map((r, i) => {
                if (i === 1) return null
                return (
                  <line
                    key={`line-${r.id}`}
                    x1={realms[1].x}
                    y1={realms[1].y}
                    x2={r.x}
                    y2={r.y}
                    stroke="#C8A24A"
                    strokeWidth="0.3"
                    strokeDasharray="1,1.5"
                    opacity={selectedRealm.id === r.id ? 0.85 : 0.25}
                    className="transition-all duration-500"
                  />
                )
              })}

              {/* Realm Nodes */}
              {realms.map((realm) => {
                const isSelected = selectedRealm.id === realm.id
                return (
                  <g
                    key={realm.id}
                    onClick={() => handleRealmSelect(realm)}
                    className="cursor-pointer group"
                  >
                    <circle
                      cx={realm.x}
                      cy={realm.y}
                      r={isSelected ? 6 : 4}
                      fill="none"
                      stroke={realm.themeColor}
                      strokeWidth={isSelected ? '0.6' : '0.3'}
                      opacity={isSelected ? 0.9 : 0.45}
                    />
                    <circle
                      cx={realm.x}
                      cy={realm.y}
                      r={isSelected ? 2.8 : 2}
                      fill={isSelected ? realm.themeColor : '#070709'}
                      stroke={realm.themeColor}
                      strokeWidth="0.8"
                    />
                    <circle
                      cx={realm.x}
                      cy={realm.y}
                      r="0.8"
                      fill="#E2D9C8"
                      opacity={isSelected ? 1 : 0.7}
                    />
                    <text
                      x={realm.x}
                      y={realm.y - 5}
                      textAnchor="middle"
                      className="font-display tracking-wider font-semibold"
                      fontSize={isSelected ? '2.7' : '2.2'}
                      fill={isSelected ? '#E2D9C8' : '#C8A24A'}
                    >
                      {realm.name.split('&')[0].trim()}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
