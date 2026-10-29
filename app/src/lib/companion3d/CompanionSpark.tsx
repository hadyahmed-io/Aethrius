import { useState, useEffect, useRef, useCallback } from 'react';
import { Companion3D } from './index';
import { AudioSFXManager } from './audioSFX';
import type { CompanionSpecies, AnimationState } from '@/types/companion';
import { speciesConfigs } from './speciesData';

// ============================================================================
// Types
// ============================================================================

export type RitualPhase =
  | 'INTRO'
  | 'SPECIES_SELECT'
  | 'NAMING'
  | 'BOND_CONFIRM'
  | 'BOND_SEALED';

export interface CompanionData {
  species: CompanionSpecies;
  name: string;
  createdAt: number;
}

interface CompanionSparkProps {
  onCompanionCreated?: (companion: CompanionData) => void;
}

// ============================================================================
// Ritual Phase Configurations
// ============================================================================

const PHASE_TITLES: Record<RitualPhase, string> = {
  INTRO: 'The Celestial Bond',
  SPECIES_SELECT: 'Choose Your Form',
  NAMING: 'Grant a Name',
  BOND_CONFIRM: 'The Eternal Pact',
  BOND_SEALED: 'Bond Complete',
};

const PHASE_SUBTITLES: Record<RitualPhase, string> = {
  INTRO: 'A sacred rite of companionship awaits.',
  SPECIES_SELECT: 'Select the celestial form of your eternal companion.',
  NAMING: 'Every soul deserves a name. Choose wisely.',
  BOND_CONFIRM: 'Once sealed, this bond can never be broken.',
  BOND_SEALED: 'The celestial bond has been forged. Your companion awakens.',
};

const SPECIES_OPTIONS: CompanionSpecies[] = [
  'COSMIC_RAVEN',
  'STAR_FALCON',
  'ETHEREAL_OWL',
  'EMBER_PHOENIX',
  'COSMIC_SWALLOW',
];

// ============================================================================
// Component
// ============================================================================

