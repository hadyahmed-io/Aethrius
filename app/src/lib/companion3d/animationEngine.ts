import * as THREE from 'three';
import type { AnimationState as AnimStateType, SpeciesConfig } from '@/types/companion';
import type { BirdHierarchy } from './birdBuilder';

// Lerp helper
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpColor(c1: THREE.Color, c2: THREE.Color, t: number): void {
  c1.r = lerp(c1.r, c2.r, t);
  c1.g = lerp(c1.g, c2.g, t);
  c1.b = lerp(c1.b, c2.b, t);
}

// Ease in-out cubic
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export interface AnimationParams {
  wingFlapAngle: number;
  wingFlapSpeed: number;
  wingFoldAngle: number;
  bobAmplitude: number;
  bobSpeed: number;
  bodyPitch: number;
  bodyRoll: number;
  lightIntensity: number;
  birdY: number;
  birdX: number;
  birdZ: number;
  birdRotY: number;
  headTurnY: number;
  headTurnX: number;
}

const DEFAULT_PARAMS: AnimationParams = {
  wingFlapAngle: 25,
  wingFlapSpeed: 3.0,
  wingFoldAngle: 0,
  bobAmplitude: 0.15,
  bobSpeed: 1.5,
  bodyPitch: 5,
  bodyRoll: 0,
  lightIntensity: 0.6,
  birdY: 0,
  birdX: 0,
  birdZ: 0,
  birdRotY: 0,
  headTurnY: 0,
  headTurnX: 0,
};

const STATE_PARAMS: Record<AnimStateType, Partial<AnimationParams>> = {
  IDLE_FLY: {
    wingFlapAngle: 25,
    wingFlapSpeed: 3.0,
    wingFoldAngle: 0,
    bobAmplitude: 0.15,
    bobSpeed: 1.5,
    bodyPitch: 5,
    bodyRoll: 0,
    lightIntensity: 0.6,
  },
  HOVER: {
    wingFlapAngle: 8,
    wingFlapSpeed: 4.5,
    wingFoldAngle: 10,
    bobAmplitude: 0.05,
    bobSpeed: 2.0,
    bodyPitch: 0,
    bodyRoll: 0,
    lightIntensity: 0.7,
  },
  FAST_FLY: {
    wingFlapAngle: 35,
    wingFlapSpeed: 5.0,
    wingFoldAngle: 0,
    bobAmplitude: 0.08,
    bobSpeed: 3.0,
    bodyPitch: 15,
    bodyRoll: 0,
    lightIntensity: 0.8,
  },
  // ============================================================================
  // ARRIVAL STATE — Aggressive flight from ritual circle to corner
  // ============================================================================
  // During arrival, the bird exhibits:
  // - Fast, aggressive wing flapping (sin(elapsed * 15))
  // - Forward body pitch (diving / swooping posture)
  // - Increased light intensity (flash of light on spawn)
  // - The CSS container handles the actual screen-position transition
  // ============================================================================
  ARRIVAL: {
    wingFlapAngle: 45,       // Wide, dramatic flapping
    wingFlapSpeed: 12.0,     // Very fast — ~4x normal (near the sin(elapsed * 15) range)
    wingFoldAngle: 0,        // Wings fully extended during flight
    bobAmplitude: 0.05,      // Minimal bob — the bird is "in transit"
    bobSpeed: 5.0,           // Rapid micro-oscillations for flight feel
    bodyPitch: 35,           // Pitched FORWARD — diving/swooping posture
    bodyRoll: 0,
    lightIntensity: 2.5,     // Bright flash of light on spawn
  },
  LAND: {
    wingFlapAngle: 8,
    wingFlapSpeed: 1.5,
    wingFoldAngle: 5,
    bobAmplitude: 0.03,
    bobSpeed: 0.5,
    bodyPitch: 10,
    bodyRoll: 0,
    lightIntensity: 0.5,
  },
  DEPART: {
    wingFlapAngle: 30,
    wingFlapSpeed: 4.0,
    wingFoldAngle: 0,
    bobAmplitude: 0.1,
    bobSpeed: 2.0,
    bodyPitch: 12,
    bodyRoll: 0,
    lightIntensity: 0.9,
  },
};

