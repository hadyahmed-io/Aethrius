import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

const PARTICLE_GLOW_URL = '/assets/particle-glow.png'

// Define living palettes for each genre/realm
const REALM_PALETTES = {
  cosmic: [
    [0.404, 0.875, 1.0],   // celestial cyan
    [0.545, 0.424, 1.0],   // forbidden violet
    [0.835, 0.698, 0.424],  // ancient gold
    [0.063, 0.086, 0.145],  // midnight
  ],
  'dark-fantasy': [
    [0.69, 0.07, 0.16],     // blood crimson
    [0.788, 0.816, 0.851],  // silver dust
    [0.027, 0.035, 0.059],  // void black
    [0.063, 0.086, 0.145],  // midnight
  ],
  mythological: [
    [0.835, 0.698, 0.424],  // ancient gold
    [0.549, 0.420, 0.239],  // old brass
    [0.910, 0.929, 0.969],  // white focus
    [0.063, 0.086, 0.145],  // midnight
  ],
  forbidden: [
    [0.545, 0.424, 1.0],   // forbidden violet
    [0.027, 0.035, 0.059],  // void black
    [0.063, 0.086, 0.145],  // midnight
    [0.788, 0.816, 0.851],  // silver dust
  ],
}

function getRandomColorForRealm(realmName: string) {
  const palette = REALM_PALETTES[realmName as keyof typeof REALM_PALETTES] || REALM_PALETTES.cosmic
  return palette[Math.floor(Math.random() * palette.length)]
}

export default function ParticleCanvas() {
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

  if (isLesserMode) {
    return (
      <div 
        className="fixed inset-0 w-full h-full pointer-events-none" 
        style={{
          zIndex: 0,
          background: 'radial-gradient(circle at 50% 50%, rgba(11, 15, 26, 0.7) 0%, rgba(7, 9, 15, 1) 100%)',
        }}
      />
    )
  }

  return <ThreeParticleCanvas />
}

function ThreeParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const modeRef = useRef(0) // 0=hero, 1=footer, 2=cursor
  const cursorRef = useRef({ x: 0, y: 0, nx: 0, ny: 0 })
  const timeRef = useRef(0)
  const frameRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Track cursor globally
    const onMouseMove = (e: MouseEvent) => {
      cursorRef.current.x = e.clientX
      cursorRef.current.y = e.clientY
      cursorRef.current.nx = (e.clientX / window.innerWidth) * 2 - 1
      cursorRef.current.ny = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('mousemove', onMouseMove)

    // Track section for mode and realm switching (homepage architecture)
    const sectionConfigs: { id: string; mode: number; realm: string }[] = [
      { id: 'hero', mode: 0, realm: 'cosmic' },
      { id: 'philosophy', mode: 0, realm: 'cosmic' },
      { id: 'genres', mode: 0, realm: 'cosmic' },
      { id: 'showcase', mode: 0, realm: 'cosmic' },
      { id: 'aivision', mode: 0, realm: 'dark-fantasy' },
      { id: 'oracle', mode: 0, realm: 'cosmic' },
      { id: 'legends', mode: 0, realm: 'mythological' },
      { id: 'footer', mode: 1, realm: 'forbidden' },
    ]

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const found = sectionConfigs.find((s) => entry.target.id === s.id)
            if (found) {
              modeRef.current = found.mode
              window.dispatchEvent(new CustomEvent('realm-change', { detail: found.realm }))
            }
          }
        })
      },
      { threshold: 0.2 }
    )

    sectionConfigs.forEach((s) => {
      const el = document.getElementById(s.id)
      if (el) observer.observe(el)
    })

    // Three.js setup
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
    })
    // OPTIMIZATION: Limit pixel ratio to 1.0 to avoid fragment shader choke on high-res screens
    renderer.setPixelRatio(1)
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    )
    camera.position.z = 50

    // Load particle texture
    const textureLoader = new THREE.TextureLoader()
    const pointTexture = textureLoader.load(PARTICLE_GLOW_URL)

    // Shared shaders
    const vertexShader = `
      attribute float size;
      attribute vec3 customColor;
      attribute float opacity;
      varying vec3 vColor;
      varying float vOpacity;
      void main() {
        vColor = customColor;
        vOpacity = opacity;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * (300.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `

    const fragmentShader = `
      uniform sampler2D pointTexture;
      varying vec3 vColor;
      varying float vOpacity;
      void main() {
        gl_FragColor = vec4(vColor, vOpacity);
        gl_FragColor *= texture2D(pointTexture, gl_PointCoord);
      }
    `

    // OPTIMIZATION: Drastically lower particle count to improve performance
    const isMobile = window.innerWidth < 768
    const maxCount = isMobile ? 50 : 150

    // Realm tracking variables
    let currentRealm = 'cosmic'

    // Create hero mode particles
    const heroCount = maxCount
    const heroPositions = new Float32Array(heroCount * 3)
    const heroColors = new Float32Array(heroCount * 3)
    const heroSizes = new Float32Array(heroCount)
    const heroOpacities = new Float32Array(heroCount)
    const heroVelocities = new Float32Array(heroCount * 3)
    const heroLife = new Float32Array(heroCount)
    const heroMaxLife = new Float32Array(heroCount)
    const heroOscPhase = new Float32Array(heroCount)
    const heroOscFreq = new Float32Array(heroCount)
    const heroOscAmp = new Float32Array(heroCount)

    for (let i = 0; i < heroCount; i++) {
      heroPositions[i * 3] = 0
      heroPositions[i * 3 + 1] = 0
      heroPositions[i * 3 + 2] = 0
      const c = getRandomColorForRealm(currentRealm)
      heroColors[i * 3] = c[0]
      heroColors[i * 3 + 1] = c[1]
      heroColors[i * 3 + 2] = c[2]
      heroSizes[i] = 2 + Math.random() * 4
      heroOpacities[i] = 0.3 + Math.random() * 0.5
      const angle = Math.random() * Math.PI * 2
      const elevation = (Math.random() - 0.5) * 0.6
      const speed = 0.05 + Math.random() * 0.25
      heroVelocities[i * 3] = Math.cos(angle) * Math.cos(elevation) * speed
      heroVelocities[i * 3 + 1] = Math.sin(elevation) * speed
      heroVelocities[i * 3 + 2] = Math.sin(angle) * Math.cos(elevation) * speed
      heroLife[i] = Math.random() * 400
      heroMaxLife[i] = 200 + Math.random() * 200
      heroOscPhase[i] = Math.random() * Math.PI * 2
      heroOscFreq[i] = 0.01 + Math.random() * 0.02
      heroOscAmp[i] = 0.02 + Math.random() * 0.03
    }

    // OPTIMIZATION: Lower ambient counts
    const ambientCount = isMobile ? 25 : 60
    const ambientPositions = new Float32Array(ambientCount * 3)
    const ambientColors = new Float32Array(ambientCount * 3)
    const ambientSizes = new Float32Array(ambientCount)
    const ambientOpacities = new Float32Array(ambientCount)
    const ambientBaseOpacities = new Float32Array(ambientCount)
    const ambientDriftPhase = new Float32Array(ambientCount)
    const ambientDriftFreq = new Float32Array(ambientCount)

    for (let i = 0; i < ambientCount; i++) {
      ambientPositions[i * 3] = (Math.random() - 0.5) * 80
      ambientPositions[i * 3 + 1] = (Math.random() - 0.5) * 60
      ambientPositions[i * 3 + 2] = (Math.random() - 0.5) * 40
      const c = getRandomColorForRealm(currentRealm)
      ambientColors[i * 3] = c[0]
      ambientColors[i * 3 + 1] = c[1]
      ambientColors[i * 3 + 2] = c[2]
      ambientSizes[i] = 3 + Math.random() * 5
      ambientOpacities[i] = 0.2 + Math.random() * 0.3
      ambientBaseOpacities[i] = ambientOpacities[i]
      ambientDriftPhase[i] = Math.random() * Math.PI * 2
      ambientDriftFreq[i] = 0.3 + Math.random() * 0.5
    }

    // Create geometry and material
    const geometry = new THREE.BufferGeometry()
    const allCount = Math.max(heroCount, ambientCount)
    const positions = new Float32Array(allCount * 3)
    const colors = new Float32Array(allCount * 3)
    const sizes = new Float32Array(allCount)
    const opacities = new Float32Array(allCount)

    // Initialize with hero data
    positions.set(heroPositions)
    colors.set(heroColors)
    sizes.set(heroSizes)
    opacities.set(heroOpacities)

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('customColor', new THREE.BufferAttribute(colors, 3))
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1))
    geometry.setAttribute('opacity', new THREE.BufferAttribute(opacities, 1))

    // Track color interpolation target
    const targetColors = new Float32Array(colors)

    const material = new THREE.ShaderMaterial({
      uniforms: {
        pointTexture: { value: pointTexture },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const points = new THREE.Points(geometry, material)
    scene.add(points)

    // Listen to realm aesthetic morph event
    const handleRealmChange = (e: Event) => {
      const customEvent = e as CustomEvent<string>
      const newRealm = customEvent.detail
      if (REALM_PALETTES[newRealm as keyof typeof REALM_PALETTES]) {
        currentRealm = newRealm

        // Smoothly toggle active realm on the document body
        document.body.className = document.body.className
          .split(' ')
          .filter(c => !c.startsWith('realm-'))
          .concat(`realm-${newRealm}`)
          .join(' ')

        // Regenerate target colors
        for (let i = 0; i < allCount; i++) {
          const c = getRandomColorForRealm(currentRealm)
          targetColors[i * 3] = c[0]
          targetColors[i * 3 + 1] = c[1]
          targetColors[i * 3 + 2] = c[2]
        }
      }
    }
    window.addEventListener('realm-change', handleRealmChange)

    // Animation state
    let animating = true
    let animationId = 0
    let modeBlend = 0 // 0 = hero, 1 = ambient
    let targetModeBlend = 0

    function animate() {
      if (!animating) return
      animationId = requestAnimationFrame(animate)
      timeRef.current += 0.016
      frameRef.current++

      // Smooth mode blending
      targetModeBlend = modeRef.current === 1 ? 1 : 0
      modeBlend += (targetModeBlend - modeBlend) * 0.02

      const posAttr = geometry.attributes.position as THREE.BufferAttribute
      const colAttr = geometry.attributes.customColor as THREE.BufferAttribute
      const sizeAttr = geometry.attributes.size as THREE.BufferAttribute
      const opAttr = geometry.attributes.opacity as THREE.BufferAttribute
      const posArr = posAttr.array as Float32Array
      const colArr = colAttr.array as Float32Array
      const sizeArr = sizeAttr.array as Float32Array
      const opArr = opAttr.array as Float32Array

      // Smoothly morph color array to new target colors (for living backgrounds)
      for (let i = 0; i < allCount * 3; i++) {
        colArr[i] += (targetColors[i] - colArr[i]) * 0.03
      }

      // Hero mode animation
      if (modeBlend < 0.9) {
        const heroWeight = 1 - modeBlend
        for (let i = 0; i < heroCount; i++) {
          heroLife[i] -= 1
          if (heroLife[i] <= 0) {
            posArr[i * 3] = 0
            posArr[i * 3 + 1] = 0
            posArr[i * 3 + 2] = 0
            heroLife[i] = heroMaxLife[i]
            const angle = Math.random() * Math.PI * 2
            const elevation = (Math.random() - 0.5) * 0.6
            const speed = 0.05 + Math.random() * 0.25
            heroVelocities[i * 3] = Math.cos(angle) * Math.cos(elevation) * speed
            heroVelocities[i * 3 + 1] = Math.sin(elevation) * speed
            heroVelocities[i * 3 + 2] = Math.sin(angle) * Math.cos(elevation) * speed
          }

          // Adjust speed slightly depending on realm (Dark Fantasy = slower, Cosmic = faster)
          const realmSpeedMultiplier = currentRealm === 'dark-fantasy' ? 0.7 : currentRealm === 'divine' ? 0.8 : 1.0

          posArr[i * 3] += heroVelocities[i * 3] * realmSpeedMultiplier
          posArr[i * 3 + 1] += heroVelocities[i * 3 + 1] * realmSpeedMultiplier
          posArr[i * 3 + 2] += heroVelocities[i * 3 + 2] * realmSpeedMultiplier

          const t = timeRef.current * heroOscFreq[i] + heroOscPhase[i]
          posArr[i * 3] += Math.sin(t) * heroOscAmp[i] * heroWeight
          posArr[i * 3 + 1] += Math.cos(t * 0.7) * heroOscAmp[i] * heroWeight

          // Cursor attraction
          const cnx = cursorRef.current.nx * 30
          const cny = -cursorRef.current.ny * 30
          const dx = posArr[i * 3] - cnx
          const dy = posArr[i * 3 + 1] - cny
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 15 && modeRef.current === 0) {
            const force = ((15 - dist) / 15) * 0.02
            heroVelocities[i * 3] -= dx * force * 0.1
            heroVelocities[i * 3 + 1] -= dy * force * 0.1
            opArr[i] = Math.min(1.0, heroOpacities[i] + 0.05)
          } else {
            opArr[i] = heroOpacities[i] * heroWeight
          }

          sizeArr[i] = heroSizes[i] * heroWeight
        }
      }

      // Ambient mode animation
      if (modeBlend > 0.1) {
        const ambientWeight = modeBlend
        for (let i = 0; i < ambientCount; i++) {
          const idx = i

          // Floating velocity based on realm
          const driftSpeed = currentRealm === 'desert' ? 0.035 : currentRealm === 'dark-fantasy' ? 0.015 : 0.02

          ambientPositions[i * 3 + 1] += (driftSpeed + Math.sin(timeRef.current * 0.5 + i) * 0.01) * ambientWeight
          ambientPositions[i * 3] += Math.sin(timeRef.current * ambientDriftFreq[i] + ambientDriftPhase[i]) * 0.03 * ambientWeight

          if (ambientPositions[i * 3 + 1] > 30) {
            ambientPositions[i * 3 + 1] = -30
            ambientPositions[i * 3] = (Math.random() - 0.5) * 80
          }

          ambientOpacities[i] = ambientBaseOpacities[i] + Math.sin(timeRef.current * 2 + i) * 0.1

          if (i < allCount) {
            // Blend with hero particles
            const blend = modeBlend
            posArr[idx * 3] = posArr[idx * 3] * (1 - blend) + ambientPositions[i * 3] * blend
            posArr[idx * 3 + 1] = posArr[idx * 3 + 1] * (1 - blend) + ambientPositions[i * 3 + 1] * blend
            posArr[idx * 3 + 2] = posArr[idx * 3 + 2] * (1 - blend) + ambientPositions[i * 3 + 2] * blend
            opArr[idx] = opArr[idx] * (1 - blend) + ambientOpacities[i] * blend
            sizeArr[idx] = sizeArr[idx] * (1 - blend) + ambientSizes[i] * blend
          }
        }
      }

      // Camera subtle rotation
      if (modeRef.current === 0) {
        camera.position.x += (cursorRef.current.nx * 2 - camera.position.x) * 0.02
        camera.position.y += (cursorRef.current.ny * 2 - camera.position.y) * 0.02
        camera.lookAt(0, 0, 0)
      } else {
        camera.position.x += (0 - camera.position.x) * 0.02
        camera.position.y += (0 - camera.position.y) * 0.02
        camera.lookAt(0, 0, 0)
      }

      posAttr.needsUpdate = true
      colAttr.needsUpdate = true
      sizeAttr.needsUpdate = true
      opAttr.needsUpdate = true

      renderer.render(scene, camera)
    }

    animate()

    // Handle resize
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', onResize)

    // Handle visibility
    const onVisibility = () => {
      if (document.hidden) {
        animating = false
      } else {
        animating = true
        animate()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      animating = false
      cancelAnimationFrame(animationId)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('realm-change', handleRealmChange)
      observer.disconnect()
      geometry.dispose()
      material.dispose()
      pointTexture.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none animate-[fadeIn_1s_ease-out]"
      style={{ zIndex: 0 }}
    />
  )
}
