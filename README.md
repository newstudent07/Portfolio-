# AryanBose — Scroll-Driven Editorial Portfolio

A cinematic, scroll-choreographed personal portfolio built with **React 19**, **TypeScript 5.7**, **Vite 6**, and **Lenis**, graded in an **Obsidian & Crimson** visual system (`#070607` / `#ff251a`).

The centerpiece is a sub-1-second crimson-slit shutter preloader that reveals a pinned HiDPI `<canvas>` stage scrubbing across **180 sequential `1920×1080` portrait frames** synchronized with split typography, looping ambient audio, and modular portfolio sections.

---

## 1. Core Idea & Product Vision

Most developer portfolios rely on static hero banners or generic card grids. This project treats the browser viewport like a **film reel and editorial monograph**:

1. **Immediate Entry Without Modals:** Instead of blocking visitors behind a "Click to Enter" splash screen, the crimson-slit preloader unlocks as soon as the first anchor frames decode (with a `700ms` failsafe), while background audio attempts playback immediately and attaches a passive gesture listener if the browser blocks autoplay.
2. **Scroll-as-Timeline:** Vertical scroll progress across the hero stage (`560svh` desktop / `390svh` mobile) maps directly to frame index `001`–`180`, driving damped inertia, chapter fades, and HUD telemetry (`FRM XXX / 180`).
3. **Zero-Re-render Scrubbing:** Scroll-linked canvas rendering, chapter transforms, and progress indicators mutate DOM/canvas refs inside a `requestAnimationFrame` loop rather than React state, keeping frame pacing smooth across 60Hz and 120Hz displays.
4. **Editorial Continuity:** Below the canvas stage, every section—About Me & Career Goals, Achievements & Experience, Tech Stack & Live GitHub Activity, Selected Projects, and Direct Contact—inherits the exact same obsidian surfaces, hairline borders, `Cormorant Garamond` / `Syne` / `Inter` / `JetBrains Mono` typography, and crimson accents.

---

## 2. System Architecture & Flowcharts

### High-Level Application Flow

```mermaid
flowchart TD
    A["index.html (#bg-music preload + Google Fonts)"] --> B["App.tsx (Lenis Smooth Scroll + Root Composition)"]
    B --> C["useFrameSequence(180)"]
    B --> D["useBackgroundAudio('/audio/bg-music.mp3')"]
    C --> E["Preloader (Crimson Slit Shutter)"]
    E -->|"ready = true & minDurationMs = 420ms"| F["onRevealStart() -> heroEntered = true"]
    F --> G["ScrollSequenceHero (HiDPI Canvas + 3 Chapters + HUD)"]
    D --> H["Navbar (About / Projects / Contact + SOUND/MUTED Toggle)"]
    G --> I["Main Portfolio Sections"]
    I --> I1["01 // About Me & Career Goals"]
    I --> I2["Achievements & Experience Timeline"]
    I --> I3["Tech Stack & Live GitHub Activity"]
    I --> I4["Selected Projects + Case Study Modal"]
    I --> I5["05 // Direct Contact & Quote"]
```

### Progressive Frame Preloading & Canvas Scrubbing Pipeline

```mermaid
sequenceDiagram
    participant App as App.tsx
    participant Hook as useFrameSequence(180)
    participant Pre as Preloader.tsx
    participant Hero as ScrollSequenceHero.tsx

    App->>Hook: Mount & build priorityOrder (every 10th frame, then remainder)
    Hook->>Hook: Spawn 8 concurrent image workers + async img.decode()
    Hook-->>Pre: Anchor frames ready (frame 0 + >= 4 frames or 700ms failsafe)
    Pre->>Pre: Animate crimson slit scaleX (min 420ms) -> parting curtains
    Pre->>App: onRevealStart()
    App->>Hero: ready = true
    loop Every animation frame (rAF)
        Hero->>Hero: Read scroll progress & apply damped inertia
        Hero->>Hero: Lookup frame[idx] or findNearestLoadedFrame()
        Hero->>Hero: Draw adaptive HiDPI frame + update chapter opacity & HUD ref
    end
```

---

## 3. Idea Implementation Details

### A. Priority 8-Worker Frame Sequence (`src/hooks/useFrameSequence.ts`)
- Loads `public/frames/ezgif-frame-001.jpg` through `ezgif-frame-180.jpg`.
- Orders requests so **every 10th anchor frame** loads first (`0, 10, 20, ...`), followed by the remaining frames in order.
- Runs **8 concurrent workers** calling `img.decode()` asynchronously.
- Unlocks `isInitialReady` once frame `0` and at least `4` frames are decoded—or after a `700ms` failsafe—so slow connections never stall on the preloader.

### B. Crimson-Slit Shutter Preloader (`src/components/Preloader.tsx`)
- Renders split top/bottom obsidian shutter curtains (`preloader__curtain--top` / `--bottom`) with a central horizontal crimson slit beam (`scaleX` driven by load progress).
- Enforces a minimum `420ms` reveal cadence for visual poise, then parts the curtains and invokes `onRevealStart`.
- Respects `prefers-reduced-motion: reduce` by immediately completing and revealing the hero.

### C. Scroll-Driven HiDPI Canvas Stage (`src/components/ScrollSequenceHero.tsx`)
- Uses `findNearestLoadedFrame` fallback so rapid scrolling never flashes a blank frame if an intermediate frame is still decoding.
- Drives three choreographed narrative chapters (`hero-name` split `ARYAN` / `BOSE`, `direction`, and `craft`) using piecewise opacity envelopes (`start`, `peakStart`, `peakEnd`, `end`).
- Mutates canvas pixels and DOM refs directly inside `requestAnimationFrame` without triggering React component re-renders.