// ARRIVAL phase timing — total ~3 seconds matching the CSS transition
const ARRIVAL_BURST_DURATION = 0.4;     // Flash of light at spawn
const ARRIVAL_DIVE_DURATION = 1.8;      // Aggressive dive with fast flapping
const ARRIVAL_SETTLE_DURATION = 0.8;    // Settle into hover
const ARRIVAL_TOTAL = ARRIVAL_BURST_DURATION + ARRIVAL_DIVE_DURATION + ARRIVAL_SETTLE_DURATION;

export interface EngineState {
  current: AnimStateType;
  timer: number;
  phaseTimer: number;
  currentParams: AnimationParams;
  targetParams: AnimationParams;
  arrivalPhase: 'burst' | 'dive' | 'settle' | 'done';
  isTransitioning: boolean;
  arrivalProgress: number;  // 0-1 normalized progress for external consumption
}

function makeEngineState(initialState: AnimStateType): EngineState {
  return {
    current: initialState,
    timer: 0,
    phaseTimer: 0,
    currentParams: { ...DEFAULT_PARAMS },
    targetParams: { ...DEFAULT_PARAMS, ...STATE_PARAMS[initialState] },
    arrivalPhase: 'done',
    isTransitioning: false,
    arrivalProgress: 0,
  };
}

export interface MorphState {
  active: boolean;
  timer: number;
  duration: number;
  fromScale: THREE.Vector3;
  toScale: THREE.Vector3;
  fromBaseColor: THREE.Color;
  toBaseColor: THREE.Color;
  fromHighlightColor: THREE.Color;
  toHighlightColor: THREE.Color;
  fromEyeColor: THREE.Color;
  toEyeColor: THREE.Color;
  fromParticleColor: THREE.Color;
  toParticleColor: THREE.Color;
  detailFadeOut: number;
  detailFadeIn: number;
  eyeIntensitySpike: number;
}

function makeMorphState(): MorphState {
  return {
    active: false,
    timer: 0,
    duration: 1.0,
    fromScale: new THREE.Vector3(1, 1, 1),
    toScale: new THREE.Vector3(1, 1, 1),
    fromBaseColor: new THREE.Color(),
    toBaseColor: new THREE.Color(),
    fromHighlightColor: new THREE.Color(),
    toHighlightColor: new THREE.Color(),
    fromEyeColor: new THREE.Color(),
    toEyeColor: new THREE.Color(),
    fromParticleColor: new THREE.Color(),
    toParticleColor: new THREE.Color(),
    detailFadeOut: 0,
    detailFadeIn: 0,
    eyeIntensitySpike: 0,
  };
}

export class AnimationEngine {
  private state = makeEngineState('HOVER');
  private morph = makeMorphState();
  private currentFlapPhase = 0;
  private lightPulsePhase = 0;
  private headScanPhase = 0;
  private hoverDriftPhase = 0;

  constructor(initialState: AnimStateType = 'HOVER') {
    this.state.current = initialState;
    this.state.targetParams = { ...DEFAULT_PARAMS, ...STATE_PARAMS[initialState] };
  }

  getState() {
    return this.state;
  }

  getMorph() {
    return this.morph;
  }

  // Get arrival progress (0-1) for external systems (e.g., CSS transition sync)
  getArrivalProgress(): number {
    if (this.state.current !== 'ARRIVAL') return this.state.arrivalPhase === 'done' ? 1 : 0;
    return this.state.arrivalProgress;
  }

