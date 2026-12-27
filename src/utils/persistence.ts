import type {
  DisplaySettings,
  ObserverLocation,
  ProjectionMode,
} from '../astronomy/types';
import { clampZoom, DEFAULT_VIEWPORT, type ViewportTransform } from '../astronomy/viewport';
import { PRESET_LOCATIONS } from '../data/locations';

const STORAGE_KEY = 'astratlas:v2:state';

export const DEFAULT_DISPLAY_SETTINGS: DisplaySettings = {
  showTrails: true,
  trailMinutes: 120,
  showConstellations: true,
  showLabels: true,
  showGrid: true,
  maxMagnitude: 4.5,
  show24hPath: true,
  nightVision: false,
  lightMode: false,
  showMilkyWay: true,
  showSolarSystem: true,
  showDeepSky: true,
  showCelestialGuides: false,
  showTwilight: false,
  applyRefraction: true,
  projection: 'azimuthal',
};

export interface PersistedState {
  observer: ObserverLocation;
  settings: DisplaySettings;
  date: Date;
  selectedTargetId: string | null;
  viewport: ViewportTransform;
  isPlaying: boolean;
  speedMultiplier: number;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function parseBool(v: unknown, fallback: boolean): boolean {
  return typeof v === 'boolean' ? v : fallback;
}

function parseNum(v: unknown, fallback: number, min: number, max: number): number {
  return typeof v === 'number' && Number.isFinite(v)
    ? clamp(v, min, max)
    : fallback;
}

function parseProjection(v: unknown): ProjectionMode {
  return v === 'stereographic' ? 'stereographic' : 'azimuthal';
}

/**
 * Loads persisted state from localStorage and overrides with any URL query parameters
 * (?lat=...&lon=...&loc=...&t=...&star=...&theme=marble|aegean|night&proj=stereographic&zoom=2.4).
 */
export function loadInitialState(
  search: string = typeof window !== 'undefined' ? window.location.search : ''
): PersistedState {
  let observer: ObserverLocation = { ...PRESET_LOCATIONS[0] };
  let settings: DisplaySettings = { ...DEFAULT_DISPLAY_SETTINGS };
  let date = new Date();
  let selectedTargetId: string | null = null;
  let viewport: ViewportTransform = { ...DEFAULT_VIEWPORT };
  let isPlaying = true;
  let speedMultiplier = 600;

  // 1. Read localStorage
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          observer?: Partial<ObserverLocation>;
          settings?: Partial<DisplaySettings>;
        };
        if (
          parsed.observer &&
          typeof parsed.observer.latitude === 'number' &&
          typeof parsed.observer.longitude === 'number' &&
          Number.isFinite(parsed.observer.latitude) &&
          Number.isFinite(parsed.observer.longitude)
        ) {
          observer = {
            name:
              typeof parsed.observer.name === 'string' && parsed.observer.name.trim()
                ? parsed.observer.name.slice(0, 64)
                : 'Custom Coordinates',
            latitude: clamp(parsed.observer.latitude, -90, 90),
            longitude: clamp(parsed.observer.longitude, -180, 180),
          };
        }
        if (parsed.settings && typeof parsed.settings === 'object') {
          const s = parsed.settings;
          settings = {
            showTrails: parseBool(s.showTrails, DEFAULT_DISPLAY_SETTINGS.showTrails),
            trailMinutes: parseNum(
              s.trailMinutes,
              DEFAULT_DISPLAY_SETTINGS.trailMinutes,
              15,
              360
            ),
            showConstellations: parseBool(
              s.showConstellations,
              DEFAULT_DISPLAY_SETTINGS.showConstellations
            ),
            showLabels: parseBool(s.showLabels, DEFAULT_DISPLAY_SETTINGS.showLabels),
            showGrid: parseBool(s.showGrid, DEFAULT_DISPLAY_SETTINGS.showGrid),
            maxMagnitude: parseNum(
              s.maxMagnitude,
              DEFAULT_DISPLAY_SETTINGS.maxMagnitude,
              1.0,
              6.0
            ),
            show24hPath: parseBool(
              s.show24hPath,
              DEFAULT_DISPLAY_SETTINGS.show24hPath
            ),
            nightVision: parseBool(
              s.nightVision,
              DEFAULT_DISPLAY_SETTINGS.nightVision
            ),
            lightMode: parseBool(s.lightMode, DEFAULT_DISPLAY_SETTINGS.lightMode),
            showMilkyWay: parseBool(
              s.showMilkyWay,
              DEFAULT_DISPLAY_SETTINGS.showMilkyWay
            ),
            showSolarSystem: parseBool(
              s.showSolarSystem,
              DEFAULT_DISPLAY_SETTINGS.showSolarSystem
            ),
            showDeepSky: parseBool(
              s.showDeepSky,
              DEFAULT_DISPLAY_SETTINGS.showDeepSky
            ),
            showCelestialGuides: parseBool(
              s.showCelestialGuides,
              DEFAULT_DISPLAY_SETTINGS.showCelestialGuides
            ),
            showTwilight: parseBool(
              s.showTwilight,
              DEFAULT_DISPLAY_SETTINGS.showTwilight
            ),
            applyRefraction: parseBool(
              s.applyRefraction,
              DEFAULT_DISPLAY_SETTINGS.applyRefraction
            ),
            projection: parseProjection(s.projection),
          };
          if (settings.nightVision) {
            settings.lightMode = false;
          }
        }
      }
    } catch {
      // Ignore corrupted localStorage
    }
  }

  // 2. Apply URL query overrides (shareable deep links)
  const params = new URLSearchParams(search);
  const latStr = params.get('lat');
  const lonStr = params.get('lon');
  if (latStr !== null && lonStr !== null) {
    const lat = parseFloat(latStr);
    const lon = parseFloat(lonStr);
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      const matched = PRESET_LOCATIONS.find(
        (p) => Math.abs(p.latitude - lat) < 0.001 && Math.abs(p.longitude - lon) < 0.001
      );
      observer = matched
        ? { ...matched }
        : {
            name: params.get('loc')?.slice(0, 64) || 'Shared Coordinates',
            latitude: clamp(lat, -90, 90),
            longitude: clamp(lon, -180, 180),
          };
    }
  }

  const timeStr = params.get('t');
  if (timeStr) {
    const parsedDate = new Date(timeStr);
    if (!Number.isNaN(parsedDate.getTime())) {
      date = parsedDate;
      isPlaying = false; // Inspect shared timestamp accurately without drifting away
    }
  }

  const targetParam = params.get('target') ?? params.get('star');
  if (targetParam) {
    selectedTargetId = targetParam;
  }

  const themeParam = params.get('theme');
  if (themeParam === 'marble' || themeParam === 'light') {
    settings.lightMode = true;
    settings.nightVision = false;
  } else if (themeParam === 'night' || themeParam === 'red') {
    settings.nightVision = true;
    settings.lightMode = false;
  } else if (themeParam === 'aegean' || themeParam === 'dark') {
    settings.nightVision = false;
    settings.lightMode = false;
  }

  const projParam = params.get('proj');
  if (projParam === 'stereographic' || projParam === 'azimuthal') {
    settings.projection = projParam;
  }

  const zoomParam = params.get('zoom');
  if (zoomParam) {
    const z = parseFloat(zoomParam);
    if (Number.isFinite(z)) {
      viewport = { zoom: clampZoom(z), panX: 0, panY: 0 };
    }
  }

  const speedParam = params.get('speed');
  if (speedParam) {
    const sp = parseFloat(speedParam);
    if (Number.isFinite(sp)) {
      speedMultiplier = sp;
    }
  }

  return {
    observer,
    settings,
    date,
    selectedTargetId,
    viewport,
    isPlaying,
    speedMultiplier,
  };
}

export function savePersistedPreferences(
  observer: ObserverLocation,
  settings: DisplaySettings
): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ observer, settings })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function buildShareableSkyUrl(params: {
  baseUrl?: string;
  observer: ObserverLocation;
  date: Date;
  settings: DisplaySettings;
  selectedTargetId: string | null;
  viewport: ViewportTransform;
}): string {
  const base =
    params.baseUrl ??
    (typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://astratlas.app/');
  const url = new URL(base);
  url.searchParams.set('lat', params.observer.latitude.toFixed(4));
  url.searchParams.set('lon', params.observer.longitude.toFixed(4));
  url.searchParams.set('loc', params.observer.name);
  url.searchParams.set('t', params.date.toISOString());
  const theme = params.settings.nightVision
    ? 'night'
    : params.settings.lightMode
      ? 'marble'
      : 'aegean';
  url.searchParams.set('theme', theme);
  if (params.settings.projection !== 'azimuthal') {
    url.searchParams.set('proj', params.settings.projection);
  }
  if (params.selectedTargetId) {
    url.searchParams.set('target', params.selectedTargetId);
  }
  if (params.viewport.zoom > 1.05) {
    url.searchParams.set('zoom', params.viewport.zoom.toFixed(2));
  }
  return url.toString();
}
