# ASTRATLAS — Improvement Plan

> *Read the moving sky.*  
> Comprehensive technical, astronomical, UX, visual-identity, and engineering improvement roadmap derived from a full codebase audit.

---

## 1. Current State Baseline

| Dimension | Current Baseline |
| --- | --- |
| **Stack** | React 18, TypeScript 5.7 (strict), Vite 6, Lucide React, HTML5 Canvas 2D |
| **Catalog** | 83 J2000 bright stars (mag `-1.46` to `4.35`), 17 constellations, 9 preset observatories/cities |
| **Visual Modes** | Aegean Night (Dark), Pentelic Marble (Light), Night Vision (Red) — recently aligned with `ASTRATLAS Visual Identity/brand.md` |
| **Build & Tests** | `npm run typecheck` passes cleanly; `npm run test` passes 13/13 Vitest unit tests (`coordinates.test.ts`, `viewport.test.ts`) |
| **Key Strengths** | Zero external astronomy dependencies, crisp azimuthal equidistant math, cursor-anchored zoom/pan, strong Hellenic brand identity |
| **Top Risks** | No `.gitignore` (6,601 `node_modules/` files tracked in git), 60–120 FPS full-tree React re-renders during playback, Light/Night-Vision contrast regressions, and a 1,327-line monolithic `SkyCanvas.tsx` |

---

## 2. Priority Overview & Execution Status

| Phase | Priority | Status | Theme | Primary Outcome |
| --- | --- | --- | --- | --- |
| **Phase 0** | **P0** | Done | Repository Hygiene, CI & Docs | Clean git history (`.gitignore`, `.gitattributes`, untracked `node_modules`/`dist`), ESLint 9, GitHub Actions CI, synced `README.md` |
| **Phase 1** | **P1** | Done | Bug Fixes, Brand & Accessibility Polish | Fixed star core overpaint, WCAG contrast in Pentelic Marble, red-only Night Vision, legacy CSS tokens, stale hover tooltip, controlled Lat/Lon drafts, Follow Lock unlock, `:focus-visible` & `prefers-reduced-motion` |
| **Phase 2** | **P2** | Done | Performance & Canvas Architecture | Decoupled `SimulationClock` + single RAF loop, isolated `CursorCoordsPill`, offscreen star sprites, batched trails, memoized HA-anchored 24h paths, unified label solver, modular `src/rendering/` split |
| **Phase 3** | **P3** | Done | Astronomical Fidelity & Planetarium Features | IAU/Meeus precession, Bennett refraction, real Galactic Plane Milky Way, Rise/Transit/Set, offline Sun/Moon/5 Planētai, 248 stars with Bayer designations, 45 constellations, 18 DSOs, Equator/Ecliptic/Meridian, Stereographic projection |
| **Phase 4** | **P4** | Done | Persistence, Export, Touch & Test Coverage | `localStorage` + shareable sky URLs, archival PNG chart export with Greek meander border, pinch-to-zoom, mobile drawer auto-exclusion, expanded shortcuts, `ErrorBoundary`, 35 passing Vitest + RTL tests & visual QA across all 3 themes |

---

## Phase 0 (P0) — Repository Hygiene, CI & Documentation Sync

### 0.1 Add `.gitignore` and Untrack Build & Dependency Artifacts
- **Evidence**: Repository has no `.gitignore`; `git ls-files node_modules` reports **6,601 tracked files** (`node_modules/.vite/vitest/results.json` dirties `git status` after every test run), `dist/` is tracked, and `ASTRATLAS Visual Identity.zip` (4.16 MB) duplicates `ASTRATLAS Visual Identity/`.
- **Action**:
  1. Add `.gitignore` excluding `node_modules/`, `dist/`, `.vite/`, `coverage/`, `*.log`, `.DS_Store`, and `*.zip` archives.
  2. Untrack committed artifacts via `git rm -r --cached node_modules dist`.
  3. Remove duplicate `ASTRATLAS Visual Identity.zip` (keep the unpacked `ASTRATLAS Visual Identity/` directory or move editable design sources cleanly).
  4. Add `.gitattributes` (`* text=auto eol=lf`) to eliminate Windows CRLF/LF warnings across `src/` and `README.md`.
