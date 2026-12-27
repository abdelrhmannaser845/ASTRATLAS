import { describe, expect, it } from 'vitest';
import {
  buildShareableSkyUrl,
  DEFAULT_DISPLAY_SETTINGS,
  loadInitialState,
} from './persistence';

describe('State Persistence & Shareable Sky URLs', () => {
  it('round-trips observer, date, theme, projection, target, and zoom via URL', () => {
    const date = new Date('2026-12-27T20:15:00.000Z');
    const url = buildShareableSkyUrl({
      baseUrl: 'https://astratlas.example/',
      observer: { name: 'Delphi Ridge', latitude: 38.4824, longitude: 22.501 },
      date,
      settings: {
        ...DEFAULT_DISPLAY_SETTINGS,
        lightMode: true,
        nightVision: false,
        projection: 'stereographic',
      },
      selectedTargetId: 'body:jupiter',
      viewport: { zoom: 2.5, panX: 0, panY: 0 },
    });

    const parsed = new URL(url);
    const restored = loadInitialState(parsed.search);

    expect(restored.observer.latitude).toBeCloseTo(38.4824, 4);
    expect(restored.observer.longitude).toBeCloseTo(22.501, 4);
    expect(restored.observer.name).toBe('Delphi Ridge');
    expect(restored.date.toISOString()).toBe(date.toISOString());
    expect(restored.isPlaying).toBe(false);
    expect(restored.settings.lightMode).toBe(true);
    expect(restored.settings.nightVision).toBe(false);
    expect(restored.settings.projection).toBe('stereographic');
    expect(restored.selectedTargetId).toBe('body:jupiter');
    expect(restored.viewport.zoom).toBeCloseTo(2.5, 2);
  });

  it('supports legacy ?star= parameter and clamps invalid coordinates/zoom', () => {
    const restored = loadInitialState(
      '?lat=140&lon=-240&star=sirius&theme=night&zoom=99'
    );
    expect(restored.observer.latitude).toBe(90);
    expect(restored.observer.longitude).toBe(-180);
    expect(restored.selectedTargetId).toBe('sirius');
    expect(restored.settings.nightVision).toBe(true);
    expect(restored.settings.lightMode).toBe(false);
    expect(restored.viewport.zoom).toBe(6);
  });
});
