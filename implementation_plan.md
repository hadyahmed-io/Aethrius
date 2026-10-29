# Implementation Plan — Aetherius Celestial Companion Visual Overhaul

This document specifies the technical design and steps to replace the 2D canvas bird silhouettes with fully rendered, stylized 3D companion creatures in Aetherius, utilizing Three.js and custom procedural geometries, lights, particles, and real bird-inspired audio.

---

## Technical Architecture Overview

We will introduce a highly optimized, custom `Companion3D.tsx` component that runs raw WebGL/Three.js (mirroring the successful, lightweight pattern in `Hero3DScene.tsx`). This avoids React 19 dependency conflicts while allowing full control over custom low-poly geometry, bone-like flap hierarchies, and species-specific particle trails.

```mermaid
graph TD
    A["Reader.tsx / CompanionSanctum.tsx"] -->|Mounts with Species & State| B["Companion3D.tsx (Canvas & WebGL Renderer)"]
    B -->|Builds Procedural Geometry| C["createBirdModel(species)"]
    B -->|Animates flappers, tail, bobbing| D["useFrame Loop / Animation States"]
    B -->|Emits glowing embers/stars/runes| E["Particle System"]
    F["audioSFX.ts"] -->|Plays authentic audio| G["audio/raven.mp3, falcon.mp3, etc."]
    H["CompanionSpark.tsx"] -->|Uses 3D preview in Selection / Naming / Floating| B
```

---

## Proposed Changes

### Component Layer

#### [NEW] [Companion3D.tsx](file:///c:/Users/top/OneDrive/Desktop/Ai%20Story%20telling/app/src/components/Companion3D.tsx)

We will create a lightweight 3D renderer component using raw Three.js:
- **Procedural Low-Poly Meshes**: Constructed from flat-shaded (`flatShading: true`) geometry to fit the stylized dark fantasy theme (*Journey* / *Sky: Children of the Light*):
  - **Cosmic Raven**: Sleek obsidian body, hooked beak, cyan glowing eyes, long elegant wing blades.
  - **Star Falcon**: Broad chest, aggressive profile, golden yellow wings, sharp amber beak, solar yellow eyes.
  - **Ethereal Owl**: Upright stout body, wide flat face, massive pale-cyan glowing eyes, rounded wings.
  - **Ember Phoenix**: Slender ruby body, elegant crest on head, triple-layered flame-colored wings, trailing ribbon-like tail segments.
  - **Cosmic Swallow**: Tiny streamlined teal body, sharp forked scissor-tail, mint/teal wings.
- **Hierarchical Wing Animation**: Wing meshes parented to side pivot groups to simulate flexing wings during flapping:
  - Outer wing joint angle offsets by a phase shift relative to the inner joint to look organic.
- **State-Driven Flight Loops**:
  - `IDLE_FLY`: Wide, slow flaps ($\sin(\text{time} \times 3)$) with gentle vertical bobbing.
  - `HOVER`: Rapid, narrow flaps ($\sin(\text{time} \times 8)$) with body pitched slightly forward.
  - `FAST_FLY`: High-frequency sweeps, body tilted forward, wings swept back.
  - `ARRIVAL`: Smoothly interpolates the bird off-screen along a species-specific entry path:
    - *Raven*: Spirals down from above.
    - *Falcon*: Dives sharply from high-left to center.
    - *Owl*: Glides in silently from the side with slow, wide sweeps.
    - *Phoenix*: Scales up from center inside a fire particle burst.
    - *Swallow*: Darts across in a swift zig-zag.
  - `LAND`: Wings folded against body, bobbing slows down.
  - `DEPART`: Accelerates off-screen at a high pitch angle.
- **Species-Specific Particles**:
  - *Raven*: Drifting blue/violet starlight points.
  - *Falcon*: Gold/orange solar sparks trailing from wingtips.
  - *Owl*: Silver-blue runic sparks dropping downwards.
  - *Phoenix*: Warm red/orange embers rising from tail and wings.
  - *Swallow*: Teal/mint stardust trail left behind.

#### [MODIFY] [CompanionSpark.tsx](file:///c:/Users/top/OneDrive/Desktop/Ai%20Story%20telling/app/src/components/CompanionSpark.tsx)

- Remove the 2D canvas bird drawing logic.
- Import and render `<Companion3D>`:
  - Floating Reader view (bottom-right): Renders with `alpha: true` (transparent background) to blend seamlessly with the reading screen, playing `ARRIVAL` on load, then `IDLE_FLY` (speeding up or hovering based on paragraph intensity).
  - Selection Grid (Phase 3): Render a small 3D card preview for each bird so the user can see them animate in real-time.
  - Ceremony & Bonding (Phase 4 & 5): Display the selected bird in a central 3D scene, triggering the custom `ARRIVAL` explosion when named and bonded!

#### [MODIFY] [CompanionSanctum.tsx](file:///c:/Users/top/OneDrive/Desktop/Ai%20Story%20telling/app/src/pages/CompanionSanctum.tsx)

- Replace the static emoji/icon indicator inside the Companion Identity Card with a stunning, interactive `<Companion3D>` preview playing the `IDLE_FLY` animation.

---

### Audio Layer

#### [MODIFY] [audioSFX.ts](file:///c:/Users/top/OneDrive/Desktop/Ai%20Story%20telling/app/src/lib/audioSFX.ts)

- Replace the programmatic Web Audio oscillators for the 4 real bird calls with HTML5 audio playback using the downloaded MP3 assets:
  - `playRavenCall()` $\rightarrow$ Play `/audio/raven.mp3`
  - `playFalconCry()` $\rightarrow$ Play `/audio/falcon.mp3`
  - `playOwlCall()` $\rightarrow$ Play `/audio/owl.mp3`
  - `playSwallowChirp()` $\rightarrow$ Play `/audio/swallow.mp3`
- `playPhoenixSong()` will remain a beautiful, custom-synthesized magical song using ascending shimmering arpeggios, representing its mythical essence.

---

## Verification Plan

### Automated Tests
- Run `npm run build` inside `app/` to ensure clean TypeScript compilation without any type mismatches in the new Three.js rendering code.

### Manual Verification
- **Ritual Experience**: Open the app, trigger the summon ritual, verify that:
  - The 5 species card selections show actual, unique 3D birds flapping.
  - When choosing and naming, the 3D model appears in the center, plays the correct real bird sound asset, and triggers a dense particle burst during the bond seal.
- **Flight Behaviors**: Enter the Reader, check that the companion flies into view from off-screen (e.g. spiral descent for Raven, dive for Falcon), and hovers transparently in the bottom-right corner. Hover over the bird to verify that the animation speeds up to a rapid `HOVER`.
- **Sanctum Dashboard**: Navigate to the Sanctum, ensure the static emoji has been replaced with the 3D model floating above its level badge.
- **Lesser Quality Toggle**: Turn quality to "lesser" and ensure that the 3D canvases gracefully clean up and fall back to stylized flat icons.