- **Acceptance**: `git status` remains clean after `npm run build` and `npm test`; repo footprint drops dramatically.

### 0.2 Add Linting, Formatting & Automated CI
- **Evidence**: `package.json` includes `typecheck` and `test`, but no ESLint, Prettier, or CI workflow.
- **Action**:
  1. Add ESLint (flat config with `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`) and Prettier.
  2. Add `"lint"` and `"format:check"` scripts to `package.json`.
  3. Add `.github/workflows/ci.yml` running `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` on PRs and pushes to `main`.
- **Acceptance**: CI passes green with zero lint, type, or test failures.

### 0.3 Synchronize Documentation & Comments
- **Evidence**:
  - `README.md` states "8 preset cities/observatories", while `src/data/locations.ts` now defines **9** (with `National Observatory, Athens` as default).
  - `README.md` still describes the 24h path as "dashed cyan", omits **Pentelic Marble (Light)** mode, and omits `BrandMark.tsx`, `GreekMeander.tsx`, and `public/favicon.*` from the project tree.
  - `src/data/stars.ts:4` comment says `~78 prominent real stars`, whereas the catalog has **83** stars.
- **Action**: Update `README.md` and code comments so feature list, counts, theme modes, and structure match the implementation.

---

## Phase 1 (P1) — Bug Fixes, Visual Polish & Accessibility Compliance

### 1.1 Fix Dark-Mode Star Core Overpaint Bug
- **Evidence**: `src/components/SkyCanvas.tsx:802-810` paints the white core (`0.72 * radius`) *first* and immediately paints a 90%-opaque colored circle (`0.95 * radius`) on top of it, obscuring the crisp luminous center.
- **Action**: Reverse the draw order — render the colored outer disc (`0.95 * radius`) first, then the crisp bright core (`0.65–0.72 * radius`) on top.
- **Acceptance**: Bright stars display a clean luminous white core framed by their spectral tint halo.

### 1.2 Fix Pentelic Marble WCAG Contrast & Night Vision Red-Spectrum Leaks
- **Evidence**:
  - `src/components/StarInspector.tsx:157-169` applies raw spectral starlight colors (`#dce8ff`, `#f6f5ff`, `#fff3d6`) directly as `color` on `.spectral-badge` against Pentelic Marble's light cream background (`#F0E8D9`) — unreadable and failing WCAG AA contrast.
  - `src/components/StarInspector.tsx:157-169, 327-331` renders blue/white spectral dots in **Night Vision (Red)** mode, violating dark-adapted red-spectrum vision.
  - `src/index.css:9-16` retains legacy token names (`--accent-cyan`, `--accent-emerald`, `--accent-rose`) and hardcodes leftover green `rgba(52, 211, 153, ...)` backgrounds/glows on `.status-badge.visible` (`index.css:890-894`), `.vis-dot.up` (`index.css:1011-1014`), and `.time-status-pill.live` (`index.css:1097-1105`) while using gold text (`#DFB15B`).
- **Action**:
  1. Add theme-aware spectral badge colors: dark-ink equivalents in Pentelic Marble (`#1B365D`, `#8C5E14`, `#9A3F20` — matching `SkyCanvas.tsx:734-739`) and strict red-spectrum colors (`#fca5a5` / `#f87171`) in Night Vision.
  2. Rename semantic CSS tokens cleanly (`--accent-primary`, `--accent-secondary`, `--accent-status`, `--accent-alert`) and replace all residual emerald-green RGBA values with Olympian Gold / Celestial Silver-Blue tokens per `brand.md`.
- **Acceptance**: All text/badges achieve ≥ 4.5:1 WCAG AA contrast in Aegean Night and Pentelic Marble; zero non-red pixels appear in Night Vision mode.

