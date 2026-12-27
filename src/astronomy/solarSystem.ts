import {
  DEG_TO_RAD,
  equatorialToHorizontal,
  getLSTHours,
  normalizeDegrees,
  normalizeHours,
  RAD_TO_DEG,
  toJulianDate,
} from './coordinates';
import type {
  ObserverLocation,
  SolarSystemBodyId,
  SolarSystemBodyState,
} from './types';

/**
 * Offline analytical Solar System ephemeris (Paul Schlyter / Meeus elements)
 * for the Sun, Moon, and the five classical Greek Planētai (Mercury–Saturn).
 * Accuracy: ~1–2 arcminutes across 1900–2100, zero external API dependencies.
 */

interface KeplerElements {
  N: number; // Longitude of ascending node (deg)
  i: number; // Inclination to ecliptic (deg)
  w: number; // Argument of perihelion (deg)
  a: number; // Semi-major axis (AU, or Earth radii for Moon)
  e: number; // Eccentricity
  M: number; // Mean anomaly (deg)
}

function solveKepler(Mdeg: number, e: number): number {
  const M = normalizeDegrees(Mdeg) * DEG_TO_RAD;
  let E = M + e * Math.sin(M) * (1 + e * Math.cos(M));
  for (let iter = 0; iter < 5; iter++) {
    const dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= dE;
    if (Math.abs(dE) < 1e-7) break;
  }
  return E;
}

function eclipticXYZToEquatorial(
  xe: number,
  ye: number,
  ze: number,
  obliquityRad: number
): { raHours: number; decDeg: number; dist: number } {
  const cosE = Math.cos(obliquityRad);
  const sinE = Math.sin(obliquityRad);
  const xEq = xe;
  const yEq = ye * cosE - ze * sinE;
  const zEq = ye * sinE + ze * cosE;

  const dist = Math.hypot(xEq, yEq, zEq);
  const raHours = normalizeHours((Math.atan2(yEq, xEq) * RAD_TO_DEG) / 15);
  const decDeg = Math.atan2(zEq, Math.hypot(xEq, yEq)) * RAD_TO_DEG;

  return { raHours, decDeg, dist };
}

function heliocentricPosition(el: KeplerElements): {
  xh: number;
  yh: number;
  zh: number;
  r: number;
  lonDeg: number;
  latDeg: number;
} {
  const E = solveKepler(el.M, el.e);
  const xv = el.a * (Math.cos(E) - el.e);
  const yv = el.a * (Math.sqrt(1 - el.e * el.e) * Math.sin(E));
  const v = Math.atan2(yv, xv);
  const r = Math.hypot(xv, yv);

  const N = el.N * DEG_TO_RAD;
  const i = el.i * DEG_TO_RAD;
  const vw = v + el.w * DEG_TO_RAD;

  const cosN = Math.cos(N);
  const sinN = Math.sin(N);
  const cosVW = Math.cos(vw);
  const sinVW = Math.sin(vw);
  const cosI = Math.cos(i);
  const sinI = Math.sin(i);

  const xh = r * (cosN * cosVW - sinN * sinVW * cosI);
  const yh = r * (sinN * cosVW + cosN * sinVW * cosI);
  const zh = r * (sinVW * sinI);

  const lonDeg = normalizeDegrees(Math.atan2(yh, xh) * RAD_TO_DEG);
  const latDeg = Math.atan2(zh, Math.hypot(xh, yh)) * RAD_TO_DEG;

  return { xh, yh, zh, r, lonDeg, latDeg };
}

function getMoonPhaseName(phaseFraction: number, waxing: boolean): string {
  if (phaseFraction < 0.03) return 'New Moon';
  if (phaseFraction > 0.97) return 'Full Moon';
  if (Math.abs(phaseFraction - 0.5) < 0.04) {
    return waxing ? 'First Quarter' : 'Last Quarter';
  }
  if (phaseFraction < 0.5) {
    return waxing ? 'Waxing Crescent' : 'Waning Crescent';
  }
  return waxing ? 'Waxing Gibbous' : 'Waning Gibbous';
}

const PLANET_META: Record<
  Exclude<SolarSystemBodyId, 'sun' | 'moon'>,
  { name: string; greekName: string; symbol: string; color: string }