export default function CompanionSpark({ onCompanionCreated }: CompanionSparkProps) {
  // --------------------------------------------------------------------------
  // State
  // --------------------------------------------------------------------------

  // Ritual phase state
  const [phase, setPhase] = useState<RitualPhase>('INTRO');

  // Companion configuration
  const [selectedSpecies, setSelectedSpecies] = useState<CompanionSpecies>('COSMIC_RAVEN');
  const [companionName, setCompanionName] = useState('');
  const [companion, setCompanion] = useState<CompanionData | null>(null);

  // ARRIVAL ANIMATION STATE — The core of the feature
  const [isArriving, setIsArriving] = useState(false);
  const [animationState, setAnimationState] = useState<AnimationState>('HOVER');

  // UI state
  const [showFlash, setShowFlash] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Refs for timing
  const arrivalTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phaseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // --------------------------------------------------------------------------
  // Cleanup on unmount
  // --------------------------------------------------------------------------

  useEffect(() => {
    return () => {
      if (arrivalTimeoutRef.current) clearTimeout(arrivalTimeoutRef.current);
      if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
    };
  }, []);

  // --------------------------------------------------------------------------
  // Arrival Animation Sequence
  // --------------------------------------------------------------------------

  /**
   * Triggers the epic arrival animation when the ritual completes.
   * This is called at the end of Phase 5 (Bond Sealed).
   *
   * Sequence:
   * 1. Set isArriving = true → CSS container jumps to center (large)
   * 2. Set animationState = "ARRIVAL" → Three.js engine starts fast flapping
   * 3. Play species-specific bird call + swoosh sound
   * 4. Flash of light effect
   * 5. After ~3 seconds → CSS transitions to corner (small)
   * 6. Set isArriving = false, animationState = "HOVER"
   */
  const triggerArrival = useCallback((species: CompanionSpecies) => {
    // Step 1: Set arriving state — container appears at center, large size
    setIsArriving(true);
    setIsTransitioning(true);

    // Step 2: Start the 3D arrival animation (aggressive wing flapping, body pitch)
    setAnimationState('ARRIVAL');

    // Step 3: Play sounds
    // Small delay to let the browser audio context initialize
    setTimeout(() => {
      AudioSFXManager.playArrivalSwoosh();
      setTimeout(() => {
        AudioSFXManager.playSpeciesCall(species);
      }, 150);
    }, 50);

    // Step 4: Flash of light
    setShowFlash(true);
    setTimeout(() => setShowFlash(false), 400);

    // Step 5: After the arrival animation duration (~3 seconds),
    // transition the container to the corner position
    arrivalTimeoutRef.current = setTimeout(() => {
      // End arrival — container transitions to corner via CSS
      setIsArriving(false);

      // Step 6: Settle into hover animation state
      setAnimationState('HOVER');

      // Mark transition complete after CSS animation finishes
      setTimeout(() => {
        setIsTransitioning(false);
      }, 2100); // Slightly longer than CSS transition (2000ms)
    }, 3000); // 3-second arrival duration
  }, []);

  // --------------------------------------------------------------------------
  // Phase Handlers
  // --------------------------------------------------------------------------

  const advancePhase = useCallback(() => {
    const phaseOrder: RitualPhase[] = ['INTRO', 'SPECIES_SELECT', 'NAMING', 'BOND_CONFIRM', 'BOND_SEALED'];
    const currentIndex = phaseOrder.indexOf(phase);
    if (currentIndex < phaseOrder.length - 1) {
      setPhase(phaseOrder[currentIndex + 1]);
    }
  }, [phase]);

  const handleBondSeal = useCallback(() => {
    const newCompanion: CompanionData = {
      species: selectedSpecies,
      name: companionName || speciesConfigs[selectedSpecies].displayName,
      createdAt: Date.now(),
    };
    setCompanion(newCompanion);
    setPhase('BOND_SEALED');

    // Play bond seal sound
    AudioSFXManager.playBondSeal();

    // Notify parent
    onCompanionCreated?.(newCompanion);

    // TRIGGER THE ARRIVAL ANIMATION after a brief pause
    phaseTimeoutRef.current = setTimeout(() => {
      triggerArrival(selectedSpecies);
    }, 1500); // 1.5s pause after bond seal before bird flies
  }, [selectedSpecies, companionName, onCompanionCreated, triggerArrival]);

  // --------------------------------------------------------------------------
  // Render Helpers
  // --------------------------------------------------------------------------

  const currentConfig = speciesConfigs[selectedSpecies];

  // --------------------------------------------------------------------------
  // CSS Classes for the Flight Path Animation
  // --------------------------------------------------------------------------

  /**
   * The container classes dynamically switch between:
   * - ARRIVING mode: Center of screen, large (300x300), high z-index
   * - IDLE mode: Bottom-right corner, small (64x64), normal z-index
   *
   * The transition-all duration-[2000ms] creates the smooth swoop effect
   * as the bird "flies" from center to corner.
   */
  const getContainerClasses = (): string => {
    const baseClasses = 'pointer-events-auto overflow-hidden';

    if (isArriving) {
      // ARRIVING: Center of screen, large, on top of everything
      return `${baseClasses} fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] z-[100] rounded-full`;
    }

    // IDLE: Bottom-right corner, small hovering companion
    return `${baseClasses} fixed bottom-6 right-6 w-[64px] h-[64px] z-50 rounded-full transition-all duration-[2000ms] ease-in-out`;
  };

  /**
   * Inline styles for additional visual effects during arrival
   */
  const getContainerStyle = (): React.CSSProperties => {
    if (isArriving) {
      return {
        boxShadow: `0 0 80px 30px ${currentConfig.colors.particleColor}40, 0 0 120px 60px ${currentConfig.colors.highlightColor}20`,
        transition: 'all 2000ms ease-in-out',
      };
    }

    return {
      boxShadow: `0 0 20px 4px ${currentConfig.colors.particleColor}30`,
      transition: 'all 2000ms ease-in-out',
    };
  };

  // --------------------------------------------------------------------------
  // Render
  // --------------------------------------------------------------------------

  return (
    <div className="fixed inset-0 z-40">
      {/* ============================================ */}
      {/* Ritual Overlay                               */}
      {/* Shown during phases 1-5, hidden after arrival */}
      {/* ============================================ */}
      {!companion && (
        <div className="fixed inset-0 bg-[#0A0908]/95 flex flex-col items-center justify-center z-40">
          {/* Phase Title */}
          <h2
            className="text-3xl md:text-4xl mb-3 tracking-wide text-center px-4"
            style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 300, color: '#D4C5B0' }}
          >
            {PHASE_TITLES[phase]}
          </h2>

          {/* Phase Subtitle */}
          <p
            className="text-sm md:text-base mb-8 text-center max-w-md px-4"
            style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 400, color: '#9B9590' }}
          >
            {PHASE_SUBTITLES[phase]}
          </p>

          {/* ---- Phase Content ---- */}
          <div className="w-full max-w-lg px-6">
            {/* INTRO */}
            {phase === 'INTRO' && (
              <div className="flex flex-col items-center gap-6">
                <div
                  className="w-24 h-24 rounded-full flex items-center justify-center mb-4"
                  style={{
                    background: `radial-gradient(circle at 35% 35%, ${currentConfig.colors.highlightColor}, ${currentConfig.colors.baseColor})`,
                    boxShadow: `0 0 40px 10px ${currentConfig.colors.particleColor}30`,
                  }}
                >
                  <span className="text-4xl">{currentConfig.icon}</span>
                </div>
                <button
                  onClick={advancePhase}
                  className="px-8 py-3 rounded-lg transition-all duration-300 hover:scale-105 cursor-pointer"
                  style={{
                    background: `linear-gradient(135deg, ${currentConfig.colors.baseColor}, ${currentConfig.colors.highlightColor})`,
                    color: '#E8E0D8',
                    fontFamily: 'DM Sans, sans-serif',
                    fontWeight: 500,
                    letterSpacing: '2px',
                    fontSize: '12px',
                    textTransform: 'uppercase' as const,
                  }}
                >
                  Begin the Ritual
                </button>
              </div>
            )}

            {/* SPECIES SELECT */}
            {phase === 'SPECIES_SELECT' && (
              <div className="grid grid-cols-1 gap-3">
                {SPECIES_OPTIONS.map((sp) => {
                  const cfg = speciesConfigs[sp];
                  const isSelected = selectedSpecies === sp;
                  return (
                    <button
                      key={sp}
                      onClick={() => setSelectedSpecies(sp)}
                      className="flex items-center gap-4 p-4 rounded-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer text-left"
                      style={{
                        background: isSelected
                          ? `linear-gradient(135deg, ${cfg.colors.baseColor}40, ${cfg.colors.highlightColor}30)`
                          : 'rgba(212, 197, 176, 0.08)',
                        border: isSelected ? `1px solid ${cfg.colors.highlightColor}60` : '1px solid rgba(212, 197, 176, 0.15)',
                      }}
                    >
                      <span className="text-2xl">{cfg.icon}</span>
                      <div className="flex-1">
                        <p
                          className="text-sm"
                          style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 500, color: '#D4C5B0' }}
                        >
                          {cfg.displayName}
                        </p>
                        <p className="text-[10px]" style={{ color: '#9B9590' }}>
                          {cfg.theme.join(' · ')}
                        </p>
                      </div>
                      {isSelected && (
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: cfg.colors.eyeColor, boxShadow: `0 0 8px ${cfg.colors.eyeColor}` }}
                        />
                      )}
                    </button>
                  );
                })}
                <button
                  onClick={advancePhase}
                  className="mt-4 px-8 py-3 rounded-lg transition-all duration-300 hover:scale-105 cursor-pointer self-center"
                  style={{
                    background: `linear-gradient(135deg, ${currentConfig.colors.baseColor}, ${currentConfig.colors.highlightColor})`,
                    color: '#E8E0D8',
                    fontFamily: 'DM Sans, sans-serif',
                    fontWeight: 500,
                    letterSpacing: '2px',
                    fontSize: '12px',
                    textTransform: 'uppercase' as const,
                  }}
                >
                  Confirm Form
                </button>
              </div>
            )}

            {/* NAMING */}
            {phase === 'NAMING' && (
              <div className="flex flex-col items-center gap-6">
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center"
                  style={{
                    background: `radial-gradient(circle at 35% 35%, ${currentConfig.colors.highlightColor}, ${currentConfig.colors.baseColor})`,
                    boxShadow: `0 0 30px 8px ${currentConfig.colors.particleColor}30`,
                  }}
                >
                  <span className="text-3xl">{currentConfig.icon}</span>
                </div>
                <input
                  type="text"
                  value={companionName}
                  onChange={(e) => setCompanionName(e.target.value)}
                  placeholder={currentConfig.displayName}
                  className="w-full max-w-sm px-4 py-3 rounded-lg bg-transparent text-center outline-none transition-all duration-300"
                  style={{
                    border: `1px solid ${currentConfig.colors.highlightColor}40`,
                    color: '#D4C5B0',
                    fontFamily: 'Cormorant Garamond, serif',
                    fontSize: '18px',
                    fontWeight: 300,
                  }}
                  maxLength={20}
                  autoFocus
                />
                <button
                  onClick={advancePhase}
                  className="px-8 py-3 rounded-lg transition-all duration-300 hover:scale-105 cursor-pointer"
                  style={{
                    background: `linear-gradient(135deg, ${currentConfig.colors.baseColor}, ${currentConfig.colors.highlightColor})`,
                    color: '#E8E0D8',
                    fontFamily: 'DM Sans, sans-serif',
                    fontWeight: 500,
                    letterSpacing: '2px',
                    fontSize: '12px',
                    textTransform: 'uppercase' as const,
                  }}
                >
                  Continue
                </button>
              </div>
            )}

            {/* BOND CONFIRM */}
            {phase === 'BOND_CONFIRM' && (
              <div className="flex flex-col items-center gap-6">
                <div
                  className="w-28 h-28 rounded-full flex items-center justify-center mb-2"
                  style={{
                    background: `radial-gradient(circle at 35% 35%, ${currentConfig.colors.highlightColor}, ${currentConfig.colors.baseColor})`,
                    boxShadow: `0 0 50px 15px ${currentConfig.colors.particleColor}40`,
                    animation: 'companion-pulse 2s ease-in-out infinite',
                  }}
                >
                  <span className="text-5xl">{currentConfig.icon}</span>
                </div>
                <div className="text-center">
                  <p
                    className="text-xl mb-1"
                    style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 400, color: '#D4C5B0' }}
                  >
                    {companionName || currentConfig.displayName}
                  </p>
                  <p className="text-xs" style={{ color: '#9B9590' }}>
                    {currentConfig.displayName} · {currentConfig.theme.join(' · ')}
                  </p>
                </div>
                <div
                  className="w-full max-w-sm p-4 rounded-lg"
                  style={{ background: 'rgba(212, 197, 176, 0.08)', border: '1px solid rgba(212, 197, 176, 0.15)' }}
                >
                  <p className="text-xs text-center leading-relaxed" style={{ color: '#9B9590' }}>
                    This bond is eternal. Your companion will remain by your side,
                    growing in affinity and unlocking new abilities as your journey unfolds.
                  </p>
                </div>
                <button
                  onClick={handleBondSeal}
                  className="px-8 py-3 rounded-lg transition-all duration-300 hover:scale-105 cursor-pointer"
                  style={{
                    background: `linear-gradient(135deg, ${currentConfig.colors.baseColor}, ${currentConfig.colors.highlightColor})`,
                    color: '#E8E0D8',
                    fontFamily: 'DM Sans, sans-serif',
                    fontWeight: 500,
                    letterSpacing: '2px',
                    fontSize: '12px',
                    textTransform: 'uppercase' as const,
                  }}
                >
                  Seal the Bond
                </button>
              </div>
            )}

            {/* BOND SEALED — Show the ritual completion, then trigger arrival */}
            {phase === 'BOND_SEALED' && !isArriving && (
              <div className="flex flex-col items-center gap-4 animate-pulse">
                <p className="text-sm" style={{ color: '#9B9590' }}>
                  The bond is sealed...
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* Flash of Light Effect                        */}
      {/* White flash that fades when bird spawns      */}
      {/* ============================================ */}
      {showFlash && (
        <div
          className="fixed inset-0 z-[200] pointer-events-none"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${currentConfig.colors.highlightColor}60, transparent 70%)`,
            animation: 'flash-fade 0.4s ease-out forwards',
          }}
        />
      )}

      {/* ============================================ */}
      {/* 3D Companion Container                       */}
      {/* The heart of the arrival animation           */}
      {/* ============================================ */}
      {companion && (
        <div className={getContainerClasses()} style={getContainerStyle()}>
          <Companion3D
            species={companion.species}
            animationState={animationState}
            size={isArriving ? 1.2 : 0.6}
            showParticles={true}
          />
        </div>
      )}

      {/* ============================================ */}
      {/* Hover Info (shown when companion is idle)    */}
      {/* ============================================ */}
      {companion && !isArriving && !isTransitioning && (
        <div
          className="fixed bottom-6 right-20 z-50 pointer-events-none"
          style={{
            animation: 'fade-in 0.5s ease-out',
          }}
        >
          <p
            className="text-[10px] uppercase tracking-[2px]"
            style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 500, color: '#9B9590' }}
          >
            {companion.name}
          </p>
          <p className="text-[9px]" style={{ color: '#6B6560' }}>
            {speciesConfigs[companion.species].displayName}
          </p>
        </div>
      )}

      {/* ============================================ */}
      {/* CSS Animations                               */}
      {/* ============================================ */}
      <style>{`
        @keyframes flash-fade {
          0% { opacity: 1; }
          50% { opacity: 0.8; }
          100% { opacity: 0; }
        }

        @keyframes companion-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }

        @keyframes companion-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }

        @keyframes fade-in {
          from { opacity: 0; transform: translateX(10px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