### 1.3 Fix Stale Hover Tooltip & Excessive Mousemove Redraws
- **Evidence**: `src/components/SkyCanvas.tsx:50-52, 1184-1189` stores a frozen `ProjectedStar` snapshot in `hovered` state and calls `setHovered({ projected: hit })` on every pointer move pixel over a star. During time-lapse playback, the tooltip freezes at stale screen coordinates and outdated `Alt`/`Az`; while hovering, every 1px mouse move triggers a full Canvas redraw.
- **Action**: Store only `hoveredStarId: string | null`, update state only when the hovered star ID changes, and derive live position/`Alt`/`Az` from the current frame's projected coordinates.
- **Acceptance**: Hover tooltip tracks moving stars smoothly in real time with live `Alt`/`Az`; stationary-star mouse micro-movements do not trigger unnecessary redraws.

### 1.4 Fix Controlled Coordinate Inputs in `LocationPanel`
- **Evidence**: `src/components/LocationPanel.tsx:43-64` parses `parseFloat(e.target.value)` and returns early on `NaN` while binding `value={Number(observer.latitude.toFixed(4))}`. Typing `-` to enter a southern/western coordinate or clearing the input snaps the previous value back.
- **Action**: Maintain local draft string state (`latDraft`, `lonDraft`) synced when `observer` changes externally, commit valid clamped numbers on change/blur/Enter, and show inline validation feedback for out-of-range values.
- **Acceptance**: Users can freely clear, type `-33.8688`, paste coordinates, and commit cleanly without cursor/value snapping.

### 1.5 Fix Follow Lock & Magnitude-Filter Selection Edge Cases
- **Evidence**:
  - When a followed star sets below `0°` altitude, `SkyCanvas.tsx:256` stops panning while `followSelected` stays `true`, and `StarInspector.tsx:231` disables the `Follow` button — preventing users from toggling Follow off from the inspector.
  - When a user selects a star in `StarInspector` whose magnitude exceeds `settings.maxMagnitude`, `SkyCanvas.tsx:373` excludes the star from drawing while `SkyCanvas.tsx:819` still draws the pulsing reticle around empty sky.
  - `App.tsx:110-123` (`{visibleStarsCount} visible`) filters by `maxMagnitude`, whereas `StarInspector.tsx:96-99` (`{visibleCount}/{stars.length} up`) does not — showing conflicting numbers in the HUD.
- **Action**:
  1. Allow toggling Follow Lock off at any time (keep `Follow` enabled when `followSelected === true`) and display a subtle status note ("Below horizon — waiting to rise") when locked onto a set star.
  2. Always render the currently `selectedStarId` when above the horizon, even if fainter than `maxMagnitude` (with a subtle indicator in the inspector if beyond the active magnitude filter).
  3. Clarify HUD counts (e.g., show `{shown}/{up} visible` or align filter definitions explicitly).

### 1.6 Stabilize 24-Hour Trajectory Path & Horizon Crossings
- **Evidence**: `src/astronomy/coordinates.ts:187-209` computes `compute24HourPath` starting from `date.getTime()`. As `date` advances, the dashed stroke pattern crawls/shimmers along the arc every frame, and horizon crossings leave small gaps between the last above-horizon sample and `Alt = 0°`.
- **Action**: Sample the diurnal circle by fixed Hour Angle (`HA ∈ [-12h, +12h]`) anchored at upper culmination (`HA = 0`) and linearly interpolate exact `Alt = 0°` crossing points so the above- and below-horizon arcs meet cleanly right at the horizon rim without dash crawl.

### 1.7 Keyboard Accessibility, Focus Management & Reduced Motion
- **Evidence**:
  - `src/index.css:651, 783, 1152` suppresses default focus outlines (`outline: none`) with no `:focus-visible` indicator across buttons, toggle switches, range sliders, and catalog rows.
  - `StarInspector.tsx:292` uses `role="listbox"` with `<button role="option">` but lacks ArrowUp/ArrowDown keyboard navigation.
  - `App.tsx:332` renders the shortcuts popover (`role="dialog"`) without click-outside dismissal or focus trapping.
  - Animations (`pulseTick`, twinkle, CSS drawer transitions) ignore `prefers-reduced-motion: reduce`.
