export type CompanionSpecies =
  | 'COSMIC_RAVEN'
  | 'STAR_FALCON'
  | 'ETHEREAL_OWL'
  | 'EMBER_PHOENIX'
  | 'COSMIC_SWALLOW';

export type AnimationState =
  | 'IDLE_FLY'
  | 'HOVER'
  | 'FAST_FLY'
  | 'ARRIVAL'
  | 'LAND'
  | 'DEPART';

export interface ParticlePreset {
  color: string;
  size: number;
  driftSpeed: number;
  orbitSpeed: number;
  brightness: number;
  shape: string;
}

export interface FlightConfig {
  flapSpeed: number;
  flapAngle: number;
  bobAmplitude: number;
  bobSpeed: number;
  hoverDrift: number;
}

export interface GeometryConfig {
  bodyScale: [number, number, number];
  headScale: [number, number, number];
  headPosition: [number, number, number];
  beakLength: number;
  beakCurvature: number;
  beakThickness: number;
  wingSpan: number;
  tailLength: number;
  tailShape: string;
  eyeSize: number;
}

export interface SpeciesColors {
  baseColor: string;
  highlightColor: string;
  eyeColor: string;
  particleColor: string;
}

export interface SpeciesConfig {
  displayName: string;
  theme: string[];
  colors: SpeciesColors;
  geometry: GeometryConfig;
  flight: FlightConfig;
  particles: ParticlePreset;
  icon: string;
}

export interface Companion3DProps {
  species: CompanionSpecies;
  animationState?: AnimationState;
  size?: number;
  showParticles?: boolean;
  className?: string;
  style?: React.CSSProperties;
}
