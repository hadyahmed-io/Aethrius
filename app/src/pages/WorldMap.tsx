import { useState } from 'react'
import { Compass, BookOpen, Users, Star, ArrowRight, CornerDownLeft, Sparkles, Navigation } from 'lucide-react'
import { useStoryPortal } from '../components/ui/StoryPortalTransition'
import { useNavigate } from 'react-router'
import SacredSectionHeader from '../components/SacredSectionHeader'
import NavigationHeader from '../components/NavigationHeader'

interface Realm {
  id: string
  name: string
  genre: string
  alignment: string
  themeColor: string
  auraClass: string
  description: string
  coordinates: string
  storiesCount: number
  travelersCount: number
  forbiddenLore: string
  x: number
  y: number
}

const REALMS: Realm[] = [
  {
    id: 'obsidian-bastion',
    name: 'Obsidian Bastion',
    genre: 'Dark Fantasy',
    alignment: 'WESTERN PEAKS',
    themeColor: '#F59E0B',
    auraClass: 'shadow-[0_0_30px_rgba(245,158,11,0.35)] border-[#F59E0B]',
    description: 'Imposing black basalt towers rising from jagged mountain ridges. Iron-clad warriors and battle-sorcerers guard ancient subterranean vaults where primordial beasts remain shackled in dormant slumber.',
    coordinates: 'LAT 32° N / LON 64° W',
    storiesCount: 42,
    travelersCount: 1820,
    forbiddenLore: 'The deepest obsidian vault was never sealed from the outside; the ward-runes were carved from within by the last giant king.',
    x: 18,
    y: 50
  },
  {
    id: 'astral-nexus',
    name: 'The Eternal Sea',
    genre: 'Cosmic Ocean',
    alignment: 'CENTRAL ABYSS',
    themeColor: '#4CC9F0',
    auraClass: 'shadow-[0_0_30px_rgba(76,201,240,0.35)] border-[#4CC9F0]',
    description: 'An immense, mysterious ocean stretching endlessly beneath a moonlit sky. Deep sapphire waters fade into abyssal depths, animated by glowing sea mists, magical whirlpools, and silent leviathans.',
    coordinates: 'LAT 0° / LON 0° (Origin)',
    storiesCount: 68,
    travelersCount: 3105,
    forbiddenLore: 'Deep beneath the sapphire waves of the central abyss, the ruins of the First World hum with a slow, crystalline vibration that echoes in the minds of sleeping wanderers.',
    x: 50,
    y: 50
  },
  {
    id: 'solaria',
    name: 'Frozen Citadel',
    genre: 'Winter Magic',
    alignment: 'NORTHERN GLACIER',
    themeColor: '#60A5FA',
    auraClass: 'shadow-[0_0_30px_rgba(96,165,250,0.35)] border-[#60A5FA]',
    description: 'A colossal glacier of eternal winter in the far north. Snow-covered citadels and pale-blue magical lights illuminate deep, echoing glacial fjords.',
    coordinates: 'LAT 78° N / LON 10° E',
    storiesCount: 35,
    travelersCount: 940,
    forbiddenLore: 'The ice of the northern glacier is not water; it is frozen time. A drop of blood onto the blue ice will play a memory from a century ago.',
    x: 50,
    y: 18
  },
  {
    id: 'solitude-sands',
    name: 'Adventure Coves',
    genre: 'Exotic Exploration',
    alignment: 'SOUTHERN REEF',
    themeColor: '#2EE6A6',
    auraClass: 'shadow-[0_0_30px_rgba(46,230,166,0.35)] border-[#2EE6A6]',
    description: 'An exotic realm in the warm south, composed of lush tropical islands, hidden pirate coves, giant stone sea gates, ancient temples, and buried mythical relics.',
    coordinates: 'LAT 45° S / LON 30° W',
    storiesCount: 19,
    travelersCount: 520,
    forbiddenLore: 'The southern sea gates were not built to keep pirates out; they were forged by the ancient architects to cage a sleeping leviathan three leagues wide.',
    x: 35,
    y: 80
  },
  {
    id: 'vapor-valley',
    name: 'Horror Archipelago',
    genre: 'Gothic Horror',
    alignment: 'EASTERN FOG',
    themeColor: '#B0122A',
    auraClass: 'shadow-[0_0_30px_rgba(176,18,42,0.35)] border-[#B0122A]',
    description: 'A cursed eastern archipelago shrouded in permanent black fog. Twisted cliffs, abandoned lighthouses, and haunted villages glow with ominous crimson lights in the night.',
    coordinates: 'LAT 15° S / LON 78° E',
    storiesCount: 27,
    travelersCount: 880,
    forbiddenLore: 'The crimson light blinking from the abandoned lighthouse does not guide ships; it lures them to shatter against the cursed, skeletal fingers of the cliffs.',
    x: 82,
    y: 55
  }
]

