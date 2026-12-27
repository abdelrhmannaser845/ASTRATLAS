import { useEffect, useRef, useState } from 'react';
import type { HorizontalCoords, ProjectionMode } from '../astronomy/types';
import {
  canvasPointToHorizontal,
  clampPan,
  computeDomeGeometry,
  MIN_ZOOM,
  panToWorldPoint,
  screenToWorld,
  type ViewportTransform,
  worldToScreen,
  zoomAtPoint,
} from '../astronomy/viewport';
import type { SkyFrameResult, SkyHitTarget } from '../rendering/skyRenderer';

interface DragState {
  active: boolean;
  pointerId: number;
  startX: number;
  startY: number;
  startPanX: number;
  startPanY: number;
  moved: boolean;
}

interface PinchState {
  active: boolean;
  startDist: number;
  startZoom: number;
  lastMidX: number;
  lastMidY: number;
}

export interface UseSkyInteractionParams {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  frameRef: React.RefObject<SkyFrameResult | null>;
  size: { width: number; height: number };
  viewport: ViewportTransform;
  projection: ProjectionMode;
  followSelected: boolean;
  onSelectTarget: (targetId: string | null) => void;
  onChangeViewport: (next: ViewportTransform) => void;
  onChangeFollowSelected: (follow: boolean) => void;
  onCursorCoordsEmit: (coords: HorizontalCoords | null) => void;
}

