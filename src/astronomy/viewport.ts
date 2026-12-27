import { normalizeDegrees, RAD_TO_DEG } from './coordinates';
import type { HorizontalCoords, ProjectionMode } from './types';

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 6;

export interface ViewportTransform {
  zoom: number;
  panX: number;
  panY: number;
}

export interface DomeGeometry {
  centerX: number;
  centerY: number;
  domeRadius: number;
}

export const DEFAULT_VIEWPORT: ViewportTransform = {
  zoom: 1,
  panX: 0,
  panY: 0,
};

/**
 * Single source of truth for sky-dome center and horizon radius within a container.
 */
export function computeDomeGeometry(width: number, height: number): DomeGeometry {
  const centerX = width / 2;
  const centerY = height / 2 - 14;
  const domeRadius = Math.max(120, Math.min(width - 48, height - 130) * 0.445);
  return { centerX, centerY, domeRadius };
}

export function clampZoom(zoom: number): number {
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom));
}

/**
 * Clamps pan offsets so the sky dome cannot be dragged off-screen while allowing
 * any horizon point to be centered when zoomed in.
 */
export function clampPan(
  panX: number,
  panY: number,
  zoom: number,
  domeRadius: number
): { panX: number; panY: number } {
  if (zoom <= MIN_ZOOM + 0.0001) {
    return { panX: 0, panY: 0 };
  }

  const maxPan = domeRadius * (zoom - 1) + domeRadius * 0.15;
  const dist = Math.hypot(panX, panY);
  if (dist <= maxPan || dist === 0) {
    return { panX, panY };
  }

  const scale = maxPan / dist;
  return {
    panX: panX * scale,
    panY: panY * scale,
  };
}

/**
 * Converts unzoomed canvas (world) coordinates to screen coordinates.
 */
export function worldToScreen(
  worldX: number,
  worldY: number,
  centerX: number,
  centerY: number,
  vp: ViewportTransform
): { x: number; y: number } {
  return {
    x: centerX + (worldX - centerX) * vp.zoom + vp.panX,
    y: centerY + (worldY - centerY) * vp.zoom + vp.panY,
  };
}

/**
 * Converts screen (pointer) coordinates to unzoomed canvas (world) coordinates.
 */
export function screenToWorld(
  screenX: number,
  screenY: number,
  centerX: number,
  centerY: number,
  vp: ViewportTransform
): { x: number; y: number } {
  return {
    x: centerX + (screenX - centerX - vp.panX) / vp.zoom,
    y: centerY + (screenY - centerY - vp.panY) / vp.zoom,
  };
}

/**
 * Zooms to `targetZoom` while keeping the sky point currently under `(cursorX, cursorY)`
 * anchored at the same screen position.
 */
export function zoomAtPoint(
  vp: ViewportTransform,
  targetZoom: number,
  cursorX: number,
  cursorY: number,
  centerX: number,
  centerY: number,
  domeRadius: number
): ViewportTransform {
  const nextZoom = clampZoom(targetZoom);
  if (nextZoom <= MIN_ZOOM + 0.0001) {
    return { zoom: MIN_ZOOM, panX: 0, panY: 0 };
  }

  const worldPt = screenToWorld(cursorX, cursorY, centerX, centerY, vp);
  const rawPanX = cursorX - centerX - (worldPt.x - centerX) * nextZoom;
  const rawPanY = cursorY - centerY - (worldPt.y - centerY) * nextZoom;
  const clamped = clampPan(rawPanX, rawPanY, nextZoom, domeRadius);

  return {
    zoom: nextZoom,
    panX: clamped.panX,
    panY: clamped.panY,
  };
}

/**
 * Computes the pan offset needed to center a given world point on the sky dome center.
 */
export function panToWorldPoint(
  worldX: number,
  worldY: number,
  zoom: number,
  centerX: number,
  centerY: number,
  domeRadius: number
): ViewportTransform {
  const nextZoom = clampZoom(zoom);
  const rawPanX = -(worldX - centerX) * nextZoom;
  const rawPanY = -(worldY - centerY) * nextZoom;
  const clamped = clampPan(rawPanX, rawPanY, nextZoom, domeRadius);

  return {
    zoom: nextZoom,
    panX: clamped.panX,
    panY: clamped.panY,
  };
}

/**
 * Inverse of `projectSkyPoint`: converts an unzoomed canvas point inside the sky dome
 * back into horizontal `{ altitudeDeg, azimuthDeg }`. Returns `null` outside the horizon.
 */
export function canvasPointToHorizontal(
  worldX: number,
  worldY: number,
  centerX: number,
  centerY: number,
  domeRadius: number,
  projection: ProjectionMode = 'azimuthal'
): HorizontalCoords | null {
  const dx = worldX - centerX;
  const dy = worldY - centerY;
  const r = Math.hypot(dx, dy);

  if (domeRadius <= 0 || r > domeRadius) {
    return null;
  }

  let altitudeDeg: number;
  if (projection === 'stereographic') {
    altitudeDeg = Math.max(
      0,
      Math.min(90, 90 - 2 * Math.atan(r / domeRadius) * RAD_TO_DEG)
    );
  } else {
    altitudeDeg = Math.max(0, Math.min(90, 90 - (r / domeRadius) * 90));
  }

  const azimuthDeg =
    r < 0.0001 ? 0 : normalizeDegrees(Math.atan2(-dx, -dy) * RAD_TO_DEG);

  return { altitudeDeg, azimuthDeg };
}
