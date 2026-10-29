# Aetherius: Master Technical Ledger & Architectural Walkthrough

Welcome to the comprehensive technical ledger and system walkthrough of **Aetherius**—an Infinite AI Storytelling platform built with a high-fidelity, premium dark fantasy aesthetic, advanced neural narrative synthesis, and permanent celestial companion mechanics.

This document serves as a complete reference guide detailing the architecture, components, features, database schema, audio pipelines, and mathematical models that power the Aetherius universe.

---

## 🗺️ System Architecture Overview

Aetherius is architected as an interactive, decoupled Full-Stack Web Application designed to deliver real-time cinematic narration, audio, and visual canvas rendering.

```mermaid
graph TD
    subgraph Frontend [React + Vite Client :5173]
        A[Navigation Header] -->|Global State| B(Auth Context)
        A -->|Cosmic Drone| C(Web Audio SFX Engine)
        D[Interactive Pages] -->|Sacred Ritual| E(Companion Spark Ceremony)
        D -->|Ledger Mind| F(Companion Sanctum Dashboard)
        D -->|Realms Chart| G(2D Eternal Sea World Map)
        D -->|Arcane Labs| H(Playground: Realm Forge & Story Tavern & Vision Canvas)
        D -->|Reading Sanctum| I(Reader & Novel Details & Publishing Forge)
    end

    subgraph Backend [Express API Gateway & Node.js Engine :4002]
        J[Auth Route] -->|JWT / Local / Google| K(Auth Controller)
        L[Companion Route] -->|Prisma SQLite| M(Companion Service & Controller)
        N[Story Engine Route] -->|AI Narration Stream| O(Gemini Service)
        P[Visual Route] -->|Multi-Phase Diffusion| Q(Stability AI Service)
        R[TTS Route] -->|Cinematic Voice| S(ElevenLabs TTS Service)
        T[Novel & Chapter Routes] -->|CRUD| U(Novel Controller)
    end

    subgraph Database [Persistence Layer]
        M <--> DB[(SQLite dev.db)]
        K <--> DB
        O <--> DB
        U <--> DB
    end

    subgraph External Services [AI Providers]
        O -->|LLM Prompts| V[Google Generative AI - Gemini 1.5 Pro / Flash]
        Q -->|Image Generation| W[Stability AI SDXL]
        S -->|Voice Synthesis| X[ElevenLabs API]
    end
```

---

## 🌌 1. Global Systems & Cosmic Audio Suite

Aetherius integrates custom Web Audio API synthesizers alongside authentic wildlife recordings for immersive audio playback:

1. **CosmicHumSynthesizer** (`NavigationHeader.tsx`):
   - Harmonic drone synthesized via dual oscillators (55Hz root and 110Hz octave).
   - Low-pass biquad filter modulated with a slow LFO (0.1Hz) for celestial breathing ambiance.
   - Smooth exponential gain ramp transitions when toggled.

2. **AudioSFXManager** (`lib/audioSFX.ts`):
   - `playPortalWarp()`: Sub-bass frequency riser sweeping from 40Hz to 120Hz with filtered noise buffer.
   - `playRunicClick()`: Resonant metallic click with high-Q bandpass filtering (1200Hz).
   - `playChime()`: C-major celestial triad chime (523Hz, 659Hz, 784Hz) with exponential decays.
   - Real bird species call audio samples for companion interactions (`COSMIC_RAVEN`, `STAR_FALCON`, `ETHEREAL_OWL`, `CELESTIAL_PHOENIX`, `VOID_SWALLOW`).

---

## 🗺️ 2. World Map & 2D Eternal Sea Cartography

The World Map (`pages/WorldMap.tsx`) presents an authentic 2D dark fantasy nautical chart:
- **Base Chart**: High-resolution nautical map `/assets/eternal-sea-map.png` with CSS color matrix filters (`brightness(0.28) contrast(1.25)`).
- **Golden Compass Rose**: Rotating astrolabe compass with degree ticks and cardinal pointers.
- **5 Realm Portals**:
  1. *Aethelgard* (`x: 28%, y: 35%`) — High Fantasy Floating Colosseums.
  2. *The Shattered Veil* (`x: 72%, y: 26%`) — Dark Fantasy Kingdom of Bone.
  3. *Neon Jannah* (`x: 82%, y: 72%`) — Cyberpunk Cybernetic Megacity.
  4. *The Sunken Archives* (`x: 22%, y: 78%`) — Drowned Mystery Civilization.
  5. *Ashes of Eden* (`x: 52%, y: 52%`) — Apocalyptic Sky Islands.