  setAnimationState(newState: AnimStateType) {
    if (this.state.current === newState) return;
    this.state.current = newState;
    this.state.timer = 0;
    this.state.phaseTimer = 0;
    this.state.isTransitioning = true;

    // Set target params from state definition
    const stateParams = STATE_PARAMS[newState] || {};
    this.state.targetParams = { ...DEFAULT_PARAMS, ...stateParams };

    // Initialize phase-specific state
    if (newState === 'ARRIVAL') {
      this.state.arrivalPhase = 'burst';
      this.state.arrivalProgress = 0;
      // Bird starts at center (origin), the CSS container handles the screen movement
      this.state.currentParams.birdX = 0;
      this.state.currentParams.birdY = 0;
      this.state.currentParams.birdZ = 0;
    }
  }

  startMorph(
    _fromConfig: SpeciesConfig,
    toConfig: SpeciesConfig,
    bird: BirdHierarchy
  ) {
    this.morph.active = true;
    this.morph.timer = 0;
    this.morph.duration = 1.0;

    this.morph.fromScale.set(
      bird.bodyMesh.scale.x,
      bird.bodyMesh.scale.y,
      bird.bodyMesh.scale.z
    );
    this.morph.toScale.set(...toConfig.geometry.bodyScale);

    this.morph.fromBaseColor.copy(bird.bodyMaterial.color);
    this.morph.toBaseColor.set(toConfig.colors.baseColor);

    this.morph.fromHighlightColor.copy(bird.bodyMaterial.emissive);
    this.morph.toHighlightColor.set(toConfig.colors.highlightColor);

    this.morph.fromEyeColor.copy(bird.eyeMaterial.emissive);
    this.morph.toEyeColor.set(toConfig.colors.eyeColor);

    this.morph.fromParticleColor.set(this.morph.fromHighlightColor);
    this.morph.toParticleColor.set(toConfig.colors.particleColor);

    this.morph.detailFadeOut = 0;
    this.morph.detailFadeIn = 0;
    this.morph.eyeIntensitySpike = 2.0;
  }

