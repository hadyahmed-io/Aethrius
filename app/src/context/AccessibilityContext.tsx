import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'

interface AccessibilityContextType {
  reducedMotion: boolean
  setReducedMotion: (val: boolean) => void
  lowAtmosphere: boolean
  setLowAtmosphere: (val: boolean) => void
  instantTransitions: boolean
  setInstantTransitions: (val: boolean) => void
  fontScale: number
  setFontScale: (val: number) => void
  surfaceMode: string
  setSurfaceMode: (val: string) => void
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined)

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    const stored = localStorage.getItem('aetherius_reduced_motion')
    if (stored !== null) return stored === 'true'
    return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  })
  const [lowAtmosphere, setLowAtmosphere] = useState<boolean>(() => {
    return localStorage.getItem('aetherius_low_atmosphere') === 'true'
  })
  const [instantTransitions, setInstantTransitions] = useState<boolean>(() => {
    return localStorage.getItem('aetherius_instant_transitions') === 'true'
  })
  const [fontScale, setFontScale] = useState<number>(() => {
    const val = localStorage.getItem('aetherius_font_scale')
    return val ? parseInt(val, 10) : 18
  })
  const [surfaceMode, setSurfaceMode] = useState<string>(() => {
    return localStorage.getItem('aetherius_surface_mode') || 'obsidian'
  })

  // Sync to localStorage and DOM classes
  useEffect(() => {
    localStorage.setItem('aetherius_reduced_motion', String(reducedMotion))
    if (reducedMotion) {
      document.documentElement.classList.add('reduced-motion')
    } else {
      document.documentElement.classList.remove('reduced-motion')
    }
  }, [reducedMotion])

  useEffect(() => {
    localStorage.setItem('aetherius_low_atmosphere', String(lowAtmosphere))
  }, [lowAtmosphere])

  useEffect(() => {
    localStorage.setItem('aetherius_instant_transitions', String(instantTransitions))
  }, [instantTransitions])

  useEffect(() => {
    localStorage.setItem('aetherius_font_scale', String(fontScale))
  }, [fontScale])

  useEffect(() => {
    localStorage.setItem('aetherius_surface_mode', surfaceMode)
  }, [surfaceMode])

  return (
    <AccessibilityContext.Provider
      value={{
        reducedMotion,
        setReducedMotion,
        lowAtmosphere,
        setLowAtmosphere,
        instantTransitions,
        setInstantTransitions,
        fontScale,
        setFontScale,
        surfaceMode,
        setSurfaceMode
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  )
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext)
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider')
  }
  return context
}