import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

export type UseGSAPConfig = {
  scope?: React.RefObject<any> | HTMLElement | null
  dependencies?: any[]
  revertOnUpdate?: boolean
}

export function useGSAP(
  callback: () => void | (() => void),
  configOrDeps: any[] | UseGSAPConfig = []
) {
  const deps = Array.isArray(configOrDeps)
    ? configOrDeps
    : configOrDeps?.dependencies || []

  useEffect(() => {
    const scope = (configOrDeps as UseGSAPConfig)?.scope
    const scopeElement = scope && typeof scope === 'object' && 'current' in scope ? scope.current : scope
    const ctx = gsap.context(() => {
      const cleanup = callback()
      if (typeof cleanup === 'function') {
        return cleanup
      }
    }, (scopeElement as HTMLElement) || undefined)

    return () => {
      ctx.revert()
    }
  }, deps)
}

export { gsap, ScrollTrigger }
export default useGSAP
