# AETHERIUS — The Infinite Living Archive

> **"Living Worlds, Not Static Texts."**

[![License: Portfolio Evaluation](https://img.shields.io/badge/License-Portfolio%20Evaluation-C8A24A.svg)](#18-license)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB.svg)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-5.1-0B0D14.svg)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6.9-2EE6A6.svg)](https://www.prisma.io/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC.svg)](https://tailwindcss.com/)

> [!NOTE]
> ### 🏛️ Portfolio Showcase & Engineering Proof-of-Skill
> **AETHERIUS** was designed and engineered as a personal **portfolio project** demonstrating advanced **Frontend Engineering** capabilities (React 19, TypeScript, Tailwind CSS, procedural Web Audio API synthesis, custom dark fantasy aesthetic design, fluid micro-interactions, and interactive cartography), complemented by solid **Backend & Database architecture** (Express 5, Prisma ORM, SQLite, and security hardening).
> 
> **Notice:** This project is a non-commercial, technical proof-of-concept created exclusively for personal portfolio demonstration. It is not intended for commercial release or general public use.

**AETHERIUS — The Infinite Living Archive** is a production-grade full-stack digital reading sanctuary, classical literature archive, and interactive celestial companion ecosystem designed with an **Obsidian Archive / Dark Fantasy Elegance** aesthetic.

Built as a deterministic, zero-AI-dependency application for high-performance reading and archival preservation, Aetherius requires **no paid external AI APIs, no AI subscriptions, and no external generative services**.

---

## Visual Showcase

### 1. The Living Archive Hero Sanctuary
![Aetherius Hero Sanctuary](docs/screenshots/hero-landing.png)

### 2. The Living Library Catalog & Full-Text Archives
![Archive Library Catalog](docs/screenshots/archive-catalog.png)

### 3. The Companion Sanctum & Celestial Covenant
![The Companion Sanctum](docs/screenshots/companion-sanctum.png)

### 4. Personal Bookshelf & Reading Progress Ledger
![Personal Bookshelf](docs/screenshots/personal-shelf.png)

### 5. Interactive Literary Cartography (The Grand Chart of the Eternal Sea)
![Interactive Cartography](docs/screenshots/world-map.png)

### 6. The Realms of Travel & Classical Genres
![The Realms of Travel](docs/screenshots/realms-genres.png)

---

## Table of Contents

1. [Product Identity & Philosophy](#1-product-identity--philosophy)
2. [The Three Core Pillars](#2-the-three-core-pillars)
3. [The Infinite Library & Classical Canon](#3-the-infinite-library--classical-canon)
4. [The Atmospheric Reader](#4-the-atmospheric-reader)
5. [My Reading Shelf & Coordinates](#5-my-reading-shelf--coordinates)
6. [The Living Companion System & Sanctum](#6-the-living-companion-system--sanctum)
7. [The Grand Chart of the Eternal Sea (Cartography)](#7-the-grand-chart-of-the-eternal-sea-cartography)
8. [Scriptorium Studio (Author Publishing)](#8-scriptorium-studio-author-publishing)
9. [Authentication & Security Architecture](#9-authentication--security-architecture)
10. [Technology Stack](#10-technology-stack)
11. [System Architecture](#11-system-architecture)
12. [Directory Structure](#12-directory-structure)
13. [Database Schema Overview](#13-database-schema-overview)
14. [API Endpoint Reference](#14-api-endpoint-reference)
15. [Environment Variables Guide](#15-environment-variables-guide)
16. [Local Installation & Quickstart](#16-local-installation--quickstart)
17. [Testing & Verification](#17-testing--verification)
18. [License](#18-license)

---

## 1. Product Identity & Philosophy

Digital reading experiences are too often divided between sterile document viewers and fleeting chatbots. **Aetherius** treats literature as an enduring sanctuary:

- **Authentic Classical Literature:** Full-text masterpieces (*Frankenstein*, *Dracula*, *The Picture of Dorian Gray*, *The Strange Case of Dr. Jekyll and Mr. Hyde*, *The Time Machine*, *The King in Yellow*, etc.) with complete chapter prose, persistent progress tracking, and genuine bibliographic metadata.
- **Sensory Immersion:** Reader themes crafted for deep reading sessions, procedural local soundscapes generated via the Web Audio API (rain, crackling hearth embers, celestial resonance), and fluid typography controls.
- **Persistent Companionship:** An ancient mythical familiar (Phoenix, Raven, Falcon, Owl, Swallow) rendered in classical dark fantasy portraiture that accompanies your reading odyssey, tracking milestones and sharing philosophical reflections.
- **Pure Deterministic Codebase:** Operates locally and reliably with zero generative AI tokens, zero hallucinations, and zero monthly API costs.
- **Frontend & Engineering Showcase:** Serves as an interactive portfolio proof-of-skill demonstrating mastery of advanced frontend UI/UX engineering, complex state synchronization, Web Audio API synthesis, and clean full-stack architectural design.

---

## 2. The Three Core Pillars

```
                     ┌────────────────────────────────┐
                     │           AETHERIUS            │
                     │  "Living Worlds, Not Texts"    │
                     └───────────────┬────────────────┘
                                     │
         ┌───────────────────────────┼───────────────────────────┐
         ▼                           ▼                           ▼
 ┌───────────────┐           ┌───────────────┐           ┌───────────────┐
 │   PILLAR I    │           │   PILLAR II   │           │  PILLAR III   │
 │ The Infinite  │           │The Atmospheric│           │  The Living   │
 │    Library    │           │    Reader     │           │   Companion   │
 └───────────────┘           └───────────────┘           └───────────────┘
  • Curated Canon             • Obsidian Night            • 5 Mythic Species
  • Full-Text Chapters        • Ancient Parchment         • 5 Affinity Tiers
  • Instant Search & Filter   • Midnight Sepia            • Reading Widget
  • 100% Offline Resilience   • Procedural Soundscapes    • Book of Memories
```

---

## 3. The Infinite Library & Classical Canon

Located at `/library` (`app/src/pages/Library.tsx`):

- **Curated Classical Tomes:**
  - Instant access to fully formatted, readable editions of immortal literature.
  - Formatted with chapters, word counts, genre categorization, and publication context.
- **Instant Filtering & Organization:**
  - Search by title, author name, or keyword.
  - Filter by genre (*Gothic Horror*, *Dark Fantasy*, *Cosmic Ascension*, *Mystery & Magic*, *Mythological*).
  - Quick-switch between the **Full Archive Catalog** and your personal **Favorites Ledger**.
  - One-click archive refresh with instant state synchronization.

---

## 4. The Atmospheric Reader

Located at `/read/:chapterId` (`app/src/pages/Reader.tsx`):

- **Three Sensory Reading Themes:**
  1. **Obsidian Night:** Pure dark fantasy aesthetic (`#070709` deep obsidian, `#E2D9C8` bone parchment text, `#C8A24A` gold accents).
  2. **Ancient Parchment:** Warm diurnal reading surface (`#F4EEDD` parchment background, `#2A241E` dark iron-gall ink text, `#8C6527` warm ochre accents).
  3. **Midnight Sepia:** Amber nocturnal mode (`#181411` deep burnt umber, `#D8C5A8` warm sepia text, `#C8A24A` gold accents).
- **Distraction-Free Mode:**
  - Toggle with `[D]` or the UI icon: hides all navigation chrome, headers, and drawers, leaving pure typography with an unobtrusive top-right restore pill `[ESC]`.
- **Procedural Web Audio Soundscapes (`app/src/lib/readerSoundscapes.ts`):**
  - **Ancient Library:** Warm hearth embers and subtle acoustic room resonance.
  - **Midnight Rain:** Gentle pink-noise precipitation falling outside stained-glass windows.
  - **Cosmic Void:** Low-frequency harmonic overtone drone for meditative focus.
  - **Silent Parchment:** Pure serene silence.
  - Includes smooth gain ramping, master volume slider (0-100%), and keyboard mute `[M]`.
- **Reading Ergonomics & Persistence:**
  - Optimistic paragraph-level bookmarking with instant golden halo illumination.
  - Real-time reading coordinate persistence (`chapterId` + `paragraphIndex` + `scrollPercentage`).
  - Table of Contents drawer with direct chapter jumps.
  - Keyboard shortcuts: `[T]` cycle themes, `[D]` toggle distraction-free, `[M]` mute audio, `[←]` / `[→]` chapter navigation.

---

## 5. My Reading Shelf & Coordinates

Located at `/shelf` (`app/src/pages/MyShelf.tsx`):

- **Personal Reading Hub:**
  - Status categories: **Currently Reading** (`READING`), **Completed** (`COMPLETED`), **Want to Read** (`WANT_TO_READ`), and **On Hold** (`ON_HOLD`).
  - Aggregate metrics: In Progress count, Finished count, Total books on shelf, and Bookmarked passages.
- **Quick Actions:**
  - One-click "Resume" button restoring exact chapter and paragraph coordinates.
  - Quick status transitions ("Mark Completed", "Move to Reading", "Remove from Shelf").
  - Tabbed filtering between Reading, Want to Read, Completed, Sanctum Favorites, and Marginalia Bookmarks.

---

## 6. The Living Companion System & Sanctum

Located at `/sanctum` (`app/src/pages/CompanionSanctum.tsx`):

- **Sanctum Portraiture & Celestial Presence:**
  - Exquisite dark fantasy portrait frames rendered with responsive dynamic glowing auras attuned to the companion's species theme color.
  - Interactive celestial call chime via the Web Audio API.
- **Five Mythical Species:**
  - `CELESTIAL_PHOENIX`: Empyrean Fire Sovereign (Rebirth, Vitality, Passion).
  - `COSMIC_RAVEN`: Shadow Keeper of Millennia (Wisdom, Mystery, Forgotten Lore).
  - `STAR_FALCON`: Solar Guardian of the Void (Courage, Protection, Will).
  - `ETHEREAL_OWL`: Lunar Sage of Still Waters (Knowledge, Insight, Truth).
  - `VOID_SWALLOW`: Astral Windstrider (Agility, Freedom, Curiosity).
- **Progression & Bond Engine (`server/src/services/companion.service.ts`):**
  - 8 personality traits (`curiosity`, `warmth`, `melancholy`, `courage`, `wisdom`, `playfulness`, `protectiveness`, `mystery`).
  - 5 affinity tiers (`Awakened Spark`, `Kindled Bond`, `Growing Fellowship`, `Eternal Companion`, `Cosmic Unity`).
  - 6 bond activities with 60-second cooldown enforcement (`STARGAZING`, `MEDITATION`, `EXPLORATION`, `READING_TOGETHER`, `RESTING`, `REMEMBERING`).
  - **Book of Eternal Memories:** Interactive HTML5 Canvas constellation graph mapping bond rituals, discoveries, and reading milestones.
- **Companion Reading Widget (`app/src/components/CompanionReadingWidget.tsx`):**
  - Sits unobtrusively beside reader text.
  - Automatically reacts to reading milestones (start, 25%, 50%, 75%, book completion) with deterministic contextual wisdom.

---

## 7. The Grand Chart of the Eternal Sea (Cartography)

Located at `/world-map` (`app/src/pages/WorldMap.tsx`):

- Interactive cartographic SVG projection plotting fictional archival realms across the Eternal Sea chart (`/assets/eternal-sea-map.png`).
- Sector coordinates (e.g. *ARCHIVAL SECTOR 32° N / 64° W*).
- Inspecting any realm node reveals its ancient lore, forbidden secrets, and cataloged volumes matching its genre.

---

## 8. Scriptorium Studio (Author Publishing)

Located at `/publish` (`app/src/pages/PublishDashboard.tsx`):

- Authenticated archivists can author and publish original chronicles with custom covers and rich multi-chapter prose.
- Real-time word count calculation and publication status management.
- Works published via the Scriptorium immediately integrate into the Living Library (`source: "AETHERIUS"`).

---

## 9. Authentication & Security Architecture

- **1-Click Archivist Persona Covenant (`app/src/pages/Login.tsx`):**
  - Zero friction for reviewers and visitors: select from 4 pre-configured personas (`Eldrin the Astral Seeker`, `Lyra Starweaver`, `Kaelen Voidstrider`, `Aurelia Sunfeather`).
  - Auto-guest session initialization on first visit so all reading, bookmarking, and shelf features work immediately.
- **Database-Backed Sessions:**
  - SHA-256 hashed session tokens stored in `AuthSession` with explicit TTL expiration.
  - Delivered via `HttpOnly`, `SameSite=Lax` cookies (`aetherius_session`).
- **Double-Submit CSRF Protection:**
  - State-changing endpoints (`POST`, `PUT`, `PATCH`, `DELETE`) require a matching `X-CSRF-Token` header.
- **Cross-User Authorization Isolation:**
  - Strict ownership checks prevent users from accessing, modifying, or deleting other users' bookmarks, shelf entries, novels, or companions.
- **Strict File Upload Hardening (`POST /api/upload`):**
  - Validated by binary magic bytes (only authentic `PNG`, `JPEG`, `WebP` permitted; executable SVG rejected).
  - Enforces 5 MB file size limit and randomized storage paths.

---

## 10. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend Framework** | React 19, TypeScript 5.9, Vite 7, React Router 7 |
| **Styling & Animation** | Tailwind CSS 3.4, GSAP 3 + ScrollTrigger, Lenis Smooth Scroll, Lucide Icons |
| **Audio & Graphics** | Web Audio API (procedural synthesis), HTML5 Canvas constellation |
| **Backend Runtime** | Node.js (v20+ / v22+), Express 5.1, TypeScript 5.9 |
| **Database & ORM** | SQLite (`server/prisma/dev.db`), Prisma ORM 6.9 |
| **Security & Auth** | Helmet, Rate Limiter, Crypto (SHA-256), HttpOnly Cookies, CSRF tokens |
| **Testing** | Node.js Test Runner (`node:test` + `tsx --test`), Supertest |

---

## 11. System Architecture

```mermaid
flowchart TD
    subgraph Client["Frontend SPA (React 19 + Vite + TypeScript)"]
        UI["Pages: Home, Library, Reader, Shelf, NovelDetails, Publish, Sanctum, WorldMap, Profile"]
        SOUND["Procedural Soundscape Engine<br/>(Web Audio: Library, Rain, Void)"]
        API_CLIENT["Typed API Client (app/src/lib/api.ts)<br/>credentials: include + X-CSRF-Token"]
        UI --> API_CLIENT
        UI --> SOUND
    end

    subgraph Server["Backend API (Express 5 + TypeScript)"]
        SEC["Security & Auth Middleware<br/>Security Headers, Rate Limiter, Session Token Hash + CSRF"]
        ROUTES["REST Routes (/api/auth, /api/books, /api/novels, /api/chapters, /api/worlds, /api/companions, /api/upload)"]
        COMPANION_ENG["Living Companion Engine<br/>5 Species, 8 Traits, 5 Tiers, Cooldowns & Milestones"]
        SEC --> ROUTES
        ROUTES --> COMPANION_ENG
    end

    subgraph Storage["Persistence"]
        DB[("SQLite Database via Prisma<br/>Users, Sessions, Novels, Chapters, Progress, Bookmarks, Companions")]
    end

    API_CLIENT <-->|"HTTP / JSON + HttpOnly Cookies"| SEC
    ROUTES <--> DB
```

---

## 12. Directory Structure

```text
Aethrius/
├── .github/workflows/
│   └── ci.yml                        # Automated GitHub Actions CI pipeline
├── docs/
│   └── screenshots/                  # High-resolution portfolio showcase imagery
├── app/                              # React 19 + TypeScript Frontend
│   ├── public/
│   │   └── assets/                   # Dark fantasy covers, portraits & cartography
│   ├── src/
│   │   ├── components/               # NavigationHeader, CompanionReadingWidget, RouteErrorBoundary
│   │   ├── context/                  # AuthContext (session restoration & personas)
│   │   ├── hooks/                    # GSAP, useLenis, useAccessibility
│   │   ├── lib/                      # Typed API client (api.ts) & Procedural Soundscapes
│   │   ├── pages/                    # HomePage, Library, Reader, MyShelf, NovelDetails, Sanctum, WorldMap...
│   │   └── sections/                 # Landing sections (Hero, Philosophy, Genres, Showcase, Worlds...)
│   ├── .env.example
│   └── package.json
├── server/                           # Express 5 + TypeScript Backend
│   ├── prisma/
│   │   ├── schema.prisma             # Clean literary database schema
│   │   └── seed.ts                   # Seeds curated gothic & classical masterworks
│   ├── src/
│   │   ├── middleware/               # auth.ts, security.ts, upload.ts
│   │   ├── routes/                   # auth, book, novel, chapter, companion, world, upload
│   │   ├── services/                 # companion.service
│   │   ├── __tests__/                # api.test.ts (10 comprehensive end-to-end integration tests)
│   │   └── index.ts                  # Server entrypoint
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## 13. Database Schema Overview

The database is defined in `server/prisma/schema.prisma` and managed via Prisma ORM:

- **`User`**: Archivist profiles and credentials.
- **`AuthSession`**: SHA-256 hashed tokens, expiration, and user agent info.
- **`Novel`**: Title, author, synopsis, genre, cover URL, source, license, and rights information.
- **`Chapter`**: Novel relationship, chapter number, title, full prose text, word count, and atmospheric mood tags.
- **`ReadingProgress`**: Exact user coordinates (`chapterId`, `paragraphIndex`, `scrollPercentage`), shelf status (`READING`, `COMPLETED`, `WANT_TO_READ`, `ON_HOLD`), rating, and private notes.
- **`Bookmark`**: Paragraph-level user bookmarks with custom marginalia notes and excerpt text.
- **`Companion`**: User familiar, species, name, 8 personality trait ratings, affinity tier, and experience points.
- **`CompanionMemory`**: Chronological log of bond ceremonies, milestones, and reflections.
- **`CompanionActivity`**: Activity logs tracking bond rituals and timestamped cooldowns.
- **`World` & `Character`**: Editorial realms and lore for the Eternal Sea cartography.

---

## 14. API Endpoint Reference

### Books & Reading Shelf
- `GET /api/books` — List persisted novels with genre, source, and search filters.
- `GET /api/books/shelf` — Aggregate user shelf (Reading, Completed, Want to Read, Favorites, Bookmarks).
- `POST /api/books/shelf/:novelId` — Update book shelf status, rating, and notes.
- `DELETE /api/books/shelf/:novelId` — Remove a book from the user shelf.
- `POST /api/books/progress` — Save exact chapter and paragraph reading position.
- `POST /api/books/bookmarks` — Create paragraph bookmark with marginalia.
- `DELETE /api/books/bookmarks/:id` — Delete bookmark.
- `POST /api/books/favorites/:novelId` — Toggle book favorite status.

### Novels & Chapters
- `GET /api/novels/:id` — Retrieve novel details, full provenance, and chapter directory.
- `POST /api/novels` — Publish an original chronicle.
- `POST /api/novels/:id/like` — Increment reader appreciation count.
- `GET /api/chapters/:id` — Fetch chapter prose and metadata.
- `POST /api/chapters` — Publish a new chapter.

### Living Companion
- `POST /api/companions/ritual` — Seal the initial celestial bond and awakening ritual.
- `GET /api/companions/sanctum/:userId` — Retrieve companion state, traits, memories, and activities.
- `POST /api/companions/activity` — Perform a bond ritual (cooldown enforced).
- `GET /api/companions/reaction` — Fetch deterministic contextual quotes for reading milestones.
- `PATCH /api/companions/:id/species` — Transmute companion species form.

### Cartography & Worlds
- `GET /api/worlds` — List archival realms.
- `GET /api/worlds/stats` — Overall literary archive statistics.
- `GET /api/worlds/:id` — Inspect specific realm lore and coordinates.

### Authentication & Media
- `POST /api/auth/dev-login` — Persona Covenant sign-in for portfolio demonstration.
- `GET /api/auth/me` — Restore active session from cookie.
- `POST /api/auth/logout` — Invalidate session in database and clear cookies.
- `POST /api/upload` — Upload cover artwork (strict magic bytes verification).

---

## 15. Environment Variables Guide

### Server (`server/.env`)
```bash
PORT=4002
NODE_ENV=development
DATABASE_URL="file:./dev.db"
FRONTEND_URL="http://localhost:3002"
ENABLE_DEV_AUTH="true"
```

### Frontend (`app/.env`)
```bash
VITE_API_URL=http://localhost:4002/api
```

---

## 16. Local Installation & Quickstart

### Prerequisites
- **Node.js**: v20+ or v22+
- **npm**: v10+

### Step 1: Clone & Install Dependencies
```bash
git clone https://github.com/hadyahmed-io/Aethrius.git
cd Aethrius

# Install all dependencies (Server + Frontend) in one command:
npm run install:all
```
*(Alternatively, you can install them individually: `npm --prefix server install` and `npm --prefix app install`)*

### Step 2: Database Initialization
```bash
# Initialize and push Prisma schema to SQLite
npm run db:push

# Seed canonical literature & foundational realms
npm run db:seed
```

### Step 3: Start Development Servers

#### Option A: Windows 1-Click Quickstart
Simply double-click the included **`launch-aetherius.bat`** script in the root directory. It automatically initializes both the backend server (port 4002) and frontend (port 3002) and launches your browser at **`http://localhost:3002`**.

#### Option B: Terminal Commands
Run the servers in two terminal windows:
```bash
# Terminal 1: Backend Server (Port 4002)
npm run dev:server

# Terminal 2: Frontend Client (Port 3002)
npm run dev:app
```

Open your browser at **`http://localhost:3002`**.

---

## 17. Testing & Verification

Aetherius includes automated integration tests verifying security headers, session authentication, cookie persistence, CSRF protection, cross-user isolation, and reading shelf aggregation:

```bash
# Run Backend Test Suite (10/10 automated tests)
npm test

# Run Backend TypeScript Verification
npm --prefix server run typecheck

# Run Frontend TypeScript Verification
npm --prefix app run typecheck

# Run Frontend Production Build
npm --prefix app run build
```

---

## 18. License & Terms of Use

Copyright © 2026 **Hady Ahmed**. All Rights Reserved.

This project is licensed under a custom **Personal Portfolio & Source-Available Evaluation License** (see [LICENSE](LICENSE)):
- **Permitted:** Downloading, viewing, running locally, inspecting, and reviewing for personal portfolio and code evaluation purposes.
- **Strictly Prohibited:** Selling, leasing, monetizing, sublicensing, or redistributing/republishing this software, its assets, or derivative works under any other name, brand, or entity.
