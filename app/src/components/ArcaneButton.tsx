import React, { useState } from 'react'

interface Props {
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'awakened'
  magical?: boolean
  large?: boolean
  fullWidth?: boolean
  onClick?: () => void
  onMouseEnter?: () => void
  onMouseLeave?: () => void
  className?: string
}

export default function ArcaneButton({
  children,
  variant = 'primary',
  magical = false,
  large = false,
  fullWidth = false,
  onClick,
  onMouseEnter,
  onMouseLeave,
  className = '',
}: Props) {
  const [activated, setActivated] = useState(false)

  const handlePress = () => {
    setActivated(true)
    setTimeout(() => setActivated(false), 500)
    if (onClick) onClick()
  }

  const sizeClasses = large ? 'px-10 py-4 text-[12px]' : 'px-8 py-3.5 text-[12px]'
  const widthClass = fullWidth ? 'w-full' : ''
  const base = `inline-flex items-center justify-center rounded-full font-display transition-all duration-400 cursor-pointer ${sizeClasses} ${widthClass}`

  let stateClass = 'btn-arcane'
  if (variant === 'awakened') {
    stateClass += ' awakened'
  }
  if (activated) {
    stateClass += ' activated'
  }
  if (magical) {
    stateClass += ' btn-magical'
  }

  const themeClass = variant === 'primary' 
    ? 'border-[#D5B26C]/40 text-stone-white bg-[#101625]/60 hover:bg-[#101625]/90'
    : 'border-stone-grey/30 text-sand'

  return (
    <button
      onClick={handlePress}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`${base} ${stateClass} ${themeClass} ${className}`}
    >
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </button>
  )
}
