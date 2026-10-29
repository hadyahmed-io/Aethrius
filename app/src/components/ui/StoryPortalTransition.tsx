import React, { createContext, useContext, useState, useCallback } from 'react'

interface StoryPortalTransitionContextProps {
  triggerTransition: (onMidpoint: () => void) => void
  isTransitioning: boolean
}

const StoryPortalTransitionContext = createContext<StoryPortalTransitionContextProps | undefined>(undefined)

export function useStoryPortal() {
  const context = useContext(StoryPortalTransitionContext)
  if (!context) {
    throw new Error('useStoryPortal must be used within a StoryPortalTransitionProvider')
  }
  return context
}

export const StoryPortalTransitionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [activeTheme, setActiveTheme] = useState<'cyan' | 'violet' | 'gold'>('cyan')

  const triggerTransition = useCallback((onMidpoint: () => void) => {
    // Randomize theme color
    const themes: ('cyan' | 'violet' | 'gold')[] = ['cyan', 'violet', 'gold']
    const randomTheme = themes[Math.floor(Math.random() * themes.length)]
    setActiveTheme(randomTheme)

    setIsTransitioning(true)

    // Execute callback at maximum expansion/opacity (1000ms)
    setTimeout(() => {
      onMidpoint()
    }, 1000)

    // End transition
    setTimeout(() => {
      setIsTransitioning(false)
    }, 2200)
  }, [])

  const themeColors = {
    cyan: { ring: '#4CC9F0', shadow: 'rgba(76, 201, 240, 0.4)' },
    violet: { ring: '#7A3DF0', shadow: 'rgba(122, 61, 240, 0.4)' },
    gold: { ring: '#C8A24A', shadow: 'rgba(200, 162, 74, 0.4)' }
  }

  const currentTheme = themeColors[activeTheme]

  return (
    <StoryPortalTransitionContext.Provider value={{ triggerTransition, isTransitioning }}>
      {children}
      {isTransitioning && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#050508]/95 backdrop-blur-md transition-opacity duration-300 pointer-events-auto"
          style={{
            animation: 'fadeIn 0.3s ease-out forwards'
          }}
        >
          {/* Concentric Runic Rings */}
          <div className="relative w-[300px] h-[300px] flex items-center justify-center animate-portal-expand">
            {/* Outer Runic Ring */}
            <svg 
              className="absolute w-full h-full animate-spin-cw" 
              viewBox="0 0 100 100"
              style={{ filter: `drop-shadow(0 0 12px ${currentTheme.ring})` }}
            >
              <circle cx="50" cy="50" r="46" fill="none" stroke={currentTheme.ring} strokeWidth="0.5" strokeDasharray="3 6" opacity="0.3" />
              <circle cx="50" cy="50" r="42" fill="none" stroke={currentTheme.ring} strokeWidth="1" strokeDasharray="10 15" opacity="0.6" />
              <path 
                id="portal-text-path-1"
                d="M 50,50 m -40,0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0" 
                fill="none" 
              />
              <text fontSize="3.2" className="font-mono uppercase tracking-[0.2em]" fill={currentTheme.ring} opacity="0.8">
                <textPath href="#portal-text-path-1" startOffset="0%">
                  ᚠ ᚢ ᚦ ᚨ ᚲ ᚷ ᚹ ᚺ ᚾ ᛁ ᛃ ᛇ ᛈ ᛉ ᛊ ᛏ ᛒ ᛖ ᛗ ᛚ ᛜ ᛞ ᛟ ᚠ ᚢ ᚦ ᚨ ᚲ ᚷ ᚹ
                </textPath>
              </text>
            </svg>

            {/* Middle Runic Ring */}
            <svg 
              className="absolute w-[80%] h-[80%] animate-spin-ccw" 
              viewBox="0 0 100 100"
              style={{ filter: `drop-shadow(0 0 8px ${currentTheme.ring})` }}
            >
              <circle cx="50" cy="50" r="42" fill="none" stroke={currentTheme.ring} strokeWidth="0.5" strokeDasharray="2 4" opacity="0.4" />
              <path 
                id="portal-text-path-2"
                d="M 50,50 m -34,0 a 34,34 0 1,1 68,0 a 34,34 0 1,1 -68,0" 
                fill="none" 
              />
              <text fontSize="3.5" className="font-mono tracking-[0.15em]" fill={currentTheme.ring} opacity="0.7">
                <textPath href="#portal-text-path-2" startOffset="50%">
                  REALM OVERLAY CALIBRATION — PORTAL SEC-0{Math.floor(Math.random() * 9)} —
                </textPath>
              </text>
            </svg>

            {/* Inner Sacred Geometry Ring */}
            <svg 
              className="absolute w-[58%] h-[58%] animate-spin-cw-slow" 
              viewBox="0 0 100 100"
              style={{ filter: `drop-shadow(0 0 10px ${currentTheme.ring})` }}
            >
              <polygon points="50,15 80,68 20,68" fill="none" stroke={currentTheme.ring} strokeWidth="0.75" opacity="0.5" />
              <polygon points="50,85 80,32 20,32" fill="none" stroke={currentTheme.ring} strokeWidth="0.75" opacity="0.5" />
              <circle cx="50" cy="50" r="28" fill="none" stroke={currentTheme.ring} strokeWidth="0.5" strokeDasharray="5 5" opacity="0.3" />
            </svg>

            {/* Portal Core Eye */}
            <div 
              className="w-16 h-16 rounded-full absolute flex items-center justify-center bg-obsidian-ink border border-stone-grey/40 shadow-2xl animate-pulse"
              style={{
                boxShadow: `0 0 35px ${currentTheme.ring}`,
                borderColor: currentTheme.ring
              }}
            >
              <div 
                className="w-4 h-4 rounded-full"
                style={{
                  background: `radial-gradient(circle, #fff 0%, ${currentTheme.ring} 70%)`
                }}
              />
            </div>
          </div>

          {/* Incantations Label */}
          <div className="absolute bottom-24 text-center font-display text-[11px] sm:text-xs tracking-[0.3em] text-stone-white/70 uppercase">
            Transmuting realities...
          </div>
        </div>
      )}
    </StoryPortalTransitionContext.Provider>
  )
}
