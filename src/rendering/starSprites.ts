import { spectralClassToThemeColor } from '../astronomy/coordinates';
import type { SpectralClass } from '../astronomy/types';
import type { ThemeMode } from './skyTheme';

const SPRITE_SIZE = 64;
const HALF = SPRITE_SIZE / 2;

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const spriteCache = new Map<string, HTMLCanvasElement>();

/**
 * Returns a pre-rendered offscreen Canvas glow + disc + crisp core sprite for
 * a `(mode, spectralClass)` pair. Eliminates per-frame `createRadialGradient`
 * allocations and fixes the star core draw order (colored disc -> crisp core on top).
 */
export function getStarSprite(
  mode: ThemeMode,
  spectralClass: SpectralClass
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;

  const key = `${mode}:${spectralClass}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = SPRITE_SIZE;
  canvas.height = SPRITE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const color = spectralClassToThemeColor(spectralClass, mode);

  if (mode === 'light') {
    // Engraved classical lapis/bronze ink star glyph on Pentelic Marble
    const halo = ctx.createRadialGradient(HALF, HALF, 0, HALF, HALF, HALF);
    halo.addColorStop(0, hexToRgba(color, 0.3));
    halo.addColorStop(0.55, hexToRgba(color, 0.08));
    halo.addColorStop(1, hexToRgba(color, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(HALF, HALF, HALF, 0, Math.PI * 2);
    ctx.fill();

    // Engraved dark ink disc
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(HALF, HALF, 9.2, 0, Math.PI * 2);
    ctx.fill();

    // Fine marble specular pinhole at center
    ctx.fillStyle = '#FAF6EE';
    ctx.beginPath();
    ctx.arc(HALF, HALF, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Luminous star glow halo
    const glow = ctx.createRadialGradient(HALF, HALF, 0, HALF, HALF, HALF);
    glow.addColorStop(0, hexToRgba(color, 0.85));
    glow.addColorStop(0.28, hexToRgba(color, 0.34));
    glow.addColorStop(0.65, hexToRgba(color, 0.08));
    glow.addColorStop(1, hexToRgba(color, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(HALF, HALF, HALF, 0, Math.PI * 2);
    ctx.fill();

    // Colored star disc FIRST
    ctx.fillStyle = hexToRgba(color, 0.94);
    ctx.beginPath();
    ctx.arc(HALF, HALF, 8.8, 0, Math.PI * 2);
    ctx.fill();

    // Crisp luminous white/red core ON TOP (fixes Phase 1.1 overpaint bug)
    ctx.fillStyle = mode === 'nightVision' ? '#fecaca' : '#ffffff';
    ctx.beginPath();
    ctx.arc(HALF, HALF, 5.8, 0, Math.PI * 2);
    ctx.fill();
  }

  spriteCache.set(key, canvas);
  return canvas;
}

export const STAR_SPRITE_DRAW_RATIO = HALF / 9.0;
