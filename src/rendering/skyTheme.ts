export type ThemeMode = 'dark' | 'light' | 'nightVision';

export interface SkyThemePalette {
  mode: ThemeMode;
  bgStops: [string, string, string];
  domeStops: [string, string, string, string];
  horizonHalo: [string, string];
  dustRgbaPrefix: string;
  dustAlphaScale: number;
  milkyWayOuter: string;
  milkyWayMid: string;
  milkyWayCore: string;
  gridStroke: string;
  gridLabel: string;
  zenithCross: string;
  equatorStroke: string;
  eclipticStroke: string;
  meridianStroke: string;
  pathBelowStroke: string;
  pathAboveStroke: string;
  constellationStroke: string;
  constellationLabel: string;
  trailSelectedRgbaPrefix: string;
  trailDefaultColorOverride: string | null;
  horizonOuterRing: string;
  horizonInnerRing: string;
  tickMajor: string;
  tickMinor: string;
  compassNorth: string;
  compassCardinal: string;
  compassIntercardinal: string;
  reticleOuterRgbaPrefix: string;
  reticleInner: string;
  labelSelected: string;
  labelHovered: string;
  labelDefault: string;
  labelBody: string;
  labelDSO: string;
  dsoStroke: string;
  dsoFill: string;
}

export const SKY_THEMES: Record<ThemeMode, SkyThemePalette> = {
  dark: {
    mode: 'dark',
    bgStops: ['#0E1424', '#090C14', '#04060B'],
    domeStops: ['#0A1020', '#0C1428', '#101B34', '#162544'],
    horizonHalo: ['rgba(223, 177, 91, 0.13)', 'rgba(223, 177, 91, 0)'],
    dustRgbaPrefix: 'rgba(243, 236, 224,',
    dustAlphaScale: 1,
    milkyWayOuter: 'rgba(143, 180, 232, 0.045)',
    milkyWayMid: 'rgba(166, 194, 238, 0.065)',
    milkyWayCore: 'rgba(223, 177, 91, 0.055)',
    gridStroke: 'rgba(168, 162, 150, 0.15)',
    gridLabel: 'rgba(168, 162, 150, 0.52)',
    zenithCross: 'rgba(223, 177, 91, 0.42)',
    equatorStroke: 'rgba(143, 180, 232, 0.34)',
    eclipticStroke: 'rgba(223, 177, 91, 0.44)',
    meridianStroke: 'rgba(168, 162, 150, 0.28)',
    pathBelowStroke: 'rgba(168, 162, 150, 0.26)',
    pathAboveStroke: 'rgba(143, 180, 232, 0.76)',
    constellationStroke: 'rgba(143, 180, 232, 0.26)',
    constellationLabel: 'rgba(223, 177, 91, 0.48)',
    trailSelectedRgbaPrefix: 'rgba(223, 177, 91,',
    trailDefaultColorOverride: null,
    horizonOuterRing: 'rgba(223, 177, 91, 0.46)',
    horizonInnerRing: 'rgba(143, 180, 232, 0.22)',
    tickMajor: 'rgba(223, 177, 91, 0.58)',
    tickMinor: 'rgba(168, 162, 150, 0.26)',
    compassNorth: '#DFB15B',
    compassCardinal: 'rgba(243, 236, 224, 0.88)',
    compassIntercardinal: 'rgba(168, 162, 150, 0.6)',
    reticleOuterRgbaPrefix: 'rgba(143, 180, 232,',
    reticleInner: '#DFB15B',
    labelSelected: '#DFB15B',
    labelHovered: '#F3ECE0',
    labelDefault: 'rgba(243, 236, 224, 0.82)',
    labelBody: '#DFB15B',
    labelDSO: 'rgba(143, 180, 232, 0.82)',
    dsoStroke: 'rgba(143, 180, 232, 0.68)',
    dsoFill: 'rgba(143, 180, 232, 0.14)',
  },
  light: {
    mode: 'light',
    bgStops: ['#FAF6EE', '#F3ECE0', '#E6DCC8'],
    domeStops: ['#FDFBF6', '#F7F1E5', '#EFE6D5', '#E6D9C2'],
    horizonHalo: ['rgba(140, 94, 20, 0.12)', 'rgba(140, 94, 20, 0)'],
    dustRgbaPrefix: 'rgba(140, 94, 20,',
    dustAlphaScale: 0.55,
    milkyWayOuter: 'rgba(27, 54, 93, 0.045)',
    milkyWayMid: 'rgba(27, 54, 93, 0.065)',
    milkyWayCore: 'rgba(140, 94, 20, 0.055)',
    gridStroke: 'rgba(140, 94, 20, 0.22)',
    gridLabel: 'rgba(140, 94, 20, 0.74)',
    zenithCross: 'rgba(140, 94, 20, 0.55)',
    equatorStroke: 'rgba(27, 54, 93, 0.38)',
    eclipticStroke: 'rgba(194, 82, 46, 0.52)',
    meridianStroke: 'rgba(75, 71, 63, 0.34)',
    pathBelowStroke: 'rgba(140, 94, 20, 0.30)',
    pathAboveStroke: 'rgba(194, 82, 46, 0.84)',
    constellationStroke: 'rgba(27, 54, 93, 0.34)',
    constellationLabel: 'rgba(27, 54, 93, 0.64)',
    trailSelectedRgbaPrefix: 'rgba(194, 82, 46,',
    trailDefaultColorOverride: '#1B365D',
    horizonOuterRing: 'rgba(140, 94, 20, 0.62)',
    horizonInnerRing: 'rgba(27, 54, 93, 0.24)',
    tickMajor: 'rgba(140, 94, 20, 0.74)',
    tickMinor: 'rgba(75, 71, 63, 0.34)',
    compassNorth: '#8C5E14',
    compassCardinal: '#090C14',
    compassIntercardinal: 'rgba(75, 71, 63, 0.74)',
    reticleOuterRgbaPrefix: 'rgba(27, 54, 93,',
    reticleInner: '#8C5E14',
    labelSelected: '#8C5E14',
    labelHovered: '#1B365D',
    labelDefault: 'rgba(9, 12, 20, 0.86)',
    labelBody: '#8C5E14',
    labelDSO: 'rgba(27, 54, 93, 0.82)',
    dsoStroke: 'rgba(27, 54, 93, 0.72)',
    dsoFill: 'rgba(27, 54, 93, 0.1)',
  },
  nightVision: {
    mode: 'nightVision',
    bgStops: ['#160404', '#0B0202', '#050101'],
    domeStops: ['#160505', '#1B0606', '#240808', '#310B0B'],
    horizonHalo: ['rgba(239, 68, 68, 0.16)', 'rgba(239, 68, 68, 0)'],
    dustRgbaPrefix: 'rgba(248, 113, 113,',
    dustAlphaScale: 1,
    milkyWayOuter: 'rgba(239, 68, 68, 0.045)',
    milkyWayMid: 'rgba(239, 68, 68, 0.065)',
    milkyWayCore: 'rgba(248, 113, 113, 0.055)',
    gridStroke: 'rgba(248, 113, 113, 0.16)',
    gridLabel: 'rgba(248, 113, 113, 0.52)',
    zenithCross: 'rgba(239, 68, 68, 0.38)',
    equatorStroke: 'rgba(248, 113, 113, 0.32)',
    eclipticStroke: 'rgba(252, 165, 165, 0.42)',
    meridianStroke: 'rgba(248, 113, 113, 0.24)',
    pathBelowStroke: 'rgba(248, 113, 113, 0.24)',
    pathAboveStroke: 'rgba(248, 113, 113, 0.78)',
    constellationStroke: 'rgba(239, 68, 68, 0.28)',
    constellationLabel: 'rgba(248, 113, 113, 0.48)',
    trailSelectedRgbaPrefix: 'rgba(239, 68, 68,',
    trailDefaultColorOverride: '#f87171',
    horizonOuterRing: 'rgba(239, 68, 68, 0.48)',
    horizonInnerRing: 'rgba(239, 68, 68, 0.22)',
    tickMajor: 'rgba(248, 113, 113, 0.6)',
    tickMinor: 'rgba(248, 113, 113, 0.25)',
    compassNorth: '#ef4444',
    compassCardinal: 'rgba(252, 165, 165, 0.85)',
    compassIntercardinal: 'rgba(248, 113, 113, 0.52)',
    reticleOuterRgbaPrefix: 'rgba(239, 68, 68,',
    reticleInner: '#f87171',
    labelSelected: '#ef4444',
    labelHovered: '#fecaca',
    labelDefault: 'rgba(252, 165, 165, 0.82)',
    labelBody: '#fca5a5',
    labelDSO: 'rgba(248, 113, 113, 0.76)',
    dsoStroke: 'rgba(248, 113, 113, 0.62)',
    dsoFill: 'rgba(239, 68, 68, 0.14)',
  },
};

export function resolveThemeMode(nightVision: boolean, lightMode: boolean): ThemeMode {
  if (nightVision) return 'nightVision';
  if (lightMode) return 'light';
  return 'dark';
}
