import { useEffect, useRef, useState } from 'react'

interface Props {
  variant?: 'gold' | 'cyan' | 'violet'
  width?: string
  className?: string
}

export default function RunicDivider({ variant = 'gold', width = 'max-w-[400px]', className = '' }: Props) {
  const [isVisible, setIsVisible] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    )

    if (containerRef.current) {
      observer.observe(containerRef.current)
    }

    return () => observer.disconnect()
  }, [])

  const colorMap = {
    gold: {
      primary: '#C8A24A',
      secondary: 'rgba(200, 162, 74, 0.4)',
      glow: '#C8A24A'
    },
    cyan: {
      primary: '#4CC9F0',
      secondary: 'rgba(76, 201, 240, 0.4)',
      glow: '#4CC9F0'
    },
    violet: {
      primary: '#7A3DF0',
      secondary: 'rgba(122, 61, 240, 0.4)',
      glow: '#7A3DF0'
    }
  }

  const colors = colorMap[variant]

  return (
    <div
      ref={containerRef}
      className={`w-full mx-auto flex items-center justify-center py-4 ${width} ${className}`}
      style={{
        ['--glow-color' as any]: colors.glow
      }}
    >
      <svg
        viewBox="0 0 400 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto overflow-visible select-none"
      >
        <defs>
          <filter id={`glow-${variant}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <linearGradient id={`line-grad-l-${variant}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={colors.primary} stopOpacity="0" />
            <stop offset="100%" stopColor={colors.primary} stopOpacity="0.8" />
          </linearGradient>
          <linearGradient id={`line-grad-r-${variant}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={colors.primary} stopOpacity="0.8" />
            <stop offset="100%" stopColor={colors.primary} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Left Tapering Line */}
        <line
          x1="20"
          y1="20"
          x2="175"
          y2="20"
          stroke={`url(#line-grad-l-${variant})`}
          strokeWidth="1.2"
          strokeDasharray={isVisible ? 'none' : '0 200'}
          className="transition-all duration-1000"
        />

        {/* Left Minor Rune */}
        <circle cx="150" cy="20" r="2.5" fill={colors.secondary} />
        <polygon points="175,17 178,20 175,23 172,20" fill={colors.primary} opacity={isVisible ? 1 : 0} />

        {/* Central Sacred Rune Astrolabe */}
        <g
          filter={`url(#glow-${variant})`}
          className={`transition-all duration-700 ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}
          style={{ transformOrigin: '200px 20px' }}
        >
          {/* Outer Diamond */}
          <polygon points="200,6 214,20 200,34 186,20" stroke={colors.primary} strokeWidth="1.5" fill="none" />
          {/* Inner Inscribed Diamond */}
          <polygon points="200,11 209,20 200,29 191,20" stroke={colors.secondary} strokeWidth="1" fill="rgba(5,5,8,0.8)" />
          {/* Core Star Point */}
          <circle cx="200" cy="20" r="3" fill={colors.primary} />
          {/* Cross Accents */}
          <line x1="200" y1="2" x2="200" y2="38" stroke={colors.secondary} strokeWidth="0.8" strokeDasharray="2,2" />
        </g>

        {/* Right Minor Rune */}
        <polygon points="225,17 228,20 225,23 222,20" fill={colors.primary} opacity={isVisible ? 1 : 0} />
        <circle cx="250" cy="20" r="2.5" fill={colors.secondary} />

        {/* Right Tapering Line */}
        <line
          x1="225"
          y1="20"
          x2="380"
          y2="20"
          stroke={`url(#line-grad-r-${variant})`}
          strokeWidth="1.2"
          strokeDasharray={isVisible ? 'none' : '0 200'}
          className="transition-all duration-1000"
        />
      </svg>
    </div>
  )
}