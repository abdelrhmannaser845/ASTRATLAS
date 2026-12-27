/**
 * Decoupled imperative simulation clock.
 * - Drives SkyCanvas at native 60/120 Hz without causing full React tree re-renders.
 * - Notifies throttled HUD subscribers (~4 Hz during playback, instant on discrete jumps).
 */
export type ClockListener = (date: Date) => void;

export class SimulationClock {
  private currentMs: number;
  private playing: boolean;
  private speed: number;
  private hudThrottleMs: number;
  private lastHudNotifyMs = 0;

  private frameListeners = new Set<ClockListener>();
  private hudListeners = new Set<ClockListener>();

  constructor(
    initialDate: Date = new Date(),
    initialPlaying = true,
    initialSpeed = 600,
    hudThrottleMs = 250
  ) {
    this.currentMs = initialDate.getTime();
    this.playing = initialPlaying;
    this.speed = initialSpeed;
    this.hudThrottleMs = hudThrottleMs;
  }

  getDate(): Date {
    return new Date(this.currentMs);
  }

  getTimeMs(): number {
    return this.currentMs;
  }

  isPlaying(): boolean {
    return this.playing;
  }

  getSpeed(): number {
    return this.speed;
  }

  setPlaying(next: boolean): void {
    this.playing = next;
    this.notifyHud(true);
  }

  setSpeed(next: number): void {
    this.speed = next;
  }

  setDate(date: Date): void {
    this.currentMs = date.getTime();
    const d = this.getDate();
    this.notifyFrame(d);
    this.notifyHud(true, d);
  }

  stepByMs(deltaSimMs: number): void {
    if (deltaSimMs === 0) return;
    this.currentMs += deltaSimMs;
    const d = this.getDate();
    this.notifyFrame(d);
    this.notifyHud(true, d);
  }

  /**
   * Advances simulation by wall-clock delta `dtMs` (clamped to 100ms) when playing.
   * Returns current Date snapshot.
   */
  tick(dtMs: number, nowPerfMs: number): Date {
    if (this.playing && dtMs > 0) {
      const clampedDt = Math.min(100, Math.max(0, dtMs));
      this.currentMs += clampedDt * this.speed;
    }
    const d = this.getDate();
    if (this.playing) {
      this.notifyFrame(d);
      if (nowPerfMs - this.lastHudNotifyMs >= this.hudThrottleMs) {
        this.lastHudNotifyMs = nowPerfMs;
        this.notifyHud(false, d);
      }
    }
    return d;
  }

  subscribeFrame(listener: ClockListener): () => void {
    this.frameListeners.add(listener);
    return () => {
      this.frameListeners.delete(listener);
    };
  }

  subscribeHud(listener: ClockListener): () => void {
    this.hudListeners.add(listener);
    return () => {
      this.hudListeners.delete(listener);
    };
  }

  private notifyFrame(d: Date): void {
    this.frameListeners.forEach((fn) => fn(d));
  }

  private notifyHud(immediate: boolean, date?: Date): void {
    if (immediate) {
      this.lastHudNotifyMs =
        typeof performance !== 'undefined' ? performance.now() : Date.now();
    }
    const d = date ?? this.getDate();
    this.hudListeners.forEach((fn) => fn(d));
  }
}