- **Interactive Realm Modal**: Displays lore overview, cosmic rules, active wanderers count, and "Enter Realm" transition trigger.

---

## 🦅 3. Celestial Companions & 5-Phase Sacred Bond Ritual

1. **Companion Spark** (`components/CompanionSpark.tsx`):
   - **Phase 1: Constellation Call**: Cosmic starfield opening ceremony.
   - **Phase 2: Avian Alignment**: Selection between 5 mythical bird species (`COSMIC_RAVEN`, `STAR_FALCON`, `ETHEREAL_OWL`, `CELESTIAL_PHOENIX`, `VOID_SWALLOW`).
   - **Phase 3: Soul Naming**: Custom inscription of companion name and personality attunement.
   - **Phase 4: Bloodline Seal**: Runic sigil bonding with celestial chimes.
   - **Phase 5: Awakening**: Full awakening with celebratory lightburst and local profile synchronization.

2. **Companion Sanctum** (`pages/CompanionSanctum.tsx`):
   - **2D Avatar Portrait**: High-contrast circular portrait (`w-56 h-56`) with pulsating elemental aura rings.
   - **Runic Radar / Personality Constellation**: Interactive canvas rendering an 8-axis personality polygon (Courage, Cunning, Wisdom, Empathy, Loyalty, Mysticism, Ferocity, Intuition).
   - **Bonding Rituals**: Four interactive bonding actions (*Commune*, *Feed Stardust*, *Train Flight*, *Offer Relic*) granting affinity points and leveling companion tiers (FLEDGLING → BONDED → KINSHIP → ASCENDED).
   - **Companion Memory Ledger**: Chronological diary of past narrative interactions and shared wanderings.

---

## 🏛️ 4. Arcane Labs & Playground

Located at `/playground` (`pages/playground/`):
- **Realm Forge** (`RealmForge.tsx`): World creation studio where authors define premises and Gemini synthesizes complete cosmological rules, factions, and geography.
- **Story Tavern** (`StoryTavern.tsx`): Live interactive story session with 7 distinct narrator personas (*Ancient Chronicler*, *Whispering Shade*, *Sovereign Oracle*, *Mad Alchemist*, *Wandering Bard*, *Celestial Weaver*, *Void Entity*).
- **Vision Canvas** (`VisionCanvas.tsx`): Multi-phase visual generation pipeline visualizing real-time SDXL progression:
  - Phase 1: Runic Vector Sketch (contour drafting)
  - Phase 2: Chromatic Infusion & Masterpiece Canvas

---

## 📖 5. Reading Sanctum, Novel Details & Publishing Forge

1. **Reading Sanctum** (`pages/Reader.tsx`):
   - 5 Reading Themes (*Obsidian*, *Parchment*, *Celestial*, *Archive*, *Void*).
   - Adjustable typography scale, focus mode, and distraction-free ambient reading.
   - Ambient soundscapes with real-time volume modulation.
   - Seamless chapter navigation and reader progress tracker.

2. **Novel Details** (`pages/NovelDetails.tsx`):
   - Detailed chronicle overview, author credentials, genre seals, and chapter index.
   - Atmospheric Reader trigger with animated PageReveal layer transitions.

3. **Publishing Sanctum** (`pages/PublishDashboard.tsx`):
   - Author workspace with active tomes ledger and manuscript stats.
   - Scribe New Chronicle form with image artwork uploads and database synchronization.

---

## 🗄️ 6. Backend API & Database Infrastructure

Powered by **Node.js, Express, TypeScript, and Prisma with SQLite**:
- `auth.routes.ts`: User authentication, profile seals, and session tokens.
- `world.routes.ts`: World registry, cosmic rules generation, like/explore metrics.
- `story.routes.ts`: Turn-based interactive story sessions with history compression.
- `companion.routes.ts`: Companion creation, bonding rituals, affinity tier leveling, and memory ledger.
- `novel.routes.ts` & `chapter.routes.ts`: Chronicle publishing, chapter sequencing, and reading metrics.
- `visual.routes.ts`: Asynchronous image generation pipeline with phase polling.
- `upload.routes.ts`: Asset storage for world maps, avatars, and cover illustrations.