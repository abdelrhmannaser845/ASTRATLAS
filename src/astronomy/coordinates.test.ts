import { describe, expect, it } from 'vitest';
import {
  atmosphericRefractionDeg,
  azimuthToCompass,
  compute24HourPath,
  computeRiseTransitSet,
  computeStarTrail,
  eclipticToEquatorial,
  equatorialToHorizontal,
  formatDegreesDM,
  formatHoursHMS,
  galacticToEquatorial,
  getGMSTHours,
  getLSTHours,
  interpolateHorizonCrossing,
  precessJ2000ToDate,
  projectSkyPoint,
  toJulianDate,
} from './coordinates';
import { canvasPointToHorizontal } from './viewport';
import { CONSTELLATIONS } from '../data/constellations';
import { DEEP_SKY_OBJECTS } from '../data/deepSky';
import { STAR_BY_ID, STARS } from '../data/stars';

describe('Astronomy Coordinate Engine', () => {
  it('computes exact J2000.0 Julian Date', () => {
    const j2000 = new Date('2000-01-01T12:00:00Z');
    expect(toJulianDate(j2000)).toBeCloseTo(2451545.0, 6);
  });

  it('computes accurate GMST at J2000.0', () => {
    const j2000 = new Date('2000-01-01T12:00:00Z');
    expect(getGMSTHours(j2000)).toBeCloseTo(18.6974, 3);
  });

  it('advances LST by ~1.0027 hours per solar hour', () => {
    const t0 = new Date('2026-06-15T22:00:00Z');
    const t1 = new Date('2026-06-15T23:00:00Z');
    const lst0 = getLSTHours(t0, 31.2357);
    const lst1 = getLSTHours(t1, 31.2357);
    const diff = (lst1 - lst0 + 24) % 24;
    expect(diff).toBeCloseTo(1.0027379, 4);
  });

  it('places Polaris near observer latitude in the Northern Hemisphere', () => {
    const polaris = STAR_BY_ID['polaris'];
    const date = new Date('2026-03-20T21:00:00Z');

    const cairo = equatorialToHorizontal(polaris.raHours, polaris.decDeg, date, 30.0444, 31.2357);
    expect(cairo.altitudeDeg).toBeCloseTo(30.0444, 0);
    const northOffset = Math.min(cairo.azimuthDeg, 360 - cairo.azimuthDeg);
    expect(northOffset).toBeLessThan(2);

    const sydney = equatorialToHorizontal(polaris.raHours, polaris.decDeg, date, -33.8688, 151.2093);
    expect(sydney.altitudeDeg).toBeLessThan(-30);
  });

  it('precesses J2000 coordinates accurately across epochs', () => {
    const polaris = STAR_BY_ID['polaris'];
    const j2000 = precessJ2000ToDate(polaris.raHours, polaris.decDeg, new Date('2000-01-01T12:00:00Z'));
    expect(j2000.decDeg).toBeCloseTo(polaris.decDeg, 4);

    // By 2026, Polaris has precessed closer to the North Celestial Pole (~89.37°)
    const p2026 = precessJ2000ToDate(polaris.raHours, polaris.decDeg, new Date('2026-06-01T00:00:00Z'));
    expect(p2026.decDeg).toBeGreaterThan(89.34);
    expect(p2026.decDeg).toBeLessThan(89.45);

    // Around 2800 BCE, Thuban (Alpha Draconis) was within ~1° of the North Celestial Pole
    const thuban = STAR_BY_ID['thuban'];
    const ancientDate = new Date(Date.UTC(-2800, 0, 1, 12, 0, 0));
    const pAncient = precessJ2000ToDate(thuban.raHours, thuban.decDeg, ancientDate);
    expect(pAncient.decDeg).toBeGreaterThan(88.0);
  });

  it('computes Bennett atmospheric refraction near horizon and tapers smoothly', () => {
    const r0 = atmosphericRefractionDeg(0);
    const r10 = atmosphericRefractionDeg(10);
    const r45 = atmosphericRefractionDeg(45);
    const r90 = atmosphericRefractionDeg(90);

    expect(r0).toBeGreaterThan(0.45);
    expect(r0).toBeLessThan(0.65);
    expect(r10).toBeLessThan(r0);
    expect(r45).toBeLessThan(r10);
    expect(r90).toBe(0);
    expect(atmosphericRefractionDeg(-5)).toBe(0);
  });

  it('projects zenith to center and horizon to outer radius with N up and E left', () => {
    const cx = 400;
    const cy = 300;
    const r = 250;

    const zenith = projectSkyPoint(90, 0, cx, cy, r);
    expect(zenith.x).toBeCloseTo(cx, 5);
    expect(zenith.y).toBeCloseTo(cy, 5);
    expect(zenith.visible).toBe(true);

    const northHorizon = projectSkyPoint(0, 0, cx, cy, r);
    expect(northHorizon.x).toBeCloseTo(cx, 5);
    expect(northHorizon.y).toBeCloseTo(cy - r, 5);

    const eastHorizon = projectSkyPoint(0, 90, cx, cy, r);
    expect(eastHorizon.x).toBeCloseTo(cx - r, 5);
    expect(eastHorizon.y).toBeCloseTo(cy, 5);

    const southHorizon = projectSkyPoint(0, 180, cx, cy, r);
    expect(southHorizon.x).toBeCloseTo(cx, 5);
    expect(southHorizon.y).toBeCloseTo(cy + r, 5);

    const westHorizon = projectSkyPoint(0, 270, cx, cy, r);
    expect(westHorizon.x).toBeCloseTo(cx + r, 5);
    expect(westHorizon.y).toBeCloseTo(cy, 5);
  });

  it('round-trips stereographic projection accurately inside the sky dome', () => {
    const cx = 500;
    const cy = 400;
    const r = 300;
    for (const s of [
      { alt: 90, az: 0 },
      { alt: 60, az: 45 },
      { alt: 30, az: 135 },
      { alt: 10, az: 260 },
      { alt: 0, az: 180 },
    ]) {
      const pt = projectSkyPoint(s.alt, s.az, cx, cy, r, 'stereographic');
      const inv = canvasPointToHorizontal(pt.x, pt.y, cx, cy, r, 'stereographic');
      expect(inv).not.toBeNull();
      expect(inv!.altitudeDeg).toBeCloseTo(s.alt, 4);
      if (s.alt < 89.9) {
        expect(inv!.azimuthDeg).toBeCloseTo(s.az, 4);
      }
    }
  });

  it('computes diurnal star trails, HA-anchored 24h loop, and horizon crossings', () => {
    const sirius = STAR_BY_ID['sirius'];
    const observer = { name: 'Cairo', latitude: 30.0444, longitude: 31.2357 };
    const date = new Date('2026-01-15T21:00:00Z');

    const trail = computeStarTrail(sirius, date, observer, 120, 12, 400, 300, 250);
    expect(trail).toHaveLength(13);

    const path = compute24HourPath(sirius, date, observer, 400, 300, 250, 72);
    expect(path).toHaveLength(73);
    expect(path[0].x).toBeCloseTo(path[72].x, 1);
    expect(path[0].y).toBeCloseTo(path[72].y, 1);

    // Interpolated horizon crossing lies right on domeRadius (Alt = 0°)
    const a = projectSkyPoint(5, 110, 400, 300, 250);
    const b = projectSkyPoint(-5, 115, 400, 300, 250);
    const cross = interpolateHorizonCrossing(a, b, 400, 300, 250);
    expect(cross.altitudeDeg).toBeCloseTo(0, 5);
    expect(Math.hypot(cross.x - 400, cross.y - 300)).toBeCloseTo(250, 3);
  });

  it('computes Rise, Transit, Set, Circumpolar, and Never-Rises statuses accurately', () => {
    const date = new Date('2026-01-15T21:00:00Z');
    const athens = { name: 'Athens', latitude: 37.9733, longitude: 23.7181 };
    const sydney = { name: 'Sydney', latitude: -33.8688, longitude: 151.2093 };

    const polaris = STAR_BY_ID['polaris'];
    expect(computeRiseTransitSet(polaris.raHours, polaris.decDeg, date, athens).status).toBe('circumpolar');
    expect(computeRiseTransitSet(polaris.raHours, polaris.decDeg, date, sydney).status).toBe('never_rises');

    const acrux = STAR_BY_ID['acrux'];
    expect(computeRiseTransitSet(acrux.raHours, acrux.decDeg, date, sydney).status).toBe('circumpolar');
    expect(computeRiseTransitSet(acrux.raHours, acrux.decDeg, date, athens).status).toBe('never_rises');

    const sirius = STAR_BY_ID['sirius'];
    const rts = computeRiseTransitSet(sirius.raHours, sirius.decDeg, date, athens);
    expect(rts.status).toBe('normal');
    expect(rts.riseDate).not.toBeNull();
    expect(rts.setDate).not.toBeNull();
    expect(rts.maxAltitudeDeg).toBeCloseTo(90 - Math.abs(37.9733 - -16.7161), 0);
  });

  it('converts Galactic Center and Ecliptic equinox/solstice coordinates accurately', () => {
    // Galactic Center (l=0°, b=0°) is in Sagittarius (~17h45m, -28.9°)
    const gc = galacticToEquatorial(0, 0);
    expect(gc.raHours).toBeCloseTo(17.76, 1);
    expect(gc.decDeg).toBeCloseTo(-28.94, 1);

    // Vernal equinox & June solstice on Ecliptic
    const vernal = eclipticToEquatorial(0, 0);
    expect(vernal.raHours).toBeCloseTo(0, 4);
    expect(vernal.decDeg).toBeCloseTo(0, 4);

    const juneSolstice = eclipticToEquatorial(90, 0);
    expect(juneSolstice.raHours).toBeCloseTo(6, 4);
    expect(juneSolstice.decDeg).toBeCloseTo(23.439, 2);
  });

  it('handles poles, antimeridian, and leap days cleanly without NaN', () => {
    const leapDate = new Date('2024-02-29T00:00:00Z');
    const sirius = STAR_BY_ID['sirius'];
    for (const loc of [
      { lat: 90, lon: 0 },
      { lat: -90, lon: 180 },
      { lat: 0, lon: -180 },
    ]) {
      const h = equatorialToHorizontal(sirius.raHours, sirius.decDeg, leapDate, loc.lat, loc.lon, {
        precess: true,
        refraction: true,
      });
      expect(Number.isFinite(h.altitudeDeg)).toBe(true);
      expect(Number.isFinite(h.azimuthDeg)).toBe(true);
    }
  });

  it('formats hours, degrees, and compass labels cleanly', () => {
    expect(formatHoursHMS(6.5)).toBe('06h 30m 00s');
    expect(formatDegreesDM(-16.5)).toBe("-16° 30'");
    expect(azimuthToCompass(0)).toBe('N');
    expect(azimuthToCompass(90)).toBe('E');
    expect(azimuthToCompass(225)).toBe('SW');
  });

  it('has unique star IDs, valid constellation references, and valid DSOs', () => {
    const ids = new Set<string>();
    for (const s of STARS) {
      expect(ids.has(s.id), `Duplicate star id ${s.id}`).toBe(false);
      ids.add(s.id);
      expect(s.raHours).toBeGreaterThanOrEqual(0);
      expect(s.raHours).toBeLessThan(24);
      expect(s.decDeg).toBeGreaterThanOrEqual(-90);
      expect(s.decDeg).toBeLessThanOrEqual(90);
    }

    for (const c of CONSTELLATIONS) {
      for (const [a, b] of c.lines) {
        expect(ids.has(a), `Missing star ${a} in ${c.name}`).toBe(true);
        expect(ids.has(b), `Missing star ${b} in ${c.name}`).toBe(true);
      }
    }

    const dsoIds = new Set<string>();
    for (const d of DEEP_SKY_OBJECTS) {
      expect(dsoIds.has(d.id), `Duplicate DSO id ${d.id}`).toBe(false);
      dsoIds.add(d.id);
    }
  });
});
