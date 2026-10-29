import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import type { Companion3DProps, CompanionSpecies, AnimationState } from '@/types/companion';
import { speciesConfigs } from './speciesData';
import { buildBird } from './birdBuilder';
import type { BirdHierarchy } from './birdBuilder';
import { createParticleSystem, updateParticleColor } from './particleSystem';
import type { ParticleSystem } from './particleSystem';
import { AnimationEngine } from './animationEngine';

const WebGLFallback = ({
  species,
  className,
  style,
}: {
  species: CompanionSpecies;
  className?: string;
  style?: React.CSSProperties;
}) => {
  const config = speciesConfigs[species];
  return (
    <div
      className={`flex items-center justify-center ${className || ''}`}
      style={style}
    >
      <div
        className="w-full h-full rounded-full flex items-center justify-center"
        style={{
          background: `radial-gradient(circle at 35% 35%, ${config.colors.highlightColor}, ${config.colors.baseColor})`,
          boxShadow: `0 0 30px 8px ${config.colors.particleColor}30, inset 0 0 15px ${config.colors.highlightColor}40`,
          animation: 'companion-float 3s ease-in-out infinite',
        }}
      >
        <span
          className="text-[20px]"
          style={{
            textShadow: `0 0 10px ${config.colors.eyeColor}`,
            filter: 'drop-shadow(0 0 4px ' + config.colors.eyeColor + ')',
          }}
        >
          {config.icon}
        </span>
      </div>
    </div>
  );
};