export function useSkyInteraction({
  canvasRef,
  frameRef,
  size,
  viewport,
  projection,
  followSelected,
  onSelectTarget,
  onChangeViewport,
  onChangeFollowSelected,
  onCursorCoordsEmit,
}: UseSkyInteractionParams) {
  const [hoveredTargetId, setHoveredTargetId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const dragRef = useRef<DragState>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    moved: false,
  });

  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(
    new Map()
  );
  const pinchRef = useRef<PinchState>({
    active: false,
    startDist: 1,
    startZoom: 1,
    lastMidX: 0,
    lastMidY: 0,
  });

  const suppressNextClickRef = useRef<boolean>(false);

  const viewportRef = useRef(viewport);
  viewportRef.current = viewport;
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const projectionRef = useRef(projection);
  projectionRef.current = projection;
  const onChangeViewportRef = useRef(onChangeViewport);
  onChangeViewportRef.current = onChangeViewport;
  const hoveredIdRef = useRef(hoveredTargetId);
  hoveredIdRef.current = hoveredTargetId;

  // Non-passive wheel listener for smooth cursor-anchored zooming
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const { centerX, centerY, domeRadius } = computeDomeGeometry(
        sizeRef.current.width,
        sizeRef.current.height
      );

      const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      const vp = viewportRef.current;
      const next = zoomAtPoint(
        vp,
        vp.zoom * factor,
        mx,
        my,
        centerX,
        centerY,
        domeRadius
      );
      onChangeViewportRef.current(next);
    };

    canvas.addEventListener('wheel', handleWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', handleWheel);
  }, [canvasRef]);

  const findHitTarget = (
    clientX: number,
    clientY: number,
    isTouch = false
  ): SkyHitTarget | null => {
    const canvas = canvasRef.current;
    const frame = frameRef.current;
    if (!canvas || !frame) return null;

    const rect = canvas.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;
    const { centerX, centerY } = frame.geometry;

    const hitRadius = isTouch ? 22 : 14;
    let closest: SkyHitTarget | null = null;
    let minDistSq = hitRadius * hitRadius;

    for (let i = 0; i < frame.hitTargets.length; i++) {
      const target = frame.hitTargets[i];
      const sp = worldToScreen(
        target.x,
        target.y,
        centerX,
        centerY,
        viewportRef.current
      );
      const dx = sp.x - mx;
      const dy = sp.y - my;
      const dSq = dx * dx + dy * dy;
      if (dSq <= minDistSq) {
        minDistSq = dSq;
        closest = target;
      }
    }
    return closest;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;

    activePointersRef.current.set(e.pointerId, { x: lx, y: ly });
    e.currentTarget.setPointerCapture(e.pointerId);

    // Two-finger pinch-to-zoom initialization
    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      pinchRef.current = {
        active: true,
        startDist: dist,
        startZoom: viewportRef.current.zoom,
        lastMidX: (pts[0].x + pts[1].x) / 2,
        lastMidY: (pts[0].y + pts[1].y) / 2,
      };
      dragRef.current.active = false;
      setIsDragging(true);
      setHoveredTargetId(null);
      if (followSelected) {
        onChangeFollowSelected(false);
      }
      return;
    }

    if (viewportRef.current.zoom <= MIN_ZOOM + 0.001) return;

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startPanX: viewportRef.current.panX,
      startPanY: viewportRef.current.panY,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const { centerX, centerY, domeRadius } = computeDomeGeometry(
      sizeRef.current.width,
      sizeRef.current.height
    );

    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: mx, y: my });
    }

    // Active two-finger pinch zoom + pan
    if (pinchRef.current.active && activePointersRef.current.size >= 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const targetZoom = pinchRef.current.startZoom * (dist / pinchRef.current.startDist);
      const next = zoomAtPoint(
        viewportRef.current,
        targetZoom,
        midX,
        midY,
        centerX,
        centerY,
        domeRadius
      );
      const dMidX = midX - pinchRef.current.lastMidX;
      const dMidY = midY - pinchRef.current.lastMidY;
      pinchRef.current.lastMidX = midX;
      pinchRef.current.lastMidY = midY;
      const panned = clampPan(
        next.panX + dMidX,
        next.panY + dMidY,
        next.zoom,
        domeRadius
      );
      onChangeViewport({ zoom: next.zoom, panX: panned.panX, panY: panned.panY });
      suppressNextClickRef.current = true;
      return;
    }

    // Active single-pointer drag pan
    if (dragRef.current.active && dragRef.current.pointerId === e.pointerId) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (!dragRef.current.moved && Math.hypot(dx, dy) > 4) {
        dragRef.current.moved = true;
        setIsDragging(true);
        setHoveredTargetId(null);
        if (followSelected) {
          onChangeFollowSelected(false);
        }
      }

      if (dragRef.current.moved) {
        const clamped = clampPan(
          dragRef.current.startPanX + dx,
          dragRef.current.startPanY + dy,
          viewportRef.current.zoom,
          domeRadius
        );
        onChangeViewport({
          zoom: viewportRef.current.zoom,
          panX: clamped.panX,
          panY: clamped.panY,
        });
        return;
      }
    }

    // Emit live cursor sky coordinates (without triggering <App /> re-render)
    if (e.pointerType !== 'touch') {
      const worldPt = screenToWorld(mx, my, centerX, centerY, viewportRef.current);
      const hCoords = canvasPointToHorizontal(
        worldPt.x,
        worldPt.y,
        centerX,
        centerY,
        domeRadius,
        projectionRef.current
      );
      onCursorCoordsEmit(hCoords);

      // Update hoveredTargetId ONLY when the ID actually changes
      const hit = findHitTarget(e.clientX, e.clientY, false);
      const nextId = hit ? hit.targetId : null;
      if (nextId !== hoveredIdRef.current) {
        setHoveredTargetId(nextId);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    activePointersRef.current.delete(e.pointerId);

    if (pinchRef.current.active && activePointersRef.current.size < 2) {
      pinchRef.current.active = false;
      setIsDragging(false);
    }

    if (dragRef.current.active && dragRef.current.pointerId === e.pointerId) {
      if (dragRef.current.moved) {
        suppressNextClickRef.current = true;
      }
      dragRef.current.active = false;
      dragRef.current.moved = false;
      setIsDragging(false);
    }

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handlePointerLeave = () => {
    if (!dragRef.current.active && !pinchRef.current.active) {
      if (hoveredIdRef.current !== null) setHoveredTargetId(null);
      onCursorCoordsEmit(null);
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    const hit = findHitTarget(e.clientX, e.clientY, false);
    onSelectTarget(hit ? hit.targetId : null);
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const hit = findHitTarget(e.clientX, e.clientY, false);
    if (!hit) return;

    const { centerX, centerY, domeRadius } = computeDomeGeometry(
      sizeRef.current.width,
      sizeRef.current.height
    );
    onSelectTarget(hit.targetId);
    onChangeViewport(
      panToWorldPoint(
        hit.x,
        hit.y,
        Math.max(2.6, viewportRef.current.zoom),
        centerX,
        centerY,
        domeRadius
      )
    );
  };

  return {
    hoveredTargetId,
    isDragging,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerUp,
      onPointerLeave: handlePointerLeave,
      onClick: handleClick,
      onDoubleClick: handleDoubleClick,
    },
  };
}
