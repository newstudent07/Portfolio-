# AGENTS.md — AryanBose Portfolio

Project instructions and conventions for AI coding agents working in `c:\Users\codes\Downloads\faceframe`.

---

## 1. Project Overview
- **Name:** `AryanBose` (`package.json` name: `aryanbose`)
- **Stack:** React `19`, TypeScript `5.7` (`strict` mode), Vite `6`, Lenis `1.1` smooth scrolling, custom CSS (`src/styles/theme.css` — no Tailwind or external UI library).
- **Core Experience:** A sub-1-second crimson-slit shutter preloader reveals a `560svh` (desktop) / `390svh` (mobile) scroll-driven `<canvas>` stage scrubbing across `180` sequential `1920×1080` portrait frames, paired with split `ARYAN` / `BOSE` B-roll typography, looping background music, and modular lower portfolio sections.

---

## 2. Essential Commands
- **Start dev server:** `npm run dev` (serves locally at `http://localhost:5173/`)
- **Typecheck only:** `npx tsc --noEmit`
- **Production build:** `npm run build` (runs `tsc -b && vite build` into `dist/`)
- **Preview build:** `npm run preview`

Always run `npx tsc --noEmit` or `npm run build` after code changes and confirm `0` TypeScript/Vite errors before finishing.

---

## 3. Repository Structure
```text
├── index.html                           # Viewport-fit cover, inline crimson-slit SVG favicon, Google Fonts
├── PRD.md                               # Product Requirements Document & Phase 2 roadmap
├── AGENTS.md                            # Agent guidelines (this file)
├── public/
│   ├── audio/bg-music.mp3               # Looping background music track
│   └── frames/ezgif-frame-001..180.jpg  # 180 sequential portrait frames (1920x1080)
└── src/
    ├── main.tsx                         # React StrictMode mount + theme.css import
    ├── vite-env.d.ts                    # Vite client type declarations
    ├── App.tsx                          # Lenis smooth scroll, hook wiring, top-level composition
    ├── styles/theme.css                 # All design tokens, layout, keyframes, responsive breakpoints
    ├── hooks/
    │   ├── useFrameSequence.ts          # 8-worker priority progressive frame preloader/decoder
    │   └── useBackgroundAudio.ts        # Streaming HTMLAudioElement loop + mute/gesture handling
    └── components/
        ├── Preloader.tsx                # Sub-1s obsidian curtain & crimson slit preloader
        ├── Navbar.tsx                   # Top-left slit emblem, section anchors, SOUND/MUTED toggle
        ├── ScrollSequenceHero.tsx       # Adaptive HiDPI canvas scrubber, chapters & HUD telemetry
        └── PortfolioExtensionStubs.tsx  # Lower #overview & #modules stubs + footer (Phase 2 target)
```

---

## 4. Design & Color Grading Rules
Every new component (including Phase 2 modules replacing `PortfolioExtensionStubs.tsx`) must strictly inherit the existing tokens in [src/styles/theme.css](./src/styles/theme.css):

- **Palette:**
  - Backgrounds: `--bg-obsidian` (`#070607`), `--bg-charcoal` (`#110f0f`), `--bg-slate` (`#262322`), `--bg-slate-soft` (`#34302e`)
  - Accents: `--crimson-core` (`#ff251a`), `--crimson-mid` (`#d91c13`), `--crimson-deep` (`#7a0e0a`), `--crimson-glow`, `--crimson-hairline`
  - Typography: `--text-bone` (`#f2ece8`), `--text-ash` (`#a39a95`), `--text-dim` (`#665e5a`)
- **Fonts:** `--font-display` (`Syne`), `--font-serif` (`Cormorant Garamond`, italic accents), `--font-sans` (`Inter`), `--font-mono` (`JetBrains Mono` for UI/telemetry).
- **Hero Text Positioning:** Keep `ARYAN` (left) and `BOSE` (right) in negative space clear of the subject's face at `opacity: 0.8`. Do not place text in the top-left navbar beside the slit emblem.

---

## 5. Engineering & Performance Conventions
1. **No React Re-renders During Scroll:** Keep scroll scrubbing inside `requestAnimationFrame` in [ScrollSequenceHero.tsx](./src/components/ScrollSequenceHero.tsx), mutating canvas pixels, `FRM XXX / 180`, progress bar scale, and chapter transforms directly via DOM refs.
2. **Single Responsive Codebase:** Never create separate device-specific files or folders. Update `computeAdaptiveFrameLayout` in [ScrollSequenceHero.tsx](./src/components/ScrollSequenceHero.tsx) and responsive breakpoints (`svh`, `clamp()`, `env(safe-area-inset-*)`, `@media` queries) in [src/styles/theme.css](./src/styles/theme.css).
3. **Frame Sequence Integrity:** Keep `public/frames/ezgif-frame-001.jpg` through `180.jpg` intact. Always use nearest-loaded-frame fallback (`findNearestLoadedFrame`) so rapid scrolling never flashes blank frames.
4. **Audio Lifecycle Safety:** In [useBackgroundAudio.ts](./src/hooks/useBackgroundAudio.ts), use `audio.removeAttribute('src')` (never `audio.src = ''`) on cleanup to prevent `StrictMode` unmount `MEDIA_ERR_SRC_NOT_SUPPORTED` errors. Do not gate site entry behind an "Enter" modal; rely on immediate `play()` attempt + passive gesture fallback and the navbar `SOUND` / `MUTED` toggle.
5. **Motion & Accessibility:** Keep opening preloader completion under `~1s`, maintain semantic landmarks and single-`<h1>` hierarchy, and update `@media (prefers-reduced-motion: reduce)` whenever adding new CSS animations.
6. **Strict TypeScript:** `tsconfig.json` enforces `strict`, `noUnusedLocals`, and `noUnusedParameters`. Avoid `any` and unused imports/styles.

---

## 6. Git & Deployment Hygiene
- Remote: `https://github.com/newstudent07/Portfolio-.git` (`main` branch).
- Never commit `node_modules/`, `dist/`, `.vite/`, or `.env*` files (enforced by `.gitignore`).
