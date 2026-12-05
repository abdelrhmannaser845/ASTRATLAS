import {
  Eye,
  Grid,
  Orbit,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Waypoints,
} from 'lucide-react';
import type { DisplaySettings } from '../astronomy/types';

export interface DisplayTogglesProps {
  settings: DisplaySettings;
  onChangeSettings: (next: DisplaySettings) => void;
}

interface ToggleRowProps {
  label: string;
  checked: boolean;
  icon: React.ReactNode;
  onToggle: () => void;
}

function ToggleRow({ label, checked, icon, onToggle }: ToggleRowProps) {
  return (
    <div className="toggle-row">
      <span className="toggle-label-wrap">
        {icon}
        <span>{label}</span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className="switch-btn"
        onClick={onToggle}
      >
        <span className="switch-thumb" />
      </button>
    </div>
  );
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function DisplayToggles({
  settings,
  onChangeSettings,
}: DisplayTogglesProps) {
  const update = <K extends keyof DisplaySettings>(
    key: K,
    value: DisplaySettings[K]
  ) => {
    onChangeSettings({
      ...settings,
      [key]: value,
    });
  };

  return (
    <section className="panel-section" aria-label="Display settings">
      <div className="section-header">
        <span className="section-title">
          <SlidersHorizontal size={14} />
          Display Overlays
        </span>
      </div>

      <div className="toggle-list">
        <ToggleRow
          label="Star Trails"
          checked={settings.showTrails}
          icon={<Sparkles size={14} />}
          onToggle={() => update('showTrails', !settings.showTrails)}
        />

        {settings.showTrails && (
          <div className="slider-block">
            <div className="slider-header">
              <label htmlFor="trail-duration-slider">Trail Duration</label>
              <span className="slider-value">
                {formatDuration(settings.trailMinutes)}
              </span>
            </div>
            <input
              id="trail-duration-slider"
              type="range"
              className="obs-range"
              min={15}
              max={360}
              step={15}
              value={settings.trailMinutes}
              onChange={(e) => update('trailMinutes', Number(e.target.value))}
            />
          </div>
        )}

        <ToggleRow
          label="Constellation Lines"
          checked={settings.showConstellations}
          icon={<Waypoints size={14} />}
          onToggle={() =>
            update('showConstellations', !settings.showConstellations)
          }
        />

        <ToggleRow
          label="Star Labels"
          checked={settings.showLabels}
          icon={<Tag size={14} />}
          onToggle={() => update('showLabels', !settings.showLabels)}
        />

        <ToggleRow
          label="Alt/Az Grid"
          checked={settings.showGrid}
          icon={<Grid size={14} />}
          onToggle={() => update('showGrid', !settings.showGrid)}
        />

        <ToggleRow
          label="24h Selected Path"
          checked={settings.show24hPath}
          icon={<Orbit size={14} />}
          onToggle={() => update('show24hPath', !settings.show24hPath)}
        />

        <ToggleRow
          label="Night Vision (Red)"
          checked={settings.nightVision}
          icon={<Eye size={14} />}
          onToggle={() => update('nightVision', !settings.nightVision)}
        />
      </div>

      <div className="slider-block">
        <div className="slider-header">
          <label htmlFor="magnitude-limit-slider">Magnitude Limit</label>
          <span className="slider-value">
            ≤ {settings.maxMagnitude.toFixed(1)} mag
          </span>
        </div>
        <input
          id="magnitude-limit-slider"
          type="range"
          className="obs-range"
          min={1.0}
          max={5.0}
          step={0.1}
          value={settings.maxMagnitude}
          onChange={(e) => update('maxMagnitude', Number(e.target.value))}
        />
      </div>
    </section>
  );
}