- **Action**:
  1. Add consistent `:focus-visible` Olympian Gold / Aegean Lapis focus rings across all interactive elements.
  2. Add ArrowUp/ArrowDown/Home/End keyboard navigation for the star catalog and click-outside dismissal for the shortcuts popover.
  3. Respect `prefers-reduced-motion: reduce` in both CSS and Canvas (static reticle & zero twinkle).
  4. Prevent dark flash on initial load in `index.html:18` once theme persistence is added (inline tiny pre-paint theme script).

---

## Phase 2 (P2) — 60 FPS Performance & Rendering Architecture

### 2.1 Decouple High-Frequency Simulation Clock from React Tree Re-renders
- **Evidence**:
  - `src/App.tsx:86-107` calls `setDate(...)` inside `requestAnimationFrame` (~60 FPS), triggering a full `<App />` re-render every frame: re-evaluating `visibleStarsCount`, re-sorting/re-filtering all 83 stars and reconciling 83 DOM rows in `StarInspector`, and re-rendering `TimeControls` (even though UTC/LST displays have 1-second precision).
  - `src/components/SkyCanvas.tsx:274-283` spawns a *second* 60 FPS RAF loop (`setPulseTick`) whenever a star is selected — causing up to **120 canvas redraws/sec** when playing with a star selected.
  - `src/components/SkyCanvas.tsx:1179` invokes `onCursorCoordsChange(hCoords)` on every mousemove pixel, forcing full `<App />` re-renders just to update the bottom-left pill.
- **Action**:
  1. Move the simulation clock into a lightweight imperative store/controller (`SimulationClock` with `ref` + listener subscriptions) that drives a **single unified `requestAnimationFrame` loop** inside `SkyCanvas` (handling time stepping, follow-lock camera tracking, reticle rotation, and micro-dust twinkle in one pass).
  2. Throttle UI HUD updates (`TimeControls`, `StarInspector` live Alt/Az, `visibleStarsCount`) to ~2–4 Hz (or only when displayed formatted values / star horizon crossings change), while keeping `SkyCanvas` at native display refresh rate (60/120 Hz).
  3. Isolate `CursorCoordsPill` so it subscribes directly to pointer updates without re-rendering `<App />`.
- **Acceptance**: React DevTools Profiler shows ≤ 4 React commits/sec during 60 FPS time-lapse playback (down from 60–120/sec) and zero `<App />` re-renders on pointer hover/move.

### 2.2 Optimize Astronomical Math & Canvas 2D Draw Calls
- **Evidence**:
  - `SkyCanvas.tsx:644-696` computes `computeStarTrail` for every visible star every frame (~83 × 37 ≈ 3,071 `new Date` allocations + 3,071 `getGMSTHours` calls + ~3,000 individual `ctx.stroke()` calls per frame).
  - `SkyCanvas.tsx:504-514` recomputes `compute24HourPath` (129 trig evaluations) every frame even though the diurnal circle only depends on `(star.decDeg, observer.latitude, domeGeometry)`.
  - `SkyCanvas.tsx:698-815` constructs up to 83 `createRadialGradient` objects every frame.
  - `App.tsx:51-57` duplicates `computeDomeGeometry` as `estimateDomeRadius()`, risking zoom/pan clamping drift.
- **Action**:
  1. Precompute static trigonometric constants per star (`raRad`, `sinDec`, `cosDec`) once at module load, and hoist `sinLat`, `cosLat`, and per-step `lstRad` arrays once per frame outside the star loop.
  2. Memoize the 24-hour trajectory path by `(starId, observer.latitude, domeGeometry)` — zero per-frame recomputation.
  3. Pre-render offscreen star-glow sprite canvases per spectral class & theme (`drawImage` instead of 83 per-frame `createRadialGradient` allocations), enabling effortless scaling to 1,000+ stars.
  4. Bucket trail segments by opacity bands (e.g., 4–6 alpha buckets per color or quadratic `Path2D` batches) to slash `ctx.stroke()` calls by > 80%.
  5. Share a single `computeDomeGeometry(width, height)` helper in `src/astronomy/viewport.ts` and track actual canvas container dimensions via ref/callback instead of `window.innerWidth`.
