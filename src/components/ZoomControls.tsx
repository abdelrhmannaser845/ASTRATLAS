import { Crosshair, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import {
  MAX_ZOOM,
  MIN_ZOOM,
  type ViewportTransform,
} from '../astronomy/viewport';

export interface ZoomControlsProps {
  viewport: ViewportTransform;
  hasSelectedStar: boolean;
  followSelected: boolean;
  rightDrawerOpen: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onToggleFollow: () => void;
}

export function ZoomControls({
  viewport,
  hasSelectedStar,
  followSelected,
  rightDrawerOpen,
  onZoomIn,
  onZoomOut,
  onResetView,
  onToggleFollow,
}: ZoomControlsProps) {
  const isAtDefault =
    viewport.zoom <= MIN_ZOOM + 0.001 &&
    Math.abs(viewport.panX) < 0.5 &&
    Math.abs(viewport.panY) < 0.5;

  return (
    <div
      className={`zoom-controls-pill glass-panel ${rightDrawerOpen ? 'drawer-open' : ''}`}
      role="toolbar"
      aria-label="Sky viewport zoom and camera controls"
    >
      <button
        type="button"
        className="zoom-icon-btn"
        onClick={onZoomIn}
        disabled={viewport.zoom >= MAX_ZOOM - 0.001}
        aria-label="Zoom in"
        title="Zoom in (+)"
      >
        <ZoomIn size={15} />
      </button>

      <button
        type="button"
        className="zoom-level-badge"
        onClick={onResetView}
        title="Click to reset zoom to 1.0x (0)"
        aria-label={`Current zoom ${viewport.zoom.toFixed(1)}x. Click to reset.`}
      >
        {viewport.zoom.toFixed(1)}x
      </button>

      <button
        type="button"
        className="zoom-icon-btn"
        onClick={onZoomOut}
        disabled={viewport.zoom <= MIN_ZOOM + 0.001}
        aria-label="Zoom out"
        title="Zoom out (-)"
      >
        <ZoomOut size={15} />
      </button>

      <div className="zoom-divider" />

      <button
        type="button"
        className="zoom-icon-btn"
        onClick={onResetView}
        disabled={isAtDefault}
        aria-label="Reset view"
        title="Reset view (0)"
      >
        <Maximize2 size={14} />
      </button>

      <button
        type="button"
        className={`zoom-icon-btn ${followSelected ? 'active' : ''}`}
        onClick={onToggleFollow}
        disabled={!hasSelectedStar}
        aria-pressed={followSelected}
        aria-label="Follow selected star"
        title={
          hasSelectedStar
            ? followSelected
              ? 'Unlock camera follow'
              : 'Lock camera onto selected star'
            : 'Select a star to follow'
        }
      >
        <Crosshair size={15} />
      </button>
    </div>
  );
}
