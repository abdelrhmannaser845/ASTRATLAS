![ASTRATLAS Banner](./ASTRATLAS%20Visual%20Identity/social/astratlas-social-banner.png)

# ASTRATLAS — Astronomical Star Movement Tracker

> Read the moving sky.

**ASTRATLAS** is an interactive, real-time and time-lapse astronomical sky-dome web application built with **React, TypeScript, Vite, and HTML5 Canvas**. It computes live horizontal positions (`Altitude` / `Azimuth`) for catalog stars, classical constellations, deep-sky wonders, the Sun, Moon, and the five classical naked-eye planets (*Planētai*) from any location and timestamp on Earth. See [Brand Guidelines](./ASTRATLAS%20Visual%20Identity/brand.md) for logo, color, and typography specs, and [IMPROVEMENT_PLAN.md](./IMPROVEMENT_PLAN.md) for the engineering roadmap.

---

## Features

- **Observatory-Grade Astronomical Coordinate Engine**
  - Converts J2000 equatorial coordinates (`RA`, `Dec`) with **IAU/Meeus precession** to epoch of date and optional **Bennett atmospheric refraction** near the horizon.
  - Supports **Azimuthal Equidistant** and **Stereographic (Conformal)** sky-dome projections (zenith at center, horizon at outer ring, North up, East left).
  - Analytical **Rise, Upper Transit (Culmination + Max Altitude), Set**, and **Circumpolar / Never Rises** telemetry with one-click "Jump to Transit".
  - Real projected **Galactic Plane / Milky Way** band plus optional **Celestial Equator, Ecliptic, and Meridian** reference arcs.
