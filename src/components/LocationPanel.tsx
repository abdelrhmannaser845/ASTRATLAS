import { useEffect, useState } from 'react';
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

function formatCoord(val: number): string {
  return String(Number(val.toFixed(4)));
}

export function LocationPanel({
  observer,
  onChangeObserver,
}: LocationPanelProps) {
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [latDraft, setLatDraft] = useState<string>(() =>
    formatCoord(observer.latitude)
  );
  const [lonDraft, setLonDraft] = useState<string>(() =>
    formatCoord(observer.longitude)
  );
  const [latError, setLatError] = useState<string | null>(null);
  const [lonError, setLonError] = useState<string | null>(null);

  // Sync draft fields when observer changes externally (preset, GPS, URL)
  useEffect(() => {
    setLatDraft(formatCoord(observer.latitude));
    setLatError(null);
  }, [observer.latitude]);

  useEffect(() => {
    setLonDraft(formatCoord(observer.longitude));
    setLonError(null);
  }, [observer.longitude]);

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
      setLatError(null);
      setLonError(null);
      onChangeObserver({ ...found });
    }
  };

  const handleLatChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setLatDraft(raw);
    if (raw === '' || raw === '-' || raw === '.' || raw === '-.') {
      setLatError(null);
      return;
    }
    const num = Number(raw);
    if (!Number.isFinite(num)) {
      setLatError('Enter a number between -90 and 90.');
      return;
    }
    if (num < -90 || num > 90) {
      setLatError('Latitude must be between -90° and +90°.');
      return;
    }
    setLatError(null);
    setGeoError(null);
    onChangeObserver({
      name: 'Custom Coordinates',
      latitude: clamp(num, -90, 90),
      longitude: observer.longitude,
    });
  };

  const handleLatBlur = () => {
    const num = Number(latDraft);
    if (latDraft.trim() === '' || !Number.isFinite(num)) {
      setLatDraft(formatCoord(observer.latitude));
      setLatError(null);
      return;
    }
    const clamped = clamp(num, -90, 90);
    setLatDraft(formatCoord(clamped));
    setLatError(null);
    if (Math.abs(clamped - observer.latitude) > 1e-6) {
      onChangeObserver({
        name: 'Custom Coordinates',
        latitude: clamped,
        longitude: observer.longitude,
      });
    }
  };

  const handleLonChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setLonDraft(raw);
    if (raw === '' || raw === '-' || raw === '.' || raw === '-.') {
      setLonError(null);
      return;
    }
    const num = Number(raw);
    if (!Number.isFinite(num)) {
      setLonError('Enter a number between -180 and 180.');
      return;
    }
    if (num < -180 || num > 180) {
      setLonError('Longitude must be between -180° and +180°.');
      return;
    }
    setLonError(null);
    setGeoError(null);
    onChangeObserver({
      name: 'Custom Coordinates',
      latitude: observer.latitude,
      longitude: clamp(num, -180, 180),
    });
  };

  const handleLonBlur = () => {
    const num = Number(lonDraft);
    if (lonDraft.trim() === '' || !Number.isFinite(num)) {
      setLonDraft(formatCoord(observer.longitude));
      setLonError(null);
      return;
    }
    const clamped = clamp(num, -180, 180);
    setLonDraft(formatCoord(clamped));
    setLonError(null);
    if (Math.abs(clamped - observer.longitude) > 1e-6) {
      onChangeObserver({
        name: 'Custom Coordinates',
        latitude: observer.latitude,
        longitude: clamped,
      });
    }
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
            type="text"
            inputMode="decimal"
            className={`obs-input mono ${latError ? 'invalid' : ''}`}
            value={latDraft}
            onChange={handleLatChange}
            onBlur={handleLatBlur}
            aria-invalid={latError !== null}
            aria-label="Latitude in degrees"
          />
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="observer-lon">
            <span>Longitude</span>
            <span>{observer.longitude >= 0 ? 'E' : 'W'}</span>
          </label>
          <input
            id="observer-lon"
            type="text"
            inputMode="decimal"
            className={`obs-input mono ${lonError ? 'invalid' : ''}`}
            value={lonDraft}
            onChange={handleLonChange}
            onBlur={handleLonBlur}
            aria-invalid={lonError !== null}
            aria-label="Longitude in degrees"
          />
        </div>
      </div>

      {(latError || lonError) && (
        <div className="error-banner" role="alert">
          {latError ?? lonError}
        </div>
      )}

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
