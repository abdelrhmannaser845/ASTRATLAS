export type SpectralClass = 'O' | 'B' | 'A' | 'F' | 'G' | 'K' | 'M';

export interface Star {
  id: string;
  name: string;
  /** J2000 Right Ascension in decimal hours (0 to 24) */
  raHours: number;
  /** J2000 Declination in decimal degrees (-90 to +90) */
  decDeg: number;
  /** Apparent visual magnitude (lower = brighter) */
  magnitude: number;
  /** Primary spectral classification letter */
  spectralClass: SpectralClass;
  /** Full spectral type string (e.g. "A1V", "M1-2Ia") */
  spectralType: string;
  /** IAU 3-letter constellation code (e.g. "Ori", "UMa") */
  constellation: string;
  /** Full constellation name */
  constellationName: string;
  /** Approximate distance from Earth in light-years */
  distanceLy: number;
}

export interface Constellation {
  code: string;
  name: string;
  /** Pairs of Star IDs forming the constellation stick figure */
  lines: [string, string][];
}

export interface ObserverLocation {
  name: string;
  latitude: number;
  longitude: number;
}

export interface HorizontalCoords {
  altitudeDeg: number;
  azimuthDeg: number;
}

export interface SkyPoint {
  x: number;
  y: number;
  altitudeDeg: number;
  azimuthDeg: number;
  visible: boolean;
}

export interface ProjectedStar extends SkyPoint {
  star: Star;
  color: string;
  radius: number;
}

export interface DisplaySettings {
  showTrails: boolean;
  trailMinutes: number;
  showConstellations: boolean;
  showLabels: boolean;
  showGrid: boolean;
  maxMagnitude: number;
  show24hPath: boolean;
  nightVision: boolean;
}
