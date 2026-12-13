# Product Requirements Document (PRD) — AryanBose Portfolio

> **Product Name:** `AryanBose` (`aryanbose` v1.0.0)  
> **Document Status:** Phase 1 Implemented / Phase 2 Planned  
> **Last Updated:** 2026-12-13  

---

## 1. Executive Overview & Product Vision

**AryanBose** is a cinematic, scroll-driven personal portfolio web application built around a 180-frame high-definition portrait sequence (`1920 × 1080`) featuring dramatic crimson slit lighting over deep obsidian shadows. Rather than presenting a static hero banner, the site transforms vertical scroll momentum into smooth frame-by-frame motion, paired with editorial typography, an aperture-style opening sequence, and looping ambient background audio.

Phase 1 establishes the core interactive visual engine, color-graded design system, preloader, audio controller, and modular landing stubs—ready to expand in Phase 2 with case studies, biography/stack, and contact modules.

---

## 2. Goals, Non-Goals & Success Criteria

### Goals
- **Fluid Scroll-Scrubbed Storytelling:** Map vertical scroll progress across a `560vh` sticky stage to `180` sequential portrait frames with damped inertia so motion feels liquid across 60Hz and 120Hz displays.
- **Sub-1-Second Entry Experience:** Open with a theme-matched crimson-slit shutter preloader that completes within `~1s` on fast/local connections without blocking background decoding of remaining frames.
- **Cohesive Color Grading:** Derive the entire UI palette, shadows, gradients, and accents directly from the portrait photography (obsidian `#070607`, charcoal `#110f0f`, studio slate `#262322`, and crimson slit `#ff251a`).
- **Unobstructed Face Framing:** Position the hero name (`ARYAN` on the left, `BOSE` on the right) inside negative space outside the subject's facial silhouette while applying subtle B-roll motion.
- **Modular Expansion Architecture:** Isolate scroll sequence logic, audio playback, preloading, navigation, and lower portfolio sections into cleanly typed React/TypeScript components.

### Non-Goals (Phase 1)
- Backend CMS, database, or server-side rendering (static SPA via Vite + React).
- Finalized case study detail pages, resume PDF viewer, or contact form backend (scaffolded as Phase 2 stubs in `src/components/PortfolioExtensionStubs.tsx`).
- Bypassing browser-enforced unmuted autoplay restrictions without user permission or activation.

### Key Success Metrics
| Metric | Target | Current Baseline |
| :--- | :--- | :--- |
| Opening Preloader Duration | `< 1.0s` (when initial frames decode quickly) | `420ms` min ramp + `500ms` curtain exit (`~0.92s`), `700ms` failsafe |
| Frame Render Drops / Blank Flashes | `0` blank frames while scrubbing | Nearest-loaded-frame fallback + `8`-worker priority preloader |
| TypeScript & Bundle Integrity | `0` `tsc -b` errors | Verified (`tsc -b && vite build` passes) |
| Frame Coverage | All `180` frames (`001`–`180`) | `180` JPG frames served from `/frames/ezgif-frame-XXX.jpg` |

---

## 3. Target Audience & User Journey

### Primary Audience
Creative directors, engineering leads, studio collaborators, and prospective clients evaluating Aryan Bose's visual direction, motion engineering, and frontend craft.

### End-to-End User Flow (Phase 1)

```mermaid
flowchart LR
    A["Page Entry (/)"] --> B["Crimson Slit Preloader (000% -> 100%)"]
    B --> C["Obsidian Shutters Part (~0.5s)"]
    C --> D["Hero Reveal: ARYAN (Left) & BOSE (Right)"]
    D --> E["Scroll Scrubbing (560vh Stage / 180 Frames)"]
    E --> F["Chapter 02: Visual Direction (30% - 62%)"]
    F --> G["Chapter 03: Next Chapter (68% - 99%)"]
    G --> H["Lower Portfolio Stubs (#overview & #modules)"]
```

---

## 4. Design System & Color Grading

All visual tokens are defined in [src/styles/theme.css](./src/styles/theme.css) and sampled directly from the studio sequence.

### Color Palette
| Token | Value | Role |
| :--- | :--- | :--- |
| `--bg-obsidian` | `#070607` | Primary canvas background, preloader curtains, vignette edges |
| `--bg-charcoal` | `#110f0f` | Lower portfolio gradient midtone, subtle glass UI pills |
| `--bg-slate` | `#262322` | Studio backdrop highlight behind canvas & module card tint |
| `--bg-slate-soft` | `#34302e` | Warm shadow gradient nuance |
| `--crimson-core` | `#ff251a` | Primary slit beam, active progress bar, eyebrow accents, equalizer |
| `--crimson-mid` | `#d91c13` | Mid-tone crimson accent |
| `--crimson-deep` | `#7a0e0a` | Scrollbar & slit gradient edges |
| `--crimson-glow` | `rgba(255, 37, 26, 0.28)` | Atmospheric bloom around slit markers |
| `--crimson-hairline` | `rgba(255, 42, 31, 0.38)` | Section divider & active hover borders |
| `--text-bone` | `#f2ece8` | Primary editorial typography (warm ivory) |
| `--text-ash` | `#a39a95` | Secondary copy, nav links, frame telemetry |
| `--text-dim` | `#665e5a` | Footer metadata & muted UI states |