- **Expanded Star, Constellation, Deep-Sky & Solar System Catalog**
  - **248 real J2000 bright stars** with Bayer designations, spectral classes (`O/B/A/F/G/K/M`), distances in light-years, and classical/observatory notes.
  - **45 classical northern, zodiacal, and southern constellations** with horizon-interpolated stick figures and stable celestial-sphere centroids.
  - **18 iconic Messier & southern Deep-Sky Objects** (Andromeda Galaxy M31, Orion Nebula M42, Pleiades M45, Ptolemy's Cluster M7, Omega Centauri, Magellanic Clouds, etc.).
  - **Offline Solar System *Planētai***: analytical ephemeris for the **Sun** (with optional twilight/daylight sky simulation), **Moon** (with live illuminated phase rendering), **Mercury, Venus, Mars, Jupiter, and Saturn** (with rings).
- **Interactive Zoom, Pan, Touch & Tracking (`1.0x` – `6.0x`)**
  - Cursor-anchored mouse-wheel zoom, click-and-drag panning, and **two-finger pinch-to-zoom** on touch devices.
  - **Focus** (`F` or double-click any target) and **Follow Lock** (`Shift+F`) modes to track moving stars, planets, or the Moon during time-lapse playback.
  - Unified priority-ordered screen-space collision avoidance across planets, stars, constellations, and deep-sky labels.
- **Three Classical Visual Modes & Archival Export**
  - **Aegean Night (Dark)**, **Pentelic Marble (Light)** engraved celestial chart mode, and strict red-spectrum **Night Vision (Red)** mode.
  - Persistent preferences (`localStorage`), **shareable sky deep-link URLs**, and high-resolution **PNG archival star chart export** framed with the Attic Greek meander border.
  - Decoupled 60 FPS `SimulationClock` Canvas loop with throttled HUD updates, pre-rendered star sprites, and `prefers-reduced-motion` support.
  - 9 preset observatories/cities (starting with National Observatory, Athens), custom latitude/longitude editing, and browser geolocation.

---

## Tech Stack

- **UI & Build**: React 18, TypeScript (strict mode), Vite 6, Lucide React
- **Rendering**: High-DPI HTML5 Canvas 2D with offscreen sprite caching
- **Quality & Testing**: Vitest, React Testing Library, ESLint 9, GitHub Actions CI

---

## Getting Started

### Prerequisites

- Node.js 18+

### Installation & Development

```bash
npm install
npm run dev
```

*(On Windows PowerShell with restricted script execution policy, use `npm.cmd` instead of `npm`.)*

Open `http://localhost:5173/` in your browser.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Run TypeScript typecheck and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run typecheck` | Run strict TypeScript check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across `src/` |
| `npm run test` | Run Vitest unit and component tests |

---

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `+` / `-` / `0` | Zoom in / Zoom out / Reset view (`1.0x`) |
| `Space` | Play / Pause time simulation |
| `←` / `→` | Step time `±15m` (`Shift` for `±1h`) |
| `[` / `]` | Slower / faster simulation speed preset |
| `F` / `Shift+F` | Focus selected object / Toggle Follow Lock |
| `L` / `C` / `T` / `G` | Toggle Labels / Constellations / Trails / Alt-Az Grid |
| `M` / `N` | Toggle Pentelic Marble (Light) / Night Vision (Red) |
| `/` / `Esc` | Focus catalog search / Deselect or close dialog |
| `Double-click object` | Select and focus (`2.6x`) on star, planet, or DSO |

---

## Project Structure

```text
public/
├── favicon.svg               # Aegean Lapis medallion favicon
└── favicon.ico               # Multi-size Windows icon
src/
├── astronomy/
│   ├── types.ts              # Shared astronomical & display interfaces
│   ├── coordinates.ts        # JD, GMST/LST, precession, refraction, Eq->Horiz, RTS, Galactic
│   ├── solarSystem.ts        # Offline analytical Sun, Moon & classical planet ephemeris
│   ├── simulationClock.ts    # Decoupled 60 FPS canvas clock with throttled HUD notifications
│   └── viewport.ts           # Shared dome geometry, zoom, pan & inverse projection math
├── data/
│   ├── stars.ts              # 248 real J2000 bright stars with Bayer designations & precomputed trig
│   ├── constellations.ts     # 45 classical constellation stick-figure definitions
│   ├── deepSky.ts            # 18 iconic Messier & southern deep-sky objects
│   └── locations.ts          # 9 preset observer cities & observatories
├── rendering/
│   ├── skyTheme.ts           # Aegean Night, Pentelic Marble & Night Vision Canvas palettes
│   ├── starSprites.ts        # Offscreen pre-rendered star glow & core sprite cache
│   ├── labelLayout.ts        # Unified priority-ordered label collision solver
│   ├── skyRenderer.ts        # Pure Canvas 2D sky dome rendering pipeline
│   └── exportChart.ts        # Archival PNG star chart exporter with Greek meander border
├── utils/
│   └── persistence.ts        # localStorage preferences & shareable URL deep links
├── components/
│   ├── SkyCanvas.tsx         # Thin unified RAF Canvas shell
│   ├── useSkyInteraction.ts  # Wheel, drag, pinch-to-zoom & hit-testing hook
│   ├── SkyTooltip.tsx        # Live hover telemetry card
│   ├── CursorCoordsPill.tsx  # Isolated live Alt/Az cursor coordinates readout
│   ├── StarInspector.tsx     # Searchable stars/planets/DSOs catalog & RTS telemetry card
│   ├── TimeControls.tsx      # Playback, step buttons, speed presets, date picker & LST clock
│   ├── LocationPanel.tsx     # Presets, validated Lat/Lon draft inputs & geolocation
│   ├── DisplayToggles.tsx    # Overlays, projection mode, refraction & theme toggles
│   ├── ZoomControls.tsx      # Floating zoom, reset, and follow-lock toolbar
│   ├── BrandMark.tsx         # Adaptive Greek-mythic kneeling Atlas SVG mark
│   ├── GreekMeander.tsx      # Adaptive Attic Greek meander frieze divider
│   └── ErrorBoundary.tsx     # Observatory fallback error boundary
├── App.tsx                   # State orchestration, HUD layout & shortcuts
├── index.css                 # Classical observatory themes, accessibility & responsive styles
└── main.tsx                  # React entry point wrapped in ErrorBoundary
```
