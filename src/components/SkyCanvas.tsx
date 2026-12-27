import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SimulationClock } from '../astronomy/simulationClock';
import type {
  DisplaySettings,
  HorizontalCoords,
  ObserverLocation,
} from '../astronomy/types';
import {
  computeDomeGeometry,
  MIN_ZOOM,
  panToWorldPoint,
  type ViewportTransform,
  worldToScreen,
} from '../astronomy/viewport';
import {
  generateMicroDust,
  renderSkyFrame,
  type SkyFrameResult,
  type SkyHitTarget,
} from '../rendering/skyRenderer';
import { SkyTooltip } from './SkyTooltip';
import { useSkyInteraction } from './useSkyInteraction';

export interface SkyCanvasProps {
  clock: SimulationClock;
  isPlaying: boolean;
  observer: ObserverLocation;
  settings: DisplaySettings;
  selectedTargetId: string | null;
  viewport: ViewportTransform;
  followSelected: boolean;
  focusRequestToken: number;
  onSelectTarget: (targetId: string | null) => void;
  onChangeViewport: (next: ViewportTransform) => void;
  onChangeFollowSelected: (follow: boolean) => void;
  onCursorCoordsEmit: (coords: HorizontalCoords | null) => void;
  onCanvasSizeChange?: (size: { width: number; height: number }) => void;
}

interface LiveHoverState {
  target: SkyHitTarget;
  screenX: number;
  screenY: number;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export function SkyCanvas({
  clock,
  isPlaying,
  observer,
  settings,
  selectedTargetId,
  viewport,
  followSelected,
  focusRequestToken,
  onSelectTarget,
  onChangeViewport,
  onChangeFollowSelected,
  onCursorCoordsEmit,
  onCanvasSizeChange,
}: SkyCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<SkyFrameResult | null>(null);
  const lastFocusTokenRef = useRef<number>(focusRequestToken);
  const lastHoverUpdateMsRef = useRef<number>(0);

  const [size, setSize] = useState<{ width: number; height: number }>({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720,
  });
  const [liveHover, setLiveHover] = useState<LiveHoverState | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const microDust = useMemo(() => generateMicroDust(240), []);

  const { hoveredTargetId, isDragging, handlers } = useSkyInteraction({
    canvasRef,
    frameRef,
    size,
    viewport,
    projection: settings.projection,
    followSelected,
    onSelectTarget,
    onChangeViewport,
    onChangeFollowSelected,
    onCursorCoordsEmit,
  });

  // Keep latest props in refs for the single unified requestAnimationFrame draw loop
  const propsRef = useRef({
    observer,
    settings,
    selectedTargetId,
    hoveredTargetId,
    viewport,
    followSelected,
    size,
    reducedMotion,
    isPlaying,
  });
  propsRef.current = {
    observer,
    settings,
    selectedTargetId,
    hoveredTargetId,
    viewport,
    followSelected,
    size,
    reducedMotion,
    isPlaying,
  };

  const onChangeViewportRef = useRef(onChangeViewport);
  onChangeViewportRef.current = onChangeViewport;

  // Responsive ResizeObserver
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setSize((prev) => {
        if (prev.width === rect.width && prev.height === rect.height) {
          return prev;
        }
        const next = { width: rect.width, height: rect.height };
        onCanvasSizeChange?.(next);
        return next;
      });
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [onCanvasSizeChange]);