- **Acceptance**: Frame render time stays `< 4 ms` on desktop (and `< 8 ms` on mid-range mobile) with 6-hour trails enabled.

### 2.3 Improve Label Layout & Constellation Geometry
- **Evidence**:
  - `SkyCanvas.tsx:969-1071` places constellation labels before star labels without adding constellation bounding boxes to `placedBoxes`, causing star names to collide with constellation names.
  - `SkyCanvas.tsx:624-637` averages only currently visible star positions for constellation centroids, causing labels to jump abruptly as stars rise or set.
  - `SkyCanvas.tsx:617-620` draws straight chords to below-horizon endpoints rather than interpolating horizon intersections.
- **Action**:
  1. Unify star + constellation labels into one priority-ordered collision solver (selected star → hovered star → bright stars → constellations → fainter stars) with multi-position fallback placement (right, left, top, bottom of star).
  2. Compute stable constellation anchor points in equatorial `(RA, Dec)` space (or clip constellation edges analytically at `Alt = 0°`) so labels glide smoothly instead of jumping at the horizon.

### 2.4 Refactor `SkyCanvas.tsx` (1,327 Lines) into Cohesive Modules
- **Evidence**: `src/components/SkyCanvas.tsx` combines canvas sizing, theme palettes, dust generation, star/trail/grid/reticle rendering, collision-avoiding label layout, pointer/wheel/drag interaction, follow-lock camera effects, and tooltip JSX in one 1,327-line file.
- **Action**: Split cleanly into:
  - `src/rendering/skyTheme.ts` (typed Aegean Night / Pentelic Marble / Night Vision palettes)
  - `src/rendering/starSprites.ts` (offscreen sprite cache)
  - `src/rendering/skyRenderer.ts` (pure Canvas 2D render pipeline)
  - `src/rendering/labelLayout.ts` (collision-free star & constellation label placer, unit-testable)
  - `src/components/useSkyInteraction.ts` (wheel, drag, pinch-zoom, hit-testing)
  - `src/components/SkyTooltip.tsx` (presentational hover card)
  - Thin `src/components/SkyCanvas.tsx` orchestration shell (< 250 lines).

---

## Phase 3 (P3) — Astronomical Fidelity & Observatory Features

### 3.1 Precession of the Equinoxes & Atmospheric Refraction
- **Evidence**: `src/astronomy/coordinates.ts:50-75` converts J2000 `RA`/`Dec` directly without epoch precession (~21′ drift between J2000 and 2026; severe drift for historical dates like classical Athens 450 BCE) or horizon atmospheric refraction (~34′ apparent lift at `Alt = 0°`).
- **Action**:
  1. Implement lightweight IAU/Meeus precession (`precessJ2000ToDate(ra, dec, jd)`) so historical and future sky views are accurate across millennia.
  2. Add optional Bennett atmospheric refraction adjustment (toggleable in Display Overlays, on by default for observational realism).
- **Acceptance**: Unit tests verify Polaris position in 2026 vs 2000 vs 2000 BCE (Thuban near north pole!) and refraction lift at `0°`, `5°`, `45°`, and `90°`.

### 3.2 True Galactic Plane / Milky Way Projection
- **Evidence**: `src/components/SkyCanvas.tsx:498-524` draws a static rotated radial ellipse (`ctx.rotate(-0.58)`) that never rotates with Local Sidereal Time or changes with observer latitude.
- **Action**: Replace the static gradient with a real Galactic-coordinate (`b = 0°`, North Galactic Pole `RA = 12h 51.4m, Dec = +27° 07.7'`) ribbon polygon projected through `equatorialToHorizontal` with subtle brightness modulation toward Sagittarius/Cygnus and a toggle in Display Overlays.
- **Acceptance**: The Milky Way arches authentically through Cygnus, Scorpius, Crux, and Cassiopeia and wheels across the dome as time advances.

