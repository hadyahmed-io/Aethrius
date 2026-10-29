import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export default function Hero3DScene() {
  const [isLesserMode, setIsLesserMode] = useState(
    localStorage.getItem('aetherius-quality') === 'lesser'
  )

  useEffect(() => {
    const handleQuality = (e: Event) => {
      const customEvent = e as CustomEvent<string>
      setIsLesserMode(customEvent.detail === 'lesser')
    }
    window.addEventListener('aetherius-quality-change', handleQuality)
    return () => {
      window.removeEventListener('aetherius-quality-change', handleQuality)
    }
  }, [])

  if (isLesserMode) return null

  return <ThreeHero3DScene />
}

function ThreeHero3DScene() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.innerWidth < 768) return

    const container = containerRef.current
    if (!container) return

    // ─── Renderer ───────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    // ─── Scene & Camera ─────────────────────────────
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      200
    )
    camera.position.set(0, 0, 18)

    // ─── Celestial Astrolabe Rings ───────────────────
    const astrolabeGroup = new THREE.Group()

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xC8A24A,
      wireframe: true,
      transparent: true,
      opacity: 0.35
    })

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(7, 0.04, 8, 80), ringMat)
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.04, 8, 64), ringMat)
    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.04, 8, 48), ringMat)

    ring1.rotation.x = Math.PI / 4
    ring2.rotation.y = Math.PI / 3
    ring3.rotation.z = Math.PI / 6

    astrolabeGroup.add(ring1, ring2, ring3)
    scene.add(astrolabeGroup)

    // ─── Floating Stardust Particles (Soft Circular Glow) ────
    const starGeo = new THREE.BufferGeometry()
    const starCount = 400
    const starPos = new Float32Array(starCount * 3)
    for (let i = 0; i < starCount * 3; i += 3) {
      starPos[i] = (Math.random() - 0.5) * 45
      starPos[i + 1] = (Math.random() - 0.5) * 30
      starPos[i + 2] = (Math.random() - 0.5) * 35
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3))

    // Create soft circular alpha canvas
    const pCanvas = document.createElement('canvas')
    pCanvas.width = 32
    pCanvas.height = 32
    const pCtx = pCanvas.getContext('2d')
    if (pCtx) {
      const grad = pCtx.createRadialGradient(16, 16, 0, 16, 16, 16)
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
      grad.addColorStop(0.3, 'rgba(213, 178, 108, 0.8)')
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      pCtx.fillStyle = grad
      pCtx.fillRect(0, 0, 32, 32)
    }
    const starTex = new THREE.CanvasTexture(pCanvas)

    const starMat = new THREE.PointsMaterial({
      color: 0xD5B26C,
      size: 0.25,
      transparent: true,
      opacity: 0.65,
      map: starTex,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })

    const stars = new THREE.Points(starGeo, starMat)
    scene.add(stars)

    // ─── Mouse Parallax ─────────────────────────────
    let mouseX = 0
    let mouseY = 0
    const onMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', onMouseMove, { passive: true })

    // ─── Animation Loop ─────────────────────────────
    let animId: number
    const clock = new THREE.Clock()

    const animate = () => {
      animId = requestAnimationFrame(animate)
      const elapsedTime = clock.getElapsedTime()

      // Astrolabe rotation
      ring1.rotation.x += 0.002
      ring1.rotation.y += 0.003
      ring2.rotation.y -= 0.002
      ring2.rotation.z += 0.001
      ring3.rotation.x += 0.001
      ring3.rotation.z -= 0.003

      // Stars slow drift
      stars.rotation.y = elapsedTime * 0.015

      // Smooth camera parallax
      camera.position.x += (mouseX * 1.5 - camera.position.x) * 0.05
      camera.position.y += (-mouseY * 1.2 - camera.position.y) * 0.05
      camera.lookAt(0, 0, 0)

      renderer.render(scene, camera)
    }

    animate()

    // ─── Resize Handler ─────────────────────────────
    const onResize = () => {
      if (!container) return
      camera.aspect = container.clientWidth / container.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(container.clientWidth, container.clientHeight)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('resize', onResize)
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
    />
  )
}