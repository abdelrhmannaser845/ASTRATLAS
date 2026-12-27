import {
  compute24HourPath,
  DEG_TO_RAD,
  eclipticToEquatorial,
  equatorialToHorizontalFast,
  galacticToEquatorial,
  getLSTHours,
  getPrecessionAngles,
  interpolateHorizonCrossing,
  magnitudeToRadius,
  normalizeHours,
  precessJ2000WithAngles,
  projectSkyPoint,
  spectralClassToColor,
  spectralClassToThemeColor,
  toJulianDate,
} from '../astronomy/coordinates';
import { computeSolarSystemBodies } from '../astronomy/solarSystem';
import type {
  DeepSkyObject,
  DisplaySettings,
  ObserverLocation,
  ProjectedBody,
  ProjectedDSO,
  ProjectedStar,
  ProjectionMode,
  SkyPoint,
  SolarSystemBodyState,
} from '../astronomy/types';
import {
  computeDomeGeometry,
  type DomeGeometry,
  type ViewportTransform,
  worldToScreen,
} from '../astronomy/viewport';
import { CONSTELLATIONS } from '../data/constellations';
import { DEEP_SKY_OBJECTS, DSO_BY_ID } from '../data/deepSky';
import { STAR_BY_ID, STAR_TRIG_BY_ID, STARS } from '../data/stars';
import { type LabelCandidate, layoutLabels } from './labelLayout';
import { resolveThemeMode, SKY_THEMES, type ThemeMode } from './skyTheme';
import { getStarSprite, STAR_SPRITE_DRAW_RATIO } from './starSprites';

export interface DustPoint {
  nx: number;
  ny: number;
  size: number;
  baseAlpha: number;
  phase: number;
  speed: number;
}

export interface SkyHitTarget {
  targetId: string;
  kind: 'star' | 'body' | 'dso';
  name: string;
  subtitle: string;
  x: number;
  y: number;
  altitudeDeg: number;
  azimuthDeg: number;
  magnitude: number;
  color: string;
  detailLabel: string;
  detailValue: string;
  radius: number;
}

export interface SkyFrameResult {
  geometry: DomeGeometry;
  projectedStars: Map<string, ProjectedStar>;
  visibleFilteredStars: ProjectedStar[];
  projectedBodies: ProjectedBody[];
  projectedDSOs: ProjectedDSO[];
  hitTargets: SkyHitTarget[];
  selectedTargetPoint: SkyPoint | null;
  visibleStarCount: number;
}

export interface RenderSkyOptions {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  date: Date;
  observer: ObserverLocation;
  settings: DisplaySettings;
  selectedTargetId: string | null;
  hoveredTargetId: string | null;
  viewport: ViewportTransform;
  nowSec: number;
  reducedMotion: boolean;
  dust: DustPoint[];
  /** Optional custom geometry override (e.g., archival chart export) */
  geometryOverride?: DomeGeometry;
}

const COMPASS_POINTS: { label: string; az: number; cardinal: boolean }[] = [
  { label: 'N', az: 0, cardinal: true },
  { label: 'NE', az: 45, cardinal: false },
  { label: 'E', az: 90, cardinal: true },
  { label: 'SE', az: 135, cardinal: false },
  { label: 'S', az: 180, cardinal: true },
  { label: 'SW', az: 225, cardinal: false },
  { label: 'W', az: 270, cardinal: true },
  { label: 'NW', az: 315, cardinal: false },
];

// Precomputed Galactic Plane sample coordinates (b = 0°, ±7°, ±14°) for true Milky Way projection
interface GalacticNode {
  raHours: number;
  sinDec: number;
  cosDec: number;
  /** Higher weight near Galactic Center (l ≈ 0°) and Cygnus (l ≈ 80°) */
  density: number;
}

const MILKY_WAY_BANDS: { bDeg: number; widthScale: number; nodes: GalacticNode[] }[] = [
  { bDeg: 0, widthScale: 1.0, nodes: [] },
  { bDeg: 7, widthScale: 0.72, nodes: [] },
  { bDeg: -7, widthScale: 0.72, nodes: [] },
];

for (const band of MILKY_WAY_BANDS) {
  for (let l = 0; l < 360; l += 5) {
    const eq = galacticToEquatorial(l, band.bDeg);
    const decRad = eq.decDeg * DEG_TO_RAD;
    // Galactic Center around l = 0°/360° + Cygnus/Carina bright regions
    const centerGlow = 0.55 + 0.45 * Math.cos(l * DEG_TO_RAD);
    band.nodes.push({
      raHours: eq.raHours,
      sinDec: Math.sin(decRad),
      cosDec: Math.cos(decRad),
      density: centerGlow,
    });
  }
}

// Precomputed Ecliptic (beta = 0°) and Celestial Equator (dec = 0°) samples
const ECLIPTIC_NODES: { raHours: number; sinDec: number; cosDec: number }[] = [];
const EQUATOR_NODES: { raHours: number; sinDec: number; cosDec: number }[] = [];
for (let i = 0; i <= 72; i++) {
  const lam = i * 5;
  const ecl = eclipticToEquatorial(lam, 0);
  const eclDecRad = ecl.decDeg * DEG_TO_RAD;
  ECLIPTIC_NODES.push({
    raHours: ecl.raHours,
    sinDec: Math.sin(eclDecRad),
    cosDec: Math.cos(eclDecRad),
  });
  EQUATOR_NODES.push({
    raHours: (i * 24) / 72,
    sinDec: 0,
    cosDec: 1,
  });
}

// Precomputed stable celestial-sphere centroids per constellation (prevents label jumping at horizon)
interface ConstellationAnchor {
  code: string;
  name: string;
  raHours: number;
  sinDec: number;
  cosDec: number;
  memberIds: string[];
}

const CONSTELLATION_ANCHORS: ConstellationAnchor[] = CONSTELLATIONS.map((c) => {
  const memberSet = new Set<string>();
  for (const [a, b] of c.lines) {
    memberSet.add(a);
    memberSet.add(b);
  }
  const memberIds = Array.from(memberSet);
  let sx = 0;
  let sy = 0;
  let sz = 0;
  for (const id of memberIds) {
    const trig = STAR_TRIG_BY_ID[id];
    if (!trig) continue;
    sx += trig.cosDec * Math.cos(trig.raRad);
    sy += trig.cosDec * Math.sin(trig.raRad);
    sz += trig.sinDec;
  }
  const len = Math.hypot(sx, sy, sz) || 1;
  const nx = sx / len;
  const ny = sy / len;
  const nz = sz / len;
  const raHours = normalizeHours((Math.atan2(ny, nx) * (180 / Math.PI)) / 15);
  const decRad = Math.asin(Math.max(-1, Math.min(1, nz)));
  return {
    code: c.code,
    name: c.name.toUpperCase(),
    raHours,
    sinDec: Math.sin(decRad),
    cosDec: Math.cos(decRad),
    memberIds,
  };
});

