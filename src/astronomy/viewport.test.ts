import { describe, expect, it } from 'vitest';
import { projectSkyPoint } from './coordinates';
import {
  canvasPointToHorizontal,
  clampPan,
  DEFAULT_VIEWPORT,
  panToWorldPoint,
  screenToWorld,
  worldToScreen,
  zoomAtPoint,
} from './viewport';

describe('Viewport & Inverse Projection Math', () => {
  const cx = 720;
  const cy = 440;
  const radius = 340;

  it('round-trips worldToScreen and screenToWorld accurately', () => {
    const vp = { zoom: 2.75, panX: -120, panY: 85 };
    const screen = worldToScreen(610, 315, cx, cy, vp);
    const world = screenToWorld(screen.x, screen.y, cx, cy, vp);
    expect(world.x).toBeCloseTo(610, 6);
    expect(world.y).toBeCloseTo(315, 6);
  });

  it('keeps the sky point under the cursor invariant when zooming in', () => {
    const cursorX = 590;
    const cursorY = 330;
    const beforeWorld = screenToWorld(cursorX, cursorY, cx, cy, DEFAULT_VIEWPORT);
    const zoomed = zoomAtPoint(DEFAULT_VIEWPORT, 2.5, cursorX, cursorY, cx, cy, radius);
    const afterScreen = worldToScreen(beforeWorld.x, beforeWorld.y, cx, cy, zoomed);

    expect(zoomed.zoom).toBeCloseTo(2.5, 5);
    expect(afterScreen.x).toBeCloseTo(cursorX, 4);
    expect(afterScreen.y).toBeCloseTo(cursorY, 4);
  });

  it('resets pan to (0, 0) at 1x zoom', () => {
    const clamped = clampPan(250, -180, 1, radius);
    expect(clamped.panX).toBe(0);
    expect(clamped.panY).toBe(0);
  });

  it('centers a target world point with panToWorldPoint', () => {
    const targetX = cx + 100;
    const targetY = cy - 80;
    const vp = panToWorldPoint(targetX, targetY, 3, cx, cy, radius);
    const screen = worldToScreen(targetX, targetY, cx, cy, vp);
    expect(screen.x).toBeCloseTo(cx, 4);
    expect(screen.y).toBeCloseTo(cy, 4);
  });

  it('inverts projectSkyPoint accurately inside the sky dome', () => {
    const samples = [
      { alt: 90, az: 0 },
      { alt: 45, az: 0 },
      { alt: 30, az: 90 },
      { alt: 60, az: 180 },
      { alt: 20, az: 270 },
      { alt: 15, az: 137 },
    ];

    for (const s of samples) {
      const pt = projectSkyPoint(s.alt, s.az, cx, cy, radius);
      const inv = canvasPointToHorizontal(pt.x, pt.y, cx, cy, radius);
      expect(inv).not.toBeNull();
      expect(inv!.altitudeDeg).toBeCloseTo(s.alt, 4);
      if (s.alt < 89.9) {
        expect(inv!.azimuthDeg).toBeCloseTo(s.az, 4);
      }
    }

    // Outside horizon returns null
    expect(canvasPointToHorizontal(cx + radius + 10, cy, cx, cy, radius)).toBeNull();
  });
});