  update(delta: number, elapsed: number, bird: BirdHierarchy) {
    // Update timer
    this.state.timer += delta;
    this.state.phaseTimer += delta;

    // ============================================================================
    // WING FLAPPING ENGINE
    // ============================================================================
    // During ARRIVAL: use an AGGRESSIVE, FAST flapping motion
    // sin(elapsed * 15) creates rapid oscillations for a "fast flight" look
    // ============================================================================
    let flapMultiplier: number;
    if (this.state.current === 'ARRIVAL') {
      // Aggressive flapping: sin(elapsed * 15) with high amplitude
      // This creates the visual of the bird straining its wings during the swoop
      const arrivalFlapSpeed = 15.0; // The user's requested sin(elapsed * 15)
      this.currentFlapPhase += delta * arrivalFlapSpeed * Math.PI * 2;
      flapMultiplier = 1.2; // 20% extra angle during arrival
    } else {
      // Normal flapping based on current params
      this.currentFlapPhase += delta * this.state.currentParams.wingFlapSpeed * Math.PI * 2;
      flapMultiplier = 1.0;
    }

    this.lightPulsePhase += delta * 2.0;
    this.headScanPhase += delta;
    this.hoverDriftPhase += delta * 0.5;

    // Lerp current params toward targets
    const lerpFactor = 0.08;
    const cp = this.state.currentParams;
    const tp = this.state.targetParams;

    cp.wingFlapAngle = lerp(cp.wingFlapAngle, tp.wingFlapAngle, lerpFactor);
    cp.wingFlapSpeed = lerp(cp.wingFlapSpeed, tp.wingFlapSpeed, lerpFactor);
    cp.wingFoldAngle = lerp(cp.wingFoldAngle, tp.wingFoldAngle, lerpFactor);
    cp.bobAmplitude = lerp(cp.bobAmplitude, tp.bobAmplitude, lerpFactor);
    cp.bobSpeed = lerp(cp.bobSpeed, tp.bobSpeed, lerpFactor);
    cp.bodyPitch = lerp(cp.bodyPitch, tp.bodyPitch, lerpFactor);
    cp.bodyRoll = lerp(cp.bodyRoll, tp.bodyRoll, lerpFactor);
    cp.lightIntensity = lerp(cp.lightIntensity, tp.lightIntensity, lerpFactor);

    // Handle special states
    if (this.state.current === 'ARRIVAL') {
      this.updateArrival(elapsed, bird);
    } else {
      // Normal states - apply bobbing and head scanning
      this.applyNormalAnimations(elapsed);
    }

    // Apply wing flapping
    const wingAngle = (cp.wingFlapAngle * flapMultiplier) * Math.sin(this.currentFlapPhase);
    bird.leftWingPivot.rotation.z = Math.max(-0.5, wingAngle * Math.PI / 180);
    bird.rightWingPivot.rotation.z = Math.min(0.5, -wingAngle * Math.PI / 180);

    // Wing folding
    const foldRad = cp.wingFoldAngle * Math.PI / 180;
    bird.leftWingMeshWrapper.rotation.y = -foldRad;
    bird.rightWingPivotWrapper.rotation.y = foldRad;

    // Apply body pitch
    bird.bodyPivot.rotation.x = cp.bodyPitch * Math.PI / 180;
    bird.bodyPivot.rotation.z = cp.bodyRoll * Math.PI / 180;

    // Apply bird position
    bird.birdGroup.position.set(cp.birdX, cp.birdY, cp.birdZ);
    bird.birdGroup.rotation.y = cp.birdRotY * Math.PI / 180;

    // Apply head rotation
    bird.headPivot.rotation.y = cp.headTurnY * Math.PI / 180;
    bird.headPivot.rotation.x = cp.headTurnX * Math.PI / 180;

    // Apply light intensity (with pulsing)
    const pulse = 0.6 + 0.2 * Math.sin(this.lightPulsePhase);
    const pl = bird.birdGroup.userData?.pointLight as THREE.PointLight | undefined;
    if (pl) {
      // During ARRIVAL burst phase, add an extra intensity spike
      if (this.state.current === 'ARRIVAL' && this.state.arrivalPhase === 'burst') {
        const burstProgress = this.state.timer / ARRIVAL_BURST_DURATION;
        const burstIntensity = 4.0 * (1 - burstProgress); // Flash then fade
        pl.intensity = cp.lightIntensity * pulse + burstIntensity;
      } else {
        pl.intensity = cp.lightIntensity * pulse;
      }
    }

    // Update morph
    if (this.morph.active) {
      this.updateMorph(delta, bird);
    }

    return {
      wingAngle,
      lightPulse: pulse,
      // During ARRIVAL, signal that particles should be more intense
      particleBoost: this.state.current === 'ARRIVAL' && this.state.arrivalPhase !== 'settle' ? 2.0 : 1.0,
    };
  }

  private applyNormalAnimations(elapsed: number) {
    const cp = this.state.currentParams;

    // Body bobbing
    const bobOffset = cp.bobAmplitude * Math.sin(elapsed * cp.bobSpeed * Math.PI * 2);

    // Only apply bob if not in ARRIVAL (it controls Y directly)
    if (this.state.current !== 'ARRIVAL') {
      cp.birdY = bobOffset;
    }

    // Head scanning (slow sine waves)
    cp.headTurnY = Math.sin(this.headScanPhase * 0.4) * 15;
    cp.headTurnX = Math.sin(this.headScanPhase * 0.6 + 1) * 8;

    // Hover micro-drift
    if (this.state.current === 'HOVER') {
      cp.birdX = Math.sin(this.hoverDriftPhase * 0.7) * 0.1;
      cp.birdZ = Math.cos(this.hoverDriftPhase * 0.5) * 0.08;
      cp.bodyRoll = Math.sin(this.hoverDriftPhase * 0.3) * 1;
    }
  }

