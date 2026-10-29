# Tech Spec — The Infinite AI Universe Engine

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| three | ^0.170 | WebGL particle systems (hero storm, footer ascent, cursor trail) |
| gsap | ^3.12 | Core animation engine, ScrollTrigger for scroll-driven animations |
| lenis | ^1.1 | Smooth scroll interpolation |
| lucide-react | ^0.460 | Icon library |
| react | ^19 | UI framework |
| react-dom | ^19 | DOM rendering |
| typescript | ~5.6 | Type safety |
| vite | ^6 | Build tool |
| tailwindcss | ^3.4 | Styling |
| @tailwindcss/typography | ^0.5 | Typography plugin |

## Component Inventory

### shadcn/ui

No shadcn/ui components needed. The design is entirely custom dark-fantasy UI with bespoke styling (arcane buttons, feature cards, pricing tiers). All components are custom-built with Tailwind.

### Custom Components

| Component | Source | Reuse |
|-----------|--------|-------|
| NavigationHeader | Custom | Global — fixed on all sections |
| SacredSectionHeader | Custom | Reused in 8 sections (Philosophy, Immersion, Features, Genres, AIVision, Narrator, Worlds, Pricing) |
| ArcaneButton | Custom | Primary + Secondary variants, reused across Hero, Immersion, Worlds, Pricing, Footer CTA |
| FeatureCard | Custom | 7 instances in Features section |
| ImmersionCard | Custom | 3 instances in Immersion section |
| GenreCard | Custom | 12 instances in Genres section |
| NarratorCard | Custom | 7 instances in Narrator section |
| WorldCard | Custom | 6 instances in Worlds section |
| PricingTierCard | Custom | 3 instances in Pricing section |
| OrbitalCarousel | Custom | 1 instance in Showcase section |
| AIVisionCanvas | Custom | 1 instance in AIVision section |
| ParticleSystem | Custom (Three.js) | 3 modes: Hero, Footer, Cursor — shared canvas with mode switching |
| LoadingScreen | Custom | 1 instance on page load |
| ScrollIndicator | Custom | 1 instance in Hero |
| FooterNavGrid | Custom | 1 instance in Footer |

### Hooks

| Hook | Purpose |
|------|---------|
| useParticleSystem | Manages Three.js scene lifecycle, particle mode switching, RAF loop |
| useScrollTrigger | GSAP ScrollTrigger setup with cleanup |
| useLenis | Lenis smooth scroll initialization |
| useCursorPosition | Global cursor tracking for particle reaction and cursor trail |

## Animation Implementation

| Animation | Library | Approach | Complexity |
|-----------|---------|----------|------------|
| Hero Particle Storm (1500 particles) | Three.js raw | BufferGeometry + ShaderMaterial + custom GLSL vertex/fragment shaders, per-particle lifecycle | **High** 🔒 |
| Footer Ethereal Ascent (250 particles) | Three.js raw | Same system as hero, different animation mode | **High** 🔒 |
| Cursor Trail (30 particles) | Three.js raw | Same system, ring buffer for particle pooling | **High** 🔒 |
| Orbital Realm Carousel | CSS 3D transforms | Three nested rings with rotateX/Y/Z keyframes, translateZ positioning, perspective container | **High** 🔒 |
| AIVision Canvas Generation | GSAP ScrollTrigger (scrub) | 5-phase scroll-scrubbed sequence: blank → sketch → color → detail → magic. SVG stroke draw + opacity transitions | **High** 🔒 |
| Scroll-Driven Parallax System | GSAP ScrollTrigger | 3-layer parallax per section (bg 0.2x, content 1x, fg 1.3x), scrub: true | Medium |
| Fog Reveal Animation | GSAP ScrollTrigger | Full-width fog div translateY + opacity, scrubbed to scroll | Medium |
| Character-by-Character Text Reveal | GSAP | Split text into char spans, stagger 0.02–0.04s, translateY + opacity | Medium |
| Word-by-Word Fade | GSAP | Split into word spans, stagger 0.03s, blur + opacity | Medium |
| Stats Counter Animation | GSAP | countUp from 0 to final value over 1.5s, triggered at viewport entry | Medium |
| Showcase Section Scroll Pin | GSAP ScrollTrigger | pin section for 150vh, internal carousel speed linked to scroll velocity | Medium |
| AIVision Section Scroll Pin | GSAP ScrollTrigger | pin section for 100vh, generation phases scrubbed 0→1 | Medium |
| Glowing Border Animation | CSS | ::before pseudo with animated gradient background-position, hover-activated opacity | Low |
| Button Shimmer Animation | CSS | background-position shift animation on magical variant | Low |
| Card Hover Effects | CSS | translateY + border-color + box-shadow transitions | Low |
| Background Rune Rotation | CSS | rotate keyframe, 40s infinite | Low |
| Audio Wave Lines (Narrator) | CSS/SVG | SVG sine-wave paths with animated stroke-dashoffset | Low |
| Scroll Indicator Pulse | CSS | translateY + opacity keyframe on circle element | Low |
| Loading Screen Sequence | GSAP | 3s timed sequence with staggered fade-ins | Low |
| Navigation Scroll Blur | CSS + JS | Toggle class at 100px scroll threshold for backdrop-filter | Low |
| Aurora Shimmer (AIVision) | CSS | background-position shift on final image overlay | Low |

## State & Logic

### Particle Mode Switching

A single Three.js canvas manages all 3 particle modes. As sections scroll into view, the system transitions between Hero ( Mode 0 ), Footer ( Mode 1 ), and Cursor ( Mode 2 ). Mode transitions lerp over 1.5s. The canvas is fixed behind content and never unmounts.

### Hero Entrance Sequence

A GSAP master timeline orchestrates the 3s loading-to-interactive sequence. Must wait for font loading (`document.fonts.ready`) before starting character animations. The particle system begins spawning at 1.0s into the sequence.

### Scroll-Driven Architecture

Lenis provides smooth scroll interpolation. GSAP ScrollTrigger handles all scroll-linked animations (parallax, section reveals, pinning, scrubbing). Each section registers its own ScrollTrigger triggers. Cleanup on unmount is critical to prevent memory leaks.

## Other Key Decisions

**Raw Three.js over React Three Fiber**: The particle system is a single fixed canvas with imperative animation loops. R3F's declarative model adds overhead without benefit here. Direct Three.js BufferGeometry + ShaderMaterial gives full control over the 1500-particle system with custom GLSL.

**No shadcn/ui components**: The entire UI is custom dark-fantasy themed. No standard UI patterns (dialogs, forms, tables) are needed. Building custom ensures every element matches the arcane aesthetic exactly.

**Font loading strategy**: Cinzel and Inter via Google Fonts with `font-display: swap`. Hero entrance blocked on `document.fonts.ready` to prevent character-split animations from measuring wrong.
