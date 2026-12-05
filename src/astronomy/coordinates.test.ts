import { describe, expect, it } from 'vitest';
import {
  azimuthToCompass,
  compute24HourPath,
  computeStarTrail,
  equatorialToHorizontal,
  formatDegreesDM,
  formatHoursHMS,
  getGMSTHours,
  getLSTHours,
  projectSkyPoint,
  toJulianDate,
} from './coordinates';
import { STAR_BY_ID, STARS } from '../data/stars';
import { CONSTELLATIONS } from '../data/constellations';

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
    // Polaris should be very close to due North (azimuth near 0° or 360°)
    const northOffset = Math.min(cairo.azimuthDeg, 360 - cairo.azimuthDeg);
    expect(northOffset).toBeLessThan(2);

    const sydney = equatorialToHorizontal(polaris.raHours, polaris.decDeg, date, -33.8688, 151.2093);
    expect(sydney.altitudeDeg).toBeLessThan(-30);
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

  it('computes diurnal star trails and 24-hour closed path', () => {
    const sirius = STAR_BY_ID['sirius'];
    const observer = { name: 'Cairo', latitude: 30.0444, longitude: 31.2357 };
    const date = new Date('2026-01-15T21:00:00Z');

    const trail = computeStarTrail(sirius, date, observer, 120, 12, 400, 300, 250);
    expect(trail).toHaveLength(13);

    const path = compute24HourPath(sirius, date, observer, 400, 300, 250, 72);
    expect(path).toHaveLength(73);
    // Start and end of 1 sidereal day should close the loop
    expect(path[0].x).toBeCloseTo(path[72].x, 1);
    expect(path[0].y).toBeCloseTo(path[72].y, 1);
  });

  it('formats hours, degrees, and compass labels cleanly', () => {
    expect(formatHoursHMS(6.5)).toBe('06h 30m 00s');
    expect(formatDegreesDM(-16.5)).toBe("-16° 30'");
    expect(azimuthToCompass(0)).toBe('N');
    expect(azimuthToCompass(90)).toBe('E');
    expect(azimuthToCompass(225)).toBe('SW');
  });

  it('has valid star IDs in all constellation line definitions', () => {
    const ids = new Set(STARS.map((s) => s.id));
    for (const c of CONSTELLATIONS) {
      for (const [a, b] of c.lines) {
        expect(ids.has(a), `Missing star ${a} in ${c.name}`).toBe(true);
        expect(ids.has(b), `Missing star ${b} in ${c.name}`).toBe(true);
      }
    }
  });
});