// Precomputed DSO trig
const DSO_TRIG_BY_ID: Record<string, { sinDec: number; cosDec: number }> =
  Object.fromEntries(
    DEEP_SKY_OBJECTS.map((dso) => {
      const decRad = dso.decDeg * DEG_TO_RAD;
      return [dso.id, { sinDec: Math.sin(decRad), cosDec: Math.cos(decRad) }];
    })
  );

// Memoized 24h trajectory path cache (HA-anchored path is invariant to clock time!)
let cached24hKey = '';
let cached24hPath: SkyPoint[] | null = null;

function getMemoized24hPath(
  targetId: string,
  raHours: number,
  decDeg: number,
  date: Date,
  observer: ObserverLocation,
  geometry: DomeGeometry,
  projection: ProjectionMode,
  refraction: boolean,
  isSolarSystem: boolean
): SkyPoint[] {
  // For fixed stars/DSOs, cache across time within same year/lat/geometry; for moving Moon/planets cache by hour
  const timeBucket = isSolarSystem
    ? Math.floor(date.getTime() / (3600_000 * 6))
    : date.getUTCFullYear();
  const key = `${targetId}|${decDeg.toFixed(3)}|${observer.latitude.toFixed(3)}|${geometry.centerX.toFixed(1)}|${geometry.centerY.toFixed(1)}|${geometry.domeRadius.toFixed(1)}|${projection}|${refraction ? 1 : 0}|${timeBucket}`;

  if (cached24hKey === key && cached24hPath) {
    return cached24hPath;
  }

  cached24hKey = key;
  cached24hPath = compute24HourPath(
    { raHours, decDeg },
    date,
    observer,
    geometry.centerX,
    geometry.centerY,
    geometry.domeRadius,
    128,
    { precess: !isSolarSystem, refraction, projection }
  );
  return cached24hPath;
}

export function generateMicroDust(count: number): DustPoint[] {
  const pts: DustPoint[] = [];
  let seed = 421973;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    pts.push({
      nx: nextRand(),
      ny: nextRand(),
      size: 0.45 + nextRand() * 0.95,
      baseAlpha: 0.06 + nextRand() * 0.16,
      phase: nextRand() * Math.PI * 2,
      speed: 0.6 + nextRand() * 1.4,
    });
  }
  return pts;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
}

function drawSplitPath(
  ctx: CanvasRenderingContext2D,
  points: SkyPoint[],
  wantVisible: boolean,
  geometry: DomeGeometry,
  projection: ProjectionMode
): void {
  if (points.length < 2) return;
  ctx.beginPath();
  let drawing = false;

  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    const matches = pt.visible === wantVisible;

    if (i > 0) {
      const prev = points[i - 1];
      const prevMatches = prev.visible === wantVisible;
      if (prevMatches !== matches) {
        const cross = interpolateHorizonCrossing(
          prev,
          pt,
          geometry.centerX,
          geometry.centerY,
          geometry.domeRadius,
          projection
        );
        if (prevMatches) {
          ctx.lineTo(cross.x, cross.y);
          drawing = false;
        } else {
          ctx.moveTo(cross.x, cross.y);
          ctx.lineTo(pt.x, pt.y);
          drawing = true;
          continue;
        }
      }
    }

    if (matches) {
      if (!drawing) {
        ctx.moveTo(pt.x, pt.y);
        drawing = true;
      } else {
        ctx.lineTo(pt.x, pt.y);
      }
    } else {
      drawing = false;
    }
  }
  ctx.stroke();
}

function drawProjectedCurve(
  ctx: CanvasRenderingContext2D,
  nodes: { raHours: number; sinDec: number; cosDec: number }[],
  lstHours: number,
  sinLat: number,
  cosLat: number,
  geometry: DomeGeometry,
  projection: ProjectionMode,
  refraction: boolean
): void {
  ctx.beginPath();
  let drawing = false;
  let prevPt: SkyPoint | null = null;

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    const horiz = equatorialToHorizontalFast(
      n.raHours,
      n.sinDec,
      n.cosDec,
      lstHours,
      sinLat,
      cosLat,
      refraction
    );
    const pt = projectSkyPoint(
      horiz.altitudeDeg,
      horiz.azimuthDeg,
      geometry.centerX,
      geometry.centerY,
      geometry.domeRadius,
      projection
    );

    if (prevPt && prevPt.visible !== pt.visible) {
      const cross = interpolateHorizonCrossing(
        prevPt,
        pt,
        geometry.centerX,
        geometry.centerY,
        geometry.domeRadius,
        projection
      );
      if (prevPt.visible) {
        ctx.lineTo(cross.x, cross.y);
        drawing = false;
      } else {
        ctx.moveTo(cross.x, cross.y);
        ctx.lineTo(pt.x, pt.y);
        drawing = true;
      }
    } else if (pt.visible) {
      if (!drawing) {
        ctx.moveTo(pt.x, pt.y);
        drawing = true;
      } else {
        ctx.lineTo(pt.x, pt.y);
      }
    } else {
      drawing = false;
    }
    prevPt = pt;
  }
  ctx.stroke();
}

