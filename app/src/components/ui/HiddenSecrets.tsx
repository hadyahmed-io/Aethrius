import { useState, useEffect } from 'react'
import { Sparkles, X } from 'lucide-react'

interface SecretScroll {
  title: string
  revelation: string
}

const SECRETS_DATABASE: Record<string, SecretScroll> = {
  'clock-secret': {
    title: 'The Prophecy of the Seven Orbits',
    revelation: '“When the meridian alignment coordinates hit 99.99, the Seventh Gate shall dissolve. The first traveler to pass through shall inherit the core stardust code, and rewrite the laws of the Nexus.”'
  },
  'sigil-secret': {
    title: 'The Log of the First Architect',
    revelation: '“We did not build the worlds. We simply found the inkwells in the dark and dipped our pens. The stories already existed; we merely gave them names.”'
  },
  'map-secret': {
    title: 'Forbidden Sector Coordinate',
    revelation: '“Search for DEC -90° / RA 24h. There lies the Null Sphere. A sector where stories are born but never recorded. It is the birthplace of the Archivist.”'
  }
}

export default function HiddenSecrets() {
  const [activeSecret, setActiveSecret] = useState<SecretScroll | null>(null)

  useEffect(() => {
    const handleSecretSummon = (e: Event) => {
      const customEvent = e as CustomEvent<string>
      const key = customEvent.detail
      if (SECRETS_DATABASE[key]) {
        setActiveSecret(SECRETS_DATABASE[key])
        
        // Play audio chime if Web Audio context is active or play a sound synthetically
        try {
          const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = 'sine'
          osc.frequency.setValueAtTime(440, ctx.currentTime) // A4 chime
          osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15)
          gain.gain.setValueAtTime(0.1, ctx.currentTime)
          gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8)
          osc.connect(gain)
          gain.connect(ctx.destination)
          osc.start()
          osc.stop(ctx.currentTime + 0.8)
        } catch (err) {}
      }
    }

    window.addEventListener('summon-secret', handleSecretSummon)
    return () => {
      window.removeEventListener('summon-secret', handleSecretSummon)
    }
  }, [])

  if (!activeSecret) return null

  return (
    <div className="fixed inset-0 z-[9999] bg-[#050508]/90 backdrop-blur-md flex items-center justify-center p-6 pointer-events-auto">
      {/* Ancient Scroll layout */}
      <div className="max-w-[480px] w-full p-6 sm:p-8 rounded-2xl border border-[#C8A24A]/40 bg-obsidian-ink/80 backdrop-blur relative shadow-[0_0_50px_rgba(200,162,74,0.15)] animate-pulse">
        {/* Border line ornaments */}
        <div className="absolute top-2 left-2 right-2 bottom-2 border border-[#C8A24A]/10 pointer-events-none" />

        <button 
          onClick={() => setActiveSecret(null)}
          className="absolute top-4 right-4 text-stone-grey hover:text-stone-white p-1 rounded-full border border-stone-grey/25 hover:border-stone-grey/50 transition-colors"
        >
          <X size={16} />
        </button>

        <div className="text-center">
          <div className="w-10 h-10 rounded-full border border-[#C8A24A]/40 bg-[#C8A24A]/5 mx-auto flex items-center justify-center text-[#C8A24A] mb-4">
            <Sparkles size={18} />
          </div>
          <h3 className="font-display text-lg tracking-widest text-[#C8A24A] uppercase mb-4">
            Forbidden Chronicles Revealed
          </h3>
          <h4 className="font-display text-sm text-stone-white uppercase tracking-wide mb-3">
            {activeSecret.title}
          </h4>
          <div className="w-12 h-[1px] bg-[#C8A24A]/30 mx-auto mb-6" />
          <p className="font-serif text-[15px] leading-[1.7] text-sand italic font-light px-2">
            {activeSecret.revelation}
          </p>
        </div>
      </div>
    </div>
  )
}
