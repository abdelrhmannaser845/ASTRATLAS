import { describe, expect, it, vi } from 'vitest';
import { SimulationClock } from './simulationClock';

describe('SimulationClock', () => {
  it('advances time proportionally to speed and clamps huge dt spikes', () => {
    const t0 = new Date('2026-01-01T00:00:00Z');
    const clock = new SimulationClock(t0, true, 600, 250);

    // 50ms wall time * 600x = 30,000ms (30s) sim time
    clock.tick(50, 100);
    expect(clock.getTimeMs() - t0.getTime()).toBe(30_000);

    // 500ms wall spike gets clamped to 100ms * 600x = 60,000ms
    clock.tick(500, 600);
    expect(clock.getTimeMs() - t0.getTime()).toBe(90_000);
  });

  it('throttles HUD subscribers while notifying frame subscribers every tick', () => {
    const clock = new SimulationClock(new Date('2026-01-01T00:00:00Z'), true, 60, 250);
    const frameSpy = vi.fn();
    const hudSpy = vi.fn();
    clock.subscribeFrame(frameSpy);
    clock.subscribeHud(hudSpy);

    clock.tick(16, 100);
    clock.tick(16, 200);
    clock.tick(16, 260); // crosses 250ms throttle
    clock.tick(16, 300);

    expect(frameSpy).toHaveBeenCalledTimes(4);
    expect(hudSpy).toHaveBeenCalledTimes(1);

    // Discrete jumps notify HUD immediately
    clock.stepByMs(15 * 60_000);
    expect(hudSpy).toHaveBeenCalledTimes(2);
  });

  it('does not advance time when paused', () => {
    const t0 = new Date('2026-01-01T00:00:00Z');
    const clock = new SimulationClock(t0, false, 600, 250);
    clock.tick(50, 100);
    expect(clock.getTimeMs()).toBe(t0.getTime());
  });
});