function drawMoonGlyph(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  body: SolarSystemBodyState,
  mode: ThemeMode
): void {
  const phase = body.phaseFraction ?? 0.5;
  const waxing = body.waxing ?? true;

  ctx.save();
  ctx.translate(x, y);

  // Soft lunar glow
  const glowColor =
    mode === 'nightVision'
      ? '#f87171'
      : mode === 'light'
        ? '#8C5E14'
        : '#F3ECE0';
  const glow = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 3.1);
  glow.addColorStop(0, hexToRgba(glowColor, mode === 'light' ? 0.24 : 0.42));
  glow.addColorStop(1, hexToRgba(glowColor, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 3.1, 0, Math.PI * 2);
  ctx.fill();

  // Unlit lunar disc base
  ctx.fillStyle =
    mode === 'nightVision'
      ? '#3B0A0A'
      : mode === 'light'
        ? '#D9CCB5'
        : '#1B253C';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Illuminated lunar hemisphere + terminator ellipse
  const litColor =
    mode === 'nightVision'
      ? '#FCA5A5'
      : mode === 'light'
        ? '#8C5E14'
        : '#F3ECE0';

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = litColor;
  // Draw right half for waxing, left half for waning
  ctx.beginPath();
  if (waxing) {
    ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false);
  } else {
    ctx.arc(0, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false);
  }
  ctx.closePath();
  ctx.fill();

  // Terminator ellipse: rx = r * |1 - 2 * phase|
  const termRx = Math.abs(1 - 2 * phase) * r;
  ctx.fillStyle = phase >= 0.5 ? litColor : mode === 'nightVision' ? '#3B0A0A' : mode === 'light' ? '#D9CCB5' : '#1B253C';
  ctx.beginPath();
  ctx.ellipse(0, 0, termRx, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Crisp lunar limb
  ctx.strokeStyle =
    mode === 'nightVision'
      ? 'rgba(252, 165, 165, 0.7)'
      : mode === 'light'
        ? 'rgba(140, 94, 20, 0.8)'
        : 'rgba(243, 236, 224, 0.65)';
  ctx.lineWidth = Math.max(0.7, r * 0.14);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawDSOGlyph(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dso: DeepSkyObject,
  invSqrtZoom: number,
  strokeColor: string,
  fillColor: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = strokeColor;
  ctx.fillStyle = fillColor;
  ctx.lineWidth = 1.05 * invSqrtZoom;

  const s = 4.6 * invSqrtZoom;
  if (dso.kind === 'galaxy') {
    ctx.rotate(-0.45);
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 1.4, s * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (dso.kind === 'nebula') {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s, 0);
    ctx.lineTo(0, s);
    ctx.lineTo(-s, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.setLineDash([2 * invSqrtZoom, 2 * invSqrtZoom]);
    ctx.beginPath();
    ctx.arc(0, 0, s * 1.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Pure Canvas 2D sky dome rendering pipeline.
 */
export function renderSkyFrame(options: RenderSkyOptions): SkyFrameResult {
  const {
    ctx,
    width,
    height,
    date,
    observer,
    settings,
    selectedTargetId,
    hoveredTargetId,
    viewport: vp,
    nowSec,
    reducedMotion,
    dust,
    geometryOverride,
  } = options;

  const geometry = geometryOverride ?? computeDomeGeometry(width, height);
  const { centerX, centerY, domeRadius } = geometry;
  const mode = resolveThemeMode(settings.nightVision, settings.lightMode);
  const theme = SKY_THEMES[mode];
  const invSqrtZoom = 1 / Math.sqrt(vp.zoom);
  const starScale = 1 / Math.pow(vp.zoom, 0.58);
  const projection = settings.projection;
  const refraction = settings.applyRefraction;

  const jd = toJulianDate(date);
  const precession = getPrecessionAngles(jd);
  const lstHours = getLSTHours(date, observer.longitude);
  const latRad = observer.latitude * DEG_TO_RAD;
  const sinLat = Math.sin(latRad);
  const cosLat = Math.cos(latRad);

  // 1. Background gradient (screen-space)
  const bgGrad = ctx.createRadialGradient(
    centerX,
    centerY,
    domeRadius * 0.4,
    centerX,
    centerY,
    Math.max(width, height) * 0.78
  );
  bgGrad.addColorStop(0, theme.bgStops[0]);
  bgGrad.addColorStop(0.65, theme.bgStops[1]);
  bgGrad.addColorStop(1, theme.bgStops[2]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Subtle outer/inner micro-dust (respects reducedMotion)
  for (let i = 0; i < dust.length; i++) {
    const p = dust[i];
    const twinkle = reducedMotion
      ? 0.85
      : 0.65 + 0.35 * Math.sin(nowSec * p.speed + p.phase);
    const alpha = p.baseAlpha * twinkle * theme.dustAlphaScale;
    ctx.fillStyle = `${theme.dustRgbaPrefix} ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(p.nx * width, p.ny * height, p.size, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Project all catalog stars with hoisted LST & precession
  const projectedStars = new Map<string, ProjectedStar>();
  const visibleFilteredStars: ProjectedStar[] = [];
  let visibleStarCount = 0;

  for (let i = 0; i < STARS.length; i++) {
    const star = STARS[i];
    const prec = precessJ2000WithAngles(star.raHours, star.decDeg, precession);
    const decRad = prec.decDeg * DEG_TO_RAD;
    const horiz = equatorialToHorizontalFast(
      prec.raHours,
      Math.sin(decRad),
      Math.cos(decRad),
      lstHours,
      sinLat,
      cosLat,
      refraction
    );
    const pt = projectSkyPoint(
      horiz.altitudeDeg,
      horiz.azimuthDeg,
      centerX,
      centerY,
      domeRadius,
      projection
    );
    const proj: ProjectedStar = {
      ...pt,
      star,
      color: spectralClassToColor(star.spectralClass),
      radius: magnitudeToRadius(star.magnitude),
    };
    projectedStars.set(star.id, proj);

    const isSelected = star.id === selectedTargetId;
    if (proj.visible) {
      if (star.magnitude <= settings.maxMagnitude) {
        visibleStarCount++;
        visibleFilteredStars.push(proj);
      } else if (isSelected) {
        // Phase 1.5 fix: always draw the selected star even if fainter than maxMagnitude
        visibleFilteredStars.push(proj);
      }
    }
  }

  // 3b. Compute Solar System bodies (always computed when Solar System OR Twilight is active, or a body is selected)
  const needsSolarSystem =
    settings.showSolarSystem ||
    settings.showTwilight ||
    (selectedTargetId?.startsWith('body:') ?? false);
  const solarBodies = needsSolarSystem
    ? computeSolarSystemBodies(date, observer, refraction)
    : [];
  const projectedBodies: ProjectedBody[] = [];
  let sunState: SolarSystemBodyState | null = null;
  for (let i = 0; i < solarBodies.length; i++) {
    const b = solarBodies[i];
    if (b.id === 'sun') sunState = b;
    const pt = projectSkyPoint(
      b.altitudeDeg,
      b.azimuthDeg,
      centerX,
      centerY,
      domeRadius,
      projection
    );
    const radius =
      b.id === 'sun'
        ? 8.5
        : b.id === 'moon'
          ? 7.8
          : Math.max(3.1, magnitudeToRadius(b.magnitude) * 1.15);
    projectedBodies.push({
      ...pt,
      visible: b.visible,
      body: b,
      radius,
    });
  }

  // 3c. Project Deep-Sky Objects
  const projectedDSOs: ProjectedDSO[] = [];
  if (settings.showDeepSky || selectedTargetId?.startsWith('dso:')) {
    for (let i = 0; i < DEEP_SKY_OBJECTS.length; i++) {
      const dso = DEEP_SKY_OBJECTS[i];
      const trig = DSO_TRIG_BY_ID[dso.id];
      const horiz = equatorialToHorizontalFast(
        dso.raHours,
        trig.sinDec,
        trig.cosDec,
        lstHours,
        sinLat,
        cosLat,
        refraction
      );
      const pt = projectSkyPoint(
        horiz.altitudeDeg,
        horiz.azimuthDeg,
        centerX,
        centerY,
        domeRadius,
        projection
      );
      if (pt.visible || dso.id === selectedTargetId) {
        projectedDSOs.push({ ...pt, dso, radius: 5.5 });
      }
    }
  }

  // Resolve selected target point & 24h path
  let selectedTargetPoint: SkyPoint | null = null;
  let path24h: SkyPoint[] | null = null;
  if (selectedTargetId) {
    if (selectedTargetId.startsWith('body:')) {
      const pb = projectedBodies.find((b) => b.body.targetId === selectedTargetId);
      if (pb) {
        selectedTargetPoint = pb;
        if (settings.show24hPath) {
          path24h = getMemoized24hPath(
            selectedTargetId,
            pb.body.raHours,
            pb.body.decDeg,
            date,
            observer,
            geometry,
            projection,
            refraction,
            true
          );
        }
      }
    } else if (selectedTargetId.startsWith('dso:')) {
      const dso = DSO_BY_ID[selectedTargetId];
      const pd = projectedDSOs.find((d) => d.dso.id === selectedTargetId);
      if (pd) selectedTargetPoint = pd;
      if (dso && settings.show24hPath) {
        path24h = getMemoized24hPath(
          dso.id,
          dso.raHours,
          dso.decDeg,
          date,
          observer,
          geometry,
          projection,
          refraction,
          false
        );
      }
    } else {
      const star = STAR_BY_ID[selectedTargetId];
      const ps = projectedStars.get(selectedTargetId);
      if (ps) selectedTargetPoint = ps;
      if (star && settings.show24hPath) {
        path24h = getMemoized24hPath(
          star.id,
          star.raHours,
          star.decDeg,
          date,
          observer,
          geometry,
          projection,
          refraction,
          false
        );
      }
    }
  }

  // 4. World-space camera transform
  ctx.save();
  ctx.translate(centerX + vp.panX, centerY + vp.panY);
  ctx.scale(vp.zoom, vp.zoom);
  ctx.translate(-centerX, -centerY);

  // 4a. Sky dome atmosphere gradient
  const domeGrad = ctx.createRadialGradient(
    centerX,
    centerY,
    0,
    centerX,
    centerY,
    domeRadius
  );
  domeGrad.addColorStop(0, theme.domeStops[0]);
  domeGrad.addColorStop(0.62, theme.domeStops[1]);
  domeGrad.addColorStop(0.92, theme.domeStops[2]);
  domeGrad.addColorStop(1, theme.domeStops[3]);
  ctx.beginPath();
  ctx.arc(centerX, centerY, domeRadius, 0, Math.PI * 2);
  ctx.fillStyle = domeGrad;
  ctx.fill();

  // Optional twilight/daylight atmospheric veil driven by Sun altitude
  if (settings.showTwilight && sunState && mode !== 'nightVision') {
    const sunAlt = sunState.altitudeDeg;
    if (sunAlt > -18) {
      const twilightStrength = Math.max(0, Math.min(1, (sunAlt + 18) / 28));
      const sunPt = projectSkyPoint(
        Math.max(0, sunAlt),
        sunState.azimuthDeg,
        centerX,
        centerY,
        domeRadius,
        projection
      );
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, domeRadius, 0, Math.PI * 2);
      ctx.clip();

      if (mode === 'dark') {
        const skyTint = ctx.createRadialGradient(
          sunPt.x,
          sunPt.y,
          0,
          centerX,
          centerY,
          domeRadius * 1.4
        );
        if (sunAlt < 2) {
          // Civil/Nautical golden-terracotta horizon twilight
          skyTint.addColorStop(
            0,
            `rgba(224, 122, 85, ${(0.28 * twilightStrength).toFixed(3)})`
          );
          skyTint.addColorStop(
            0.55,
            `rgba(27, 54, 93, ${(0.36 * twilightStrength).toFixed(3)})`
          );
          skyTint.addColorStop(1, 'rgba(10, 16, 32, 0)');
        } else {
          // Daylight cerulean dome tint (translucent so stars remain inspectable)
          skyTint.addColorStop(
            0,
            `rgba(143, 180, 232, ${(0.36 * twilightStrength).toFixed(3)})`
          );
          skyTint.addColorStop(
            0.65,
            `rgba(38, 76, 134, ${(0.34 * twilightStrength).toFixed(3)})`
          );
          skyTint.addColorStop(
            1,
            `rgba(22, 46, 84, ${(0.22 * twilightStrength).toFixed(3)})`
          );
        }
        ctx.fillStyle = skyTint;
        ctx.fillRect(
          centerX - domeRadius,
          centerY - domeRadius,
          domeRadius * 2,
          domeRadius * 2
        );
      } else {
        // Warm amber sunlight wash in Pentelic Marble mode
        const warmWash = ctx.createRadialGradient(
          sunPt.x,
          sunPt.y,
          0,
          centerX,
          centerY,
          domeRadius * 1.3
        );
        warmWash.addColorStop(
          0,
          `rgba(223, 177, 91, ${(0.22 * twilightStrength).toFixed(3)})`
        );
        warmWash.addColorStop(1, 'rgba(223, 177, 91, 0)');
        ctx.fillStyle = warmWash;
        ctx.fillRect(
          centerX - domeRadius,
          centerY - domeRadius,
          domeRadius * 2,
          domeRadius * 2
        );
      }
      ctx.restore();
    }
  }

  // Soft outer horizon halo
  const haloGrad = ctx.createRadialGradient(
    centerX,
    centerY,
    domeRadius * 0.96,
    centerX,
    centerY,
    domeRadius + 24 * invSqrtZoom
  );
  haloGrad.addColorStop(0, theme.horizonHalo[0]);
  haloGrad.addColorStop(1, theme.horizonHalo[1]);
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(centerX, centerY, domeRadius + 24 * invSqrtZoom, 0, Math.PI * 2);
  ctx.fill();

  // 4b. Below-horizon 24h trajectory arc (outside dome clip, cleanly meeting Alt = 0°)
  if (path24h && path24h.length > 1) {
    ctx.save();
    ctx.strokeStyle = theme.pathBelowStroke;
    ctx.lineWidth = 1.1 * invSqrtZoom;
    ctx.setLineDash([2 * invSqrtZoom, 5 * invSqrtZoom]);
    drawSplitPath(ctx, path24h, false, geometry, projection);
    ctx.restore();
  }

  // 4c. Clipped sky-dome interior
  ctx.save();
  ctx.beginPath();
  ctx.arc(centerX, centerY, domeRadius, 0, Math.PI * 2);
  ctx.clip();

  // True Galactic Plane / Milky Way projection (replaces static rotated ellipse)
  if (settings.showMilkyWay) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const centerBand = MILKY_WAY_BANDS[0];
    const mwPts: (SkyPoint & { density: number })[] = [];
    for (let i = 0; i < centerBand.nodes.length; i++) {
      const n = centerBand.nodes[i];
      const h = equatorialToHorizontalFast(
        n.raHours,
        n.sinDec,
        n.cosDec,
        lstHours,
        sinLat,
        cosLat,
        false
      );
      const pt = projectSkyPoint(
        h.altitudeDeg,
        h.azimuthDeg,
        centerX,
        centerY,
        domeRadius,
        projection
      );
      mwPts.push({ ...pt, density: n.density });
    }

    // Soft feathered galactic mist using overlapping radial puffs along the real galactic plane
    for (let i = 0; i < mwPts.length; i += 2) {
      const pt = mwPts[i];
      if (pt.altitudeDeg < -16) continue;
      const puffR = domeRadius * (0.14 + 0.06 * pt.density);
      const puff = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, puffR);
      const alphaScale = 0.32 + 0.45 * pt.density;
      if (mode === 'nightVision') {
        puff.addColorStop(0, `rgba(239, 68, 68, ${(0.042 * alphaScale).toFixed(4)})`);
        puff.addColorStop(0.5, `rgba(185, 28, 28, ${(0.018 * alphaScale).toFixed(4)})`);
        puff.addColorStop(1, 'rgba(185, 28, 28, 0)');
      } else if (mode === 'light') {
        puff.addColorStop(0, `rgba(27, 54, 93, ${(0.042 * alphaScale).toFixed(4)})`);
        puff.addColorStop(0.5, `rgba(140, 94, 20, ${(0.02 * alphaScale).toFixed(4)})`);
        puff.addColorStop(1, 'rgba(140, 94, 20, 0)');
      } else {
        puff.addColorStop(0, `rgba(143, 180, 232, ${(0.052 * alphaScale).toFixed(4)})`);
        puff.addColorStop(0.45, `rgba(223, 177, 91, ${(0.022 * alphaScale).toFixed(4)})`);
        puff.addColorStop(1, 'rgba(143, 180, 232, 0)');
      }
      ctx.fillStyle = puff;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, puffR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Alt/Az Grid (supports both Azimuthal Equidistant and Stereographic radial spacing!)
  if (settings.showGrid) {
    ctx.save();
    ctx.strokeStyle = theme.gridStroke;
    ctx.lineWidth = 1 * invSqrtZoom;

    const altRings = [30, 60];
    for (const alt of altRings) {
      const samplePt = projectSkyPoint(
        alt,
        0,
        centerX,
        centerY,
        domeRadius,
        projection
      );
      const r = centerY - samplePt.y;
      ctx.beginPath();
      ctx.setLineDash([3 * invSqrtZoom, 5 * invSqrtZoom]);
      ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.font = `500 ${(10 * invSqrtZoom).toFixed(2)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = theme.gridLabel;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(
        `${alt}°`,
        centerX + 14 * invSqrtZoom,
        centerY - r - 3 * invSqrtZoom
      );
    }

    ctx.setLineDash([2 * invSqrtZoom, 6 * invSqrtZoom]);
    for (let az = 0; az < 360; az += 45) {
      const edge = projectSkyPoint(
        0,
        az,
        centerX,
        centerY,
        domeRadius,
        projection
      );
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(edge.x, edge.y);
      ctx.stroke();
    }

    ctx.setLineDash([]);
    ctx.strokeStyle = theme.zenithCross;
    const cross = 5 * invSqrtZoom;
    ctx.beginPath();
    ctx.moveTo(centerX - cross, centerY);
    ctx.lineTo(centerX + cross, centerY);
    ctx.moveTo(centerX, centerY - cross);
    ctx.lineTo(centerX, centerY + cross);
    ctx.stroke();
    ctx.restore();
  }

  // Optional Celestial Guides: Celestial Equator, Ecliptic, Local Meridian
  if (settings.showCelestialGuides) {
    ctx.save();
    ctx.lineWidth = 1.15 * invSqrtZoom;

    // Local Meridian (N - Zenith - S)
    ctx.strokeStyle = theme.meridianStroke;
    ctx.setLineDash([2 * invSqrtZoom, 4 * invSqrtZoom]);
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - domeRadius);
    ctx.lineTo(centerX, centerY + domeRadius);
    ctx.stroke();

    // Celestial Equator
    ctx.strokeStyle = theme.equatorStroke;
    ctx.setLineDash([5 * invSqrtZoom, 4 * invSqrtZoom]);
    drawProjectedCurve(
      ctx,
      EQUATOR_NODES,
      lstHours,
      sinLat,
      cosLat,
      geometry,
      projection,
      refraction
    );

    // Ecliptic (Zodiacal path of Sun & Planētai)
    ctx.strokeStyle = theme.eclipticStroke;
    ctx.setLineDash([7 * invSqrtZoom, 4 * invSqrtZoom]);
    drawProjectedCurve(
      ctx,
      ECLIPTIC_NODES,
      lstHours,
      sinLat,
      cosLat,
      geometry,
      projection,
      refraction
    );
    ctx.restore();
  }

  // Above-horizon 24h trajectory path
  if (path24h && path24h.length > 1) {
    ctx.save();
    ctx.strokeStyle = theme.pathAboveStroke;
    ctx.lineWidth = 1.6 * invSqrtZoom;
    ctx.setLineDash([6 * invSqrtZoom, 4 * invSqrtZoom]);
    drawSplitPath(ctx, path24h, true, geometry, projection);
    ctx.restore();
  }

  // Constellation stick figures + stable celestial-sphere centroids
  const constellationLabels: { code: string; name: string; x: number; y: number }[] = [];
  if (settings.showConstellations) {
    ctx.save();
    ctx.strokeStyle = theme.constellationStroke;
    ctx.lineWidth = 1.05 * invSqrtZoom;

    for (let cIdx = 0; cIdx < CONSTELLATIONS.length; cIdx++) {
      const constellation = CONSTELLATIONS[cIdx];
      const anchor = CONSTELLATION_ANCHORS[cIdx];
      let hasVisibleStar = false;

      ctx.beginPath();
      for (let lIdx = 0; lIdx < constellation.lines.length; lIdx++) {
        const [aId, bId] = constellation.lines[lIdx];
        const a = projectedStars.get(aId);
        const b = projectedStars.get(bId);
        if (!a || !b) continue;

        if (a.visible && b.visible) {
          hasVisibleStar = true;
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        } else if (a.visible || b.visible) {
          hasVisibleStar = true;
          const cross = interpolateHorizonCrossing(
            a,
            b,
            centerX,
            centerY,
            domeRadius,
            projection
          );
          if (a.visible) {
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(cross.x, cross.y);
          } else {
            ctx.moveTo(cross.x, cross.y);
            ctx.lineTo(b.x, b.y);
          }
        }
      }
      ctx.stroke();

      if (hasVisibleStar) {
        const ch = equatorialToHorizontalFast(
          anchor.raHours,
          anchor.sinDec,
          anchor.cosDec,
          lstHours,
          sinLat,
          cosLat,
          refraction
        );
        if (ch.altitudeDeg >= 2) {
          const cp = projectSkyPoint(
            ch.altitudeDeg,
            ch.azimuthDeg,
            centerX,
            centerY,
            domeRadius,
            projection
          );
          constellationLabels.push({
            code: anchor.code,
            name: anchor.name,
            x: cp.x,
            y: cp.y,
          });
        }
      }
    }
    ctx.restore();
  }

  // Diurnal star trails (hoisted LST array + batched alpha bands!)
  if (settings.showTrails && settings.trailMinutes > 0) {
    const steps = Math.min(28, Math.max(10, Math.round(settings.trailMinutes / 10)));
    const siderealHoursSpan = (settings.trailMinutes / 60) / 0.9972695663;
    const stepLsts = new Float64Array(steps + 1);
    for (let s = 0; s <= steps; s++) {
      // s = 0 oldest, s = steps newest (now)
      const backIdx = steps - s;
      stepLsts[s] = normalizeHours(lstHours - (siderealHoursSpan * backIdx) / steps);
    }

    const bands = 5;
    ctx.save();
    ctx.lineCap = 'round';

    for (let i = 0; i < visibleFilteredStars.length; i++) {
      const proj = visibleFilteredStars[i];
      const star = proj.star;
      const isSelected = star.id === selectedTargetId;
      // Skip faintest trails at 1x zoom to keep high star counts ultra-crisp
      if (!isSelected && star.magnitude > Math.min(settings.maxMagnitude, 3.3 + (vp.zoom - 1) * 0.6)) {
        continue;
      }

      const prec = precessJ2000WithAngles(star.raHours, star.decDeg, precession);
      const decRad = prec.decDeg * DEG_TO_RAD;
      const sinDec = Math.sin(decRad);
      const cosDec = Math.cos(decRad);

      const ptsX = new Float64Array(steps + 1);
      const ptsY = new Float64Array(steps + 1);
      const ptsVis = new Uint8Array(steps + 1);

      for (let s = 0; s <= steps; s++) {
        const h = equatorialToHorizontalFast(
          prec.raHours,
          sinDec,
          cosDec,
          stepLsts[s],
          sinLat,
          cosLat,
          refraction
        );
        const pt = projectSkyPoint(
          h.altitudeDeg,
          h.azimuthDeg,
          centerX,
          centerY,
          domeRadius,
          projection
        );
        ptsX[s] = pt.x;
        ptsY[s] = pt.y;
        ptsVis[s] = pt.visible ? 1 : 0;
      }

      const maxAlpha = isSelected
        ? 0.85
        : Math.min(0.6, 0.2 + (4.5 - Math.min(4.5, star.magnitude)) * 0.08);
      const baseLineW =
        (isSelected
          ? Math.max(1.8, proj.radius * 0.55)
          : Math.max(0.85, proj.radius * 0.36)) * invSqrtZoom;
      const trailColor = theme.trailDefaultColorOverride ?? proj.color;

      // Batch trail into 5 smooth opacity bands (~5x fewer stroke calls!)
      for (let b = 0; b < bands; b++) {
        const startT = Math.max(1, Math.floor((b * steps) / bands) + 1);
        const endT = Math.min(steps, Math.floor(((b + 1) * steps) / bands));
        if (startT > endT) continue;

        const frac = (b + 1) / bands;
        const segAlpha = frac * frac * maxAlpha;
        ctx.strokeStyle = isSelected
          ? `${theme.trailSelectedRgbaPrefix} ${segAlpha.toFixed(3)})`
          : hexToRgba(trailColor, segAlpha);
        ctx.lineWidth = baseLineW * (0.45 + 0.55 * frac);

        ctx.beginPath();
        let anySeg = false;
        for (let t = startT; t <= endT; t++) {
          if (!ptsVis[t - 1] && !ptsVis[t]) continue;
          ctx.moveTo(ptsX[t - 1], ptsY[t - 1]);
          ctx.lineTo(ptsX[t], ptsY[t]);
          anySeg = true;
        }
        if (anySeg) ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Deep-Sky Object markers
  if (settings.showDeepSky) {
    for (let i = 0; i < projectedDSOs.length; i++) {
      const pd = projectedDSOs[i];
      if (!pd.visible) continue;
      drawDSOGlyph(
        ctx,
        pd.x,
        pd.y,
        pd.dso,
        invSqrtZoom,
        theme.dsoStroke,
        theme.dsoFill
      );
    }
  }

  // Real stars rendered via cached offscreen sprites (fast + crisp white core on top!)
  for (let i = 0; i < visibleFilteredStars.length; i++) {
    const proj = visibleFilteredStars[i];
    const { x, y, star } = proj;
    const radius = proj.radius * starScale;
    const isHovered = hoveredTargetId === star.id;
    const isSelected = selectedTargetId === star.id;
    const emphasis = isHovered || isSelected ? 1.24 : 1.0;

    // Subtle 4-point diffraction sparkle for very bright stars
    if (star.magnitude <= 0.6) {
      const spike = radius * 3.1 * emphasis;
      const spikeColor = spectralClassToThemeColor(star.spectralClass, mode);
      ctx.save();
      ctx.strokeStyle = hexToRgba(spikeColor, mode === 'light' ? 0.5 : 0.42);
      ctx.lineWidth = 0.8 * invSqrtZoom;
      ctx.beginPath();
      ctx.moveTo(x - spike, y);
      ctx.lineTo(x + spike, y);
      ctx.moveTo(x, y - spike);
      ctx.lineTo(x, y + spike);
      ctx.stroke();
      ctx.restore();
    }

    const sprite = getStarSprite(mode, star.spectralClass);
    if (sprite) {
      const drawHalf = radius * STAR_SPRITE_DRAW_RATIO * emphasis;
      ctx.drawImage(sprite, x - drawHalf, y - drawHalf, drawHalf * 2, drawHalf * 2);
    } else {
      // Fallback for non-DOM environments
      const color = spectralClassToThemeColor(star.spectralClass, mode);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.95 * emphasis, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = mode === 'light' ? '#FAF6EE' : mode === 'nightVision' ? '#fecaca' : '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0.5, radius * 0.62 * emphasis), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Solar System Planētai (Sun, Moon with phase, Mercury–Saturn)
  if (settings.showSolarSystem) {
    for (let i = 0; i < projectedBodies.length; i++) {
      const pb = projectedBodies[i];
      if (!pb.visible) continue;
      const r = pb.radius * starScale;
      const bodyColor =
        mode === 'nightVision'
          ? '#f87171'
          : mode === 'light'
            ? pb.body.id === 'mars'
              ? '#B43D21'
              : '#8C5E14'
            : pb.body.color;

      if (pb.body.id === 'moon') {
        drawMoonGlyph(ctx, pb.x, pb.y, r, pb.body, mode);
      } else if (pb.body.id === 'sun') {
        const sunGlow = ctx.createRadialGradient(pb.x, pb.y, 0, pb.x, pb.y, r * 3.2);
        sunGlow.addColorStop(0, hexToRgba(bodyColor, mode === 'light' ? 0.55 : 0.85));
        sunGlow.addColorStop(0.45, hexToRgba(bodyColor, 0.25));
        sunGlow.addColorStop(1, hexToRgba(bodyColor, 0));
        ctx.fillStyle = sunGlow;
        ctx.beginPath();
        ctx.arc(pb.x, pb.y, r * 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = bodyColor;
        ctx.beginPath();
        ctx.arc(pb.x, pb.y, r * 0.95, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = mode === 'light' ? '#8C5E14' : '#DFB15B';
        ctx.lineWidth = 1.1 * invSqrtZoom;
        ctx.beginPath();
        ctx.arc(pb.x, pb.y, r * 1.35, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Classical planets with subtle halo + Saturnian ring for Saturn
        const glow = ctx.createRadialGradient(pb.x, pb.y, 0, pb.x, pb.y, r * 3.2);
        glow.addColorStop(0, hexToRgba(bodyColor, mode === 'light' ? 0.36 : 0.65));
        glow.addColorStop(1, hexToRgba(bodyColor, 0));
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pb.x, pb.y, r * 3.2, 0, Math.PI * 2);
        ctx.fill();

        if (pb.body.id === 'saturn') {
          ctx.save();
          ctx.translate(pb.x, pb.y);
          ctx.rotate(-0.42);
          ctx.strokeStyle = hexToRgba(bodyColor, 0.88);
          ctx.lineWidth = 1.2 * invSqrtZoom;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 2.15, r * 0.72, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.fillStyle = bodyColor;
        ctx.beginPath();
        ctx.arc(pb.x, pb.y, r * 0.95, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle =
          mode === 'nightVision'
            ? 'rgba(252, 165, 165, 0.75)'
            : mode === 'light'
              ? 'rgba(27, 54, 93, 0.55)'
              : 'rgba(223, 177, 91, 0.65)';
        ctx.lineWidth = 0.85 * invSqrtZoom;
        ctx.beginPath();
        ctx.arc(pb.x, pb.y, r * 1.4, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  // Animated (or static for reducedMotion) targeting reticle for selected visible target
  if (selectedTargetPoint && selectedTargetPoint.visible) {
    const pulse = reducedMotion ? 0.35 : 0.5 + 0.5 * Math.sin(nowSec * 3.8);
    const rot = reducedMotion ? 0 : nowSec * 0.45;
    const baseR = 13 * invSqrtZoom;
    const outerR = baseR + pulse * 5 * invSqrtZoom;

    ctx.save();
    ctx.translate(selectedTargetPoint.x, selectedTargetPoint.y);

    ctx.strokeStyle = `${theme.reticleOuterRgbaPrefix} ${(0.58 - pulse * 0.22).toFixed(3)})`;
    ctx.lineWidth = 1.4 * invSqrtZoom;
    ctx.beginPath();
    ctx.arc(0, 0, outerR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(rot);
    ctx.strokeStyle = theme.reticleInner;
    ctx.lineWidth = 1.6 * invSqrtZoom;
    const arcSpan = Math.PI * 0.22;
    for (let q = 0; q < 4; q++) {
      const start = q * (Math.PI / 2) - arcSpan / 2;
      ctx.beginPath();
      ctx.arc(0, 0, baseR, start, start + arcSpan);
      ctx.stroke();
    }
    ctx.restore();
  }

  // End sky-dome clip
  ctx.restore();

  // 4d. Crisp Engraved Double Horizon Circle + degree ticks + 8-point Compass Rose
  ctx.save();
  ctx.strokeStyle = theme.horizonOuterRing;
  ctx.lineWidth = 1.6 * invSqrtZoom;
  ctx.beginPath();
  ctx.arc(centerX, centerY, domeRadius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = theme.horizonInnerRing;
  ctx.lineWidth = 0.9 * invSqrtZoom;
  ctx.beginPath();
  ctx.arc(centerX, centerY, domeRadius - 6 * invSqrtZoom, 0, Math.PI * 2);
  ctx.stroke();

  for (let az = 0; az < 360; az += 15) {
    const isMajor = az % 45 === 0;
    const tickLen = (isMajor ? 7 : 3.5) * invSqrtZoom;
    const azRad = az * DEG_TO_RAD;
    const sinA = Math.sin(azRad);
    const cosA = Math.cos(azRad);
    ctx.strokeStyle = isMajor ? theme.tickMajor : theme.tickMinor;
    ctx.lineWidth = (isMajor ? 1.3 : 1) * invSqrtZoom;
    ctx.beginPath();
    ctx.moveTo(centerX - domeRadius * sinA, centerY - domeRadius * cosA);
    ctx.lineTo(
      centerX - (domeRadius + tickLen) * sinA,
      centerY - (domeRadius + tickLen) * cosA
    );
    ctx.stroke();
  }

  const labelRadius = domeRadius + 20 * invSqrtZoom;
  for (let i = 0; i < COMPASS_POINTS.length; i++) {
    const cp = COMPASS_POINTS[i];
    const azRad = cp.az * DEG_TO_RAD;
    const lx = centerX - labelRadius * Math.sin(azRad);
    const ly = centerY - labelRadius * Math.cos(azRad);
    const fontSize = (cp.cardinal ? 12.5 : 10) * invSqrtZoom;
    ctx.font = cp.cardinal
      ? `700 ${fontSize.toFixed(2)}px "Cinzel", Georgia, serif`
      : `500 ${fontSize.toFixed(2)}px "JetBrains Mono", monospace`;
    ctx.fillStyle =
      cp.label === 'N'
        ? theme.compassNorth
        : cp.cardinal
          ? theme.compassCardinal
          : theme.compassIntercardinal;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cp.label, lx, ly);
  }
  ctx.restore();

  // Restore world camera transform -> crisp screen space
  ctx.restore();

  // 5. Screen-space unified collision-free labels (clipped to zoomed dome circle)
  const domeScreenCenter = worldToScreen(centerX, centerY, centerX, centerY, vp);
  const domeScreenRadius = domeRadius * vp.zoom;

  ctx.save();
  ctx.beginPath();
  ctx.arc(
    domeScreenCenter.x,
    domeScreenCenter.y,
    domeScreenRadius,
    0,
    Math.PI * 2
  );
  ctx.clip();

  const labelCandidates: LabelCandidate[] = [];
  const magLimitForLabels = Math.min(
    settings.maxMagnitude,
    2.0 + (vp.zoom - 1) * 0.95
  );

  // Solar System body labels
  if (settings.showSolarSystem) {
    const bodyFont = '600 11px "Inter", sans-serif';
    ctx.font = bodyFont;
    for (let i = 0; i < projectedBodies.length; i++) {
      const pb = projectedBodies[i];
      if (!pb.visible) continue;
      const sp = worldToScreen(pb.x, pb.y, centerX, centerY, vp);
      const isSel = pb.body.targetId === selectedTargetId;
      const isHov = pb.body.targetId === hoveredTargetId;
      const text = `${pb.body.symbol} ${pb.body.name}`;
      labelCandidates.push({
        id: pb.body.targetId,
        text,
        x: sp.x,
        y: sp.y,
        anchorRadius: Math.max(6, pb.radius * starScale * vp.zoom),
        priority: isSel ? 0 : isHov ? 1 : 5 + i,
        category: isSel ? 'selected' : isHov ? 'hovered' : 'body',
        font: bodyFont,
        textWidth: ctx.measureText(text).width,
        textHeight: 13,
      });
    }
  }

  // Star labels
  for (let i = 0; i < visibleFilteredStars.length; i++) {
    const proj = visibleFilteredStars[i];
    const isSel = proj.star.id === selectedTargetId;
    const isHov = proj.star.id === hoveredTargetId;
    if (
      !isSel &&
      !isHov &&
      !(settings.showLabels && proj.star.magnitude <= magLimitForLabels)
    ) {
      continue;
    }
    const sp = worldToScreen(proj.x, proj.y, centerX, centerY, vp);
    const font =
      isSel || isHov
        ? '600 11.5px "Inter", sans-serif'
        : '500 10.5px "Inter", sans-serif';
    ctx.font = font;
    labelCandidates.push({
      id: proj.star.id,
      text: proj.star.name,
      x: sp.x,
      y: sp.y,
      anchorRadius: Math.max(5, proj.radius * starScale * vp.zoom),
      priority: isSel ? 0 : isHov ? 1 : 20 + proj.star.magnitude * 10,
      category: isSel ? 'selected' : isHov ? 'hovered' : 'star',
      font,
      textWidth: ctx.measureText(proj.star.name).width,
      textHeight: isSel || isHov ? 13 : 12,
    });
  }

  // Constellation labels (unified in collision solver so star names never paint over them!)
  if (settings.showConstellations && constellationLabels.length > 0) {
    const constFont = '600 9.5px "Cinzel", Georgia, serif';
    ctx.font = constFont;
    for (let i = 0; i < constellationLabels.length; i++) {
      const c = constellationLabels[i];
      const sp = worldToScreen(c.x, c.y, centerX, centerY, vp);
      labelCandidates.push({
        id: `const:${c.code}`,
        text: c.name,
        x: sp.x,
        y: sp.y,
        anchorRadius: 0,
        priority: 36 + i * 0.1,
        category: 'constellation',
        font: constFont,
        textWidth: ctx.measureText(c.name).width,
        textHeight: 11,
        centered: true,
      });
    }
  }

  // Deep-Sky Object labels
  if (settings.showDeepSky && (settings.showLabels || vp.zoom >= 1.6)) {
    const dsoFont = '500 10px "JetBrains Mono", monospace';
    ctx.font = dsoFont;
    for (let i = 0; i < projectedDSOs.length; i++) {
      const pd = projectedDSOs[i];
      if (!pd.visible) continue;
      const isSel = pd.dso.id === selectedTargetId;
      const isHov = pd.dso.id === hoveredTargetId;
      if (!isSel && !isHov && pd.dso.magnitude > 4.2 && vp.zoom < 1.8) continue;
      const sp = worldToScreen(pd.x, pd.y, centerX, centerY, vp);
      const text = `${pd.dso.messier} ${pd.dso.name}`;
      labelCandidates.push({
        id: pd.dso.id,
        text,
        x: sp.x,
        y: sp.y,
        anchorRadius: 7,
        priority: isSel ? 0 : isHov ? 1 : 48 + pd.dso.magnitude,
        category: isSel ? 'selected' : isHov ? 'hovered' : 'dso',
        font: dsoFont,
        textWidth: ctx.measureText(text).width,
        textHeight: 11,
      });
    }
  }

  const placedLabels = layoutLabels(labelCandidates, width, height);
  ctx.textBaseline = 'middle';
  for (let i = 0; i < placedLabels.length; i++) {
    const p = placedLabels[i];
    const c = p.candidate;
    ctx.font = c.font;
    ctx.textAlign = p.align;
    ctx.fillStyle =
      c.category === 'selected'
        ? theme.labelSelected
        : c.category === 'hovered'
          ? theme.labelHovered
          : c.category === 'body'
            ? theme.labelBody
            : c.category === 'constellation'
              ? theme.constellationLabel
              : c.category === 'dso'
                ? theme.labelDSO
                : theme.labelDefault;
    ctx.fillText(c.text, p.drawX, p.drawY);
  }

  ctx.restore();

  // Build unified hit targets list (planets/Moon/Sun first for easy clicking, then stars, then DSOs)
  const hitTargets: SkyHitTarget[] = [];
  if (settings.showSolarSystem) {
    for (const pb of projectedBodies) {
      if (!pb.visible) continue;
      hitTargets.push({
        targetId: pb.body.targetId,
        kind: 'body',
        name: `${pb.body.name} (${pb.body.greekName})`,
        subtitle:
          pb.body.kind === 'moon' && pb.body.phaseName
            ? `${pb.body.phaseName} · ${Math.round((pb.body.phaseFraction ?? 0) * 100)}% lit`
            : pb.body.kind === 'sun'
              ? 'Solar System · Day Star'
              : `Planētēs · ${pb.body.distanceAU.toFixed(2)} AU`,
        x: pb.x,
        y: pb.y,
        altitudeDeg: pb.altitudeDeg,
        azimuthDeg: pb.azimuthDeg,
        magnitude: pb.body.magnitude,
        color:
          mode === 'nightVision' ? '#f87171' : pb.body.color,
        detailLabel: pb.body.kind === 'moon' ? 'Phase' : 'Dist',
        detailValue:
          pb.body.kind === 'moon'
            ? `${Math.round((pb.body.phaseFraction ?? 0) * 100)}%`
            : `${pb.body.distanceAU.toFixed(2)} AU`,
        radius: pb.radius,
      });
    }
  }
  for (const ps of visibleFilteredStars) {
    hitTargets.push({
      targetId: ps.star.id,
      kind: 'star',
      name: ps.star.name,
      subtitle: ps.star.bayer
        ? `${ps.star.bayer} · ${ps.star.constellationName}`
        : `${ps.star.constellationName} (${ps.star.constellation})`,
      x: ps.x,
      y: ps.y,
      altitudeDeg: ps.altitudeDeg,
      azimuthDeg: ps.azimuthDeg,
      magnitude: ps.star.magnitude,
      color: spectralClassToThemeColor(ps.star.spectralClass, mode),
      detailLabel: 'Spec',
      detailValue: ps.star.spectralType,
      radius: ps.radius,
    });
  }
  if (settings.showDeepSky) {
    for (const pd of projectedDSOs) {
      if (!pd.visible) continue;
      hitTargets.push({
        targetId: pd.dso.id,
        kind: 'dso',
        name: `${pd.dso.messier} · ${pd.dso.name}`,
        subtitle: `${pd.dso.kind[0].toUpperCase()}${pd.dso.kind.slice(1)} · ${pd.dso.constellationName}`,
        x: pd.x,
        y: pd.y,
        altitudeDeg: pd.altitudeDeg,
        azimuthDeg: pd.azimuthDeg,
        magnitude: pd.dso.magnitude,
        color: theme.dsoStroke,
        detailLabel: 'Type',
        detailValue: pd.dso.kind,
        radius: pd.radius,
      });
    }
  }

  return {
    geometry,
    projectedStars,
    visibleFilteredStars,
    projectedBodies,
    projectedDSOs,
    hitTargets,
    selectedTargetPoint,
    visibleStarCount,
  };
}
