import React, { useRef, useEffect, useState } from 'react'

interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  max?: number
  perspective?: number
  scale?: number
  speed?: number
  glareOpacity?: number
  glareColor?: string
}

export default function TiltCard({
  children,
  className = '',
  max = 10,
  perspective = 1000,
  scale = 1.02,
  speed = 400,
  glareOpacity = 0.15,
  glareColor = 'rgba(255, 255, 255, 0.15)',
  style,
  ...props
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const glareRef = useRef<HTMLDivElement>(null)
  const [isTouchDevice, setIsTouchDevice] = useState(false)

  useEffect(() => {
    // Detect touch-only devices (no hover capability)
    const hasHover = window.matchMedia('(hover: hover)').matches
    setIsTouchDevice(!hasHover)
  }, [])

  useEffect(() => {
    // Skip tilt effect entirely on touch devices
    if (isTouchDevice) return

    const card = cardRef.current
    const glare = glareRef.current
    if (!card || !glare) return

    // Set initial transform styles
    card.style.transform = `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`
    card.style.transition = `transform ${speed}ms cubic-bezier(.03,.98,.52,.99)`
    
    glare.style.position = 'absolute'
    glare.style.top = '0'
    glare.style.left = '0'
    glare.style.width = '100%'
    glare.style.height = '100%'
    glare.style.pointerEvents = 'none'
    glare.style.opacity = '0'
    glare.style.zIndex = '5'
    glare.style.transition = `opacity ${speed}ms cubic-bezier(.03,.98,.52,.99)`

    const handleMouseMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const w = rect.width
      const h = rect.height

      // Normalize values to range [-0.5, 0.5]
      const nx = (x / w) - 0.5
      const ny = (y / h) - 0.5

      // Calculate rotations
      const rotateX = -ny * max
      const rotateY = nx * max

      // Update card transform directly (no react re-render)
      card.style.transform = `perspective(${perspective}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(${scale}, ${scale}, ${scale})`
      card.style.transition = 'transform 0.08s ease-out'

      // Calculate glare coordinates
      const glareX = (x / w) * 100
      const glareY = (y / h) * 100
      glare.style.background = `radial-gradient(circle at ${glareX}% ${glareY}%, ${glareColor} 0%, transparent 60%)`
      glare.style.opacity = `${glareOpacity}`
      glare.style.transition = 'opacity 0.08s ease-out'
    }

    const handleMouseLeave = () => {
      card.style.transform = `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`
      card.style.transition = `transform ${speed}ms cubic-bezier(.03,.98,.52,.99)`
      
      glare.style.opacity = '0'
      glare.style.transition = `opacity ${speed}ms cubic-bezier(.03,.98,.52,.99)`
    }

    const handleMouseEnter = () => {
      card.style.transition = 'transform 0.1s ease-out'
    }

    card.addEventListener('mousemove', handleMouseMove)
    card.addEventListener('mouseleave', handleMouseLeave)
    card.addEventListener('mouseenter', handleMouseEnter)

    return () => {
      card.removeEventListener('mousemove', handleMouseMove)
      card.removeEventListener('mouseleave', handleMouseLeave)
      card.removeEventListener('mouseenter', handleMouseEnter)
    }
  }, [isTouchDevice, max, perspective, scale, speed, glareOpacity, glareColor])

  // On touch devices, render a plain div without 3D transforms
  if (isTouchDevice) {
    return (
      <div
        className={`relative overflow-hidden ${className}`}
        style={style}
        {...props}
      >
        {children}
      </div>
    )
  }

  return (
    <div
      ref={cardRef}
      className={`relative overflow-hidden ${className}`}
      style={{ ...style, transformStyle: 'preserve-3d' }}
      {...props}
    >
      <div ref={glareRef} />
      <div style={{ transform: 'translateZ(10px)', transformStyle: 'preserve-3d' }} className="h-full w-full">
        {children}
      </div>
    </div>
  )
}
