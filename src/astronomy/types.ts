export type SpectralClass = 'O' | 'B' | 'A' | 'F' | 'G' | 'K' | 'M';

export type ProjectionMode = 'azimuthal' | 'stereographic';

export type SolarSystemBodyId =
  | 'sun'
  | 'moon'
  | 'mercury'
  | 'venus'
  | 'mars'
  | 'jupiter'
  | 'saturn';

export type DeepSkyKind = 'galaxy' | 'nebula' | 'cluster';

export interface Star {
  id: string;
  name: string;
  /** Bayer or Flamsteed designation (e.g. "α Canis Majoris") */
  bayer?: string;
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
  /** Concise astronomical or classical Hellenic note */
  lore?: string;
}

export interface Constellation {
  code: string;
  name: string;
  /** Pairs of Star IDs forming the constellation stick figure */
  lines: [string, string][];
}

export interface DeepSkyObject {
  id: string;
  messier: string;
  name: string;
  kind: DeepSkyKind;
  raHours: number;
  decDeg: number;
  magnitude: number;
  constellation: string;
  constellationName: string;
  distanceLy: number;
  angularSizeArcmin: number;
  notes: string;
}

export interface SolarSystemBodyState {
  id: SolarSystemBodyId;
  /** Prefixed selection key (e.g. "body:moon") */
  targetId: string;
  name: string;
  greekName: string;
  symbol: string;
  kind: 'sun' | 'moon' | 'planet';
  raHours: number;
  decDeg: number;
  altitudeDeg: number;
  azimuthDeg: number;
  visible: boolean;
  distanceAU: number;
  distanceKm?: number;
  magnitude: number;
  color: string;
  phaseFraction?: number;
  phaseAngleDeg?: number;
  phaseName?: string;
  elongationDeg?: number;
  /** Waxing (+1) or waning (-1) for lunar rendering */
  waxing?: boolean;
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

export interface EquatorialCoords {
  raHours: number;
  decDeg: number;
}

export interface RiseTransitSet {
  status: 'normal' | 'circumpolar' | 'never_rises';
  riseDate: Date | null;
  transitDate: Date;
  setDate: Date | null;
  maxAltitudeDeg: number;
  minAltitudeDeg: number;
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

export interface ProjectedBody extends SkyPoint {
  body: SolarSystemBodyState;
  radius: number;
}

export interface ProjectedDSO extends SkyPoint {
  dso: DeepSkyObject;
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
  lightMode: boolean;
  showMilkyWay: boolean;
  showSolarSystem: boolean;
  showDeepSky: boolean;
  showCelestialGuides: boolean;
  showTwilight: boolean;
  applyRefraction: boolean;
  projection: ProjectionMode;
}