### 3.3 Rise, Transit (Culmination) & Set Telemetry
- **Evidence**: Selecting a below-horizon star currently yields disabled `Focus`/`Follow` buttons and no indication of when it becomes visible.
- **Action**:
  1. Add analytical `computeRiseTransitSet(raHours, decDeg, date, observer)` in `src/astronomy/coordinates.ts` using `cos(H₀) = (sin(h₀) - sin(φ)sin(δ)) / (cos(φ)cos(δ))`, reporting `circumpolar`, `neverRises`, or exact UTC/local **Rise**, **Upper Transit (+ Max Altitude)**, and **Set** times.
  2. Display Rise / Transit / Set in `StarInspector` and add a **"Jump to Transit / Rise"** quick-action button when inspecting a below-horizon star.

### 3.4 Solar System *Planētai* (Sun, Moon & Classical Naked-Eye Planets)
- **Evidence**: ASTRATLAS currently renders only fixed stars; adding the Sun, Moon, and 5 classical planets (*planētai*, "wanderers") fits the Greek astronomical heritage while requiring zero external APIs.
- **Action**:
  1. Implement compact offline orbital ephemeris (`src/astronomy/solarSystem.ts`, Meeus/Schlyter elements) for **Sun, Moon (with illuminated phase fraction & crescent rendering), Mercury, Venus, Mars, Jupiter, and Saturn**.
  2. Add a **"Solar System"** overlay toggle, clickable planet/Moon inspection cards (showing distance in AU/km, apparent magnitude, phase %, elongation), and an optional **"Twilight & Daylight Sky"** toggle driven by solar altitude (astronomical `-18°`, nautical `-12°`, civil `-6°`, day `> 0°`, with dark-sky override).

### 3.5 Expanded Star, Constellation & Deep-Sky Catalog
- **Evidence**: Current catalog contains 83 stars (mag ≤ 4.35) and 17 constellations; the FigCraft design mockups (`03`/`04`) already show **Bayer designations** (`α Canis Majoris`) not yet present in `Star` metadata.
- **Action**:
  1. Add `bayer` (e.g., `α CMa`, `β Ori`) and optional `greekName` / short classical lore note to the `Star` schema and render Bayer designations in `StarInspector` to match the visual design system.
  2. Expand catalog to **~400–1,000 stars** (down to mag `5.5–6.0`, compact JSON/typed table) and **all 48 Ptolemaic constellations** (expanding to all 88 IAU constellations as a follow-up), plus **~25 bright Messier/Deep-Sky Objects** (M31 Andromeda, M42 Orion Nebula, M45 Pleiades, M13, ω Centauri, LMC/SMC) with a dedicated DSO toggle.

### 3.6 Additional Celestial Reference Overlays & Projection Modes
- **Action**:
  1. Add toggles for **Celestial Equator**, **Ecliptic** (zodiacal great circle with solstice/equinox markers), **Local Meridian (N–Z–S)**, and **Equatorial RA/Dec grid**.
  2. Add a **Projection Mode** selector: **Azimuthal Equidistant** (current default) vs. **Stereographic** (conformal — preserves true constellation shapes near the horizon).

---

## Phase 4 (P4) — Persistence, Export, Touch & Quality Engineering

### 4.1 Local Persistence & Shareable Sky Deep Links
- **Evidence**: Reloading the page resets location, theme, overlays, date/time, and tracked star.
- **Action**:
  1. Persist `observer`, `settings`, and drawer preferences in `localStorage` (with schema versioning and safe JSON fallback).
  2. Support URL query parameters (`?lat=37.9733&lon=23.7181&t=2026-12-27T20:00:00Z&star=sirius&theme=marble&zoom=2.4`) and a **"Share Sky View"** button that copies a permalink to clipboard with toast confirmation.

