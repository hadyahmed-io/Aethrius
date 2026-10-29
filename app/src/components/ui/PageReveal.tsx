import React from 'react'
import { useAccessibility } from '../../context/AccessibilityContext'

interface Props {
  children: React.ReactNode
  className?: string
}

export default function PageReveal({ children, className = '' }: Props) {
  const { reducedMotion, instantTransitions } = useAccessibility()

  const classes = [
    'page-reveal',
    reducedMotion ? 'reduced-motion-reveal' : '',
    instantTransitions ? 'instant-reveal' : '',
    className
  ].filter(Boolean).join(' ')

  return <div className={classes}>{children}</div>
}