### Typography
- **Display (`--font-display`):** `Syne` (weights `500–800`) — used for `ARYAN` / `BOSE`, chapter headings, and preloader percentage.
- **Editorial Serif (`--font-serif`):** `Cormorant Garamond` (italic `400–600`) — used for accented italic words in chapter headlines and section intro.
- **Body (`--font-sans`):** `Inter` (`300–600`) — body descriptions.
- **Telemetry / UI (`--font-mono`):** `JetBrains Mono` (`400–500`) — navbar links, `FRM XXX / 180` counter, sound toggle, module tags.

### Atmospheric Grading Layers
- `.film-grain`: Fixed `opacity: 0.045` SVG fractal-noise overlay (`mix-blend-mode: overlay`) for subtle cinema texture.
- `.sequence-stage__grade`: Multi-stop radial and vertical vignette blending the bottom-right corner (`91% 83%`) and top/bottom edges smoothly into `#070607`.
- `.sequence-stage__crimson-beam`: `1px` horizontal `mix-blend-mode: screen` highlight at `top: 43%` echoing the light beam across the subject's eyes.

---

## 5. Functional Requirements

### FR-1: Crimson Slit Aperture Preloader
- **Source:** [src/components/Preloader.tsx](./src/components/Preloader.tsx), [src/hooks/useFrameSequence.ts](./src/hooks/useFrameSequence.ts)
- **Behavior:**
  - Displays centered `AryanBose` wordmark, `000%–100%` counter, frame calibration status (`INITIALIZING FRAMES // XXX–180`), and a center-expanding crimson beam (`scaleX(0 → 1)`).
  - Unlocks once Frame `0` plus at least `4` anchor frames are decoded (with a `700ms` failsafe) and a `420ms` minimum ramp completes.
  - Parts top and bottom `#070607` curtains (`0.48s cubic-bezier(0.77, 0, 0.175, 1)`) and fires `onRevealStart` after `90ms` to synchronize the hero typography reveal.
  - Unmounts cleanly (`phase === 'done'`) after `500ms` so zero overlay overhead remains.

### FR-2: Scroll-Driven 180-Frame Canvas Engine
- **Source:** [src/components/ScrollSequenceHero.tsx](./src/components/ScrollSequenceHero.tsx), [src/App.tsx](./src/App.tsx)
- **Behavior:**
  - Uses **Lenis** (`duration: 1.25`, `wheelMultiplier: 0.9`, `touchMultiplier: 1.4`) for smooth wheel/touch scroll inertia and `#anchor` navigation.
  - Pins a `100vh` `<canvas>` inside a `560vh` `#sequence` stage (`position: sticky; top: 0`).
  - Preloads all `180` frames in priority order (every 10th keyframe first, then remaining frames in `8`-worker parallel batches) using `img.decode()`.
  - Smooths scroll progress via `requestAnimationFrame` damping (`0.14` lerp factor) and draws only when the rounded frame index or decoded image reference changes.
  - Scales frames with HiDPI clamping (`Math.min(devicePixelRatio, 2)`) and `1.03×` cover overscan (`dy = (ch - dh) * 0.42`) to keep the portrait centered and edges clean.
  - Updates HUD telemetry (`FRM 001 / 180` and crimson progress bar) via direct DOM refs inside `rAF` to avoid React re-render overhead during scrolling.

### FR-3: Split Hero Typography & Scroll Chapters
- **Source:** [src/components/ScrollSequenceHero.tsx](./src/components/ScrollSequenceHero.tsx), [src/styles/theme.css](./src/styles/theme.css)
- **Hero Split (`ARYAN` / `BOSE`):**
  - Positioned at `top: 55%` across left/right edges (`justify-content: space-between`), styled in translucent crimson (`#ff382c`, `opacity: 0.8`, `-webkit-text-stroke: 1px rgba(255, 110, 96, 0.35)`), sized `clamp(1.84rem, 3.36vw, 3.52rem)` on desktop (`clamp(1.58rem, 6.3vw, 2.42rem)` below `768px` at bottom margin).
  - Enters smoothly when `ready` becomes `true` (staggered `0.1s` / `0.22s` inward slide, `blur(8px) → 0`, tracking `0.32em → 0.18em`), followed by continuous counter-drift (`brollDriftLeft` 9s / `brollDriftRight` 9.5s), and parts outward (`±38px`) while fading out between `17%–26%` scroll progress.
- **Subsequent Chapters:**
  - `02 / Visual Direction` ("Carved in *Crimson* Contrast."): fades in/out between `30%–62%` scroll progress on the right.
  - `03 / Next Chapter` ("Ready for *Selected* Works."): fades in/out between `68%–99%` scroll progress centered.