### D. Background Audio Lifecycle (`src/hooks/useBackgroundAudio.ts`)
- Connects to the pre-declared `#bg-music` `<audio>` element (or creates a fallback `Audio` instance) with `loop = true` and target volume `0.45`.
- Attempts immediate playback; if blocked by browser autoplay policy, registers passive window interaction listeners (`pointerdown`, `mousedown`, `click`, `keydown`, `touchstart`) and smoothly fades volume in over `180ms` on the first user gesture.
- Exposes `isPlaying`, `isMuted`, and `toggleMute` to the navbar `SOUND` / `MUTED` control.

### E. Smooth Scrolling & Section Modules
- **Lenis (`src/App.tsx`):** Initializes smooth wheel/touch scrolling (`duration: 1.25`) and intercepts `#overview`, `#projects`, and `#contact` anchor clicks for eased in-page navigation (disabled automatically when `prefers-reduced-motion: reduce` is active).
- **About Me & Career Goals (`src/components/PortfolioExtensionStubs.tsx`):** Presents academic ambitions, Career Vision, and numbered Key Academic Milestones.
- **Experience Timeline (`src/components/ExperienceTimeline.tsx`):** Scroll-tracked crimson rail highlighting **Google Student Ambassador** and **RIZZ CLUB** (Hackathon Team Lead).
- **Tech Stack & GitHub Activity (`src/components/TechStackPage.tsx`, `src/components/GitHubActivitySection.tsx`):** Categorized skill tiles (UI/UX, Frontend & Core, Backend & Databases, Cloud/Hosting/Git, AI & ML, IDEs/Editors) paired with a live GitHub contribution graph wrapped in `SectionErrorBoundary`.
- **Selected Projects (`src/components/ProjectsSection.tsx`):** Interactive project rows (*Twirl & Flora*, *GeoShield-NER*, *Jeevan Bhoj*, *Text Summarizer*) with an accessible modal breakdown (`Escape` and outside-click dismissal via `useOutsideClick`).
- **Direct Contact (`src/components/ContactSection.tsx`):** Minimalist contact rows for GitHub (`@newstudent07`), LinkedIn, phone (`+91 6291211959` with one-click copy), Instagram (`@its_aryan_bose`), and a closing Alan Kay quote.

---

## 4. Design System & Tokens

All visual tokens live in [`src/styles/theme.css`](src/styles/theme.css) without external CSS frameworks:

| Token Group | Values / Families |
| --- | --- |
| **Backgrounds** | `--bg-obsidian` (`#070607`), `--bg-charcoal` (`#110f0f`), `--bg-slate` (`#262322`), `--bg-slate-soft` (`#34302e`) |
| **Crimson Accents** | `--crimson-core` (`#ff251a`), `--crimson-mid` (`#d91c13`), `--crimson-deep` (`#7a0e0a`) |
| **Text Hierarchy** | `--text-bone` (`#f2ece8`), `--text-ash` (`#a39a95`), `--text-dim` (`#665e5a`) |
| **Typography** | `--font-display` (`Syne`), `--font-serif` (`Cormorant Garamond`), `--font-sans` (`Inter`), `--font-mono` (`JetBrains Mono`) |

---

## 5. Repository Structure

```text
├── index.html                           # Viewport config, #bg-music preload, SVG favicon, Google Fonts
├── package.json                         # React 19, TypeScript 5.7, Vite 6, Lenis 1.1
├── PRD.md                               # Product Requirements Document
├── AGENTS.md                            # Engineering & design conventions
├── public/
│   ├── audio/bg-music.mp3               # Looping background soundtrack
│   ├── frames/ezgif-frame-001..180.jpg  # 180 sequential portrait frames (1920x1080)
│   └── icons/                           # Tech stack & organization logos
└── src/
    ├── main.tsx                         # React StrictMode mount + theme.css import
    ├── App.tsx                          # Lenis smooth scroll, hooks, and section composition
    ├── styles/theme.css                 # Design tokens, layout, animations, responsive breakpoints
    ├── hooks/
    │   ├── useFrameSequence.ts          # 8-worker priority frame preloader/decoder
    │   ├── useBackgroundAudio.ts        # Looping audio controller + gesture fallback
    │   ├── useGitHubContributions.ts    # GitHub contribution data fetcher
    │   └── useOutsideClick.ts           # Modal outside-click dismissal hook
    └── components/
        ├── Preloader.tsx                # Crimson-slit shutter preloader
        ├── Navbar.tsx                   # Navigation anchors, mobile drawer & SOUND/MUTED toggle
        ├── ScrollSequenceHero.tsx       # Adaptive HiDPI canvas scrubber & narrative chapters
        ├── PortfolioExtensionStubs.tsx  # About Me, Career Vision & Academic Milestones
        ├── ExperienceTimeline.tsx       # Scroll-reactive experience timeline
        ├── TechStackPage.tsx            # Categorized tech stack grid
        ├── GitHubActivitySection.tsx    # Live GitHub activity & contribution graph
        ├── SectionErrorBoundary.tsx     # Graceful error boundary for async sections
        ├── ProjectsSection.tsx          # Project showcase & interactive detail modal
        └── ContactSection.tsx           # Direct contact channels & quote
```

---

## 6. Local Development & Build

### Prerequisites
- Node.js (LTS recommended) and `npm`

### Commands

```bash
# Install dependencies
npm install

# Start development server (http://localhost:5173/)
npm run dev

# Run TypeScript typecheck
npx tsc --noEmit

# Build for production (tsc -b && vite build -> dist/)
npm run build

# Preview production build locally
npm run preview
```
