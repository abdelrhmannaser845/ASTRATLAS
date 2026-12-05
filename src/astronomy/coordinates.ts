import type {
  HorizontalCoords,
  ObserverLocation,
  ProjectedStar,
  SkyPoint,
  SpectralClass,
  Star,
} from './types';

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export function normalizeDegrees(deg: number): number {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

export function normalizeHours(hours: number): number {
  const mod = hours % 24;
  return mod < 0 ? mod + 24 : mod;
}

/**
 * Converts a JS Date (UTC) to Julian Date.
 * J2000.0 (2000-01-01T12:00:00Z) equals 2451545.0.
 */
export function toJulianDate(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/**
 * Computes Greenwich Mean Sidereal Time in decimal hours [0, 24).
 */
export function getGMSTHours(date: Date): number {
  const jd = toJulianDate(date);
  const d = jd - 2451545.0;
  const gmst = 18.697374558 + 24.06570982441908 * d;
  return normalizeHours(gmst);
}

/**
 * Computes Local Sidereal Time in decimal hours [0, 24) for an observer longitude (east positive).
 */
export function getLSTHours(date: Date, longitudeDeg: number): number {
  return normalizeHours(getGMSTHours(date) + longitudeDeg / 15);
}

/**
 * Converts J2000 equatorial coordinates (RA in hours, Dec in degrees) to
 * local horizontal coordinates (Altitude & Azimuth in degrees; Azimuth 0° = N, 90° = E).
 */
export function equatorialToHorizontal(
  raHours: number,
  decDeg: number,
  date: Date,
  latitudeDeg: number,
  longitudeDeg: number
): HorizontalCoords {
  const lstHours = getLSTHours(date, longitudeDeg);
  const haRad = ((lstHours - raHours) * 15) * DEG_TO_RAD;
  const decRad = decDeg * DEG_TO_RAD;
  const latRad = latitudeDeg * DEG_TO_RAD;

  const sinDec = Math.sin(decRad);
  const cosDec = Math.cos(decRad);
  const sinLat = Math.sin(latRad);
  const cosLat = Math.cos(latRad);
  const sinHa = Math.sin(haRad);
  const cosHa = Math.cos(haRad);

  const sinAlt = Math.max(-1, Math.min(1, sinDec * sinLat + cosDec * cosLat * cosHa));
  const altitudeDeg = Math.asin(sinAlt) * RAD_TO_DEG;

  const y = -sinHa * cosDec;
  const x = sinDec * cosLat - cosDec * sinLat * cosHa;
  const azimuthDeg = normalizeDegrees(Math.atan2(y, x) * RAD_TO_DEG);

  return { altitudeDeg, azimuthDeg };
}

/**
 * Azimuthal equidistant sky-dome projection.
 * Zenith (Alt 90°) maps to (centerX, centerY); Horizon (Alt 0°) maps to circle of given radius.
 * Orientation is standard sky-chart view (looking up): North at top, East to the left.
 */
export function projectSkyPoint(
  altitudeDeg: number,
  azimuthDeg: number,
  centerX: number,
  centerY: number,
  radius: number
): SkyPoint {
  const r = ((90 - altitudeDeg) / 90) * radius;
  const azRad = azimuthDeg * DEG_TO_RAD;
  const x = centerX - r * Math.sin(azRad);
  const y = centerY - r * Math.cos(azRad);

  return {
    x,
    y,
    altitudeDeg,
    azimuthDeg,
    visible: altitudeDeg >= 0,
  };
}

const SPECTRAL_COLORS: Record<SpectralClass, string> = {
  O: '#9bb2ff',
  B: '#b5cdff',
  A: '#dce8ff',
  F: '#f6f5ff',
  G: '#fff3d6',
  K: '#ffd2a1',
  M: '#ffad73',
};

export function spectralClassToColor(spectralClass: SpectralClass): string {
  return SPECTRAL_COLORS[spectralClass] ?? '#ffffff';
}

/**
 * Maps apparent magnitude to visual star radius in CSS pixels.
 */
export function magnitudeToRadius(magnitude: number): number {
  const clamped = Math.max(-1.5, Math.min(5.5, magnitude));
  return Math.max(1.3, 4.6 - clamped * 0.62);
}

/**
 * Projects a single star onto the sky dome for a given timestamp and observer.
 */
export function projectStar(
  star: Star,
  date: Date,
  observer: ObserverLocation,
  centerX: number,
  centerY: number,
  radius: number
): ProjectedStar {
  const { altitudeDeg, azimuthDeg } = equatorialToHorizontal(
    star.raHours,
    star.decDeg,
    date,
    observer.latitude,
    observer.longitude
  );
  const pt = projectSkyPoint(altitudeDeg, azimuthDeg, centerX, centerY, radius);

  return {
    ...pt,
    star,
    color: spectralClassToColor(star.spectralClass),
    radius: magnitudeToRadius(star.magnitude),
  };
}

/**
 * Computes historical trail points over the past `durationMinutes` for diurnal motion arcs.
 */
export function computeStarTrail(
  star: Star,
  date: Date,
  observer: ObserverLocation,
  durationMinutes: number,
  steps: number,
  centerX: number,
  centerY: number,
  radius: number
): SkyPoint[] {
  const points: SkyPoint[] = [];
  const totalMs = durationMinutes * 60_000;
  const baseTime = date.getTime();
  const safeSteps = Math.max(2, steps);

  for (let i = safeSteps; i >= 0; i--) {
    const t = new Date(baseTime - (totalMs * i) / safeSteps);
    const { altitudeDeg, azimuthDeg } = equatorialToHorizontal(
      star.raHours,
      star.decDeg,
      t,
      observer.latitude,
      observer.longitude
    );
    points.push(projectSkyPoint(altitudeDeg, azimuthDeg, centerX, centerY, radius));
  }

  return points;
}

/**
 * Computes the full 24-hour sidereal trajectory loop for a tracked star.
 */
export function compute24HourPath(
  star: Star,
  date: Date,
  observer: ObserverLocation,
  centerX: number,
  centerY: number,
  radius: number,
  steps = 96
): SkyPoint[] {
  const points: SkyPoint[] = [];
  const siderealDayMs = 86164.0905 * 1000;
  const baseTime = date.getTime();

  for (let i = 0; i <= steps; i++) {
    const t = new Date(baseTime + (siderealDayMs * i) / steps);
    const { altitudeDeg, azimuthDeg } = equatorialToHorizontal(
      star.raHours,
      star.decDeg,
      t,
      observer.latitude,
      observer.longitude
    );
    points.push(projectSkyPoint(altitudeDeg, azimuthDeg, centerX, centerY, radius));
  }

  return points;
}

/**
 * Formats decimal hours as "HHh MMm SSs".
 */
export function formatHoursHMS(hours: number): string {
  const norm = normalizeHours(hours);
  const h = Math.floor(norm);
  const mFloat = (norm - h) * 60;
  const m = Math.floor(mFloat);
  const s = Math.floor((mFloat - m) * 60);
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

/**
 * Formats decimal degrees as "+DD° MM'".
 */
export function formatDegreesDM(deg: number): string {
  const sign = deg >= 0 ? '+' : '-';
  const abs = Math.abs(deg);
  const d = Math.floor(abs);
  const m = Math.floor((abs - d) * 60);
  return `${sign}${String(d).padStart(2, '0')}° ${String(m).padStart(2, '0')}'`;
}

/**
 * Converts azimuth in degrees to an 8-point compass direction label.
 */
export function azimuthToCompass(azimuthDeg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(normalizeDegrees(azimuthDeg) / 45) % 8;
  return dirs[idx];
}
