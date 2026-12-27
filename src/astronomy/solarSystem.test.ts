import { describe, expect, it } from 'vitest';
import { computeSolarSystemBodies } from './solarSystem';

const ATHENS = { name: 'Athens', latitude: 37.9733, longitude: 23.7181 };

describe('Offline Solar System Ephemeris', () => {
  it('computes all 7 classical bodies with valid finite telemetry', () => {
    const bodies = computeSolarSystemBodies(
      new Date('2026-06-15T21:00:00Z'),
      ATHENS,
      true
    );
    expect(bodies.map((b) => b.id)).toEqual([
      'sun',
      'moon',
      'mercury',
      'venus',
      'mars',
      'jupiter',
      'saturn',
    ]);

    for (const b of bodies) {
      expect(Number.isFinite(b.raHours)).toBe(true);
      expect(Number.isFinite(b.decDeg)).toBe(true);
      expect(Number.isFinite(b.altitudeDeg)).toBe(true);
      expect(Number.isFinite(b.azimuthDeg)).toBe(true);
      expect(Number.isFinite(b.magnitude)).toBe(true);
      expect(b.distanceAU).toBeGreaterThan(0);
    }
  });

  it('places the Sun accurately at equinoxes and solstices', () => {
    const marchEquinox = computeSolarSystemBodies(
      new Date('2026-03-20T14:46:00Z'),
      ATHENS,
      false
    ).find((b) => b.id === 'sun')!;
    const raOffsetFromZero = Math.min(marchEquinox.raHours, 24 - marchEquinox.raHours);
    expect(raOffsetFromZero).toBeLessThan(0.15);
    expect(Math.abs(marchEquinox.decDeg)).toBeLessThan(0.5);

    const juneSolstice = computeSolarSystemBodies(
      new Date('2026-06-21T08:24:00Z'),
      ATHENS,
      false
    ).find((b) => b.id === 'sun')!;
    expect(juneSolstice.raHours).toBeCloseTo(6.0, 0);
    expect(juneSolstice.decDeg).toBeCloseTo(23.44, 0);

    const decSolstice = computeSolarSystemBodies(
      new Date('2026-12-21T20:50:00Z'),
      ATHENS,
      false
    ).find((b) => b.id === 'sun')!;
    expect(decSolstice.raHours).toBeCloseTo(18.0, 0);
    expect(decSolstice.decDeg).toBeCloseTo(-23.44, 0);
  });

  it('computes physically valid lunar distance, phase fraction, and planetary ranges', () => {
    const bodies = computeSolarSystemBodies(
      new Date('2026-12-27T20:00:00Z'),
      ATHENS,
      true
    );
    const byId = Object.fromEntries(bodies.map((b) => [b.id, b]));

    expect(byId.moon.distanceKm).toBeGreaterThan(350_000);
    expect(byId.moon.distanceKm).toBeLessThan(410_000);
    expect(byId.moon.phaseFraction).toBeGreaterThanOrEqual(0);
    expect(byId.moon.phaseFraction).toBeLessThanOrEqual(1);
    expect(byId.moon.phaseName).toBeTruthy();

    expect(byId.venus.distanceAU).toBeGreaterThan(0.24);
    expect(byId.venus.distanceAU).toBeLessThan(1.76);
    expect(byId.jupiter.distanceAU).toBeGreaterThan(3.8);
    expect(byId.jupiter.distanceAU).toBeLessThan(6.6);
    expect(byId.saturn.distanceAU).toBeGreaterThan(7.8);
    expect(byId.saturn.distanceAU).toBeLessThan(11.3);
  });
});
