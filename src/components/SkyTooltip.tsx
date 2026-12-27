import { azimuthToCompass } from '../astronomy/coordinates';
import type { SkyHitTarget } from '../rendering/skyRenderer';

export interface SkyTooltipProps {
  target: SkyHitTarget;
  screenX: number;
  screenY: number;
  viewportWidth: number;
  viewportHeight: number;
}

export function SkyTooltip({
  target,
  screenX,
  screenY,
  viewportWidth,
  viewportHeight,
}: SkyTooltipProps) {
  const flipLeft = screenX + 220 > viewportWidth;
  const clampedY = Math.max(70, Math.min(viewportHeight - 110, screenY));
  const style = {
    left: flipLeft ? Math.max(12, screenX - 210) : screenX,
    top: clampedY,
    transform: flipLeft ? 'translate(-12px, -50%)' : 'translate(14px, -50%)',
  };

  return (
    <div className="sky-tooltip" style={style} role="tooltip">
      <div className="sky-tooltip-header">
        <span className="sky-tooltip-name">{target.name}</span>
        <span
          className="spectral-dot"
          style={{ backgroundColor: target.color }}
        />
      </div>
      <div className="sky-tooltip-constellation">{target.subtitle}</div>
      <div className="sky-tooltip-grid">
        <span>
          Mag <strong>{target.magnitude.toFixed(2)}</strong>
        </span>
        <span>
          {target.detailLabel} <strong>{target.detailValue}</strong>
        </span>
        <span>
          Alt <strong>{target.altitudeDeg.toFixed(1)}°</strong>
        </span>
        <span>
          Az{' '}
          <strong>
            {target.azimuthDeg.toFixed(0)}° {azimuthToCompass(target.azimuthDeg)}
          </strong>
        </span>
      </div>
    </div>
  );
}