### 4.2 Archival Star Chart Export (PNG & SVG)
- **Evidence**: `ASTRATLAS Visual Identity/brand.md` Section 5 specifically anticipates **print exports** framed with the Attic Greek meander border.
- **Action**: Add an **"Export Chart"** action producing a clean high-DPI PNG (and/or vector SVG) sky chart in the active theme (Aegean Night or Pentelic Marble) with observer metadata, UTC/LST timestamp, compass rose, and top/bottom Greek meander frieze.

### 4.3 Mobile, Touch & Responsive Ergonomics
- **Evidence**:
  - `SkyCanvas.tsx` has `touchAction: 'none'` but no two-finger pinch-to-zoom handler, and `hitRadius = 14` is small for touch input.
  - `App.tsx:75-80` allows both left and right drawers to stay open simultaneously, overlapping each other on `< 768px` screens.
- **Action**:
  1. Implement multi-touch pinch-to-zoom (midpoint-anchored via `zoomAtPoint`) and single-finger pan on touch devices.
  2. Use adaptive hit radius (`22px` for `pointerType === 'touch'`, `14px` for mouse/pen).
  3. On viewports `< 1024px`, opening one side drawer automatically closes the opposite drawer.

### 4.4 Expanded Keyboard Shortcuts & Power-User Controls
- **Action**: Add observatory shortcuts and list them in the shortcuts popover:
  - `L` Labels · `C` Constellations · `T` Trails · `G` Grid · `M` Marble/Aegean · `N` Night Vision
  - `F` Focus selected star · `Shift+F` Toggle Follow Lock · `/` Focus catalog search
  - `[` / `]` Slower / faster speed preset · `←` / `→` Step time `±15 min` (`Shift` for `±1 hr`) when paused

### 4.5 Resilient Error Handling & Comprehensive Test Suite
- **Evidence**: Only 13 unit tests exist (math-only); zero component, interaction, accessibility, or visual tests exist, and there is no React `ErrorBoundary`.
- **Action**:
  1. Wrap `<App />` in an `ErrorBoundary` with an observatory-styled fallback UI and Canvas 2D unavailable check.
  2. Expand astronomy unit tests: North/South poles (`±90°`), antimeridian (`±180°`), leap years, precession, atmospheric refraction, rise/transit/set, circumpolar/never-rises stars, and solar-system ephemeris verification against known ephemerides.
  3. Add Vitest + React Testing Library tests for `LocationPanel` (negative/draft input, geolocation errors), `TimeControls`, `DisplayToggles` (theme mutual exclusion), `StarInspector`, and global keyboard shortcuts.
  4. Add Playwright smoke + visual regression checks covering Aegean Night, Pentelic Marble, and Night Vision across desktop (`1440×900`) and mobile (`390×844`) viewports.

---

## 3. Recommended Execution Sequence

1. **Immediate Cleanup (Half-day)**: Execute **Phase 0** (`.gitignore`, untrack `node_modules`/`dist`, `.gitattributes`, ESLint/CI, `README.md` sync) so all subsequent PRs have clean diffs and automated checks.
2. **Quick High-Impact Wins (1–2 days)**: Execute **Phase 1** (star core order fix, Pentelic Marble contrast + Night Vision red-only fix, legacy green CSS cleanup, `hoveredStarId` fix, `LocationPanel` draft input, Follow Lock & magnitude selection fixes, `:focus-visible`).
3. **Architecture & Speed Foundation (2–3 days)**: Execute **Phase 2** (decoupled clock + single RAF loop, math hoisting + sprite caching, unified label collision, modularize `SkyCanvas.tsx`) *before* expanding the star catalog so larger datasets run effortlessly at 60 FPS.
4. **Flagship v2 Astronomy Features (3–5 days)**: Execute **Phase 3** (precession/refraction, real Galactic Plane, rise/transit/set, Sun/Moon/planets, Bayer designations + 48 Ptolemaic constellations + expanded star/DSO catalog).
5. **Polish & Launch Readiness (2–3 days)**: Execute **Phase 4** (`localStorage` + shareable URLs, archival PNG/SVG star chart export, mobile pinch-to-zoom, shortcuts, full RTL + Playwright test coverage).
