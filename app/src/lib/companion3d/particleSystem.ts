import * as THREE from 'three';
import type { ParticlePreset } from '@/types/companion';

const PARTICLE_COUNT = 250;

const particleVertexShader = `
  attribute float aOrbitSpeed;
  attribute float aOrbitRadius;
  attribute vec3 aOrbitAxis;
  attribute vec3 aDrift;
  attribute float aPhase;
  attribute float aSize;
  attribute float aAmplitude;
  attribute float aFrequency;
  attribute float aBrightness;
  attribute float aHueShift;

  uniform float uTime;
  uniform float uOpacity;

  varying float vAlpha;
  varying float vBrightness;
  varying float vHueShift;
  varying float vDistFromCenter;

  vec3 rotateAroundAxis(vec3 v, vec3 axis, float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
  }

  void main() {
    float time = uTime;

    float angle = aOrbitSpeed * time;
    vec3 orbited = rotateAroundAxis(position, normalize(aOrbitAxis), angle);
    orbited = normalize(orbited) * aOrbitRadius;
    vec3 drifted = orbited + aDrift * time;
    drifted.y += sin(time * aFrequency + aPhase) * aAmplitude;

    vec4 mvPosition = modelViewMatrix * vec4(drifted, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float pulse = 1.0 + 0.4 * sin(time * 2.5 + aPhase);
    gl_PointSize = aSize * pulse * (250.0 / -mvPosition.z);

    float dist = length(drifted) / (aOrbitRadius + 0.01);
    vAlpha = uOpacity * (1.0 - smoothstep(0.4, 1.4, dist));
    vBrightness = aBrightness;
    vHueShift = aHueShift;
    vDistFromCenter = dist;
  }
`;

const particleFragmentShader = `
  uniform vec3 uColor;
  uniform float uTime;

  varying float vAlpha;
  varying float vBrightness;
  varying float vHueShift;
  varying float vDistFromCenter;

  vec3 hueShift(vec3 color, float hue) {
    float cosA = cos(hue);
    float sinA = sin(hue);
    vec3 k = vec3(0.299, 0.587, 0.114);
    vec3 c = vec3(
      cosA + k.r * (1.0 - cosA),
      k.g * (1.0 - cosA) - k.b * sinA,
      k.b * (1.0 - cosA) + k.g * sinA
    );
    return vec3(
      dot(color, vec3(c.r, c.g, c.b)),
      dot(color, vec3(c.b, c.r, c.g)),
      dot(color, vec3(c.g, c.b, c.r))
    );
  }

  void main() {
    vec2 coord = gl_PointCoord - vec2(0.5);
    float dist = length(coord);

    // Soft glow with brighter center
    float core = 1.0 - smoothstep(0.0, 0.25, dist);
    float glow = 1.0 - smoothstep(0.1, 0.5, dist);
    float alpha = core * 0.9 + glow * 0.3;

    // Subtle color variation per particle
    vec3 color = uColor * (0.85 + 0.15 * sin(uTime * 0.3 + vHueShift));
    color = hueShift(color, vHueShift * 0.3);

    // Center brightness boost
    color *= vBrightness * (1.2 - vDistFromCenter * 0.3);

    gl_FragColor = vec4(color, alpha * vAlpha);
  }
`;

export interface ParticleSystem {
  points: THREE.Points;
  material: THREE.ShaderMaterial;
  geometry: THREE.BufferGeometry;
}

export function createParticleSystem(preset: ParticlePreset): ParticleSystem {
  const geometry = new THREE.BufferGeometry();

  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const orbitSpeeds = new Float32Array(PARTICLE_COUNT);
  const orbitRadii = new Float32Array(PARTICLE_COUNT);
  const orbitAxes = new Float32Array(PARTICLE_COUNT * 3);
  const drifts = new Float32Array(PARTICLE_COUNT * 3);
  const phases = new Float32Array(PARTICLE_COUNT);
  const sizes = new Float32Array(PARTICLE_COUNT);
  const amplitudes = new Float32Array(PARTICLE_COUNT);
  const frequencies = new Float32Array(PARTICLE_COUNT);
  const brightnesses = new Float32Array(PARTICLE_COUNT);
  const hueShifts = new Float32Array(PARTICLE_COUNT);

  const color = new THREE.Color(preset.color);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;

    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i3] = Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = Math.sin(phi) * Math.sin(theta);
    positions[i3 + 2] = Math.cos(phi);

    orbitSpeeds[i] = (preset.orbitSpeed * 0.3) + Math.random() * preset.orbitSpeed * 0.7;
    orbitRadii[i] = 2.5 + Math.random() * 6.0;

    const axTheta = Math.random() * Math.PI * 2;
    const axPhi = Math.acos(0.2 + Math.random() * 0.8);
    orbitAxes[i3] = Math.sin(axPhi) * Math.cos(axTheta);
    orbitAxes[i3 + 1] = Math.cos(axPhi);
    orbitAxes[i3 + 2] = Math.sin(axPhi) * Math.sin(axTheta);

    drifts[i3] = (Math.random() - 0.5) * preset.driftSpeed;
    drifts[i3 + 1] = (Math.random() - 0.5) * preset.driftSpeed;
    drifts[i3 + 2] = (Math.random() - 0.5) * preset.driftSpeed;

    phases[i] = Math.random() * Math.PI * 2;
    sizes[i] = preset.size * (0.5 + Math.random() * 1.0);
    amplitudes[i] = 0.15 + Math.random() * 0.35;
    frequencies[i] = 0.4 + Math.random() * 1.2;
    brightnesses[i] = preset.brightness * (0.6 + Math.random() * 0.4);
    hueShifts[i] = (Math.random() - 0.5) * 2.0;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aOrbitSpeed', new THREE.BufferAttribute(orbitSpeeds, 1));
  geometry.setAttribute('aOrbitRadius', new THREE.BufferAttribute(orbitRadii, 1));
  geometry.setAttribute('aOrbitAxis', new THREE.BufferAttribute(orbitAxes, 3));
  geometry.setAttribute('aDrift', new THREE.BufferAttribute(drifts, 3));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aAmplitude', new THREE.BufferAttribute(amplitudes, 1));
  geometry.setAttribute('aFrequency', new THREE.BufferAttribute(frequencies, 1));
  geometry.setAttribute('aBrightness', new THREE.BufferAttribute(brightnesses, 1));
  geometry.setAttribute('aHueShift', new THREE.BufferAttribute(hueShifts, 1));

  const material = new THREE.ShaderMaterial({
    vertexShader: particleVertexShader,
    fragmentShader: particleFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: color },
      uOpacity: { value: 1.0 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  return { points, material, geometry };
}

export function updateParticleColor(system: ParticleSystem, color: string): void {
  system.material.uniforms.uColor.value = new THREE.Color(color);
}