  // ============================================================================
  // ARRIVAL ANIMATION SYSTEM
  // ============================================================================
  // Three-phase arrival animation synchronized with the CSS container flight:
  //
  // Phase 1 — BURST (0.4s): Flash of light, bird spawns at center
  // Phase 2 — DIVE (1.8s): Aggressive fast flight with sin(elapsed * 15) wings
  //          Body pitches forward to simulate diving/swooping
  // Phase 3 — SETTLE (0.8s): Gradual transition to hover parameters
  //
  // Total: ~3.0 seconds (matches the CSS transition-all duration-[2000ms] + delay)
  // ============================================================================
  private updateArrival(_elapsed: number, _bird: BirdHierarchy) {
    const cp = this.state.currentParams;
    const t = this.state.timer;

    if (t < ARRIVAL_BURST_DURATION) {
      // ========================================================================
      // PHASE 1: BURST — Flash of light at spawn
      // ========================================================================
      this.state.arrivalPhase = 'burst';
      const progress = t / ARRIVAL_BURST_DURATION;
      this.state.arrivalProgress = progress * (ARRIVAL_BURST_DURATION / ARRIVAL_TOTAL);

      // Bird is at center, initially "unfolding"
      cp.birdY = -0.2 * (1 - progress); // Slight rise from below
      cp.birdX = 0;
      cp.birdZ = 0;

      // Start with body angled up, then quickly pitch forward for dive
      cp.bodyPitch = lerp(-10, 35, easeInOutCubic(progress));

      // Head looks forward with determination
      cp.headTurnY = 0;
      cp.headTurnX = -10;

      // Wings start folded, quickly extend
      this.state.targetParams.wingFoldAngle = 15 * (1 - progress);

    } else if (t < ARRIVAL_BURST_DURATION + ARRIVAL_DIVE_DURATION) {
      // ========================================================================
      // PHASE 2: DIVE — Aggressive fast flight
      // ========================================================================
      this.state.arrivalPhase = 'dive';
      const diveT = (t - ARRIVAL_BURST_DURATION) / ARRIVAL_DIVE_DURATION;
      const progress = easeInOutCubic(diveT);
      this.state.arrivalProgress = (ARRIVAL_BURST_DURATION + diveT * ARRIVAL_DIVE_DURATION) / ARRIVAL_TOTAL;

      // Forward pitch for diving/swooping posture
      // 35 degrees pitched forward — the bird is "diving" toward its corner
      cp.bodyPitch = 35 + Math.sin(diveT * Math.PI * 3) * 5; // Subtle oscillation

      // Body roll for banking feel
      cp.bodyRoll = Math.sin(diveT * Math.PI * 2) * 3;

      // Slight forward movement in 3D space (the CSS handles the main translation)
      cp.birdX = progress * 0.5;
      cp.birdY = Math.sin(diveT * Math.PI) * 0.3; // Gentle arc
      cp.birdZ = progress * 0.3;

      // Face forward (toward the corner direction)
      cp.birdRotY = -progress * 15;

      // Head forward, focused
      cp.headTurnY = progress * 5;
      cp.headTurnX = -8;

      // AGGRESSIVE wing parameters — these feed into sin(elapsed * 15) flapping
      // The wings are fully extended with maximum speed and angle
      this.state.targetParams.wingFlapAngle = 45 + diveT * 10; // Increasing intensity
      this.state.targetParams.wingFlapSpeed = 12.0; // Very fast
      this.state.targetParams.wingFoldAngle = 0; // Fully extended

    } else if (t < ARRIVAL_TOTAL) {
      // ========================================================================
      // PHASE 3: SETTLE — Transition to hover
      // ========================================================================
      this.state.arrivalPhase = 'settle';
      const settleT = (t - ARRIVAL_BURST_DURATION - ARRIVAL_DIVE_DURATION) / ARRIVAL_SETTLE_DURATION;
      const progress = easeInOutCubic(settleT);
      this.state.arrivalProgress = (ARRIVAL_BURST_DURATION + ARRIVAL_DIVE_DURATION + settleT * ARRIVAL_SETTLE_DURATION) / ARRIVAL_TOTAL;

      // Gradually transition to hover parameters
      const hoverParams = STATE_PARAMS.HOVER;

      // Pitch recovers from dive to hover
      cp.bodyPitch = lerp(35, hoverParams.bodyPitch || 0, progress);
      cp.bodyRoll = lerp(0, hoverParams.bodyRoll || 0, progress);

      // Position settles
      cp.birdX = lerp(0.5, 0, progress);
      cp.birdY = lerp(0.3, 0, progress);
      cp.birdZ = lerp(0.3, 0, progress);
      cp.birdRotY = lerp(-15, 0, progress);

      // Head returns to neutral
      cp.headTurnY = lerp(5, 0, progress);
      cp.headTurnX = lerp(-8, 0, progress);

      // Wing params transition to hover
      this.state.targetParams.wingFlapAngle = lerp(55, hoverParams.wingFlapAngle || 8, progress);
      this.state.targetParams.wingFlapSpeed = lerp(12.0, hoverParams.wingFlapSpeed || 4.5, progress);
      this.state.targetParams.wingFoldAngle = lerp(0, hoverParams.wingFoldAngle || 10, progress);
      this.state.targetParams.bobAmplitude = lerp(0.05, hoverParams.bobAmplitude || 0.05, progress);
      this.state.targetParams.bobSpeed = lerp(5.0, hoverParams.bobSpeed || 2.0, progress);
      this.state.targetParams.lightIntensity = lerp(2.5, hoverParams.lightIntensity || 0.7, progress);

    } else {
      // Done — arrival complete
      this.state.arrivalPhase = 'done';
      this.state.arrivalProgress = 1;
      cp.birdX = 0;
      cp.birdY = 0;
      cp.birdZ = 0;
      cp.birdRotY = 0;
      cp.headTurnY = 0;
      cp.headTurnX = 0;
    }
  }

