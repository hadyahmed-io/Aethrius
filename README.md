# Aetherius — The Infinite Living Archive

> **An End-to-End Full-Stack AI Storytelling Platform & Living World Simulator**  
> Built with React 19, TypeScript, Node.js (Express 5), Prisma, SQLite, Three.js, and the Web Audio API.

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React 19](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express 5](https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Three.js](https://img.shields.io/badge/Three.js-black?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

---

## 🌌 Overview

**Aetherius** is a comprehensive full-stack web application designed to merge algorithmic worldbuilding, procedural audio synthesis, interactive 3D graphics, and AI generative narrative engines into a unified dark fantasy experience.

The platform allows storytellers to create persistent fictional universes, simulate dynamic world rules, synthesize voice acting across distinct narrator archetypes, and generate concept art within a cohesive local-first architecture.

---

## 🏛️ System Architecture

Aetherius is engineered as a decoupled full-stack architecture with a dedicated API layer and high-performance interactive client:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER (React 19 + Vite)                  │
├────────────────────────────────┬───────────────────────────────────────┤
│ • Three.js 3D Particle Canvas  │ • Procedural Web Audio API Synthesizer│
│ • GSAP ScrollTrigger + Lenis   │ • 3D Grimoire Physics (CSS 3D / DOM)  │
│ • TypeScript Strict Type System │ • Tailwind Dark Mode Palette          │
└────────────────────────────────┴───────────────────────────────────────┘
                                   │  HTTP / REST (JSON)
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                       SERVER LAYER (Node.js + Express 5)               │
├────────────────────────────────┬───────────────────────────────────────┤
│ • Modular REST Controller APIs │ • Resilient AI Service Pipeline       │
│ • Express Middleware & CORS    │ • Multi-Provider Adapter Pattern      │
└────────────────────────────────┴───────────────────────────────────────┘
                                   │  Prisma ORM
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                       PERSISTENCE LAYER (SQLite)                       │
├────────────────────────────────────────────────────────────────────────┤
│ • Relational Schema: Users, Worlds, Stories, Chapters, Characters      │
└────────────────────────────────────────────────────────────────────────┘
```

---

## ✨ Key Technical Highlights

### 1. Resilient Zero-Dependency Demo Engine
* Designed to run **100% out of the box** without requiring paid external API subscriptions.
* Built-in intelligent fallback handlers for **Google Gemini (text)**, **Stability AI (visuals)**, and **ElevenLabs (speech)**: when no API keys are present in the environment, the server automatically serves pre-seeded rich lore, dark fantasy artworks, and local audio buffers without failing.

### 2. Procedural Web Audio Synthesizer
* Native **Web Audio API** implementation generating real-time microtonal cosmic hums, harmonic resonance drones, and interactive sound effects.
* Zero external audio library bloat; direct audio node synthesis with low-pass filters and gain automation.

### 3. Interactive 3D Canvas & GSAP Choreography
* **Three.js** fixed background particle scene with custom radial gradient canvases and starfield simulation.
* Synchronized smooth scrolling powered by **Lenis** integrated into **GSAP ScrollTrigger**, orchestrating complex multi-phase reveals (e.g., neural sketch-to-masterpiece manifestation).

### 4. Relational Data Modeling with Prisma
* Structured schema modeling universes, character relationships, chapter progression, and reading telemetry.
* Local SQLite storage for instant setup, zero configuration overhead, and deterministic migrations.

---

## 📂 Repository Structure

```
aetherius/
├── app/                        # Frontend Client Application
│   ├── public/                 # Static assets, Dark Fantasy media, icons
│   │   └── assets/             # Bundled local artwork (Death, Citadels, etc.)
│   ├── src/
│   │   ├── components/         # Reusable UI, 3D Canvas, Synthesizer, Nav
│   │   ├── hooks/              # Custom hooks (useGSAP, useLenis, useAuth)
│   │   ├── pages/              # Platform views (Library, Reader, Sanctum, etc.)
│   │   ├── sections/           # Homepage sections (Hero, Showcase, Worlds, AIVision)
│   │   └── services/           # Typed client API services
│   ├── package.json
│   └── vite.config.ts
├── server/                     # Backend API Server
│   ├── prisma/                 # Prisma database schema and migrations
│   │   ├── schema.prisma
│   │   └── seed.ts             # Rich database seeder script
│   ├── src/
│   │   ├── routes/             # REST endpoints (auth, story, world, visual)
│   │   ├── services/           # AI adapters (gemini, tts, image) with fallbacks
│   │   └── index.ts            # Express 5 application bootstrap
│   └── package.json
├── package.json                # Root developer orchestration scripts
└── README.md
```

---

## 🚀 Quickstart Guide

### Prerequisites
* **Node.js** (v18.0.0 or higher)
* **npm** (v9.0.0 or higher)

### 1. Clone the Repository
```bash
git clone https://github.com/hadyahmed-io/aetherius.git
cd aetherius
```

### 2. Install All Dependencies
```bash
npm run install:all
```

### 3. Initialize & Seed Database
```bash
npm run db:push
npm run db:seed
```

### 4. Start the Application
Run both frontend and backend concurrently:

```bash
# Terminal 1: Backend API (Port 4002)
npm run dev:server

# Terminal 2: Frontend Client (Port 3002)
npm run dev:app
```

Open your browser and navigate to:  
👉 **`http://localhost:3002`**

---

## ⚙️ Environment Variables (Optional)

The application works completely out of the box in **Mock Demo Mode**. To enable live cloud AI generation, copy the environment templates:

**Frontend (`app/.env`):**
```env
VITE_API_URL=http://localhost:4002/api
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id
```

**Backend (`server/.env`):**
```env
PORT=4002
GEMINI_API_KEY=your-gemini-api-key
ELEVENLABS_API_KEY=your-elevenlabs-api-key
STABILITY_API_KEY=your-stability-api-key
```

---

## 👤 Author

**Hady Ahmed**  
* GitHub: [@hadyahmed-io](https://github.com/hadyahmed-io)  
* Email: hadyahmed@example.com

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
