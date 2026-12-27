# ASTRATLAS: Brand Guidelines

> Read the moving sky.

ASTRATLAS is an interactive, real-time and time-lapse astronomical sky-dome atlas that projects 83 J2000 bright stars and 17 ancient constellations from any horizon on Earth.

## 1. Brand idea

Rooted in ancient Greek astronomy and mythology—*Astron* (star) and *Atlas* (bearer of the celestial vault *Ouranos*)—ASTRATLAS pairs a sculptural kneeling Atlas grounded on a Doric stylobate plinth with an engraved bronze-inlaid armillary vault and an 8-rayed Hellenic zenith star set.

The brand feels **monumental, luminous, and timeless**—uniting Pentelic marble, Aegean night, Antikythera bronze, and classical epigraphic lettering with exact real-time observatory telemetry. It is **not** cartoon mythology, casino gold foil, or neon sci-fi HUD clichés.

## 2. Logo

| File | Use |
|---|---|
| `logo/astratlas-mark.svg` | Mark alone, Pentelic Marble & light backgrounds |
| `logo/astratlas-mark-on-dark.svg` | Mark alone, Obsidian Aegean & dark backgrounds |
| `logo/astratlas-mark-mono-ink.svg` / `-mono-white.svg` | One-color engraved & stencil uses |
| `logo/astratlas-logo.svg` / `-on-paper.svg` / `-on-dark.svg` | Horizontal Cinzel lockups |
| `logo/astratlas-app-icon.svg` | Aegean Lapis bronze-inlaid medallion icon & favicon (Dark) |
| `logo/astratlas-app-icon-marble.svg` | Pentelic Marble bronze-inlaid medallion icon (Light) |
| `logo/astratlas.ico` | Windows multi-size icon, 16 to 256 px |
| `social/astratlas-social-banner.png` | Obsidian Aegean social preview with Greek meander border, 1280×640 |
| `social/astratlas-social-banner-light.png` | Pentelic Marble light-mode social preview, 1280×640 |
| `astratlas-design-system.figcraft` | Editable 5-artboard FigCraft design system (Dark, Light Marble, Night Vision) |

PNG exports are included. All wordmark glyphs in the SVGs are converted to vector outlines, so no font installation is required.

**Clear space:** Keep at least the width of the 8-rayed zenith star clear on all four sides of the mark or lockup.
**Minimum size:** Mark 16 px; horizontal lockup 120 px wide.

**Don't:**
- Remove the Doric plinth, bronze inner armillary arc, or 5-star set.
- Recolor the mark with neon glows, drop shadows, or metallic gradients.
- Stretch, skew, or flip Atlas to face left.
- Set `ASTRATLAS` in lowercase or swap out the Cinzel epigraphic wordmark.

## 3. Color

| Name | Hex | Role |
|---|---|---|
| Obsidian Aegean | `#090C14` | Primary dark sky ground and light-mode ink |
| Pentelic Marble | `#F3ECE0` | Light archival ground and dark-mode primary text |
| Aegean Lapis | `#1B365D` | Primary brand color on light grounds and app icon medallion |
| Celestial Silver-Blue | `#8FB4E8` | Primary structural brand color on dark sky grounds |
| Olympian Gold | `#DFB15B` | Antikythera bronze-gold focal accent on dark & lapis grounds |
| Burnished Bronze | `#8C5E14` | Engraved bronze accent on Pentelic Marble (AA text compliant) |
| Attic Terracotta | `#E07A55` | Secondary mythic horizon highlight; bridges to Night Vision Red |
| Parchment Mist | `#A8A296` | Secondary limestone-warm text on dark grounds |
| Charcoal Stone | `#4B473F` | Secondary text on Pentelic Marble |

Proportions: 60% ground (`#090C14` or `#F3ECE0`), 30% Aegean Lapis / Silver-Blue structure, 10% Olympian Gold / Bronze accent.

Contrast checks (all WCAG AA text pass):
- Obsidian Aegean `#090C14` on Pentelic Marble `#F3ECE0`: **16.65:1** (AAA)
- Aegean Lapis `#1B365D` on Pentelic Marble `#F3ECE0`: **10.32:1** (AAA)
- Burnished Bronze `#8C5E14` on Pentelic Marble `#F3ECE0`: **4.80:1** (AA text pass)
- Charcoal Stone `#4B473F` on Pentelic Marble `#F3ECE0`: **7.87:1** (AAA)
- Olympian Gold `#DFB15B` on Obsidian Aegean `#090C14`: **9.85:1** (AAA)
- Celestial Silver-Blue `#8FB4E8` on Obsidian Aegean `#090C14`: **9.18:1** (AAA)
- Olympian Gold `#DFB15B` on Aegean Lapis `#1B365D`: **6.11:1** (AA)
- Attic Terracotta `#E07A55` on Obsidian Aegean `#090C14`: **6.59:1** (AA)
- Parchment Mist `#A8A296` on Obsidian Aegean `#090C14`: **7.70:1** (AAA)

*Note: Night Vision mode overrides the dark palette with strict red-spectrum tokens (`#090101`, `#F87171`, `#FCA5A5`) for dark-adapted astronomy viewing.*

## 4. Typography

- **Cinzel SemiBold / Medium (600 / 500):** wordmark (`ASTRATLAS`, uppercase, `+0.11em` tracking), brand taglines, and observatory section titles.
- **Inter Regular / Medium (400 / 500):** UI controls, catalog rows, and body copy.
- **JetBrains Mono (400 / 500 / 600):** live `Alt`, `Az`, `RA`, `Dec`, `UTC`, and `LST` telemetry.
- Fallback: `Georgia, serif`, `system-ui, sans-serif`, and `ui-monospace, monospace`. All fonts are free on Google Fonts.

## 5. Motion, pattern and icons

- **Motion:** Continuous diurnal easing (`cubic-bezier(0.22, 1, 0.36, 1)`) reflecting the steady wheeling of the celestial sphere—never bouncy springs.
- **Pattern:** Use a single-line geometric **Greek meander (key) hairline frieze** in low-opacity Olympian Gold (`30%`) or Burnished Bronze (`32%`) as subtle top/bottom architectural borders on banners, documentation boards, and print exports.
- **Icons:** 1.5 px stroke weight with crisp geometry (`Lucide`), paired with engraved bronze-gold focus reticles on active star targets.

## 6. Voice

1. **Describe the sky, not the software.**
   - Yes: *"Follow Orion and Sirius across tonight's Aegean horizon."*
   - No: *"Render real-time equatorial-to-horizontal coordinate transformations."*
2. **Monumental yet exact, never melodramatic.**
   - Yes: *"Altitude +42.3°, rising east-southeast."*
   - No: *"Unlock the epic godly secrets of the cosmos!"*
3. **Orient the observer first.**
   - Yes: *"Set your latitude, then advance six sidereal hours."*
   - No: *"Configure observer geolocation parameters in the left sidebar."*

## 7. Usage

- **Repo avatar / Favicon:** `logo/astratlas-app-icon.svg` (`public/favicon.svg`) and `logo/astratlas.ico` (`public/favicon.ico`).
- **Social preview:** `social/astratlas-social-banner.png` (1280×640).
- **In-app brand mark:** `src/components/BrandMark.tsx` maps strokes and fills to `--brand-ring` and `--brand-star` for seamless switching between Aegean Observatory Dark and Night Vision Red modes.
