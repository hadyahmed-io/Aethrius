import { useState } from 'react'

interface Props {
  name: string
  creator: string
  desc: string
  genre: string
  image: string
  accent: string
  stats: {
    views: string
    likes: string
    chars: string
  }
}

export default function StoryArtifact({ name, creator, desc, genre, image, accent, stats }: Props) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      className="relative w-full aspect-[4/5] rounded-2xl cursor-pointer select-none overflow-visible group"
      style={{
        perspective: '1500px',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Floating Ambient Shadow / Core Glow behind the book */}
      <div
        className="absolute inset-x-4 inset-y-8 rounded-xl transition-all duration-700 pointer-events-none opacity-40 blur-[25px]"
        style={{
          background: accent,
          transform: hovered ? 'translateY(12px) scale(0.95)' : 'translateY(4px) scale(0.9)',
          opacity: hovered ? 0.5 : 0.25,
        }}
      />

      {/* Main Book Structure (Floats up/down) */}
      <div
        className="relative w-full h-full transition-transform duration-700 ease-out transform-style-3d"
        style={{
          transform: hovered ? 'translateY(-12px)' : 'translateY(0)',
          animation: hovered ? 'none' : 'float 6s ease-in-out infinite',
        }}
      >
        {/* ================= PAGE CONTAINER (Underneath the cover) ================= */}
        <div
          className="absolute inset-0 bg-[#f4ebd0] border border-stone-grey/25 rounded-r-xl rounded-l-md shadow-2xl p-6 flex flex-col justify-between"
          style={{
            transform: 'translateZ(1px)', // place behind the cover
            color: '#1b1b1b', // ink-black text
            fontFamily: 'serif',
          }}
        >
          {/* Subtle page lines or background grid */}
          <div 
            className="absolute inset-0 opacity-[0.03] pointer-events-none rounded-r-xl"
            style={{
              backgroundImage: 'radial-gradient(#1b1b1b 1px, transparent 0), radial-gradient(#1b1b1b 1px, transparent 0)',
              backgroundSize: '8px 8px',
            }}
          />

          <div className="relative z-10 flex flex-col gap-3">
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] opacity-60 text-stone-grey">
              — CHAPTER LORE OVERVIEW
            </span>
            
            {/* Parchment Story Text */}
            <p className="font-serif text-[13px] leading-[1.6] text-stone-grey italic font-light line-clamp-10 first-letter:text-2xl first-letter:font-bold first-letter:float-left first-letter:mr-1.5 first-letter:text-[#8C6B3D]">
              {desc}
            </p>
          </div>

          <div className="relative z-10 border-t border-[#8C6B3D]/30 pt-3 flex items-center justify-between">
            <span className="font-mono text-[10px] text-[#8C6B3D] tracking-[0.1em] uppercase">
              By {creator}
            </span>
            <span className="font-mono text-[10px] opacity-50">
              VOL. CLXX
            </span>
          </div>
        </div>

        {/* ================= BOOK COVER (Rotates open) ================= */}
        <div
          className="absolute inset-0 rounded-l-md rounded-r-xl overflow-hidden border border-stone-grey/20 transition-all duration-700 ease-out transform-style-3d origin-left"
          style={{
            transform: hovered ? 'rotateY(-36deg)' : 'rotateY(0deg)',
            boxShadow: hovered 
              ? '15px 10px 30px rgba(0,0,0,0.7), inset -3px 0 10px rgba(255,255,255,0.05)'
              : '4px 4px 15px rgba(0,0,0,0.5)',
            zIndex: 10,
          }}
        >
          {/* Cover Hero Background Image */}
          <img
            src={image}
            alt={name}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />

          {/* Dark Grimoire Overlays */}
          <div 
            className="absolute inset-0 transition-opacity duration-500" 
            style={{ 
              background: hovered
                ? 'linear-gradient(90deg, rgba(11,15,26,0.95) 0%, rgba(11,15,26,0.3) 30%, rgba(11,15,26,0.1) 100%)'
                : 'linear-gradient(180deg, rgba(11,15,26,0.1) 0%, rgba(5,5,8,0.85) 100%)'
            }} 
          />

          {/* Runic glowing border frame */}
          <div
            className="absolute inset-3 border border-dashed rounded-lg pointer-events-none transition-all duration-700"
            style={{
              borderColor: hovered ? accent : 'rgba(216, 210, 196, 0.15)',
              filter: hovered ? `drop-shadow(0 0 6px ${accent})` : 'none',
              boxShadow: hovered ? `inset 0 0 10px ${accent}26` : 'none',
            }}
          />

          {/* Spine Binding Effect (Gothic shadow) */}
          <div className="absolute left-0 inset-y-0 w-3 bg-gradient-to-r from-black/80 to-transparent z-20" />

          {/* Cover Titles */}
          <div className="absolute inset-0 p-6 flex flex-col justify-between z-10">
            {/* Top Badge */}
            <div className="flex justify-between items-start">
              <span
                className="font-mono text-[9px] uppercase px-3 py-1 rounded-full border transition-all duration-500"
                style={{
                  color: hovered ? accent : '#D8D2C4',
                  borderColor: hovered ? `${accent}80` : 'rgba(216,210,196,0.2)',
                  background: 'rgba(5, 5, 8, 0.75)',
                }}
              >
                {genre}
              </span>
              
              {/* Rune symbol */}
              <span className="font-mono text-[14px]" style={{ color: accent }}>
                ᛉ
              </span>
            </div>

            {/* Bottom Titles */}
            <div className="flex flex-col gap-2">
              <h4 className="font-display text-[18px] sm:text-[20px] uppercase tracking-[0.03em] text-stone-white leading-[1.2]">
                {name}
              </h4>
              
              {/* Stats & Creator */}
              <div className="flex gap-4 mt-1 border-t border-stone-white/10 pt-2 text-sand/70 font-mono text-[10px]">
                <span className="flex items-center gap-1">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  {stats.views}
                </span>
                <span className="flex items-center gap-1">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                  {stats.likes}
                </span>
                <span className="flex items-center gap-1">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                  {stats.chars}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