> = {
  mercury: { name: 'Mercury', greekName: 'Hermes', symbol: '☿', color: '#C9C4BA' },
  venus: { name: 'Venus', greekName: 'Aphrodite', symbol: '♀', color: '#FFF1D0' },
  mars: { name: 'Mars', greekName: 'Ares', symbol: '♂', color: '#E8835C' },
  jupiter: { name: 'Jupiter', greekName: 'Zeus', symbol: '♃', color: '#F0D3A8' },
  saturn: { name: 'Saturn', greekName: 'Kronos', symbol: '♄', color: '#E2C58A' },
};

/**
 * Computes positions, magnitudes, distances, and phase telemetry for Sun, Moon,
 * and the 5 classical naked-eye planets for a given timestamp and observer.
 */
export function computeSolarSystemBodies(
  date: Date,
  observer: ObserverLocation,
  applyRefraction = true
): SolarSystemBodyState[] {
  const jd = toJulianDate(date);
  // Paul Schlyter day number d (0.0 at 2000 Jan 0.0 UT = JD 2451543.5)
  const d = jd - 2451543.5;
  const eclObliqRad = (23.4393 - 3.563e-7 * d) * DEG_TO_RAD;

  // --- 1. SUN ---
  const wSun = 282.9404 + 4.70935e-5 * d;
  const eSun = 0.016709 - 1.151e-9 * d;
  const MSun = normalizeDegrees(356.047 + 0.9856002585 * d);
  const ESun = solveKepler(MSun, eSun);
  const xvSun = Math.cos(ESun) - eSun;
  const yvSun = Math.sqrt(1 - eSun * eSun) * Math.sin(ESun);
  const vSun = Math.atan2(yvSun, xvSun) * RAD_TO_DEG;
  const rSun = Math.hypot(xvSun, yvSun);
  const lonSunDeg = normalizeDegrees(vSun + wSun);
  const lonSunRad = lonSunDeg * DEG_TO_RAD;
  const xs = rSun * Math.cos(lonSunRad);
  const ys = rSun * Math.sin(lonSunRad);
  const sunEq = eclipticXYZToEquatorial(xs, ys, 0, eclObliqRad);
  const sunHoriz = equatorialToHorizontal(
    sunEq.raHours,
    sunEq.decDeg,
    date,
    observer.latitude,
    observer.longitude,
    { precess: false, refraction: applyRefraction }
  );

  const bodies: SolarSystemBodyState[] = [
    {
      id: 'sun',
      targetId: 'body:sun',
      name: 'Sun',
      greekName: 'Helios',
      symbol: '☉',
      kind: 'sun',
      raHours: sunEq.raHours,
      decDeg: sunEq.decDeg,
      altitudeDeg: sunHoriz.altitudeDeg,
      azimuthDeg: sunHoriz.azimuthDeg,
      visible: sunHoriz.altitudeDeg >= -0.8333,
      distanceAU: rSun,
      magnitude: -26.74,
      color: '#FDE68A',
      elongationDeg: 0,
    },
  ];

  // --- 2. MOON (with major perturbations + topocentric parallax) ---
  const NMoon = normalizeDegrees(125.1228 - 0.0529538083 * d);
  const iMoon = 5.1454;
  const wMoon = normalizeDegrees(318.0634 + 0.1643573223 * d);
  const aMoon = 60.2666; // Earth radii
  const eMoon = 0.0549;
  const MMoon = normalizeDegrees(115.3654 + 13.0649929509 * d);

  const moonBase = heliocentricPosition({
    N: NMoon,
    i: iMoon,
    w: wMoon,
    a: aMoon,
    e: eMoon,
    M: MMoon,
  });

  // Mean longitudes & elongation for lunar perturbation terms
  const Ls = normalizeDegrees(wSun + MSun);
  const Lm = normalizeDegrees(NMoon + wMoon + MMoon);
  const D = normalizeDegrees(Lm - Ls);
  const F = normalizeDegrees(Lm - NMoon);

  const dLon =
    -1.274 * Math.sin((MMoon - 2 * D) * DEG_TO_RAD) +
    0.658 * Math.sin(2 * D * DEG_TO_RAD) -
    0.186 * Math.sin(MSun * DEG_TO_RAD) -
    0.059 * Math.sin((2 * MMoon - 2 * D) * DEG_TO_RAD) -
    0.057 * Math.sin((MMoon - 2 * D + MSun) * DEG_TO_RAD) +
    0.053 * Math.sin((MMoon + 2 * D) * DEG_TO_RAD) +
    0.046 * Math.sin((2 * D - MSun) * DEG_TO_RAD) +
    0.041 * Math.sin((MMoon - MSun) * DEG_TO_RAD) -
    0.035 * Math.sin(D * DEG_TO_RAD) -
    0.031 * Math.sin((MMoon + MSun) * DEG_TO_RAD) -
    0.015 * Math.sin((2 * F - 2 * D) * DEG_TO_RAD) +
    0.011 * Math.sin((MMoon - 4 * D) * DEG_TO_RAD);

  const dLat =
    -0.173 * Math.sin((F - 2 * D) * DEG_TO_RAD) -
    0.055 * Math.sin((MMoon - F - 2 * D) * DEG_TO_RAD) -
    0.046 * Math.sin((MMoon + F - 2 * D) * DEG_TO_RAD) +
    0.033 * Math.sin((F + 2 * D) * DEG_TO_RAD) +
    0.017 * Math.sin((2 * MMoon + F) * DEG_TO_RAD);

  const dDist =
    -0.58 * Math.cos((MMoon - 2 * D) * DEG_TO_RAD) -
    0.46 * Math.cos(2 * D * DEG_TO_RAD);

  const moonLonDeg = normalizeDegrees(moonBase.lonDeg + dLon);
  const moonLatDeg = moonBase.latDeg + dLat;
  const moonDistER = moonBase.r + dDist; // Earth radii
  const moonDistKm = moonDistER * 6378.137;
  const moonDistAU = moonDistKm / 149597870.7;

  const mlonR = moonLonDeg * DEG_TO_RAD;
  const mlatR = moonLatDeg * DEG_TO_RAD;
  const xm = moonDistER * Math.cos(mlonR) * Math.cos(mlatR);
  const ym = moonDistER * Math.sin(mlonR) * Math.cos(mlatR);
  const zm = moonDistER * Math.sin(mlatR);
  const moonGeoEq = eclipticXYZToEquatorial(xm, ym, zm, eclObliqRad);

  // Topocentric parallax correction (~0.95° max for Moon)
  const lstHours = getLSTHours(date, observer.longitude);
  const haMoonRad = (lstHours - moonGeoEq.raHours) * 15 * DEG_TO_RAD;
  const latRad = observer.latitude * DEG_TO_RAD;
  const mpar = Math.asin(1 / moonDistER);
  const gclat =
    observer.latitude - 0.1924 * Math.sin(2 * latRad);
  const rho = 0.99833 + 0.00167 * Math.cos(2 * latRad);
  const gclatRad = gclat * DEG_TO_RAD;
  const decMoonRad = moonGeoEq.decDeg * DEG_TO_RAD;
  const g = Math.atan(Math.tan(gclatRad) / Math.cos(haMoonRad));

  const topoRaHours = normalizeHours(
    moonGeoEq.raHours -
      ((mpar * rho * Math.cos(gclatRad) * Math.sin(haMoonRad)) /
        Math.cos(decMoonRad)) *
        (RAD_TO_DEG / 15)
  );
  const topoDecDeg =
    moonGeoEq.decDeg -
    mpar *
      rho *
      Math.sin(gclatRad) *
      (Math.sin(g - decMoonRad) / Math.sin(g)) *
      RAD_TO_DEG;

  const moonHoriz = equatorialToHorizontal(
    topoRaHours,
    topoDecDeg,
    date,
    observer.latitude,
    observer.longitude,
    { precess: false, refraction: applyRefraction }
  );

  // Lunar elongation & illuminated fraction
  const moonElongRad = Math.acos(
    Math.max(
      -1,
      Math.min(1, Math.cos((moonLonDeg - lonSunDeg) * DEG_TO_RAD) * Math.cos(mlatR))
    )
  );
  const moonElongDeg = moonElongRad * RAD_TO_DEG;
  const moonPhaseAngleDeg = 180 - moonElongDeg;
  const moonPhaseFraction = (1 + Math.cos(moonPhaseAngleDeg * DEG_TO_RAD)) / 2;
  const waxing = normalizeDegrees(moonLonDeg - lonSunDeg) < 180;
  // Approximate lunar magnitude from phase angle
  const moonMag =
    -12.73 +
    0.026 * Math.abs(moonPhaseAngleDeg) +
    4e-9 * Math.pow(moonPhaseAngleDeg, 4);

  bodies.push({
    id: 'moon',
    targetId: 'body:moon',
    name: 'Moon',
    greekName: 'Selene',
    symbol: '☽',
    kind: 'moon',
    raHours: topoRaHours,
    decDeg: topoDecDeg,
    altitudeDeg: moonHoriz.altitudeDeg,
    azimuthDeg: moonHoriz.azimuthDeg,
    visible: moonHoriz.altitudeDeg >= -0.3,
    distanceAU: moonDistAU,
    distanceKm: Math.round(moonDistKm),
    magnitude: Number(moonMag.toFixed(2)),
    color: '#F3ECE0',
    phaseFraction: moonPhaseFraction,
    phaseAngleDeg: moonPhaseAngleDeg,
    phaseName: getMoonPhaseName(moonPhaseFraction, waxing),
    elongationDeg: moonElongDeg,
    waxing,
  });

  // --- 3. FIVE CLASSICAL PLANETS (Mercury, Venus, Mars, Jupiter, Saturn) ---
  const MJup = normalizeDegrees(19.895 + 0.0830853001 * d);
  const MSat = normalizeDegrees(316.967 + 0.0334442282 * d);

  const planetSpecs: {
    id: Exclude<SolarSystemBodyId, 'sun' | 'moon'>;
    el: KeplerElements;
    lonPerturb?: number;
    latPerturb?: number;
    magFn: (r: number, delta: number, fv: number) => number;
  }[] = [
    {
      id: 'mercury',
      el: {
        N: 48.3313 + 3.24587e-5 * d,
        i: 7.0047 + 5.0e-8 * d,
        w: 29.1241 + 1.01444e-5 * d,
        a: 0.387098,
        e: 0.205635 + 5.59e-10 * d,
        M: 168.6562 + 4.0923344368 * d,
      },
      magFn: (r, delta, fv) =>
        -0.36 + 5 * Math.log10(r * delta) + 0.027 * fv + 2.2e-13 * Math.pow(fv, 6),
    },
    {
      id: 'venus',
      el: {
        N: 76.6799 + 2.4659e-5 * d,
        i: 3.3946 + 2.75e-8 * d,
        w: 54.891 + 1.38374e-5 * d,
        a: 0.72333,
        e: 0.006773 - 1.302e-9 * d,
        M: 48.0052 + 1.6021302244 * d,
      },
      magFn: (r, delta, fv) =>
        -4.34 + 5 * Math.log10(r * delta) + 0.013 * fv + 4.2e-7 * Math.pow(fv, 3),
    },
    {
      id: 'mars',
      el: {
        N: 49.5574 + 2.11081e-5 * d,
        i: 1.8497 - 1.78e-8 * d,
        w: 286.5016 + 2.92961e-5 * d,
        a: 1.523688,
        e: 0.093405 + 2.516e-9 * d,
        M: 18.6021 + 0.5240207766 * d,
      },
      magFn: (r, delta, fv) => -1.51 + 5 * Math.log10(r * delta) + 0.016 * fv,
    },
    {
      id: 'jupiter',
      el: {
        N: 100.4542 + 2.76854e-5 * d,
        i: 1.303 - 1.557e-7 * d,
        w: 273.8777 + 1.64505e-5 * d,
        a: 5.20256,
        e: 0.048498 + 4.469e-9 * d,
        M: MJup,
      },
      lonPerturb:
        -0.332 * Math.sin((2 * MJup - 5 * MSat - 67.6) * DEG_TO_RAD) -
        0.056 * Math.sin((2 * MJup - 2 * MSat + 21) * DEG_TO_RAD) +
        0.042 * Math.sin((3 * MJup - 5 * MSat + 21) * DEG_TO_RAD) -
        0.036 * Math.sin((MJup - 2 * MSat) * DEG_TO_RAD) +
        0.022 * Math.cos((MJup - MSat) * DEG_TO_RAD) +
        0.023 * Math.sin((2 * MJup - 3 * MSat + 52) * DEG_TO_RAD) -
        0.016 * Math.sin((MJup - 5 * MSat - 69) * DEG_TO_RAD),
      magFn: (r, delta, fv) => -9.25 + 5 * Math.log10(r * delta) + 0.014 * fv,
    },
    {
      id: 'saturn',
      el: {
        N: 113.6634 + 2.3898e-5 * d,
        i: 2.4886 - 1.081e-7 * d,
        w: 339.3939 + 2.97661e-5 * d,
        a: 9.55475,
        e: 0.055546 - 9.499e-9 * d,
        M: MSat,
      },
      lonPerturb:
        0.812 * Math.sin((2 * MJup - 5 * MSat - 67.6) * DEG_TO_RAD) -
        0.229 * Math.cos((2 * MJup - 4 * MSat - 2) * DEG_TO_RAD) +
        0.119 * Math.sin((MJup - 2 * MSat - 3) * DEG_TO_RAD) +
        0.046 * Math.sin((2 * MJup - 6 * MSat - 69) * DEG_TO_RAD) +
        0.014 * Math.sin((MJup - 3 * MSat + 32) * DEG_TO_RAD),
      latPerturb:
        -0.02 * Math.cos((2 * MJup - 4 * MSat - 2) * DEG_TO_RAD) +
        0.018 * Math.sin((2 * MJup - 6 * MSat - 49) * DEG_TO_RAD),
      magFn: (r, delta, fv) => -9.0 + 5 * Math.log10(r * delta) + 0.044 * fv,
    },
  ];

  for (const spec of planetSpecs) {
    const pos = heliocentricPosition(spec.el);
    let { xh, yh, zh } = pos;

    if (spec.lonPerturb || spec.latPerturb) {
      const lonP = (pos.lonDeg + (spec.lonPerturb ?? 0)) * DEG_TO_RAD;
      const latP = (pos.latDeg + (spec.latPerturb ?? 0)) * DEG_TO_RAD;
      xh = pos.r * Math.cos(lonP) * Math.cos(latP);
      yh = pos.r * Math.sin(lonP) * Math.cos(latP);
      zh = pos.r * Math.sin(latP);
    }

    // Geocentric ecliptic rectangular (Earth = -Sun)
    const xg = xh + xs;
    const yg = yh + ys;
    const zg = zh;
    const eq = eclipticXYZToEquatorial(xg, yg, zg, eclObliqRad);
    const delta = eq.dist;

    const cosFV = Math.max(
      -1,
      Math.min(1, (pos.r * pos.r + delta * delta - rSun * rSun) / (2 * pos.r * delta))
    );
    const fvDeg = Math.acos(cosFV) * RAD_TO_DEG;
    const phaseFraction = (1 + cosFV) / 2;

    const cosElong = Math.max(
      -1,
      Math.min(1, (rSun * rSun + delta * delta - pos.r * pos.r) / (2 * rSun * delta))
    );
    const elongDeg = Math.acos(cosElong) * RAD_TO_DEG;

    const horiz = equatorialToHorizontal(
      eq.raHours,
      eq.decDeg,
      date,
      observer.latitude,
      observer.longitude,
      { precess: false, refraction: applyRefraction }
    );

    const meta = PLANET_META[spec.id];
    bodies.push({
      id: spec.id,
      targetId: `body:${spec.id}`,
      name: meta.name,
      greekName: meta.greekName,
      symbol: meta.symbol,
      kind: 'planet',
      raHours: eq.raHours,
      decDeg: eq.decDeg,
      altitudeDeg: horiz.altitudeDeg,
      azimuthDeg: horiz.azimuthDeg,
      visible: horiz.altitudeDeg >= 0,
      distanceAU: delta,
      magnitude: Number(spec.magFn(pos.r, delta, fvDeg).toFixed(2)),
      color: meta.color,
      phaseFraction,
      phaseAngleDeg: fvDeg,
      elongationDeg: elongDeg,
    });
  }

  return bodies;
}
