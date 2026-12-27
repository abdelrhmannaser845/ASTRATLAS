import { formatHoursHMS, getLSTHours } from '../astronomy/coordinates';
import type { DisplaySettings, ObserverLocation } from '../astronomy/types';
import { DEFAULT_VIEWPORT } from '../astronomy/viewport';
import { generateMicroDust, renderSkyFrame } from './skyRenderer';
import { resolveThemeMode } from './skyTheme';

function drawMeanderBorder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  color: string
): void {
  const step = 18;
  const cells = Math.floor(width / step);
  const offsetX = x + (width - cells * step) / 2;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  for (let i = 0; i < cells; i++) {
    const ox = offsetX + i * step;
    ctx.moveTo(ox, y + 12);
    ctx.lineTo(ox + 12, y + 12);
    ctx.lineTo(ox + 12, y + 1.5);
    ctx.lineTo(ox + 3, y + 1.5);
    ctx.lineTo(ox + 3, y + 8);
    ctx.lineTo(ox + 8, y + 8);
    ctx.lineTo(ox + 8, y + 4.5);
    ctx.moveTo(ox + 12, y + 12);
    ctx.lineTo(ox + 18, y + 12);
  }
  ctx.stroke();
  ctx.restore();
}

function formatUTCStamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`;
}

/**
 * Generates an archival high-resolution (2000x2240) PNG celestial chart framed
 * with the classical Attic Greek meander border per brand.md Section 5.
 */
export function exportStarChartPNG(params: {
  date: Date;
  observer: ObserverLocation;
  settings: DisplaySettings;
  selectedTargetId: string | null;
}): void {
  const { date, observer, settings, selectedTargetId } = params;
  const width = 1800;
  const height = 2040;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const mode = resolveThemeMode(settings.nightVision, settings.lightMode);
  const dust = generateMicroDust(280);

  renderSkyFrame({
    ctx,
    width,
    height,
    date,
    observer,
    settings,
    selectedTargetId,
    hoveredTargetId: null,
    viewport: DEFAULT_VIEWPORT,
    nowSec: 0,
    reducedMotion: true,
    dust,
    geometryOverride: {
      centerX: width / 2,
      centerY: height / 2 + 12,
      domeRadius: 740,
    },
  });

  // Top & bottom classical Attic Greek meander friezes
  const meanderColor =
    mode === 'nightVision'
      ? 'rgba(248, 113, 113, 0.42)'
      : mode === 'light'
        ? 'rgba(140, 94, 20, 0.46)'
        : 'rgba(223, 177, 91, 0.42)';
  const primaryText =
    mode === 'nightVision'
      ? '#FECACA'
      : mode === 'light'
        ? '#090C14'
        : '#F3ECE0';
  const secondaryText =
    mode === 'nightVision'
      ? '#FCA5A5'
      : mode === 'light'
        ? '#4B473F'
        : '#A8A296';
  const accentText =
    mode === 'nightVision'
      ? '#F87171'
      : mode === 'light'
        ? '#8C5E14'
        : '#DFB15B';

  drawMeanderBorder(ctx, 72, 48, width - 144, meanderColor);
  drawMeanderBorder(ctx, 72, height - 64, width - 144, meanderColor);

  // Header epigraphic inscription
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = primaryText;
  ctx.font = '600 44px "Cinzel", Georgia, serif';
  ctx.fillText('A S T R A T L A S', width / 2, 128);

  ctx.fillStyle = accentText;
  ctx.font = '500 18px "Inter", sans-serif';
  ctx.fillText(
    `${observer.name.toUpperCase()}  ·  ${Math.abs(observer.latitude).toFixed(2)}°${observer.latitude >= 0 ? 'N' : 'S'}, ${Math.abs(observer.longitude).toFixed(2)}°${observer.longitude >= 0 ? 'E' : 'W'}`,
    width / 2,
    164
  );

  // Footer telemetry bar
  const lst = formatHoursHMS(getLSTHours(date, observer.longitude));
  ctx.fillStyle = secondaryText;
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(
    `${formatUTCStamp(date)}   ·   LST ${lst}   ·   ${settings.projection === 'stereographic' ? 'STEREOGRAPHIC' : 'AZIMUTHAL EQUIDISTANT'}   ·   MAG ≤ ${settings.maxMagnitude.toFixed(1)}`,
    width / 2,
    height - 96
  );
  ctx.restore();

  const slug = observer.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const isoDay = date.toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.download = `astratlas-${slug || 'sky'}-${isoDay}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
