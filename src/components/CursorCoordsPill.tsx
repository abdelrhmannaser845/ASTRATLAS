import { useEffect, useState } from 'react';
import { Compass } from 'lucide-react';
import { azimuthToCompass } from '../astronomy/coordinates';
import type { HorizontalCoords } from '../astronomy/types';

export type CursorCoordsSubscribe = (
  listener: (coords: HorizontalCoords | null) => void
) => () => void;

export interface CursorCoordsPillProps {
  subscribe: CursorCoordsSubscribe;
  leftDrawerOpen: boolean;
}

/**
 * Isolated subscriber pill for live cursor Alt/Az coordinates.
 * Updating on pointermove only re-renders this lightweight pill, never <App />.
 */
export function CursorCoordsPill({
  subscribe,
  leftDrawerOpen,
}: CursorCoordsPillProps) {
  const [coords, setCoords] = useState<HorizontalCoords | null>(null);

  useEffect(() => {
    return subscribe(setCoords);
  }, [subscribe]);

  return (
    <div
      className={`cursor-coords-pill glass-panel ${leftDrawerOpen ? 'drawer-open' : ''}`}
      aria-live="polite"
    >
      <Compass size={13} className="cursor-coords-icon" />
      {coords ? (
        <span className="cursor-coords-mono">
          ALT{' '}
          <strong>
            {coords.altitudeDeg >= 0 ? '+' : ''}
            {coords.altitudeDeg.toFixed(1)}°
          </strong>{' '}
          · AZ{' '}
          <strong>
            {Math.round(coords.azimuthDeg)}° {azimuthToCompass(coords.azimuthDeg)}
          </strong>
        </span>
      ) : (
        <span className="cursor-coords-hint">Scroll or pinch to zoom · Drag to pan</span>
      )}
    </div>
  );
}