export default function WorldMap() {
  const [selectedRealm, setSelectedRealm] = useState<Realm>(REALMS[1]) // Default Eternal Sea
  const { triggerTransition } = useStoryPortal()
  const navigate = useNavigate()

  const handleRealmSelect = (realm: Realm) => {
    setSelectedRealm(realm)

    // Elegant minor click vibration sound
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.frequency.setValueAtTime(140, audioCtx.currentTime)
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime)
      gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.15)
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start()
      osc.stop(audioCtx.currentTime + 0.2)
    } catch (e) {}
  }

  const enterRealm = () => {
    triggerTransition(() => {
      navigate(`/library?genre=${encodeURIComponent(selectedRealm.genre)}`)
    })
  }

  return (
    <div className="min-h-screen w-full bg-[#050508] relative overflow-hidden flex flex-col">
      {/* Background stars / grid */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(11,15,26,0.5)_0%,rgba(5,5,8,1)_100%)] pointer-events-none" />
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `
            radial-gradient(#C8A24A 1px, transparent 1px),
            linear-gradient(rgba(200, 162, 74, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(200, 162, 74, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px, 80px 80px, 80px 80px'
        }}
      />

      <NavigationHeader />

      <div className="relative z-10 flex-1 max-w-[1440px] mx-auto w-full px-6 lg:px-12 pt-28 pb-12 flex flex-col">
        <div className="mb-8">
          <SacredSectionHeader
            eyebrow="[ 017 ] — INTERACTIVE WORLD CHART"
            title="The Grand Chart of the Eternal Sea"
            subtitle="Navigate the dark-fantasy cartography to discover chronicles across realms"
          />
        </div>

        {/* Map Grid System */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch flex-1 min-h-[550px]">
          {/* Left Panel: Selected Realm Lore Card */}
          <div className="lg:col-span-1 flex flex-col justify-between p-6 rounded-2xl border border-stone-grey/25 bg-obsidian-ink/80 backdrop-blur-xl relative overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.9)] z-20">
            {/* Ambient Background Glow */}
            <div
              className="absolute -top-24 -left-24 w-48 h-48 rounded-full blur-[80px] opacity-20 pointer-events-none"
              style={{ backgroundColor: selectedRealm.themeColor }}
            />

            <div>
              {/* Coordinates Header */}
              <div className="flex items-center justify-between border-b border-stone-grey/15 pb-4">
                <span className="font-mono text-[10px] text-stone-grey tracking-widest uppercase">
                  Realm Coord // {selectedRealm.coordinates}
                </span>
                <span
                  className="font-mono text-[9px] px-2 py-0.5 rounded border tracking-wider"
                  style={{
                    color: selectedRealm.themeColor,
                    borderColor: selectedRealm.themeColor + '40',
                    backgroundColor: selectedRealm.themeColor + '15'
                  }}
                >
                  {selectedRealm.alignment}
                </span>
              </div>

              {/* Title & Genre */}
              <div className="mt-5">
                <h2 className="font-display text-[26px] text-stone-white tracking-wide uppercase">
                  {selectedRealm.name}
                </h2>
                <p className="font-mono text-[11px] text-[#C8A24A] uppercase tracking-widest mt-1">
                  Genre: {selectedRealm.genre}
                </p>
              </div>

              {/* Description */}
              <p className="font-body text-[13px] text-sand/85 leading-relaxed mt-4">
                {selectedRealm.description}
              </p>

              {/* Stats Bar */}
              <div className="grid grid-cols-2 gap-3 mt-6 pt-4 border-t border-stone-grey/15">
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-stone-grey/5 border border-stone-grey/10">
                  <BookOpen size={15} className="text-[#C8A24A]" />
                  <div>
                    <span className="block font-mono text-[9px] text-stone-grey uppercase tracking-wider">Chronicles</span>
                    <span className="font-mono text-[13px] text-stone-white font-semibold">{selectedRealm.storiesCount}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-stone-grey/5 border border-stone-grey/10">
                  <Users size={15} className="text-[#4CC9F0]" />
                  <div>
                    <span className="block font-mono text-[9px] text-stone-grey uppercase tracking-wider">Wanderers</span>
                    <span className="font-mono text-[13px] text-stone-white font-semibold">{selectedRealm.travelersCount}</span>
                  </div>
                </div>
              </div>

              {/* Forbidden Lore Callout */}
              <div className="mt-5 p-3.5 rounded-xl bg-[#C8A24A]/5 border border-[#C8A24A]/20">
                <div className="flex items-center gap-2 text-[#C8A24A] font-mono text-[10px] uppercase tracking-widest mb-1.5">
                  <Star size={11} />
                  <span>Forbidden Lore</span>
                </div>
                <p className="font-body text-[12px] text-sand/75 italic leading-relaxed">
                  "{selectedRealm.forbiddenLore}"
                </p>
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={enterRealm}
              className="mt-6 w-full py-3 px-5 rounded-xl border border-[#C8A24A]/50 bg-gradient-to-r from-[#C8A24A]/20 to-[#C8A24A]/5 hover:from-[#C8A24A]/35 hover:to-[#C8A24A]/15 text-[#C8A24A] font-display text-[13px] uppercase tracking-[0.15em] flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(200,162,74,0.15)] hover:shadow-[0_4px_25px_rgba(200,162,74,0.3)] transition-all cursor-pointer group"
            >
              <span>Traverse to {selectedRealm.name}</span>
              <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Right Panel: 2D Interactive Map */}
          <div className="lg:col-span-2 rounded-2xl border border-stone-grey/25 bg-[#030407] relative overflow-hidden flex items-center justify-center min-h-[500px] shadow-[0_20px_50px_rgba(0,0,0,0.95)]">
            {/* Background 2D Map Image with Dark Fantasy Treatment */}
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 scale-100 hover:scale-[1.02]"
              style={{
                backgroundImage: 'url(/assets/eternal-sea-map.png)',
                filter: 'brightness(0.28) contrast(1.25)'
              }}
            />

            {/* Vignette Overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(3,4,7,0.85)_100%)] pointer-events-none" />

            {/* Rotating Golden Compass Rose in Top-Right */}
            <div className="absolute top-6 right-6 pointer-events-none opacity-60 flex flex-col items-center">
              <svg width="64" height="64" viewBox="0 0 100 100" className="animate-[spin_60s_linear_infinite] drop-shadow-[0_0_12px_rgba(200,162,74,0.4)]">
                <circle cx="50" cy="50" r="46" stroke="#C8A24A" strokeWidth="1" fill="none" strokeDasharray="3,3" opacity="0.5" />
                <circle cx="50" cy="50" r="38" stroke="#C8A24A" strokeWidth="1.5" fill="none" opacity="0.8" />
                <polygon points="50,10 56,44 50,50 44,44" fill="#C8A24A" />
                <polygon points="50,90 56,56 50,50 44,56" fill="#C8A24A" opacity="0.5" />
                <polygon points="10,50 44,44 50,50 44,56" fill="#C8A24A" opacity="0.5" />
                <polygon points="90,50 56,44 50,50 56,56" fill="#C8A24A" opacity="0.5" />
                <circle cx="50" cy="50" r="4" fill="#030407" stroke="#C8A24A" strokeWidth="1.5" />
              </svg>
              <span className="font-mono text-[9px] text-[#C8A24A] tracking-widest uppercase mt-1">N · ETERNAL</span>
            </div>

            {/* Lat / Long Axis Labels */}
            <div className="absolute bottom-4 left-6 pointer-events-none font-mono text-[9px] text-stone-grey/50 tracking-widest uppercase">
              GRID: AST-77 // DEPTH: 14,200 FATHOMS // TIDE: NEUTRAL
            </div>

            {/* SVG Interactive Realm Nodes Overlay */}
            <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-auto">
              <defs>
                <filter id="glow-gold" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="2" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Constellation lines connecting realms */}
              {REALMS.map((r, i) => {
                if (i === 1) return null // Skip origin lines to self
                return (
                  <line
                    key={`line-${r.id}`}
                    x1={REALMS[1].x}
                    y1={REALMS[1].y}
                    x2={r.x}
                    y2={r.y}
                    stroke="#C8A24A"
                    strokeWidth="0.3"
                    strokeDasharray="1,1.5"
                    opacity={selectedRealm.id === r.id ? 0.8 : 0.25}
                    className="transition-all duration-500"
                  />
                )
              })}

              {/* Realm Nodes */}
              {REALMS.map((realm) => {
                const isSelected = selectedRealm.id === realm.id
                return (
                  <g
                    key={realm.id}
                    onClick={() => handleRealmSelect(realm)}
                    className="cursor-pointer group"
                  >
                    {/* Outer Pulsing Ring */}
                    <circle
                      cx={realm.x}
                      cy={realm.y}
                      r={isSelected ? 6 : 4}
                      fill="none"
                      stroke={realm.themeColor}
                      strokeWidth={isSelected ? '0.6' : '0.3'}
                      opacity={isSelected ? 0.9 : 0.4}
                      className={isSelected ? 'animate-ping' : ''}
                    />

                    {/* Node Core */}
                    <circle
                      cx={realm.x}
                      cy={realm.y}
                      r={isSelected ? 2.8 : 2}
                      fill={isSelected ? realm.themeColor : '#050508'}
                      stroke={realm.themeColor}
                      strokeWidth="0.8"
                      className="transition-all duration-300 group-hover:scale-125"
                    />

                    {/* Center Stardust Point */}
                    <circle
                      cx={realm.x}
                      cy={realm.y}
                      r="0.8"
                      fill="#FFFFFF"
                      opacity={isSelected ? 1 : 0.6}
                    />

                    {/* Realm Title Label */}
                    <text
                      x={realm.x}
                      y={realm.y - 5}
                      textAnchor="middle"
                      className="font-display tracking-wider font-semibold transition-all"
                      fontSize={isSelected ? '2.8' : '2.2'}
                      fill={isSelected ? '#FFFFFF' : '#D5B26C'}
                      opacity={isSelected ? 1 : 0.8}
                    >
                      {realm.name}
                    </text>

                    {/* Coordinates under node */}
                    <text
                      x={realm.x}
                      y={realm.y + 7.5}
                      textAnchor="middle"
                      className="font-mono tracking-widest font-medium"
                      fontSize="1.6"
                      fill="#C8A24A"
                      opacity={isSelected ? 1 : 0}
                    >
                      {realm.coordinates.split('/')[0]}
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