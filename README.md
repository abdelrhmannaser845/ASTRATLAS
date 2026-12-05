# ASTRATLAS — Astronomical Star Movement Tracker

**ASTRATLAS** is an interactive, real-time and time-lapse astronomical sky dome web application built with **React, TypeScript, Vite, and HTML5 Canvas**. It computes live horizontal star positions (`Altitude` / `Azimuth`) from a real J2000 bright-star catalog for any observer location and timestamp on Earth.

---

## Features

- **Real Astronomical Coordinate Engine**
  - Converts J2000 equatorial coordinates (`RA`, `Dec`) to local horizontal coordinates (`Altitude`, `Azimuth`) using Julian Date, Greenwich Mean Sidereal Time (GMST), and Local Sidereal Time (LST).
  - Azimuthal equidistant sky-dome projection (zenith at center, horizon at outer ring, North up, East left).
- **Real Star & Constellation Catalog**
  - **83 prominent stars** with accurate J2000 coordinates, apparent visual magnitudes, spectral classes (`O/B/A/F/G/K/M`) mapped to realistic starlight tints, and distances in light-years.
  - **17 major northern & southern constellations** (Orion, Ursa Major, Ursa Minor, Cassiopeia, Canis Major, Cygnus, Lyra, Aquila, Scorpius, Leo, Taurus, Gemini, Auriga, Crux, Centaurus, and more).
- **Interactive Zoom, Pan & Tracking (`1.0x` – `6.0x`)**
  - Cursor-anchored mouse-wheel zoom and click-and-drag panning.
  - **Focus Star** (double-click any star or use the Inspector button) to zoom to `2.6x` and center on it.
  - **Follow Lock** mode keeps the camera locked onto a moving star during time-lapse playback.
  - On-screen floating zoom controls (`+`, zoom readout, `-`, Reset View, Follow Lock).
- **Motion Trails & 24-Hour Trajectory Arcs**
  - Smooth fading diurnal star trails with configurable duration (`15m` – `6h`).
  - Full 24-hour sidereal trajectory path for any selected star (dashed cyan above horizon, dotted below horizon).
- **Observatory-Grade Dark HUD**
  - Automatic screen-space star-label collision avoidance that progressively reveals fainter stars as you zoom in.
  - **Night Vision (Red)** mode for dark-adapted astronomy viewing.
  - Live cursor sky coordinates (`Alt` / `Az`) pill as you sweep across the sky dome.
  - Time-lapse playback controls (`-3600x` to `14400x`), date/time picker, "Now" reset, and live UTC + LST clock.
  - 8 preset cities/observatories, custom latitude/longitude inputs, and browser geolocation.

---

## Tech Stack

- **UI & Build**: React 18, TypeScript (strict mode), Vite 6, Lucide React
- **Rendering**: High-DPI HTML5 Canvas 2D
- **Testing**: Vitest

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
| `npm run test` | Run Vitest unit tests (astronomy & viewport math) |

---

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `+` / `=` | Zoom in |
| `-` | Zoom out |
| `0` | Reset zoom and pan (`1.0x`) |
| `Space` | Play / Pause time simulation |
| `Esc` | Deselect tracked star / close shortcuts popover |
| `Double-click star` | Select and focus (`2.6x`) on star |

---

## Project Structure

```text
src/
├── astronomy/
│   ├── types.ts              # Shared TypeScript interfaces
│   ├── coordinates.ts        # Julian Date, GMST/LST, Eq->Horiz, trails & 24h paths
│   ├── coordinates.test.ts   # Astronomy unit tests
│   ├── viewport.ts           # Zoom, pan, clamping, and inverse sky-point math
│   └── viewport.test.ts      # Viewport math unit tests
├── data/
│   ├── stars.ts              # 83 real J2000 bright stars
│   ├── constellations.ts     # 17 constellation stick-figure definitions
│   └── locations.ts          # 8 preset observer cities & observatories
├── components/
│   ├── SkyCanvas.tsx         # High-DPI interactive Canvas sky dome renderer
│   ├── ZoomControls.tsx      # Floating zoom, reset, and follow-lock toolbar
│   ├── TimeControls.tsx      # Playback, speed presets, date picker & LST clock
│   ├── LocationPanel.tsx     # Presets, Lat/Lon inputs & geolocation
│   ├── StarInspector.tsx     # Searchable catalog & live star telemetry card
│   └── DisplayToggles.tsx    # Trails, constellations, labels, grid & Night Vision
├── App.tsx                   # State orchestration, HUD layout & shortcuts
├── index.css                 # Observatory dark glassmorphism & Night Vision styles
└── main.tsx                  # React entry point
```