  const drawNow = useCallback(
    (date: Date, nowPerfMs: number) => {
      const canvas = canvasRef.current;
      const p = propsRef.current;
      if (!canvas || p.size.width <= 0 || p.size.height <= 0) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const targetW = Math.round(p.size.width * dpr);
      const targetH = Math.round(p.size.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      const frame = renderSkyFrame({
        ctx,
        width: p.size.width,
        height: p.size.height,
        date,
        observer: p.observer,
        settings: p.settings,
        selectedTargetId: p.selectedTargetId,
        hoveredTargetId: p.hoveredTargetId,
        viewport: p.viewport,
        nowSec: nowPerfMs * 0.001,
        reducedMotion: p.reducedMotion,
        dust: microDust,
      });

      ctx.restore();
      frameRef.current = frame;

      // Follow-lock smoothly inside the single RAF loop without spawning an extra effect loop
      if (
        p.followSelected &&
        p.selectedTargetId &&
        frame.selectedTargetPoint &&
        frame.selectedTargetPoint.visible
      ) {
        const { centerX, centerY, domeRadius } = frame.geometry;
        const targetZoom = Math.max(1.8, p.viewport.zoom);
        const nextVp = panToWorldPoint(
          frame.selectedTargetPoint.x,
          frame.selectedTargetPoint.y,
          targetZoom,
          centerX,
          centerY,
          domeRadius
        );
        if (
          Math.abs(nextVp.panX - p.viewport.panX) > 0.2 ||
          Math.abs(nextVp.panY - p.viewport.panY) > 0.2 ||
          Math.abs(nextVp.zoom - p.viewport.zoom) > 0.005
        ) {
          onChangeViewportRef.current(nextVp);
        }
      }

      // Sync live hover tooltip coordinates (throttled ~10 Hz while moving, instant on target switch)
      if (p.hoveredTargetId && nowPerfMs - lastHoverUpdateMsRef.current >= 90) {
        lastHoverUpdateMsRef.current = nowPerfMs;
        const found = frame.hitTargets.find(
          (t) => t.targetId === p.hoveredTargetId
        );
        if (found) {
          const sp = worldToScreen(
            found.x,
            found.y,
            frame.geometry.centerX,
            frame.geometry.centerY,
            p.viewport
          );
          setLiveHover({ target: found, screenX: sp.x, screenY: sp.y });
        } else {
          setLiveHover(null);
        }
      }
    },
    [microDust]
  );

  // Instant hover state sync when hoveredTargetId changes
  useEffect(() => {
    if (!hoveredTargetId) {
      setLiveHover(null);
      return;
    }
    const frame = frameRef.current;
    if (!frame) return;
    const found = frame.hitTargets.find((t) => t.targetId === hoveredTargetId);
    if (found) {
      const sp = worldToScreen(
        found.x,
        found.y,
        frame.geometry.centerX,
        frame.geometry.centerY,
        viewport
      );
      setLiveHover({ target: found, screenX: sp.x, screenY: sp.y });
    } else {
      setLiveHover(null);
    }
  }, [hoveredTargetId, viewport]);

  // Focus selected target when focusRequestToken increments
  useEffect(() => {
    if (focusRequestToken === lastFocusTokenRef.current) return;
    lastFocusTokenRef.current = focusRequestToken;

    if (!selectedTargetId) return;
    // Ensure latest frame is projected
    drawNow(clock.getDate(), performance.now());
    const frame = frameRef.current;
    if (!frame?.selectedTargetPoint || !frame.selectedTargetPoint.visible) {
      return;
    }
    const { centerX, centerY, domeRadius } = computeDomeGeometry(
      size.width,
      size.height
    );
    const targetZoom = Math.max(2.6, viewport.zoom);
    onChangeViewport(
      panToWorldPoint(
        frame.selectedTargetPoint.x,
        frame.selectedTargetPoint.y,
        targetZoom,
        centerX,
        centerY,
        domeRadius
      )
    );
  }, [focusRequestToken, selectedTargetId, clock, size, viewport.zoom, onChangeViewport, drawNow]);

  // Single unified RAF loop: runs when playing OR animating selection reticle (respects reducedMotion)
  useEffect(() => {
    const needsContinuousLoop =
      isPlaying || (selectedTargetId !== null && !reducedMotion);

    drawNow(clock.getDate(), performance.now());
    if (!needsContinuousLoop) {
      return clock.subscribeFrame((d) => drawNow(d, performance.now()));
    }

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dtMs = now - lastTime;
      lastTime = now;
      const currentDate = clock.tick(dtMs, now);
      drawNow(currentDate, now);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [clock, isPlaying, selectedTargetId, reducedMotion, drawNow]);

  // Immediate re-render on discrete visual prop changes when paused
  useEffect(() => {
    drawNow(clock.getDate(), performance.now());
  }, [
    clock,
    observer,
    settings,
    selectedTargetId,
    hoveredTargetId,
    viewport,
    size,
    reducedMotion,
    drawNow,
  ]);

  const canvasCursor = isDragging
    ? 'grabbing'
    : hoveredTargetId
      ? 'pointer'
      : viewport.zoom > MIN_ZOOM + 0.001
        ? 'grab'
        : 'default';

  return (
    <div ref={containerRef} className="sky-canvas-container">
      <canvas
        ref={canvasRef}
        className="sky-canvas"
        style={{ cursor: canvasCursor, touchAction: 'none' }}
        {...handlers}
        aria-label="Interactive astronomical sky dome"
      />

      {liveHover && !isDragging && (
        <SkyTooltip
          target={liveHover.target}
          screenX={liveHover.screenX}
          screenY={liveHover.screenY}
          viewportWidth={size.width}
          viewportHeight={size.height}
        />
      )}
    </div>
  );
}
