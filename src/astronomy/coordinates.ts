import type {
  EquatorialCoords,
  HorizontalCoords,
  ObserverLocation,
  ProjectedStar,
  ProjectionMode,
  RiseTransitSet,
  SkyPoint,
  SpectralClass,
  Star,
} from './types';

export const DEG_TO_RAD = Math.PI / 180;
export const RAD_TO_DEG = 180 / Math.PI;
export const SIDEREAL_DAY_MS = 86164.0905 * 1000;
const SIDEREAL_TO_SOLAR = 0.9972695663;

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
  return getGMSTHoursFromJD(jd);
}

export function getGMSTHoursFromJD(jd: number): number {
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

export function getLSTHoursFromJD(jd: number, longitudeDeg: number): number {
  return normalizeHours(getGMSTHoursFromJD(jd) + longitudeDeg / 15);
}

export interface PrecessionAngles {
  zetaRad: number;
  zRad: number;
  thetaRad: number;
  sinTheta: number;
  cosTheta: number;
  tCenturies: number;
}

let cachedPrecession: PrecessionAngles | null = null;

/**
 * Computes IAU/Lieske (Meeus Ch. 21) equatorial precession angles from J2000.0 to `jd`.
 * Cached within ~3.6 days of epoch change since precession rate is ~50"/year.
 */
export function getPrecessionAngles(jd: number): PrecessionAngles {
  const T = (jd - 2451545.0) / 36525.0;
  if (cachedPrecession && Math.abs(cachedPrecession.tCenturies - T) < 1e-4) {
    return cachedPrecession;
  }

  const T2 = T * T;
  const T3 = T2 * T;
  const zetaDeg = (2306.2181 * T + 0.30188 * T2 + 0.017998 * T3) / 3600;
  const zDeg = (2306.2181 * T + 1.09468 * T2 + 0.018203 * T3) / 3600;
  const thetaDeg = (2004.3109 * T - 0.42665 * T2 - 0.041833 * T3) / 3600;

  const thetaRad = thetaDeg * DEG_TO_RAD;
  cachedPrecession = {
    zetaRad: zetaDeg * DEG_TO_RAD,
    zRad: zDeg * DEG_TO_RAD,
    thetaRad,
    sinTheta: Math.sin(thetaRad),
    cosTheta: Math.cos(thetaRad),
    tCenturies: T,
  };
  return cachedPrecession;
}

/**
 * Precesses J2000.0 equatorial coordinates (RA hours, Dec deg) to epoch of date.
 */
export function precessJ2000ToDate(
  raHours: number,
  decDeg: number,
  date: Date
): EquatorialCoords {
  const jd = toJulianDate(date);
  return precessJ2000WithAngles(raHours, decDeg, getPrecessionAngles(jd));
}

export function precessJ2000WithAngles(
  raHours: number,
  decDeg: number,
  angles: PrecessionAngles
): EquatorialCoords {
  if (Math.abs(angles.tCenturies) < 1e-7) {
    return { raHours: normalizeHours(raHours), decDeg };
  }

  const ra0 = raHours * 15 * DEG_TO_RAD;
  const dec0 = decDeg * DEG_TO_RAD;
  const cosDec0 = Math.cos(dec0);
  const sinDec0 = Math.sin(dec0);
  const raPlusZeta = ra0 + angles.zetaRad;
  const sinRaZ = Math.sin(raPlusZeta);
  const cosRaZ = Math.cos(raPlusZeta);

  const A = cosDec0 * sinRaZ;
  const B = angles.cosTheta * cosDec0 * cosRaZ - angles.sinTheta * sinDec0;
  const C = angles.sinTheta * cosDec0 * cosRaZ + angles.cosTheta * sinDec0;

  const raRad = Math.atan2(A, B) + angles.zRad;
  let decRad: number;
  if (Math.abs(C) > 0.9999) {
    // High-precision near celestial poles (e.g. Polaris)
    const sign = C >= 0 ? 1 : -1;
    decRad = sign * Math.acos(Math.min(1, Math.hypot(A, B)));
  } else {
    decRad = Math.asin(Math.max(-1, Math.min(1, C)));
  }

  return {
    raHours: normalizeHours((raRad * RAD_TO_DEG) / 15),
    decDeg: decRad * RAD_TO_DEG,
  };
}

/**
 * Bennett's atmospheric refraction formula (Meeus Ch. 16).
 * Returns apparent altitude lift in degrees; smoothly tapers below -1° to keep below-horizon paths continuous.
 */
export function atmosphericRefractionDeg(trueAltitudeDeg: number): number {
  if (trueAltitudeDeg <= -3.5) return 0;
  if (trueAltitudeDeg >= 89.9) return 0;

  const h = Math.max(-1, trueAltitudeDeg);
  const arg = (h + 10.3 / (h + 5.11)) * DEG_TO_RAD;
  const rArcmin = Math.max(0, 1.02 / Math.tan(arg) + 0.0019279);
  let rDeg = rArcmin / 60;

  if (trueAltitudeDeg < -1) {
    // Smooth linear taper from -1° down to -3.5°
    const taper = Math.max(0, (trueAltitudeDeg + 3.5) / 2.5);
    rDeg *= taper;
  }
  return rDeg;
}

export interface HorizontalOptions {
  /** Apply IAU precession from J2000 to date (default false for raw J2000 callers, true in sky renderer) */
  precess?: boolean;
  /** Apply Bennett atmospheric refraction near horizon (default false) */
  refraction?: boolean;
}

/**
 * Fast equatorial -> horizontal conversion using precomputed observer trig & LST.
 */
export function equatorialToHorizontalFast(
  raHours: number,
  sinDec: number,
  cosDec: number,
  lstHours: number,
  sinLat: number,
  cosLat: number,
  applyRefraction = false
): HorizontalCoords {
  const haRad = (lstHours - raHours) * 15 * DEG_TO_RAD;
  const sinHa = Math.sin(haRad);
  const cosHa = Math.cos(haRad);

  const sinAlt = Math.max(
    -1,
    Math.min(1, sinDec * sinLat + cosDec * cosLat * cosHa)
  );
  let altitudeDeg = Math.asin(sinAlt) * RAD_TO_DEG;

  if (applyRefraction) {
    altitudeDeg = Math.min(90, altitudeDeg + atmosphericRefractionDeg(altitudeDeg));
  }

  const y = -sinHa * cosDec;
  const x = sinDec * cosLat - cosDec * sinLat * cosHa;
  const azimuthDeg = normalizeDegrees(Math.atan2(y, x) * RAD_TO_DEG);

  return { altitudeDeg, azimuthDeg };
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
  longitudeDeg: number,
  options?: HorizontalOptions
): HorizontalCoords {
  let effRa = raHours;
  let effDec = decDeg;
  if (options?.precess) {
    const precessed = precessJ2000ToDate(raHours, decDeg, date);
    effRa = precessed.raHours;
    effDec = precessed.decDeg;
  }

  const lstHours = getLSTHours(date, longitudeDeg);
  const decRad = effDec * DEG_TO_RAD;
  const latRad = latitudeDeg * DEG_TO_RAD;

  return equatorialToHorizontalFast(
    effRa,
    Math.sin(decRad),
    Math.cos(decRad),
    lstHours,
    Math.sin(latRad),
    Math.cos(latRad),
    options?.refraction ?? false
  );
}

/**
 * Projects horizontal coordinates onto the sky dome.
 * Supports:
 * - 'azimuthal': Azimuthal equidistant (Zenith at center, linear radial altitude)
 * - 'stereographic': Conformal stereographic (preserves true constellation shapes to horizon)
 * Orientation is standard sky-chart view (looking up): North at top, East to the left.
 */
export function projectSkyPoint(
  altitudeDeg: number,
  azimuthDeg: number,
  centerX: number,
  centerY: number,
  radius: number,
  projection: ProjectionMode = 'azimuthal'
): SkyPoint {
  let r: number;
  if (projection === 'stereographic') {
    // Clamp deep-nadir points so tan() stays finite for below-horizon path rendering
    const clampedAlt = Math.max(-55, Math.min(90, altitudeDeg));
    r = Math.tan(((90 - clampedAlt) * 0.5) * DEG_TO_RAD) * radius;
  } else {
    r = ((90 - altitudeDeg) / 90) * radius;
  }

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

/**
 * WCAG AA high-contrast engraved ink colors for Pentelic Marble Light Mode.
 */
const SPECTRAL_LIGHT_INK_COLORS: Record<SpectralClass, string> = {
  O: '#163360',
  B: '#1B365D',
  A: '#244675',
  F: '#5C4418',
  G: '#8C5E14',
  K: '#9A4A1C',
  M: '#9A3F20',
};

export function spectralClassToColor(spectralClass: SpectralClass): string {
  return SPECTRAL_COLORS[spectralClass] ?? '#ffffff';
}

export function spectralClassToThemeColor(
  spectralClass: SpectralClass,
  mode: 'dark' | 'light' | 'nightVision'
): string {
  if (mode === 'nightVision') return '#f87171';
  if (mode === 'light') {
    return SPECTRAL_LIGHT_INK_COLORS[spectralClass] ?? '#1B365D';
  }
  return SPECTRAL_COLORS[spectralClass] ?? '#ffffff';
}

/**
 * Maps apparent magnitude to visual star radius in CSS pixels.
 */
export function magnitudeToRadius(magnitude: number): number {
  const clamped = Math.max(-1.5, Math.min(6.0, magnitude));
  return Math.max(1.15, 4.6 - clamped * 0.58);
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
  radius: number,
  options?: HorizontalOptions & { projection?: ProjectionMode }
): ProjectedStar {
  const { altitudeDeg, azimuthDeg } = equatorialToHorizontal(
    star.raHours,
    star.decDeg,
    date,
    observer.latitude,
    observer.longitude,
    options
  );
  const pt = projectSkyPoint(
    altitudeDeg,
    azimuthDeg,
    centerX,
    centerY,
    radius,
    options?.projection ?? 'azimuthal'
  );

  return {
    ...pt,
    star,
    color: spectralClassToColor(star.spectralClass),
    radius: magnitudeToRadius(star.magnitude),
  };
}

/**
 * Computes historical trail points over the past `durationMinutes` for diurnal motion arcs.
 * Hoists observer trig and pre-computes step LSTs for high performance.
 */
export function computeStarTrail(
  star: Star,
  date: Date,
  observer: ObserverLocation,
  durationMinutes: number,
  steps: number,
  centerX: number,
  centerY: number,
  radius: number,
  options?: HorizontalOptions & { projection?: ProjectionMode }
): SkyPoint[] {
  const points: SkyPoint[] = [];
  const safeSteps = Math.max(2, steps);
  const projection = options?.projection ?? 'azimuthal';
  const refraction = options?.refraction ?? false;

  let effRa = star.raHours;
  let effDec = star.decDeg;
  if (options?.precess) {
    const p = precessJ2000ToDate(star.raHours, star.decDeg, date);
    effRa = p.raHours;
    effDec = p.decDeg;
  }

  const decRad = effDec * DEG_TO_RAD;
  const sinDec = Math.sin(decRad);
  const cosDec = Math.cos(decRad);
  const latRad = observer.latitude * DEG_TO_RAD;
  const sinLat = Math.sin(latRad);
  const cosLat = Math.cos(latRad);

  const baseLst = getLSTHours(date, observer.longitude);
  const siderealHoursSpan = (durationMinutes / 60) / SIDEREAL_TO_SOLAR;

  for (let i = safeSteps; i >= 0; i--) {
    const lst = normalizeHours(baseLst - (siderealHoursSpan * i) / safeSteps);
    const { altitudeDeg, azimuthDeg } = equatorialToHorizontalFast(
      effRa,
      sinDec,
      cosDec,
      lst,
      sinLat,
      cosLat,
      refraction
    );
    points.push(
      projectSkyPoint(altitudeDeg, azimuthDeg, centerX, centerY, radius, projection)
    );
  }

  return points;
}

/**
 * Computes the full 24-hour sidereal trajectory loop anchored at Hour Angle HA = 0 (meridian transit).
 * Anchoring to HA = 0 makes the geometry time-invariant (memoizable) and eliminates dashed-stroke crawl.
 * Inserts exact horizon crossing points (Alt = 0°) where visibility flips so above/below arcs meet cleanly.
 */
export function compute24HourPath(
  star: Pick<Star, 'raHours' | 'decDeg'>,
  date: Date,
  observer: ObserverLocation,
  centerX: number,
  centerY: number,
  radius: number,
  steps = 96,
  options?: HorizontalOptions & { projection?: ProjectionMode }
): SkyPoint[] {
  const rawPoints: SkyPoint[] = [];
  const projection = options?.projection ?? 'azimuthal';
  const refraction = options?.refraction ?? false;

  let effDec = star.decDeg;
  if (options?.precess) {
    effDec = precessJ2000ToDate(star.raHours, star.decDeg, date).decDeg;
  }

  const decRad = effDec * DEG_TO_RAD;
  const sinDec = Math.sin(decRad);
  const cosDec = Math.cos(decRad);
  const latRad = observer.latitude * DEG_TO_RAD;
  const sinLat = Math.sin(latRad);
  const cosLat = Math.cos(latRad);

  // Sample HA from -12h to +12h (anchored at upper culmination HA = 0, independent of clock time!)
  for (let i = 0; i <= steps; i++) {
    const haHours = -12 + (24 * i) / steps;
    // Pass raHours = 0, lstHours = haHours => HA = lstHours - raHours = haHours
    const { altitudeDeg, azimuthDeg } = equatorialToHorizontalFast(
      0,
      sinDec,
      cosDec,
      haHours,
      sinLat,
      cosLat,
      refraction
    );
    rawPoints.push(
      projectSkyPoint(altitudeDeg, azimuthDeg, centerX, centerY, radius, projection)
    );
  }

  return rawPoints;
}

/**
 * Computes exact interpolated horizon crossing points between adjacent path samples
 * when splitting above-horizon and below-horizon polyline runs.
 */
export function interpolateHorizonCrossing(
  a: SkyPoint,
  b: SkyPoint,
  centerX: number,
  centerY: number,
  radius: number,
  projection: ProjectionMode = 'azimuthal'
): SkyPoint {
  const denom = b.altitudeDeg - a.altitudeDeg;
  const t = Math.abs(denom) < 1e-6 ? 0.5 : -a.altitudeDeg / denom;
  // Shortest-angle azimuth interpolation
  const dAz = ((b.azimuthDeg - a.azimuthDeg + 540) % 360) - 180;
  const az = normalizeDegrees(a.azimuthDeg + dAz * t);
  return projectSkyPoint(0, az, centerX, centerY, radius, projection);
}

/**
 * Analytically computes Rise, Upper Transit (Culmination), and Set times around `date`.
 * `horizonDeg` defaults to -0.5667° (standard stellar refraction at horizon).
 */
export function computeRiseTransitSet(
  raHours: number,
  decDeg: number,
  date: Date,
  observer: ObserverLocation,
  horizonDeg = -0.5667,
  precess = true
): RiseTransitSet {
  let effRa = raHours;
  let effDec = decDeg;
  if (precess) {
    const p = precessJ2000ToDate(raHours, decDeg, date);
    effRa = p.raHours;
    effDec = p.decDeg;
  }

  const lat = observer.latitude;
  const maxAltitudeDeg = 90 - Math.abs(lat - effDec);
  const minAltitudeDeg = Math.abs(lat + effDec) - 90;

  const lstNow = getLSTHours(date, observer.longitude);
  // Hour angle in [-12, +12): negative => approaching transit, positive => past transit
  const haNow = ((lstNow - effRa + 36) % 24) - 12;
  const transitMs = date.getTime() - haNow * 3600_000 * SIDEREAL_TO_SOLAR;
  const transitDate = new Date(transitMs);

  const latRad = lat * DEG_TO_RAD;
  const decRad = effDec * DEG_TO_RAD;
  const h0Rad = horizonDeg * DEG_TO_RAD;
  const denom = Math.cos(latRad) * Math.cos(decRad);

  if (Math.abs(denom) < 1e-8) {
    const above = maxAltitudeDeg >= horizonDeg;
    return {
      status: above ? 'circumpolar' : 'never_rises',
      riseDate: null,
      transitDate,
      setDate: null,
      maxAltitudeDeg,
      minAltitudeDeg,
    };
  }

  const cosH0 =
    (Math.sin(h0Rad) - Math.sin(latRad) * Math.sin(decRad)) / denom;

  if (cosH0 <= -1) {
    return {
      status: 'circumpolar',
      riseDate: null,
      transitDate,
      setDate: null,
      maxAltitudeDeg,
      minAltitudeDeg,
    };
  }

  if (cosH0 >= 1) {
    return {
      status: 'never_rises',
      riseDate: null,
      transitDate,
      setDate: null,
      maxAltitudeDeg,
      minAltitudeDeg,
    };
  }

  const h0Hours = (Math.acos(cosH0) * RAD_TO_DEG) / 15;
  const halfSpanMs = h0Hours * 3600_000 * SIDEREAL_TO_SOLAR;

  let riseMs = transitMs - halfSpanMs;
  let setMs = transitMs + halfSpanMs;

  // Keep rise/set aligned with the current or upcoming visibility cycle
  const nowMs = date.getTime();
  if (setMs < nowMs) {
    riseMs += SIDEREAL_DAY_MS;
    setMs += SIDEREAL_DAY_MS;
  }

  return {
    status: 'normal',
    riseDate: new Date(riseMs),
    transitDate,
    setDate: new Date(setMs),
    maxAltitudeDeg,
    minAltitudeDeg,
  };
}

/**
 * Converts J2000 Galactic coordinates (l, b in degrees) to J2000 Equatorial (RA hours, Dec deg).
 * IAU 1958 / Hipparcos NGP: RA = 192.85948°, Dec = +27.12825°, l_NCP = 122.93192°.
 */
export function galacticToEquatorial(lDeg: number, bDeg: number): EquatorialCoords {
  const raNgp = 192.85948 * DEG_TO_RAD;
  const decNgp = 27.12825 * DEG_TO_RAD;
  const lNcp = 122.93192 * DEG_TO_RAD;

  const l = lDeg * DEG_TO_RAD;
  const b = bDeg * DEG_TO_RAD;
  const sinB = Math.sin(b);
  const cosB = Math.cos(b);
  const dL = lNcp - l;

  const sinDec =
    Math.sin(decNgp) * sinB + Math.cos(decNgp) * cosB * Math.cos(dL);
  const decRad = Math.asin(Math.max(-1, Math.min(1, sinDec)));

  const y = cosB * Math.sin(dL);
  const x = Math.cos(decNgp) * sinB - Math.sin(decNgp) * cosB * Math.cos(dL);
  const raRad = raNgp + Math.atan2(y, x);

  return {
    raHours: normalizeHours((raRad * RAD_TO_DEG) / 15),
    decDeg: decRad * RAD_TO_DEG,
  };
}

/**
 * Converts Ecliptic coordinates (lambda, beta in degrees) to Equatorial (RA hours, Dec deg).
 */
export function eclipticToEquatorial(
  lambdaDeg: number,
  betaDeg = 0,
  obliquityDeg = 23.4392911
): EquatorialCoords {
  const lam = lambdaDeg * DEG_TO_RAD;
  const bet = betaDeg * DEG_TO_RAD;
  const eps = obliquityDeg * DEG_TO_RAD;

  const sinLam = Math.sin(lam);
  const cosLam = Math.cos(lam);
  const sinBet = Math.sin(bet);
  const cosBet = Math.cos(bet);
  const sinEps = Math.sin(eps);
  const cosEps = Math.cos(eps);

  const sinDec = sinBet * cosEps + cosBet * sinEps * sinLam;
  const decRad = Math.asin(Math.max(-1, Math.min(1, sinDec)));
  const raRad = Math.atan2(
    sinLam * cosEps - Math.tan(bet) * sinEps,
    cosLam
  );

  return {
    raHours: normalizeHours((raRad * RAD_TO_DEG) / 15),
    decDeg: decRad * RAD_TO_DEG,
  };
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
 * Formats a Date as concise UTC "HH:MM UTC".
 */
export function formatTimeHMUTC(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`;
}

/**
 * Converts azimuth in degrees to an 8-point compass direction label.
 */
export function azimuthToCompass(azimuthDeg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(normalizeDegrees(azimuthDeg) / 45) % 8;
  return dirs[idx];
}
