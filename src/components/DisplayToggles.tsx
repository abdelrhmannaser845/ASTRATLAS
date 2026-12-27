import {
  Compass,
  Eye,
  Globe,
  Grid,
  Orbit,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Sunrise,
  Tag,
  Telescope,
  Waypoints,
} from 'lucide-react';
import type { DisplaySettings, ProjectionMode } from '../astronomy/types';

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
          label="Diurnal Star Trails"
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
          label="Sun, Moon & Planets"
          checked={settings.showSolarSystem}
          icon={<Globe size={14} />}
          onToggle={() => update('showSolarSystem', !settings.showSolarSystem)}
        />

        <ToggleRow
          label="Deep-Sky Objects"
          checked={settings.showDeepSky}
          icon={<Telescope size={14} />}
          onToggle={() => update('showDeepSky', !settings.showDeepSky)}
        />

        <ToggleRow
          label="Milky Way Plane"
          checked={settings.showMilkyWay}
          icon={<Sparkles size={14} />}
          onToggle={() => update('showMilkyWay', !settings.showMilkyWay)}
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
          label="Equator & Ecliptic"
          checked={settings.showCelestialGuides}
          icon={<Compass size={14} />}
          onToggle={() =>
            update('showCelestialGuides', !settings.showCelestialGuides)
          }
        />

        <ToggleRow
          label="24h Selected Path"
          checked={settings.show24hPath}
          icon={<Orbit size={14} />}
          onToggle={() => update('show24hPath', !settings.show24hPath)}
        />

        <ToggleRow
          label="Twilight & Daylight"
          checked={settings.showTwilight}
          icon={<Sunrise size={14} />}
          onToggle={() => update('showTwilight', !settings.showTwilight)}
        />

        <ToggleRow
          label="Atmospheric Refraction"
          checked={settings.applyRefraction}
          icon={<Compass size={14} />}
          onToggle={() => update('applyRefraction', !settings.applyRefraction)}
        />

        <ToggleRow
          label="Pentelic Marble (Light)"
          checked={settings.lightMode && !settings.nightVision}
          icon={<Sun size={14} />}
          onToggle={() =>
            onChangeSettings({
              ...settings,
              lightMode: !(settings.lightMode && !settings.nightVision),
              nightVision: false,
            })
          }
        />

        <ToggleRow
          label="Night Vision (Red)"
          checked={settings.nightVision}
          icon={<Eye size={14} />}
          onToggle={() =>
            onChangeSettings({
              ...settings,
              nightVision: !settings.nightVision,
              lightMode: settings.nightVision ? settings.lightMode : false,
            })
          }
        />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="projection-select">
          Dome Projection
        </label>
        <select
          id="projection-select"
          className="obs-select"
          value={settings.projection}
          onChange={(e) => update('projection', e.target.value as ProjectionMode)}
        >
          <option value="azimuthal">Azimuthal Equidistant</option>
          <option value="stereographic">Stereographic (Conformal)</option>
        </select>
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
