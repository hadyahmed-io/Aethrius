// ══════════════════════════════════════════════════════════════
// CELESTIAL COMPANION 3D RENDERER
// ══════════════════════════════════════════════════════════════

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export type CompanionAnimState = 'IDLE_FLY' | 'HOVER' | 'FAST_FLY' | 'ARRIVAL' | 'LAND'

export interface Companion3DProps {
  species: string
  animationState?: CompanionAnimState
  size?: number
  showParticles?: boolean
  className?: string
  style?: React.CSSProperties
}

const SPECIES_CONFIG: Record<string, { color: number; wingSpan: number; eyeColor: number; icon: string }> = {
  COSMIC_RAVEN: { color: 0x1E1B4B, wingSpan: 2.2, eyeColor: 0x8B5CF6, icon: '🪶' },
  STAR_FALCON: { color: 0x78350F, wingSpan: 2.5, eyeColor: 0xF59E0B, icon: '🦅' },
  ETHEREAL_OWL: { color: 0x1E293B, wingSpan: 2.0, eyeColor: 0x60A5FA, icon: '🦉' },
  CELESTIAL_PHOENIX: { color: 0x991B1B, wingSpan: 2.8, eyeColor: 0xF87171, icon: '🔥' },
  EMBER_PHOENIX: { color: 0x991B1B, wingSpan: 2.8, eyeColor: 0xF87171, icon: '🔥' },
  VOID_SWALLOW: { color: 0x064E3B, wingSpan: 1.8, eyeColor: 0x34D399, icon: '🕊️' },
  COSMIC_SWALLOW: { color: 0x064E3B, wingSpan: 1.8, eyeColor: 0x34D399, icon: '🕊️' }
}

export default function Companion3D({
  species = 'COSMIC_RAVEN',
  animationState = 'HOVER',
  size = 1.0,
  showParticles = true,
  className = '',
  style
}: Companion3DProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch (e) {
      setHasError(true)
      return
    }

    const w = container.clientWidth || 200
    const h = container.clientHeight || 200

    renderer.setSize(w, h)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100)
    camera.position.set(0, 0.5, 4)

    const config = SPECIES_CONFIG[species] || SPECIES_CONFIG.COSMIC_RAVEN

    // Bird Group
    const bird = new THREE.Group()

    // Body (Ellipsoid)
    const bodyGeo = new THREE.SphereGeometry(0.5 * size, 16, 12)
    bodyGeo.scale(0.8, 0.6, 1.4)
    const bodyMat = new THREE.MeshStandardMaterial({
      color: config.color,
      roughness: 0.5,
      metalness: 0.3
    })
    const body = new THREE.Mesh(bodyGeo, bodyMat)
    bird.add(body)

    // Head
    const headGeo = new THREE.SphereGeometry(0.35 * size, 12, 10)
    headGeo.scale(0.8, 0.9, 1.0)
    const head = new THREE.Mesh(headGeo, bodyMat)
    head.position.set(0, 0.25 * size, 0.7 * size)
    bird.add(head)

    // Beak
    const beakGeo = new THREE.ConeGeometry(0.1 * size, 0.35 * size, 4)
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xD97706 })
    const beak = new THREE.Mesh(beakGeo, beakMat)
    beak.rotation.x = Math.PI / 2
    beak.position.set(0, 0.2 * size, 1.05 * size)
    bird.add(beak)

    // Left Wing
    const wingGeo = new THREE.BoxGeometry(config.wingSpan * 0.5 * size, 0.04 * size, 0.5 * size)
    wingGeo.translate(config.wingSpan * 0.25 * size, 0, 0)
    const wingMat = new THREE.MeshStandardMaterial({
      color: config.color,
      emissive: config.eyeColor,
      emissiveIntensity: 0.2
    })

    const leftWing = new THREE.Mesh(wingGeo, wingMat)
    leftWing.position.set(0.3 * size, 0.1 * size, 0)
    bird.add(leftWing)

    // Right Wing
    const rightWing = new THREE.Mesh(wingGeo, wingMat)
    rightWing.rotation.y = Math.PI
    rightWing.position.set(-0.3 * size, 0.1 * size, 0)
    bird.add(rightWing)

    scene.add(bird)

    // Ambient & Directional Lights
    const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.8)
    scene.add(ambientLight)

    const dirLight = new THREE.DirectionalLight(config.eyeColor, 1.5)
    dirLight.position.set(2, 4, 3)
    scene.add(dirLight)

    // Animation loop
    let animId: number
    const clock = new THREE.Clock()

    const animate = () => {
      animId = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()

      // Flapping wings
      const flapSpeed = animationState === 'FAST_FLY' ? 12 : 5
      const flapAngle = Math.sin(t * flapSpeed) * 0.45

      leftWing.rotation.z = flapAngle
      rightWing.rotation.z = -flapAngle

      // Floating bob
      bird.position.y = Math.sin(t * 2) * 0.12 * size
      bird.rotation.y = Math.sin(t * 0.8) * 0.15

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      cancelAnimationFrame(animId)
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [species, animationState, size])

  if (hasError) {
    const config = SPECIES_CONFIG[species] || SPECIES_CONFIG.COSMIC_RAVEN
    return (
      <div className={`flex items-center justify-center ${className}`} style={style}>
        <div className="w-16 h-16 rounded-full border border-[#C8A24A]/40 bg-[#050508] flex items-center justify-center text-2xl shadow-[0_0_20px_rgba(200,162,74,0.3)]">
          {config.icon}
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={style}
    />
  )
}