export default function Companion3D({
  species,
  animationState = 'HOVER',
  size = 1.0,
  showParticles = true,
  className,
  style,
}: Companion3DProps) {
  const canvasWrapperRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  // Refs for Three.js objects
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const clockRef = useRef<THREE.Clock | null>(null);
  const birdRef = useRef<BirdHierarchy | null>(null);
  const particleSystemRef = useRef<ParticleSystem | null>(null);
  const animEngineRef = useRef<AnimationEngine | null>(null);
  const animFrameRef = useRef<number>(0);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const pointLightRef = useRef<THREE.PointLight | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  // Props refs for animation loop access
  const speciesRef = useRef<CompanionSpecies>(species);
  const animStateRef = useRef<AnimationState>(animationState);
  const showParticlesRef = useRef(showParticles);
  const sizeRef = useRef(size);
  const prevSpeciesRef = useRef<CompanionSpecies>(species);

  // Sync props to refs
  useEffect(() => { speciesRef.current = species; }, [species]);
  useEffect(() => {
    animStateRef.current = animationState;
    if (animEngineRef.current) {
      animEngineRef.current.setAnimationState(animationState);
    }
  }, [animationState]);
  useEffect(() => { showParticlesRef.current = showParticles; }, [showParticles]);
  useEffect(() => {
    sizeRef.current = size;
    if (birdRef.current) {
      birdRef.current.birdGroup.scale.setScalar(size);
    }
  }, [size]);

  // WebGL detection
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setWebglError(true);
    } catch {
      setWebglError(true);
    }
  }, []);

  const handleResize = useCallback(() => {
    const container = canvasWrapperRef.current;
    if (!container || !cameraRef.current || !rendererRef.current) return;
    const w = container.offsetWidth;
    const h = container.offsetHeight;
    cameraRef.current.aspect = w / h;
    cameraRef.current.updateProjectionMatrix();
    rendererRef.current.setSize(w, h);
  }, []);

  // Main Three.js setup
  useEffect(() => {
    if (webglError) return;
    const container = canvasWrapperRef.current;
    if (!container) return;

    const config = speciesConfigs[species];

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(42, container.offsetWidth / container.offsetHeight, 0.1, 100);
    camera.position.set(0, 0.8, 11);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.offsetWidth, container.offsetHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.pointerEvents = 'none';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Clock
    const clock = new THREE.Clock();
    clockRef.current = clock;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xC8C0B4, 0.5);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xE8E0D8, 0xB8A898, 0.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xF0E8DC, 1.0);
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xC8D0E0, 0.3);
    fillLight.position.set(-5, 3, 2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xFFE8C8, 0.4);
    rimLight.position.set(0, 4, -6);
    scene.add(rimLight);

    // Point light attached to bird (magical aura)
    const pointLight = new THREE.PointLight(config.colors.highlightColor, 0.8, 14, 2);
    pointLight.position.set(0, 0.2, 0);
    scene.add(pointLight);
    pointLightRef.current = pointLight;

    // Build Bird
    const bird = buildBird(species, config);
    scene.add(bird.birdGroup);
    bird.birdGroup.scale.setScalar(size);
    bird.birdGroup.userData = { ...(bird.birdGroup.userData || {}), pointLight };
    birdRef.current = bird;

    // Particles
    const particleSystem = createParticleSystem(config.particles);
    scene.add(particleSystem.points);
    particleSystemRef.current = particleSystem;

    // Ground reflection plane
    const planeGeom = new THREE.PlaneGeometry(30, 30);
    const planeMat = new THREE.MeshStandardMaterial({
      color: 0xD4C5B0,
      roughness: 0.95,
      metalness: 0.0,
      transparent: true,
      opacity: 0.3,
    });
    const plane = new THREE.Mesh(planeGeom, planeMat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = -4;
    plane.receiveShadow = true;
    scene.add(plane);

    // Animation engine
    const animEngine = new AnimationEngine(animationState);
    animEngineRef.current = animEngine;

    // Resize observer
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    resizeObserverRef.current = resizeObserver;

    // Animation loop
    let disposed = false;
    const animate = () => {
      if (disposed) return;
      animFrameRef.current = requestAnimationFrame(animate);

      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Check for species change
      if (speciesRef.current !== prevSpeciesRef.current) {
        const fromConfig = speciesConfigs[prevSpeciesRef.current];
        const toConfig = speciesConfigs[speciesRef.current];

        animEngine.startMorph(fromConfig, toConfig, bird);
        updateParticleColor(particleSystem, toConfig.colors.particleColor);
        pointLight.color.set(toConfig.colors.highlightColor);

        prevSpeciesRef.current = speciesRef.current;
      }

      // Update animation engine
      const result = animEngine.update(delta, elapsed, bird);

      // Update particles
      particleSystem.material.uniforms.uTime.value = elapsed;

      // Particle opacity with optional boost during ARRIVAL
      const currentOpacity = particleSystem.material.uniforms.uOpacity.value;
      const opacityLerp = 0.04;
      // During ARRIVAL, particles are more opaque (magical trail effect)
      const boostedTarget = showParticlesRef.current ? Math.min(1.0, result?.particleBoost || 1.0) : 0.0;
      particleSystem.material.uniforms.uOpacity.value += (boostedTarget - currentOpacity) * opacityLerp;

      // Point light gentle pulse
      const pulse = 0.7 + 0.3 * Math.sin(elapsed * 1.8);
      pointLight.intensity = pulse;

      // Update size
      bird.birdGroup.scale.setScalar(sizeRef.current);

      // Slow camera drift for life
      camera.position.x = Math.sin(elapsed * 0.08) * 0.3;
      camera.position.y = 0.8 + Math.sin(elapsed * 0.12) * 0.15;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      disposed = true;
      cancelAnimationFrame(animFrameRef.current);
      if (resizeObserverRef.current) resizeObserverRef.current.disconnect();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          const mat = obj.material;
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
          else mat?.dispose();
        }
        if (obj instanceof THREE.Light) {
          const light = obj as THREE.Light & { shadow?: { map?: THREE.Texture } };
          light.shadow?.map?.dispose();
        }
      });

      particleSystem.geometry.dispose();
      particleSystem.material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglError]);

  if (webglError) {
    return <WebGLFallback species={species} className={className} style={style} />;
  }

  return (
    <div
      ref={canvasWrapperRef}
      className={`relative w-full h-full overflow-hidden ${className || ''}`}
      style={{
        ...style,
      }}
    />
  );
}