  private updateMorph(delta: number, bird: BirdHierarchy) {
    this.morph.timer += delta;
    const t = Math.min(1, this.morph.timer / this.morph.duration);
    const eased = easeInOutCubic(t);

    // Scale
    bird.bodyMesh.scale.lerpVectors(this.morph.fromScale, this.morph.toScale, eased);

    // Colors
    lerpColor(bird.bodyMaterial.color, this.morph.toBaseColor, 0.05);
    lerpColor(bird.bodyMaterial.emissive, this.morph.toHighlightColor, 0.05);
    lerpColor(bird.eyeMaterial.emissive, this.morph.toEyeColor, 0.05);

    // Wing/tail colors
    lerpColor(bird.wingMaterial.color, this.morph.toBaseColor.clone().lerp(this.morph.toHighlightColor, 0.3), 0.05);
    lerpColor(bird.tailMaterial.color, this.morph.toBaseColor.clone().lerp(this.morph.toHighlightColor, 0.5), 0.05);

    // Eye intensity spike
    this.morph.eyeIntensitySpike = lerp(this.morph.eyeIntensitySpike, 1.5, 0.08);
    bird.eyeMaterial.emissiveIntensity = this.morph.eyeIntensitySpike;

    // Detail fade
    if (t < 0.4) {
      this.morph.detailFadeOut = t / 0.4;
      bird.speciesDetails.scale.setScalar(1 - easeInOutCubic(this.morph.detailFadeOut));
    } else if (t < 0.7) {
      this.morph.detailFadeOut = 1;
      bird.speciesDetails.scale.setScalar(0);
    }

    if (t > 0.3 && t < 0.7) {
      this.morph.detailFadeIn = (t - 0.3) / 0.4;
      bird.speciesDetails.scale.setScalar(easeInOutCubic(this.morph.detailFadeIn));
    } else if (t >= 0.7) {
      this.morph.detailFadeIn = 1;
      bird.speciesDetails.scale.setScalar(1);
    }

    if (t >= 1) {
      this.morph.active = false;
      bird.eyeMaterial.emissiveIntensity = 1.5;
    }
  }
}
