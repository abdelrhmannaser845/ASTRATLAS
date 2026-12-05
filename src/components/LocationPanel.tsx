import { useState } from 'react';
import { LocateFixed, MapPin } from 'lucide-react';
import type { ObserverLocation } from '../astronomy/types';
import { PRESET_LOCATIONS } from '../data/locations';

export interface LocationPanelProps {
  observer: ObserverLocation;
  onChangeObserver: (observer: ObserverLocation) => void;
}

const CUSTOM_KEY = '__custom__';

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function LocationPanel({
  observer,
  onChangeObserver,
}: LocationPanelProps) {
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const matchedPreset = PRESET_LOCATIONS.find(
    (loc) =>
      Math.abs(loc.latitude - observer.latitude) < 0.0005 &&
      Math.abs(loc.longitude - observer.longitude) < 0.0005
  );

  const selectedValue = matchedPreset ? matchedPreset.name : CUSTOM_KEY;

  const handlePresetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === CUSTOM_KEY) return;
    const found = PRESET_LOCATIONS.find((loc) => loc.name === val);
    if (found) {
      setGeoError(null);
      onChangeObserver({ ...found });
    }
  };

  const handleLatChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const num = parseFloat(e.target.value);
    if (Number.isNaN(num)) return;
    setGeoError(null);
    onChangeObserver({
      name: 'Custom Coordinates',
      latitude: clamp(num, -90, 90),
      longitude: observer.longitude,
    });
  };

  const handleLonChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const num = parseFloat(e.target.value);
    if (Number.isNaN(num)) return;
    setGeoError(null);
    onChangeObserver({
      name: 'Custom Coordinates',
      latitude: observer.latitude,
      longitude: clamp(num, -180, 180),
    });
  };

  const handleUseMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoError('Geolocation is not supported by this browser.');
      return;
    }

    setLocating(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        onChangeObserver({
          name: 'My Location',
          latitude: Number(position.coords.latitude.toFixed(4)),
          longitude: Number(position.coords.longitude.toFixed(4)),
        });
      },
      (err) => {
        setLocating(false);
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setGeoError('Location permission denied. Enter coordinates manually.');
            break;
          case err.POSITION_UNAVAILABLE:
            setGeoError('Current location is unavailable.');
            break;
          case err.TIMEOUT:
            setGeoError('Location request timed out.');
            break;
          default:
            setGeoError('Unable to retrieve your location.');
        }
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  return (
    <section className="panel-section" aria-label="Observer location">
      <div className="section-header">
        <span className="section-title">
          <MapPin size={14} />
          Observer Location
        </span>
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="preset-location-select">
          Observatory / City
        </label>
        <select
          id="preset-location-select"
          className="obs-select"
          value={selectedValue}
          onChange={handlePresetChange}
        >
          {PRESET_LOCATIONS.map((loc) => (
            <option key={loc.name} value={loc.name}>
              {loc.name}
            </option>
          ))}
          {!matchedPreset && (
            <option value={CUSTOM_KEY}>{observer.name}</option>
          )}
        </select>
      </div>

      <div className="coord-grid">
        <div className="field-group">
          <label className="field-label" htmlFor="observer-lat">
            <span>Latitude</span>
            <span>{observer.latitude >= 0 ? 'N' : 'S'}</span>
          </label>
          <input
            id="observer-lat"
            type="number"
            className="obs-input mono"
            min={-90}
            max={90}
            step={0.01}
            value={Number(observer.latitude.toFixed(4))}
            onChange={handleLatChange}
          />
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="observer-lon">
            <span>Longitude</span>
            <span>{observer.longitude >= 0 ? 'E' : 'W'}</span>
          </label>
          <input
            id="observer-lon"
            type="number"
            className="obs-input mono"
            min={-180}
            max={180}
            step={0.01}
            value={Number(observer.longitude.toFixed(4))}
            onChange={handleLonChange}
          />
        </div>
      </div>

      <button
        type="button"
        className="obs-btn primary"
        onClick={handleUseMyLocation}
        disabled={locating}
      >
        <LocateFixed size={14} />
        <span>{locating ? 'Acquiring GPS…' : 'Use My Location'}</span>
      </button>

      {geoError && (
        <div className="error-banner" role="alert">
          {geoError}
        </div>
      )}
    </section>
  );
}