### FR-4: Navigation & Background Audio
- **Source:** [src/components/Navbar.tsx](./src/components/Navbar.tsx), [src/hooks/useBackgroundAudio.ts](./src/hooks/useBackgroundAudio.ts)
- **Navigation:** Top-left crimson slit home emblem (no redundant name text) + right-aligned links (`Sequence`, `Overview`, `Modules`; hidden below `640px`).
- **Audio Controller:**
  - Streams `/audio/bg-music.mp3` (`1,384,128` bytes, full track) via `HTMLAudioElement` (`loop = true`, `preload = 'auto'`, `TARGET_VOLUME = 0.45`).
  - Attempts immediate unmuted playback on mount and `canplay`, handles `StrictMode` `AbortError` cleanly, and falls back to the first `pointerdown` / `mousedown` / `click` / `keydown` / `touchstart` gesture if blocked by browser autoplay policy.
  - Includes a `SOUND` / `MUTED` toggle pill with animated crimson equalizer bars and smooth volume fade (`140ms–180ms`).

### FR-5: Modular Portfolio Body (Phase 1 Stubs)
- **Source:** [src/components/PortfolioExtensionStubs.tsx](./src/components/PortfolioExtensionStubs.tsx)
- **Behavior:**
  - Transitions smoothly out of the pinned sequence into `#overview` and `#modules` cards (`MOD // 01` Selected Works & Case Studies, `MOD // 02` About, Stack & Timeline, `MOD // 03` Direct Contact & Socials) and the `AryanBose // OBSIDIAN & CRIMSON EDITION` footer.

---

## 6. Non-Functional Requirements

- **Performance:** Zero React state updates per scroll frame during scrubbing; DOM HUD & chapter transforms mutate via refs inside `requestAnimationFrame`. Canvas `ctx` created with `{ alpha: false }`.
- **Accessibility:** Semantic landmarks (`header`, `nav`, `main`, `section`, `footer`), ARIA labels on controls/status regions, single `<h1>` (`ARYAN BOSE`) with `<h2>`/`<h3>` hierarchy, and `@media (prefers-reduced-motion: reduce)` fallbacks disabling Lenis smoothing, B-roll drift, and equalizer pulse.
- **Type Safety & Build:** Strict TypeScript (`"strict": true`, `"noUnusedLocals": true`, `"noUnusedParameters": true`) compiled via `tsc -b && vite build`.

---

## 7. Technical Architecture & File Map

```
faceframe/
├── index.html                           # Root document ("AryanBose") & Google Fonts
├── package.json                         # React 19, Vite 6, TypeScript 5.7, Lenis 1.1
├── tsconfig.json / vite.config.ts       # Strict TS & Vite configuration
├── PRD.md                               # Product Requirements Document
├── public/
│   ├── audio/bg-music.mp3               # Full looping background track (1.38 MB)
│   └── frames/ezgif-frame-001..180.jpg  # 180 sequential 1920x1080 portrait frames
└── src/
    ├── main.tsx                         # StrictMode root mount + theme.css import
    ├── vite-env.d.ts                    # Vite client asset type declarations
    ├── App.tsx                          # Lenis setup, audio/sequence hooks, layout composition
    ├── styles/theme.css                 # Color grading tokens, layout, keyframes, responsive rules
    ├── hooks/
    │   ├── useFrameSequence.ts          # Priority 8-worker progressive image decoder
    │   └── useBackgroundAudio.ts        # Streaming HTMLAudioElement loop + mute/gesture logic
    └── components/
        ├── Preloader.tsx                # Sub-1s crimson slit curtain preloader
        ├── Navbar.tsx                   # Top slit emblem, section anchors, SOUND/MUTED toggle
        ├── ScrollSequenceHero.tsx       # 560vh sticky canvas scrubber & split B-roll typography
        └── PortfolioExtensionStubs.tsx  # Phase 1 overview, module cards, and footer
```

---

## 8. Known Constraints & Phase 2 Roadmap

### Known Technical Constraints
- **Browser Autoplay Policy:** Chrome, Edge, Safari, and Firefox block unmuted audio on a fresh visit prior to a trusted user gesture unless the user grants `Sound → Allow` in browser site settings (or an explicit click gate is shown). The current implementation tries immediate unmuted playback and activates cleanly on the first click/key/tap.
- **Media Payload Weight:** `180` JPEGs (`~240–310 KB` each, `~45+ MB` total) + `1.38 MB` MP3 benefit from HTTP caching/CDN compression or optional WebP conversion in production hosting.

### Phase 2 Expansion Roadmap (Upcoming Components)
1. **MOD // 01 — Selected Works & Case Studies:** Replace stub card with interactive project grid/carousel, video/image previews, tech stack tags, and modal/route case study views.
2. **MOD // 02 — About, Stack & Timeline:** Add bio, capabilities matrix, and experience timeline aligned to the `Syne` / `Cormorant Garamond` / `JetBrains Mono` hierarchy.
3. **MOD // 03 — Direct Contact & Socials:** Add inquiry form/drawer, one-click email copy with crimson toast feedback, and social links.
4. **Asset & Deployment Optimization:** Optional WebP frame compression pipeline, Open Graph social preview metadata, and static deployment config (Vercel/Cloudflare).

