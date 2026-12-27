import { DEG_TO_RAD } from '../astronomy/coordinates';
import type { Star } from '../astronomy/types';

/**
 * Curated catalog of 248 prominent real stars (J2000 epoch) with Bayer designations,
 * spanning 45 classical northern, zodiacal, and southern constellations.
 */
export const STARS: Star[] = [
  // Ursa Minor (UMi)
  { id: 'polaris', name: 'Polaris', bayer: 'α Ursae Minoris', raHours: 2.5303, decDeg: 89.2641, magnitude: 1.98, spectralClass: 'F', spectralType: 'F7Ib', constellation: 'UMi', constellationName: 'Ursa Minor', distanceLy: 433, lore: 'Modern North Star, less than 0.7° from the celestial pole.' },
  { id: 'kochab', name: 'Kochab', bayer: 'β Ursae Minoris', raHours: 14.8451, decDeg: 74.1555, magnitude: 2.08, spectralClass: 'K', spectralType: 'K4III', constellation: 'UMi', constellationName: 'Ursa Minor', distanceLy: 131, lore: 'Pole star of the classical Greek era (~1500 BCE–500 CE).' },
  { id: 'pherkad', name: 'Pherkad', bayer: 'γ Ursae Minoris', raHours: 15.3455, decDeg: 71.834, magnitude: 3.05, spectralClass: 'A', spectralType: 'A3II', constellation: 'UMi', constellationName: 'Ursa Minor', distanceLy: 487 },
  { id: 'yildun', name: 'Yildun', bayer: 'δ Ursae Minoris', raHours: 17.5369, decDeg: 86.5863, magnitude: 4.35, spectralClass: 'A', spectralType: 'A1Vn', constellation: 'UMi', constellationName: 'Ursa Minor', distanceLy: 172 },
  { id: 'urodelus', name: 'Epsilon UMi', bayer: 'ε Ursae Minoris', raHours: 16.7662, decDeg: 82.0373, magnitude: 4.21, spectralClass: 'G', spectralType: 'G5III', constellation: 'UMi', constellationName: 'Ursa Minor', distanceLy: 303 },
  { id: 'ahfa_al_farkadain', name: 'Zeta UMi', bayer: 'ζ Ursae Minoris', raHours: 15.7343, decDeg: 77.7945, magnitude: 4.29, spectralClass: 'A', spectralType: 'A3Vn', constellation: 'UMi', constellationName: 'Ursa Minor', distanceLy: 369 },

  // Ursa Major (UMa)
  { id: 'dubhe', name: 'Dubhe', bayer: 'α Ursae Majoris', raHours: 11.0621, decDeg: 61.751, magnitude: 1.79, spectralClass: 'K', spectralType: 'K0III', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 123, lore: 'Northern pointer star guiding the eye directly to Polaris.' },
  { id: 'merak', name: 'Merak', bayer: 'β Ursae Majoris', raHours: 11.0307, decDeg: 56.3824, magnitude: 2.37, spectralClass: 'A', spectralType: 'A1V', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 79 },
  { id: 'phecda', name: 'Phecda', bayer: 'γ Ursae Majoris', raHours: 11.8972, decDeg: 53.6948, magnitude: 2.44, spectralClass: 'A', spectralType: 'A0Ve', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 83 },
  { id: 'megrez', name: 'Megrez', bayer: 'δ Ursae Majoris', raHours: 12.257, decDeg: 57.0326, magnitude: 3.31, spectralClass: 'A', spectralType: 'A3V', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 81 },
  { id: 'alioth', name: 'Alioth', bayer: 'ε Ursae Majoris', raHours: 12.9005, decDeg: 55.9598, magnitude: 1.77, spectralClass: 'A', spectralType: 'A1III', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 82 },
  { id: 'mizar', name: 'Mizar', bayer: 'ζ Ursae Majoris', raHours: 13.3988, decDeg: 54.9254, magnitude: 2.23, spectralClass: 'A', spectralType: 'A2Vp', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 83, lore: 'Famous naked-eye double with Alcor; first telescopic binary.' },
  { id: 'alkaid', name: 'Alkaid', bayer: 'η Ursae Majoris', raHours: 13.7923, decDeg: 49.3133, magnitude: 1.86, spectralClass: 'B', spectralType: 'B3V', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 104 },
  { id: 'muscida', name: 'Muscida', bayer: 'ο Ursae Majoris', raHours: 8.5041, decDeg: 60.7182, magnitude: 3.35, spectralClass: 'G', spectralType: 'G5III', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 179 },
  { id: 'talitha', name: 'Talitha', bayer: 'ι Ursae Majoris', raHours: 8.9869, decDeg: 48.0418, magnitude: 3.12, spectralClass: 'A', spectralType: 'A7IV', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 47 },
  { id: 'tania_australis', name: 'Tania Australis', bayer: 'μ Ursae Majoris', raHours: 10.3721, decDeg: 41.4995, magnitude: 3.06, spectralClass: 'M', spectralType: 'M0III', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 230 },
  { id: 'alula_australis', name: 'Alula Borealis', bayer: 'ν Ursae Majoris', raHours: 11.3081, decDeg: 33.0943, magnitude: 3.49, spectralClass: 'K', spectralType: 'K3III', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 399 },

  // Cassiopeia (Cas)
  { id: 'schedar', name: 'Schedar', bayer: 'α Cassiopeiae', raHours: 0.6751, decDeg: 56.5373, magnitude: 2.23, spectralClass: 'K', spectralType: 'K0IIIa', constellation: 'Cas', constellationName: 'Cassiopeia', distanceLy: 228 },
  { id: 'caph', name: 'Caph', bayer: 'β Cassiopeiae', raHours: 0.1529, decDeg: 59.1498, magnitude: 2.27, spectralClass: 'F', spectralType: 'F2III', constellation: 'Cas', constellationName: 'Cassiopeia', distanceLy: 55 },
  { id: 'gamma_cas', name: 'Navi', bayer: 'γ Cassiopeiae', raHours: 0.9451, decDeg: 60.7167, magnitude: 2.47, spectralClass: 'B', spectralType: 'B0.5IV', constellation: 'Cas', constellationName: 'Cassiopeia', distanceLy: 550 },
  { id: 'ruchbah', name: 'Ruchbah', bayer: 'δ Cassiopeiae', raHours: 1.4303, decDeg: 60.2353, magnitude: 2.68, spectralClass: 'A', spectralType: 'A5IV', constellation: 'Cas', constellationName: 'Cassiopeia', distanceLy: 99 },
  { id: 'segin', name: 'Segin', bayer: 'ε Cassiopeiae', raHours: 1.9066, decDeg: 63.6701, magnitude: 3.37, spectralClass: 'B', spectralType: 'B3III', constellation: 'Cas', constellationName: 'Cassiopeia', distanceLy: 410 },

  // Cepheus (Cep)
  { id: 'alderamin', name: 'Alderamin', bayer: 'α Cephei', raHours: 21.3096, decDeg: 62.5856, magnitude: 2.45, spectralClass: 'A', spectralType: 'A8Vn', constellation: 'Cep', constellationName: 'Cepheus', distanceLy: 49, lore: 'Will become Earth’s North Pole star around 7500 CE.' },
  { id: 'alfirk', name: 'Alfirk', bayer: 'β Cephei', raHours: 21.4777, decDeg: 70.5607, magnitude: 3.23, spectralClass: 'B', spectralType: 'B2III', constellation: 'Cep', constellationName: 'Cepheus', distanceLy: 685 },
  { id: 'errai', name: 'Errai', bayer: 'γ Cephei', raHours: 23.6562, decDeg: 77.6323, magnitude: 3.21, spectralClass: 'K', spectralType: 'K1IV', constellation: 'Cep', constellationName: 'Cepheus', distanceLy: 45 },
  { id: 'zeta_cep', name: 'Zeta Cephei', bayer: 'ζ Cephei', raHours: 22.1811, decDeg: 58.2013, magnitude: 3.39, spectralClass: 'K', spectralType: 'K1.5Ib', constellation: 'Cep', constellationName: 'Cepheus', distanceLy: 836 },
  { id: 'iota_cep', name: 'Iota Cephei', bayer: 'ι Cephei', raHours: 22.8278, decDeg: 66.2004, magnitude: 3.51, spectralClass: 'K', spectralType: 'K0III', constellation: 'Cep', constellationName: 'Cepheus', distanceLy: 115 },

  // Draco (Dra)
  { id: 'eltanin', name: 'Eltanin', bayer: 'γ Draconis', raHours: 17.9434, decDeg: 51.4889, magnitude: 2.24, spectralClass: 'K', spectralType: 'K5III', constellation: 'Dra', constellationName: 'Draco', distanceLy: 154, lore: 'The Zenith Star of London; led Bradley to discover stellar aberration.' },
  { id: 'rastaban', name: 'Rastaban', bayer: 'β Draconis', raHours: 17.5072, decDeg: 52.3014, magnitude: 2.79, spectralClass: 'G', spectralType: 'G2Ib', constellation: 'Dra', constellationName: 'Draco', distanceLy: 380 },
  { id: 'kuma', name: 'Kuma', bayer: 'ν Draconis', raHours: 17.537, decDeg: 55.1731, magnitude: 4.13, spectralClass: 'A', spectralType: 'A6V', constellation: 'Dra', constellationName: 'Draco', distanceLy: 99 },
  { id: 'grumium', name: 'Grumium', bayer: 'ξ Draconis', raHours: 17.892, decDeg: 56.8726, magnitude: 3.73, spectralClass: 'K', spectralType: 'K2III', constellation: 'Dra', constellationName: 'Draco', distanceLy: 112 },
  { id: 'altais', name: 'Altais', bayer: 'δ Draconis', raHours: 19.2094, decDeg: 67.6615, magnitude: 3.07, spectralClass: 'G', spectralType: 'G9III', constellation: 'Dra', constellationName: 'Draco', distanceLy: 97 },
  { id: 'aldhibah', name: 'Aldhibah', bayer: 'ζ Draconis', raHours: 17.1465, decDeg: 65.7147, magnitude: 3.17, spectralClass: 'B', spectralType: 'B6III', constellation: 'Dra', constellationName: 'Draco', distanceLy: 330 },
  { id: 'athebyne', name: 'Athebyne', bayer: 'η Draconis', raHours: 16.3997, decDeg: 61.5142, magnitude: 2.73, spectralClass: 'G', spectralType: 'G8III', constellation: 'Dra', constellationName: 'Draco', distanceLy: 92 },
  { id: 'edasich', name: 'Edasich', bayer: 'ι Draconis', raHours: 15.4155, decDeg: 58.9661, magnitude: 3.29, spectralClass: 'K', spectralType: 'K2III', constellation: 'Dra', constellationName: 'Draco', distanceLy: 101 },
  { id: 'thuban', name: 'Thuban', bayer: 'α Draconis', raHours: 14.0732, decDeg: 64.3758, magnitude: 3.67, spectralClass: 'A', spectralType: 'A0III', constellation: 'Dra', constellationName: 'Draco', distanceLy: 303, lore: 'Pole star of Ancient Egypt when the Great Pyramid was aligned (~2700 BCE).' },
  { id: 'giausar', name: 'Giausar', bayer: 'λ Draconis', raHours: 11.5234, decDeg: 69.3311, magnitude: 3.82, spectralClass: 'M', spectralType: 'M0III', constellation: 'Dra', constellationName: 'Draco', distanceLy: 333 },

  // Orion (Ori)
  { id: 'betelgeuse', name: 'Betelgeuse', bayer: 'α Orionis', raHours: 5.9195, decDeg: 7.4071, magnitude: 0.42, spectralClass: 'M', spectralType: 'M1-2Ia', constellation: 'Ori', constellationName: 'Orion', distanceLy: 548, lore: 'Red supergiant marking the eastern shoulder of the Hunter.' },
  { id: 'rigel', name: 'Rigel', bayer: 'β Orionis', raHours: 5.2423, decDeg: -8.2016, magnitude: 0.13, spectralClass: 'B', spectralType: 'B8Ia', constellation: 'Ori', constellationName: 'Orion', distanceLy: 863, lore: 'Luminous blue-white supergiant at Orion’s western foot.' },
  { id: 'bellatrix', name: 'Bellatrix', bayer: 'γ Orionis', raHours: 5.4189, decDeg: 6.3497, magnitude: 1.64, spectralClass: 'B', spectralType: 'B2III', constellation: 'Ori', constellationName: 'Orion', distanceLy: 250 },
  { id: 'mintaka', name: 'Mintaka', bayer: 'δ Orionis', raHours: 5.5334, decDeg: -0.2991, magnitude: 2.23, spectralClass: 'O', spectralType: 'O9.5II', constellation: 'Ori', constellationName: 'Orion', distanceLy: 1200, lore: 'Rises and sets almost due East and West on the celestial equator.' },
  { id: 'alnilam', name: 'Alnilam', bayer: 'ε Orionis', raHours: 5.6036, decDeg: -1.2019, magnitude: 1.69, spectralClass: 'B', spectralType: 'B0Ia', constellation: 'Ori', constellationName: 'Orion', distanceLy: 2000 },
  { id: 'alnitak', name: 'Alnitak', bayer: 'ζ Orionis', raHours: 5.6793, decDeg: -1.9426, magnitude: 1.77, spectralClass: 'O', spectralType: 'O9.5Ib', constellation: 'Ori', constellationName: 'Orion', distanceLy: 1260 },
  { id: 'saiph', name: 'Saiph', bayer: 'κ Orionis', raHours: 5.7959, decDeg: -9.6696, magnitude: 2.09, spectralClass: 'B', spectralType: 'B0.5Ia', constellation: 'Ori', constellationName: 'Orion', distanceLy: 650 },
  { id: 'meissa', name: 'Meissa', bayer: 'λ Orionis', raHours: 5.5856, decDeg: 9.9342, magnitude: 3.33, spectralClass: 'O', spectralType: 'O8III', constellation: 'Ori', constellationName: 'Orion', distanceLy: 1100 },
  { id: 'hatysa', name: 'Hatysa', bayer: 'ι Orionis', raHours: 5.5906, decDeg: -5.9099, magnitude: 2.77, spectralClass: 'O', spectralType: 'O9III', constellation: 'Ori', constellationName: 'Orion', distanceLy: 1340 },

  // Canis Major (CMa)
  { id: 'sirius', name: 'Sirius', bayer: 'α Canis Majoris', raHours: 6.7525, decDeg: -16.7161, magnitude: -1.46, spectralClass: 'A', spectralType: 'A1V', constellation: 'CMa', constellationName: 'Canis Major', distanceLy: 8.6, lore: 'Greek Seirios (“scorching”); brightest star of Earth’s night sky.' },
  { id: 'adhara', name: 'Adhara', bayer: 'ε Canis Majoris', raHours: 6.9771, decDeg: -28.9721, magnitude: 1.5, spectralClass: 'B', spectralType: 'B2II', constellation: 'CMa', constellationName: 'Canis Major', distanceLy: 430 },
  { id: 'wezen', name: 'Wezen', bayer: 'δ Canis Majoris', raHours: 7.1399, decDeg: -26.3932, magnitude: 1.84, spectralClass: 'F', spectralType: 'F8Ia', constellation: 'CMa', constellationName: 'Canis Major', distanceLy: 1600 },
  { id: 'mirzam', name: 'Mirzam', bayer: 'β Canis Majoris', raHours: 6.3783, decDeg: -17.9559, magnitude: 1.98, spectralClass: 'B', spectralType: 'B1II', constellation: 'CMa', constellationName: 'Canis Major', distanceLy: 500 },
  { id: 'aludra', name: 'Aludra', bayer: 'η Canis Majoris', raHours: 7.4016, decDeg: -29.3031, magnitude: 2.45, spectralClass: 'B', spectralType: 'B5Ia', constellation: 'CMa', constellationName: 'Canis Major', distanceLy: 2000 },
  { id: 'furud', name: 'Furud', bayer: 'ζ Canis Majoris', raHours: 6.3383, decDeg: -30.0634, magnitude: 3.02, spectralClass: 'B', spectralType: 'B2.5V', constellation: 'CMa', constellationName: 'Canis Major', distanceLy: 362 },

  // Canis Minor (CMi)
  { id: 'procyon', name: 'Procyon', bayer: 'α Canis Minoris', raHours: 7.655, decDeg: 5.225, magnitude: 0.34, spectralClass: 'F', spectralType: 'F5IV', constellation: 'CMi', constellationName: 'Canis Minor', distanceLy: 11.5, lore: 'Greek Prokyon (“before the dog”), rising ahead of Sirius.' },
  { id: 'gomeisa', name: 'Gomeisa', bayer: 'β Canis Minoris', raHours: 7.4525, decDeg: 8.2893, magnitude: 2.89, spectralClass: 'B', spectralType: 'B8Ve', constellation: 'CMi', constellationName: 'Canis Minor', distanceLy: 162 },

  // Gemini (Gem)
  { id: 'pollux', name: 'Pollux', bayer: 'β Geminorum', raHours: 7.7553, decDeg: 28.0262, magnitude: 1.14, spectralClass: 'K', spectralType: 'K0III', constellation: 'Gem', constellationName: 'Gemini', distanceLy: 34, lore: 'Immortal twin Polydeukes of the Dioskouroi.' },
  { id: 'castor', name: 'Castor', bayer: 'α Geminorum', raHours: 7.5767, decDeg: 31.8883, magnitude: 1.58, spectralClass: 'A', spectralType: 'A1V', constellation: 'Gem', constellationName: 'Gemini', distanceLy: 51, lore: 'Sextuple star system marking the head of Castor.' },
  { id: 'alhena', name: 'Alhena', bayer: 'γ Geminorum', raHours: 6.6285, decDeg: 16.3993, magnitude: 1.93, spectralClass: 'A', spectralType: 'A1.5IV', constellation: 'Gem', constellationName: 'Gemini', distanceLy: 109 },
  { id: 'wasat', name: 'Wasat', bayer: 'δ Geminorum', raHours: 7.3355, decDeg: 21.9823, magnitude: 3.53, spectralClass: 'F', spectralType: 'F0IV', constellation: 'Gem', constellationName: 'Gemini', distanceLy: 60 },
  { id: 'mebsuta', name: 'Mebsuta', bayer: 'ε Geminorum', raHours: 6.7322, decDeg: 25.1311, magnitude: 2.98, spectralClass: 'G', spectralType: 'G8Ib', constellation: 'Gem', constellationName: 'Gemini', distanceLy: 840 },
  { id: 'tejat', name: 'Tejat', bayer: 'μ Geminorum', raHours: 6.3827, decDeg: 22.5136, magnitude: 2.87, spectralClass: 'M', spectralType: 'M3III', constellation: 'Gem', constellationName: 'Gemini', distanceLy: 230 },

  // Taurus (Tau)
  { id: 'aldebaran', name: 'Aldebaran', bayer: 'α Tauri', raHours: 4.5987, decDeg: 16.5093, magnitude: 0.85, spectralClass: 'K', spectralType: 'K5III', constellation: 'Tau', constellationName: 'Taurus', distanceLy: 65, lore: 'Fiery orange giant eye of the Bull, foreground to the Hyades.' },
  { id: 'elnath', name: 'Elnath', bayer: 'β Tauri', raHours: 5.4382, decDeg: 28.6075, magnitude: 1.65, spectralClass: 'B', spectralType: 'B7III', constellation: 'Tau', constellationName: 'Taurus', distanceLy: 134 },
  { id: 'alcyone', name: 'Alcyone (Pleiades)', bayer: 'η Tauri', raHours: 3.7914, decDeg: 24.1051, magnitude: 2.87, spectralClass: 'B', spectralType: 'B7IIIe', constellation: 'Tau', constellationName: 'Taurus', distanceLy: 440, lore: 'Brightest of the Seven Sisters, daughters of Atlas and Pleione.' },
  { id: 'tianguan', name: 'Tianguan', bayer: 'ζ Tauri', raHours: 5.6274, decDeg: 21.1425, magnitude: 3.0, spectralClass: 'B', spectralType: 'B2IV', constellation: 'Tau', constellationName: 'Taurus', distanceLy: 440 },
  { id: 'ain', name: 'Ain', bayer: 'ε Tauri', raHours: 4.477, decDeg: 19.1804, magnitude: 3.53, spectralClass: 'K', spectralType: 'K0III', constellation: 'Tau', constellationName: 'Taurus', distanceLy: 147 },
  { id: 'prima_hyadum', name: 'Prima Hyadum', bayer: 'γ Tauri', raHours: 4.3299, decDeg: 15.6276, magnitude: 3.65, spectralClass: 'K', spectralType: 'K0III', constellation: 'Tau', constellationName: 'Taurus', distanceLy: 154 },

  // Auriga (Aur)
  { id: 'capella', name: 'Capella', bayer: 'α Aurigae', raHours: 5.2782, decDeg: 45.998, magnitude: 0.08, spectralClass: 'G', spectralType: 'G8III', constellation: 'Aur', constellationName: 'Auriga', distanceLy: 43, lore: 'Golden quadruple star; Amalthea, the goat of Zeus.' },
  { id: 'menkalinan', name: 'Menkalinan', bayer: 'β Aurigae', raHours: 5.9921, decDeg: 44.9474, magnitude: 1.9, spectralClass: 'A', spectralType: 'A1IV', constellation: 'Aur', constellationName: 'Auriga', distanceLy: 81 },
  { id: 'mahasim', name: 'Mahasim', bayer: 'θ Aurigae', raHours: 5.9951, decDeg: 37.2126, magnitude: 2.62, spectralClass: 'A', spectralType: 'A0p', constellation: 'Aur', constellationName: 'Auriga', distanceLy: 166 },
  { id: 'hassaleh', name: 'Hassaleh', bayer: 'ι Aurigae', raHours: 4.9499, decDeg: 33.1661, magnitude: 2.69, spectralClass: 'K', spectralType: 'K3II', constellation: 'Aur', constellationName: 'Auriga', distanceLy: 494 },

  // Perseus (Per)
  { id: 'mirfak', name: 'Mirfak', bayer: 'α Persei', raHours: 3.4054, decDeg: 49.8612, magnitude: 1.79, spectralClass: 'F', spectralType: 'F5Ib', constellation: 'Per', constellationName: 'Perseus', distanceLy: 510 },
  { id: 'algol', name: 'Algol', bayer: 'β Persei', raHours: 3.1361, decDeg: 40.9556, magnitude: 2.12, spectralClass: 'B', spectralType: 'B8V', constellation: 'Per', constellationName: 'Perseus', distanceLy: 90, lore: 'The Gorgon’s winking eye; prototype eclipsing binary star.' },
  { id: 'zeta_per', name: 'Zeta Persei', bayer: 'ζ Persei', raHours: 3.9022, decDeg: 31.8836, magnitude: 2.85, spectralClass: 'B', spectralType: 'B1Ib', constellation: 'Per', constellationName: 'Perseus', distanceLy: 750 },
  { id: 'epsilon_per', name: 'Epsilon Persei', bayer: 'ε Persei', raHours: 3.964, decDeg: 40.0102, magnitude: 2.89, spectralClass: 'B', spectralType: 'B0.5V', constellation: 'Per', constellationName: 'Perseus', distanceLy: 640 },
  { id: 'gamma_per', name: 'Gamma Persei', bayer: 'γ Persei', raHours: 3.0799, decDeg: 53.5064, magnitude: 2.93, spectralClass: 'G', spectralType: 'G8III', constellation: 'Per', constellationName: 'Perseus', distanceLy: 243 },
  { id: 'delta_per', name: 'Delta Persei', bayer: 'δ Persei', raHours: 3.7153, decDeg: 47.7875, magnitude: 3.01, spectralClass: 'B', spectralType: 'B5III', constellation: 'Per', constellationName: 'Perseus', distanceLy: 520 },

  // Andromeda (And)
  { id: 'alpheratz', name: 'Alpheratz', bayer: 'α Andromedae', raHours: 0.1398, decDeg: 29.0904, magnitude: 2.07, spectralClass: 'B', spectralType: 'B8IVp', constellation: 'And', constellationName: 'Andromeda', distanceLy: 97 },
  { id: 'mirach', name: 'Mirach', bayer: 'β Andromedae', raHours: 1.1622, decDeg: 35.6206, magnitude: 2.07, spectralClass: 'M', spectralType: 'M0III', constellation: 'And', constellationName: 'Andromeda', distanceLy: 197, lore: 'Key guidepost pointing north to the Andromeda Galaxy (M31).' },
  { id: 'almach', name: 'Almach', bayer: 'γ Andromedae', raHours: 2.065, decDeg: 42.3297, magnitude: 2.1, spectralClass: 'K', spectralType: 'K3II', constellation: 'And', constellationName: 'Andromeda', distanceLy: 350 },
  { id: 'delta_and', name: 'Delta Andromedae', bayer: 'δ Andromedae', raHours: 0.6554, decDeg: 30.861, magnitude: 3.27, spectralClass: 'K', spectralType: 'K3III', constellation: 'And', constellationName: 'Andromeda', distanceLy: 105 },

  // Pegasus (Peg)
  { id: 'enif', name: 'Enif', bayer: 'ε Pegasi', raHours: 21.7364, decDeg: 9.875, magnitude: 2.38, spectralClass: 'K', spectralType: 'K2Ib', constellation: 'Peg', constellationName: 'Pegasus', distanceLy: 690 },
  { id: 'scheat', name: 'Scheat', bayer: 'β Pegasi', raHours: 23.0629, decDeg: 28.0828, magnitude: 2.44, spectralClass: 'M', spectralType: 'M2.5II', constellation: 'Peg', constellationName: 'Pegasus', distanceLy: 196 },
  { id: 'markab', name: 'Markab', bayer: 'α Pegasi', raHours: 23.0793, decDeg: 15.2053, magnitude: 2.49, spectralClass: 'B', spectralType: 'B9III', constellation: 'Peg', constellationName: 'Pegasus', distanceLy: 133 },
  { id: 'algenib', name: 'Algenib', bayer: 'γ Pegasi', raHours: 0.2206, decDeg: 15.1836, magnitude: 2.83, spectralClass: 'B', spectralType: 'B2IV', constellation: 'Peg', constellationName: 'Pegasus', distanceLy: 390 },
  { id: 'matar', name: 'Matar', bayer: 'η Pegasi', raHours: 22.7167, decDeg: 30.2212, magnitude: 2.93, spectralClass: 'G', spectralType: 'G2II', constellation: 'Peg', constellationName: 'Pegasus', distanceLy: 167 },
  { id: 'homam', name: 'Homam', bayer: 'ζ Pegasi', raHours: 22.6911, decDeg: 10.8314, magnitude: 3.41, spectralClass: 'B', spectralType: 'B8V', constellation: 'Peg', constellationName: 'Pegasus', distanceLy: 204 },

  // Aries (Ari)
  { id: 'hamal', name: 'Hamal', bayer: 'α Arietis', raHours: 2.1196, decDeg: 23.4624, magnitude: 2.01, spectralClass: 'K', spectralType: 'K2III', constellation: 'Ari', constellationName: 'Aries', distanceLy: 66, lore: 'Marked the vernal equinox in Hipparchus’s classical astronomy.' },
  { id: 'sheratan', name: 'Sheratan', bayer: 'β Arietis', raHours: 1.9107, decDeg: 20.808, magnitude: 2.64, spectralClass: 'A', spectralType: 'A5V', constellation: 'Ari', constellationName: 'Aries', distanceLy: 59 },
  { id: 'mesarthim', name: 'Mesarthim', bayer: 'γ Arietis', raHours: 1.892, decDeg: 19.2948, magnitude: 3.88, spectralClass: 'A', spectralType: 'A1p', constellation: 'Ari', constellationName: 'Aries', distanceLy: 164 },

  // Leo (Leo)
  { id: 'regulus', name: 'Regulus', bayer: 'α Leonis', raHours: 10.1395, decDeg: 11.9672, magnitude: 1.35, spectralClass: 'B', spectralType: 'B8IVn', constellation: 'Leo', constellationName: 'Leo', distanceLy: 79, lore: 'Royal Star lying less than half a degree from the ecliptic.' },
  { id: 'denebola', name: 'Denebola', bayer: 'β Leonis', raHours: 11.8177, decDeg: 14.5721, magnitude: 2.14, spectralClass: 'A', spectralType: 'A3Va', constellation: 'Leo', constellationName: 'Leo', distanceLy: 36 },
  { id: 'algieba', name: 'Algieba', bayer: 'γ Leonis', raHours: 10.3329, decDeg: 19.8415, magnitude: 2.08, spectralClass: 'K', spectralType: 'K1III', constellation: 'Leo', constellationName: 'Leo', distanceLy: 130 },
  { id: 'zosma', name: 'Zosma', bayer: 'δ Leonis', raHours: 11.2351, decDeg: 20.5237, magnitude: 2.56, spectralClass: 'A', spectralType: 'A4V', constellation: 'Leo', constellationName: 'Leo', distanceLy: 58 },
  { id: 'chertan', name: 'Chertan', bayer: 'θ Leonis', raHours: 11.2373, decDeg: 15.4296, magnitude: 3.34, spectralClass: 'A', spectralType: 'A2V', constellation: 'Leo', constellationName: 'Leo', distanceLy: 165 },
  { id: 'adhafera', name: 'Adhafera', bayer: 'ζ Leonis', raHours: 10.2782, decDeg: 23.4173, magnitude: 3.44, spectralClass: 'F', spectralType: 'F0III', constellation: 'Leo', constellationName: 'Leo', distanceLy: 274 },
  { id: 'rasalas', name: 'Rasalas', bayer: 'μ Leonis', raHours: 9.8794, decDeg: 26.0069, magnitude: 3.88, spectralClass: 'K', spectralType: 'K2III', constellation: 'Leo', constellationName: 'Leo', distanceLy: 124 },
  { id: 'algenubi', name: 'Epsilon Leonis', bayer: 'ε Leonis', raHours: 9.7642, decDeg: 23.7743, magnitude: 2.97, spectralClass: 'G', spectralType: 'G1II', constellation: 'Leo', constellationName: 'Leo', distanceLy: 247 },

  // Boötes (Boo)
  { id: 'arcturus', name: 'Arcturus', bayer: 'α Boötis', raHours: 14.261, decDeg: 19.1824, magnitude: -0.05, spectralClass: 'K', spectralType: 'K1.5III', constellation: 'Boo', constellationName: 'Boötes', distanceLy: 37, lore: 'Greek Arktouros (“Guardian of the Bear”); brightest northern star.' },
  { id: 'izar', name: 'Izar', bayer: 'ε Boötis', raHours: 14.7498, decDeg: 27.0742, magnitude: 2.37, spectralClass: 'K', spectralType: 'K0II', constellation: 'Boo', constellationName: 'Boötes', distanceLy: 203 },
  { id: 'muphrid', name: 'Muphrid', bayer: 'η Boötis', raHours: 13.9114, decDeg: 18.3977, magnitude: 2.68, spectralClass: 'G', spectralType: 'G0IV', constellation: 'Boo', constellationName: 'Boötes', distanceLy: 37 },
  { id: 'seginus', name: 'Seginus', bayer: 'γ Boötis', raHours: 14.5346, decDeg: 38.3083, magnitude: 3.04, spectralClass: 'A', spectralType: 'A7III', constellation: 'Boo', constellationName: 'Boötes', distanceLy: 85 },
  { id: 'nekkar', name: 'Nekkar', bayer: 'β Boötis', raHours: 15.0323, decDeg: 40.3906, magnitude: 3.49, spectralClass: 'G', spectralType: 'G8III', constellation: 'Boo', constellationName: 'Boötes', distanceLy: 225 },
  { id: 'delta_boo', name: 'Delta Boötis', bayer: 'δ Boötis', raHours: 15.2583, decDeg: 33.3148, magnitude: 3.46, spectralClass: 'G', spectralType: 'G8III', constellation: 'Boo', constellationName: 'Boötes', distanceLy: 121 },

  // Corona Borealis (CrB)
  { id: 'alphecca', name: 'Alphecca', bayer: 'α Coronae Borealis', raHours: 15.5781, decDeg: 26.7147, magnitude: 2.22, spectralClass: 'A', spectralType: 'A0V', constellation: 'CrB', constellationName: 'Corona Borealis', distanceLy: 75, lore: 'Jewel of Ariadne’s crown in Greek myth.' },
  { id: 'nusakan', name: 'Nusakan', bayer: 'β Coronae Borealis', raHours: 15.4638, decDeg: 29.1057, magnitude: 3.66, spectralClass: 'F', spectralType: 'F0p', constellation: 'CrB', constellationName: 'Corona Borealis', distanceLy: 112 },
  { id: 'gamma_crb', name: 'Gamma CrB', bayer: 'γ Coronae Borealis', raHours: 15.7125, decDeg: 26.2956, magnitude: 3.81, spectralClass: 'A', spectralType: 'A0IV', constellation: 'CrB', constellationName: 'Corona Borealis', distanceLy: 145 },
  { id: 'theta_crb', name: 'Theta CrB', bayer: 'θ Coronae Borealis', raHours: 15.5486, decDeg: 31.3591, magnitude: 4.14, spectralClass: 'B', spectralType: 'B6Vn', constellation: 'CrB', constellationName: 'Corona Borealis', distanceLy: 311 },
  { id: 'epsilon_crb', name: 'Epsilon CrB', bayer: 'ε Coronae Borealis', raHours: 15.9599, decDeg: 26.8779, magnitude: 4.14, spectralClass: 'K', spectralType: 'K2III', constellation: 'CrB', constellationName: 'Corona Borealis', distanceLy: 230 },

  // Virgo (Vir)
  { id: 'spica', name: 'Spica', bayer: 'α Virginis', raHours: 13.4199, decDeg: -11.1613, magnitude: 0.97, spectralClass: 'B', spectralType: 'B1III', constellation: 'Vir', constellationName: 'Virgo', distanceLy: 250, lore: 'Spica’s longitude shift helped Hipparchus discover precession.' },
  { id: 'porrima', name: 'Porrima', bayer: 'γ Virginis', raHours: 12.6943, decDeg: -1.4494, magnitude: 2.74, spectralClass: 'F', spectralType: 'F0V', constellation: 'Vir', constellationName: 'Virgo', distanceLy: 38 },
  { id: 'vindemiatrix', name: 'Vindemiatrix', bayer: 'ε Virginis', raHours: 13.0363, decDeg: 10.9591, magnitude: 2.85, spectralClass: 'G', spectralType: 'G8III', constellation: 'Vir', constellationName: 'Virgo', distanceLy: 110 },
  { id: 'heze', name: 'Heze', bayer: 'ζ Virginis', raHours: 13.5782, decDeg: -0.5958, magnitude: 3.38, spectralClass: 'A', spectralType: 'A3V', constellation: 'Vir', constellationName: 'Virgo', distanceLy: 74 },
  { id: 'auva', name: 'Minelauva', bayer: 'δ Virginis', raHours: 12.9267, decDeg: 3.3975, magnitude: 3.39, spectralClass: 'M', spectralType: 'M3III', constellation: 'Vir', constellationName: 'Virgo', distanceLy: 198 },
  { id: 'zavijava', name: 'Zavijava', bayer: 'β Virginis', raHours: 11.8448, decDeg: 1.7647, magnitude: 3.59, spectralClass: 'F', spectralType: 'F9V', constellation: 'Vir', constellationName: 'Virgo', distanceLy: 36 },

  // Libra (Lib)
  { id: 'zubeneschamali', name: 'Zubeneschamali', bayer: 'β Librae', raHours: 15.2834, decDeg: -9.3829, magnitude: 2.61, spectralClass: 'B', spectralType: 'B8V', constellation: 'Lib', constellationName: 'Libra', distanceLy: 185 },
  { id: 'zubenelgenubi', name: 'Zubenelgenubi', bayer: 'α Librae', raHours: 14.848, decDeg: -16.0418, magnitude: 2.75, spectralClass: 'A', spectralType: 'A3IV', constellation: 'Lib', constellationName: 'Libra', distanceLy: 76 },
  { id: 'brachium', name: 'Brachium', bayer: 'σ Librae', raHours: 15.0685, decDeg: -25.282, magnitude: 3.25, spectralClass: 'M', spectralType: 'M3III', constellation: 'Lib', constellationName: 'Libra', distanceLy: 288 },
  { id: 'zubenelhakrabi', name: 'Zubenelhakrabi', bayer: 'γ Librae', raHours: 15.5921, decDeg: -14.7895, magnitude: 3.91, spectralClass: 'G', spectralType: 'G8III', constellation: 'Lib', constellationName: 'Libra', distanceLy: 163 },

  // Hercules (Her)
  { id: 'kornephoros', name: 'Kornephoros', bayer: 'β Herculis', raHours: 16.5037, decDeg: 21.4896, magnitude: 2.78, spectralClass: 'G', spectralType: 'G7III', constellation: 'Her', constellationName: 'Hercules', distanceLy: 139 },
  { id: 'zeta_her', name: 'Zeta Herculis', bayer: 'ζ Herculis', raHours: 16.6881, decDeg: 31.6027, magnitude: 2.81, spectralClass: 'G', spectralType: 'G0IV', constellation: 'Her', constellationName: 'Hercules', distanceLy: 35 },
  { id: 'rasalgethi', name: 'Rasalgethi', bayer: 'α Herculis', raHours: 17.2441, decDeg: 14.3903, magnitude: 3.08, spectralClass: 'M', spectralType: 'M5Ib', constellation: 'Her', constellationName: 'Hercules', distanceLy: 360 },
  { id: 'sarin', name: 'Sarin', bayer: 'δ Herculis', raHours: 17.2504, decDeg: 24.8392, magnitude: 3.12, spectralClass: 'A', spectralType: 'A3IV', constellation: 'Her', constellationName: 'Hercules', distanceLy: 75 },
  { id: 'pi_her', name: 'Pi Herculis', bayer: 'π Herculis', raHours: 17.2508, decDeg: 36.8092, magnitude: 3.16, spectralClass: 'K', spectralType: 'K3II', constellation: 'Her', constellationName: 'Hercules', distanceLy: 377 },
  { id: 'eta_her', name: 'Eta Herculis', bayer: 'η Herculis', raHours: 16.7149, decDeg: 38.9223, magnitude: 3.48, spectralClass: 'G', spectralType: 'G8III', constellation: 'Her', constellationName: 'Hercules', distanceLy: 112 },
  { id: 'epsilon_her', name: 'Epsilon Herculis', bayer: 'ε Herculis', raHours: 17.0048, decDeg: 30.9264, magnitude: 3.92, spectralClass: 'A', spectralType: 'A0V', constellation: 'Her', constellationName: 'Hercules', distanceLy: 155 },

  // Ophiuchus (Oph)
  { id: 'rasalhague', name: 'Rasalhague', bayer: 'α Ophiuchi', raHours: 17.5822, decDeg: 12.56, magnitude: 2.08, spectralClass: 'A', spectralType: 'A5III', constellation: 'Oph', constellationName: 'Ophiuchus', distanceLy: 49, lore: 'Head of the Serpent-Bearer (Asclepius in Greek myth).' },
  { id: 'sabik', name: 'Sabik', bayer: 'η Ophiuchi', raHours: 17.173, decDeg: -15.7249, magnitude: 2.43, spectralClass: 'A', spectralType: 'A2V', constellation: 'Oph', constellationName: 'Ophiuchus', distanceLy: 88 },
  { id: 'zeta_oph', name: 'Zeta Ophiuchi', bayer: 'ζ Ophiuchi', raHours: 16.6194, decDeg: -10.5671, magnitude: 2.54, spectralClass: 'O', spectralType: 'O9.5V', constellation: 'Oph', constellationName: 'Ophiuchus', distanceLy: 366 },
  { id: 'yed_prior', name: 'Yed Prior', bayer: 'δ Ophiuchi', raHours: 16.2391, decDeg: -3.6943, magnitude: 2.73, spectralClass: 'M', spectralType: 'M0.5III', constellation: 'Oph', constellationName: 'Ophiuchus', distanceLy: 171 },
  { id: 'cebalrai', name: 'Cebalrai', bayer: 'β Ophiuchi', raHours: 17.7245, decDeg: 4.5673, magnitude: 2.76, spectralClass: 'K', spectralType: 'K2III', constellation: 'Oph', constellationName: 'Ophiuchus', distanceLy: 82 },
  { id: 'kappa_oph', name: 'Kappa Ophiuchi', bayer: 'κ Ophiuchi', raHours: 16.9613, decDeg: 9.375, magnitude: 3.19, spectralClass: 'K', spectralType: 'K2III', constellation: 'Oph', constellationName: 'Ophiuchus', distanceLy: 91 },

  // Summer Triangle: Lyra (Lyr), Cygnus (Cyg), Aquila (Aql)
  { id: 'vega', name: 'Vega', bayer: 'α Lyrae', raHours: 18.6156, decDeg: 38.7837, magnitude: 0.03, spectralClass: 'A', spectralType: 'A0Va', constellation: 'Lyr', constellationName: 'Lyra', distanceLy: 25, lore: 'Lyre of Orpheus; historic zero-point of visual magnitude.' },
  { id: 'sheliak', name: 'Sheliak', bayer: 'β Lyrae', raHours: 18.8347, decDeg: 33.3627, magnitude: 3.52, spectralClass: 'B', spectralType: 'B7Ve', constellation: 'Lyr', constellationName: 'Lyra', distanceLy: 960 },
  { id: 'sulafat', name: 'Sulafat', bayer: 'γ Lyrae', raHours: 18.9824, decDeg: 32.6896, magnitude: 3.24, spectralClass: 'B', spectralType: 'B9III', constellation: 'Lyr', constellationName: 'Lyra', distanceLy: 620 },

  { id: 'deneb', name: 'Deneb', bayer: 'α Cygni', raHours: 20.6905, decDeg: 45.2803, magnitude: 1.25, spectralClass: 'A', spectralType: 'A2Ia', constellation: 'Cyg', constellationName: 'Cygnus', distanceLy: 2615, lore: 'One of the most luminous supergiants visible to the naked eye.' },
  { id: 'sadr', name: 'Sadr', bayer: 'γ Cygni', raHours: 20.3705, decDeg: 40.2567, magnitude: 2.2, spectralClass: 'F', spectralType: 'F8Ib', constellation: 'Cyg', constellationName: 'Cygnus', distanceLy: 1800 },
  { id: 'gienah_cyg', name: 'Aljanah', bayer: 'ε Cygni', raHours: 20.7702, decDeg: 33.9703, magnitude: 2.48, spectralClass: 'K', spectralType: 'K0III', constellation: 'Cyg', constellationName: 'Cygnus', distanceLy: 73 },
  { id: 'fawaris', name: 'Fawaris', bayer: 'δ Cygni', raHours: 19.7496, decDeg: 45.1308, magnitude: 2.87, spectralClass: 'B', spectralType: 'B9.5III', constellation: 'Cyg', constellationName: 'Cygnus', distanceLy: 165 },
  { id: 'albireo', name: 'Albireo', bayer: 'β Cygni', raHours: 19.512, decDeg: 27.9597, magnitude: 3.08, spectralClass: 'K', spectralType: 'K3II', constellation: 'Cyg', constellationName: 'Cygnus', distanceLy: 430, lore: 'Renowned gold-and-sapphire double star at the Swan’s beak.' },

  { id: 'altair', name: 'Altair', bayer: 'α Aquilae', raHours: 19.8464, decDeg: 8.8683, magnitude: 0.76, spectralClass: 'A', spectralType: 'A7V', constellation: 'Aql', constellationName: 'Aquila', distanceLy: 16.7, lore: 'Rapidly spinning nearby star at the apex of the Eagle.' },
  { id: 'tarazed', name: 'Tarazed', bayer: 'γ Aquilae', raHours: 19.771, decDeg: 10.6133, magnitude: 2.72, spectralClass: 'K', spectralType: 'K3II', constellation: 'Aql', constellationName: 'Aquila', distanceLy: 395 },
  { id: 'alshain', name: 'Alshain', bayer: 'β Aquilae', raHours: 19.9219, decDeg: 6.4068, magnitude: 3.71, spectralClass: 'G', spectralType: 'G8IV', constellation: 'Aql', constellationName: 'Aquila', distanceLy: 45 },
  { id: 'okab', name: 'Okab', bayer: 'ζ Aquilae', raHours: 19.0902, decDeg: 13.8635, magnitude: 2.99, spectralClass: 'A', spectralType: 'A0Vn', constellation: 'Aql', constellationName: 'Aquila', distanceLy: 83 },
  { id: 'theta_aql', name: 'Theta Aquilae', bayer: 'θ Aquilae', raHours: 20.1884, decDeg: -0.8215, magnitude: 3.24, spectralClass: 'B', spectralType: 'B9.5III', constellation: 'Aql', constellationName: 'Aquila', distanceLy: 286 },
  { id: 'delta_aql', name: 'Delta Aquilae', bayer: 'δ Aquilae', raHours: 19.4249, decDeg: 3.1148, magnitude: 3.36, spectralClass: 'F', spectralType: 'F0IV', constellation: 'Aql', constellationName: 'Aquila', distanceLy: 51 },

  // Delphinus (Del)
  { id: 'rotanev', name: 'Rotanev', bayer: 'β Delphini', raHours: 20.6256, decDeg: 14.5951, magnitude: 3.64, spectralClass: 'F', spectralType: 'F5IV', constellation: 'Del', constellationName: 'Delphinus', distanceLy: 101 },
  { id: 'sualocin', name: 'Sualocin', bayer: 'α Delphini', raHours: 20.6606, decDeg: 15.9121, magnitude: 3.77, spectralClass: 'B', spectralType: 'B9IV', constellation: 'Del', constellationName: 'Delphinus', distanceLy: 254 },
  { id: 'gamma_del', name: 'Gamma Delphini', bayer: 'γ Delphini', raHours: 20.7777, decDeg: 16.1244, magnitude: 3.87, spectralClass: 'K', spectralType: 'K1IV', constellation: 'Del', constellationName: 'Delphinus', distanceLy: 101 },
  { id: 'aldulfin', name: 'Aldulfin', bayer: 'ε Delphini', raHours: 20.5535, decDeg: 11.3033, magnitude: 4.03, spectralClass: 'B', spectralType: 'B6III', constellation: 'Del', constellationName: 'Delphinus', distanceLy: 330 },

  // Scorpius (Sco)
  { id: 'antares', name: 'Antares', bayer: 'α Scorpii', raHours: 16.4901, decDeg: -26.432, magnitude: 0.96, spectralClass: 'M', spectralType: 'M1.5Iab', constellation: 'Sco', constellationName: 'Scorpius', distanceLy: 550, lore: 'Greek Anti-Ares (“Rival of Mars”) for its deep crimson glow.' },
  { id: 'shaula', name: 'Shaula', bayer: 'λ Scorpii', raHours: 17.5601, decDeg: -37.1038, magnitude: 1.63, spectralClass: 'B', spectralType: 'B2IV', constellation: 'Sco', constellationName: 'Scorpius', distanceLy: 570 },
  { id: 'sargas', name: 'Sargas', bayer: 'θ Scorpii', raHours: 17.622, decDeg: -42.9978, magnitude: 1.87, spectralClass: 'F', spectralType: 'F1II', constellation: 'Sco', constellationName: 'Scorpius', distanceLy: 300 },
  { id: 'dschubba', name: 'Dschubba', bayer: 'δ Scorpii', raHours: 16.0056, decDeg: -22.6217, magnitude: 2.32, spectralClass: 'B', spectralType: 'B0.3IV', constellation: 'Sco', constellationName: 'Scorpius', distanceLy: 444 },
  { id: 'graffias', name: 'Acrab', bayer: 'β Scorpii', raHours: 16.0906, decDeg: -19.8055, magnitude: 2.62, spectralClass: 'B', spectralType: 'B1V', constellation: 'Sco', constellationName: 'Scorpius', distanceLy: 404 },
  { id: 'larawag', name: 'Larawag', bayer: 'ε Scorpii', raHours: 16.836, decDeg: -34.2932, magnitude: 2.29, spectralClass: 'K', spectralType: 'K1III', constellation: 'Sco', constellationName: 'Scorpius', distanceLy: 64 },
  { id: 'lesath', name: 'Lesath', bayer: 'υ Scorpii', raHours: 17.513, decDeg: -37.2958, magnitude: 2.7, spectralClass: 'B', spectralType: 'B2IV', constellation: 'Sco', constellationName: 'Scorpius', distanceLy: 580 },
  { id: 'girtab', name: 'Girtab', bayer: 'κ Scorpii', raHours: 17.7081, decDeg: -39.0299, magnitude: 2.39, spectralClass: 'B', spectralType: 'B1.5III', constellation: 'Sco', constellationName: 'Scorpius', distanceLy: 480 },
  { id: 'pi_sco', name: 'Fang', bayer: 'π Scorpii', raHours: 15.9809, decDeg: -26.1141, magnitude: 2.89, spectralClass: 'B', spectralType: 'B1V', constellation: 'Sco', constellationName: 'Scorpius', distanceLy: 590 },

  // Sagittarius (Sgr)
  { id: 'kaus_australis', name: 'Kaus Australis', bayer: 'ε Sagittarii', raHours: 18.4029, decDeg: -34.3846, magnitude: 1.85, spectralClass: 'B', spectralType: 'B9.5III', constellation: 'Sgr', constellationName: 'Sagittarius', distanceLy: 143 },
  { id: 'nunki', name: 'Nunki', bayer: 'σ Sagittarii', raHours: 18.9211, decDeg: -26.2967, magnitude: 2.05, spectralClass: 'B', spectralType: 'B2.5V', constellation: 'Sgr', constellationName: 'Sagittarius', distanceLy: 228 },
  { id: 'ascella', name: 'Ascella', bayer: 'ζ Sagittarii', raHours: 19.0435, decDeg: -29.8801, magnitude: 2.6, spectralClass: 'A', spectralType: 'A2III', constellation: 'Sgr', constellationName: 'Sagittarius', distanceLy: 88 },
  { id: 'kaus_media', name: 'Kaus Media', bayer: 'δ Sagittarii', raHours: 18.3499, decDeg: -29.8281, magnitude: 2.72, spectralClass: 'K', spectralType: 'K3III', constellation: 'Sgr', constellationName: 'Sagittarius', distanceLy: 348 },
  { id: 'kaus_borealis', name: 'Kaus Borealis', bayer: 'λ Sagittarii', raHours: 18.4657, decDeg: -25.4217, magnitude: 2.82, spectralClass: 'K', spectralType: 'K1III', constellation: 'Sgr', constellationName: 'Sagittarius', distanceLy: 78 },
  { id: 'alnasl', name: 'Alnasl', bayer: 'γ Sagittarii', raHours: 18.0968, decDeg: -30.4241, magnitude: 2.98, spectralClass: 'K', spectralType: 'K0III', constellation: 'Sgr', constellationName: 'Sagittarius', distanceLy: 97, lore: 'Spout of the Teapot pointing directly toward the Galactic Center.' },
  { id: 'phi_sgr', name: 'Phi Sagittarii', bayer: 'φ Sagittarii', raHours: 18.7609, decDeg: -26.9908, magnitude: 3.17, spectralClass: 'B', spectralType: 'B8III', constellation: 'Sgr', constellationName: 'Sagittarius', distanceLy: 239 },
  { id: 'tau_sgr', name: 'Tau Sagittarii', bayer: 'τ Sagittarii', raHours: 19.1157, decDeg: -27.6704, magnitude: 3.32, spectralClass: 'K', spectralType: 'K1III', constellation: 'Sgr', constellationName: 'Sagittarius', distanceLy: 122 },

  // Capricornus (Cap)
  { id: 'deneb_algedi', name: 'Deneb Algedi', bayer: 'δ Capricorni', raHours: 21.784, decDeg: -16.1273, magnitude: 2.85, spectralClass: 'A', spectralType: 'A7m', constellation: 'Cap', constellationName: 'Capricornus', distanceLy: 39 },
  { id: 'dabih', name: 'Dabih', bayer: 'β Capricorni', raHours: 20.3502, decDeg: -14.7814, magnitude: 3.05, spectralClass: 'F', spectralType: 'F8V', constellation: 'Cap', constellationName: 'Capricornus', distanceLy: 328 },
  { id: 'algedi', name: 'Algedi', bayer: 'α Capricorni', raHours: 20.301, decDeg: -12.5449, magnitude: 3.58, spectralClass: 'G', spectralType: 'G8III', constellation: 'Cap', constellationName: 'Capricornus', distanceLy: 109 },
  { id: 'nashira', name: 'Nashira', bayer: 'γ Capricorni', raHours: 21.6685, decDeg: -16.6623, magnitude: 3.69, spectralClass: 'F', spectralType: 'F0p', constellation: 'Cap', constellationName: 'Capricornus', distanceLy: 157 },
  { id: 'omega_cap', name: 'Omega Capricorni', bayer: 'ω Capricorni', raHours: 20.864, decDeg: -26.9191, magnitude: 4.12, spectralClass: 'M', spectralType: 'M0III', constellation: 'Cap', constellationName: 'Capricornus', distanceLy: 630 },

  // Aquarius (Aqr)
  { id: 'sadalsuud', name: 'Sadalsuud', bayer: 'β Aquarii', raHours: 21.526, decDeg: -5.5712, magnitude: 2.9, spectralClass: 'G', spectralType: 'G0Ib', constellation: 'Aqr', constellationName: 'Aquarius', distanceLy: 540 },
  { id: 'sadalmelik', name: 'Sadalmelik', bayer: 'α Aquarii', raHours: 22.0964, decDeg: -0.3198, magnitude: 2.95, spectralClass: 'G', spectralType: 'G2Ib', constellation: 'Aqr', constellationName: 'Aquarius', distanceLy: 520 },
  { id: 'skat', name: 'Skat', bayer: 'δ Aquarii', raHours: 22.9108, decDeg: -15.8208, magnitude: 3.27, spectralClass: 'A', spectralType: 'A3V', constellation: 'Aqr', constellationName: 'Aquarius', distanceLy: 160 },
  { id: 'sadachbia', name: 'Sadachbia', bayer: 'γ Aquarii', raHours: 22.3608, decDeg: -1.3874, magnitude: 3.86, spectralClass: 'A', spectralType: 'A0V', constellation: 'Aqr', constellationName: 'Aquarius', distanceLy: 164 },
  { id: 'albali', name: 'Albali', bayer: 'ε Aquarii', raHours: 20.7945, decDeg: -9.4958, magnitude: 3.78, spectralClass: 'A', spectralType: 'A1V', constellation: 'Aqr', constellationName: 'Aquarius', distanceLy: 208 },

  // Pisces (Psc)
  { id: 'kullat_nunu', name: 'Alpherg', bayer: 'η Piscium', raHours: 1.5247, decDeg: 15.3458, magnitude: 3.62, spectralClass: 'G', spectralType: 'G7III', constellation: 'Psc', constellationName: 'Pisces', distanceLy: 350 },
  { id: 'alrescha', name: 'Alrescha', bayer: 'α Piscium', raHours: 2.0342, decDeg: 2.7637, magnitude: 3.82, spectralClass: 'A', spectralType: 'A0p', constellation: 'Psc', constellationName: 'Pisces', distanceLy: 151 },
  { id: 'gamma_psc', name: 'Gamma Piscium', bayer: 'γ Piscium', raHours: 23.2856, decDeg: 3.2823, magnitude: 3.7, spectralClass: 'G', spectralType: 'G9III', constellation: 'Psc', constellationName: 'Pisces', distanceLy: 138 },
  { id: 'omega_psc', name: 'Omega Piscium', bayer: 'ω Piscium', raHours: 23.9885, decDeg: 6.8633, magnitude: 4.03, spectralClass: 'F', spectralType: 'F4IV', constellation: 'Psc', constellationName: 'Pisces', distanceLy: 104 },

  // Cetus (Cet)
  { id: 'diphda', name: 'Diphda', bayer: 'β Ceti', raHours: 0.7265, decDeg: -17.9866, magnitude: 2.04, spectralClass: 'K', spectralType: 'K0III', constellation: 'Cet', constellationName: 'Cetus', distanceLy: 96 },
  { id: 'menkar', name: 'Menkar', bayer: 'α Ceti', raHours: 3.038, decDeg: 4.0897, magnitude: 2.54, spectralClass: 'M', spectralType: 'M1.5III', constellation: 'Cet', constellationName: 'Cetus', distanceLy: 249 },
  { id: 'mira', name: 'Mira', bayer: 'ο Ceti', raHours: 2.3224, decDeg: -2.9776, magnitude: 3.04, spectralClass: 'M', spectralType: 'M7IIIe', constellation: 'Cet', constellationName: 'Cetus', distanceLy: 300, lore: 'Archetypal pulsating red giant variable star (“the Wonderful”).' },
  { id: 'kaffaljidhma', name: 'Kaffaljidhma', bayer: 'γ Ceti', raHours: 2.7217, decDeg: 3.2367, magnitude: 3.47, spectralClass: 'A', spectralType: 'A3V', constellation: 'Cet', constellationName: 'Cetus', distanceLy: 80 },
  { id: 'baten_kaitos', name: 'Baten Kaitos', bayer: 'ζ Ceti', raHours: 1.8573, decDeg: -10.335, magnitude: 3.74, spectralClass: 'K', spectralType: 'K0III', constellation: 'Cet', constellationName: 'Cetus', distanceLy: 235 },
  { id: 'tau_cet', name: 'Tau Ceti', bayer: 'τ Ceti', raHours: 1.7346, decDeg: -15.9375, magnitude: 3.49, spectralClass: 'G', spectralType: 'G8V', constellation: 'Cet', constellationName: 'Cetus', distanceLy: 11.9 },

  // Hydra (Hya) & Corvus (Crv)
  { id: 'alphard', name: 'Alphard', bayer: 'α Hydrae', raHours: 9.4598, decDeg: -8.6586, magnitude: 1.99, spectralClass: 'K', spectralType: 'K3II', constellation: 'Hya', constellationName: 'Hydra', distanceLy: 177, lore: '“The Solitary One”, bright amber giant in the Sea Serpent.' },
  { id: 'gamma_hya', name: 'Gamma Hydrae', bayer: 'γ Hydrae', raHours: 13.3154, decDeg: -23.1715, magnitude: 2.99, spectralClass: 'G', spectralType: 'G8III', constellation: 'Hya', constellationName: 'Hydra', distanceLy: 134 },
  { id: 'zeta_hya', name: 'Zeta Hydrae', bayer: 'ζ Hydrae', raHours: 8.9234, decDeg: 5.9456, magnitude: 3.11, spectralClass: 'G', spectralType: 'G9II', constellation: 'Hya', constellationName: 'Hydra', distanceLy: 167 },
  { id: 'nu_hya', name: 'Nu Hydrae', bayer: 'ν Hydrae', raHours: 10.827, decDeg: -16.1936, magnitude: 3.11, spectralClass: 'K', spectralType: 'K2III', constellation: 'Hya', constellationName: 'Hydra', distanceLy: 144 },
  { id: 'pi_hya', name: 'Pi Hydrae', bayer: 'π Hydrae', raHours: 14.1061, decDeg: -26.6824, magnitude: 3.25, spectralClass: 'K', spectralType: 'K2III', constellation: 'Hya', constellationName: 'Hydra', distanceLy: 101 },

  { id: 'gienah_crv', name: 'Gienah', bayer: 'γ Corvi', raHours: 12.2634, decDeg: -17.5419, magnitude: 2.58, spectralClass: 'B', spectralType: 'B8III', constellation: 'Crv', constellationName: 'Corvus', distanceLy: 154 },
  { id: 'kraz', name: 'Kraz', bayer: 'β Corvi', raHours: 12.5731, decDeg: -23.3968, magnitude: 2.65, spectralClass: 'G', spectralType: 'G5II', constellation: 'Crv', constellationName: 'Corvus', distanceLy: 146 },
  { id: 'algorab', name: 'Algorab', bayer: 'δ Corvi', raHours: 12.4979, decDeg: -16.5154, magnitude: 2.94, spectralClass: 'B', spectralType: 'B9.5V', constellation: 'Crv', constellationName: 'Corvus', distanceLy: 87 },
  { id: 'minkar', name: 'Minkar', bayer: 'ε Corvi', raHours: 12.1686, decDeg: -22.6198, magnitude: 3.02, spectralClass: 'K', spectralType: 'K2III', constellation: 'Crv', constellationName: 'Corvus', distanceLy: 318 },

  // Eridanus (Eri)
  { id: 'achernar', name: 'Achernar', bayer: 'α Eridani', raHours: 1.6286, decDeg: -57.2367, magnitude: 0.46, spectralClass: 'B', spectralType: 'B6Vep', constellation: 'Eri', constellationName: 'Eridanus', distanceLy: 139, lore: 'End of the celestial River; fastest-rotating oblate bright star.' },
  { id: 'cursa', name: 'Cursa', bayer: 'β Eridani', raHours: 5.1308, decDeg: -5.0864, magnitude: 2.78, spectralClass: 'A', spectralType: 'A3III', constellation: 'Eri', constellationName: 'Eridanus', distanceLy: 89 },
  { id: 'zaurak', name: 'Zaurak', bayer: 'γ Eridani', raHours: 3.9672, decDeg: -13.5085, magnitude: 2.97, spectralClass: 'M', spectralType: 'M0.5III', constellation: 'Eri', constellationName: 'Eridanus', distanceLy: 203 },
  { id: 'acamar', name: 'Acamar', bayer: 'θ Eridani', raHours: 2.971, decDeg: -40.3047, magnitude: 2.88, spectralClass: 'A', spectralType: 'A4III', constellation: 'Eri', constellationName: 'Eridanus', distanceLy: 163, lore: 'Southernmost river star visible from classical Alexandria.' },
  { id: 'rana', name: 'Rana', bayer: 'δ Eridani', raHours: 3.7206, decDeg: -9.7634, magnitude: 3.52, spectralClass: 'K', spectralType: 'K0IV', constellation: 'Eri', constellationName: 'Eridanus', distanceLy: 29.5 },
  { id: 'tau4_eri', name: 'Upsilon4 Eridani', bayer: 'υ⁴ Eridani', raHours: 4.2981, decDeg: -33.7983, magnitude: 3.55, spectralClass: 'B', spectralType: 'B9V', constellation: 'Eri', constellationName: 'Eridanus', distanceLy: 178 },

  // Southern Skies: Crux (Cru), Centaurus (Cen), Carina (Car), Vela (Vel), Puppis (Pup), Piscis Austrinus (PsA), Grus (Gru), Pavo (Pav), Triangulum Australe (TrA), Phoenix (Phe)
  { id: 'acrux', name: 'Acrux', bayer: 'α Crucis', raHours: 12.4433, decDeg: -63.0991, magnitude: 0.77, spectralClass: 'B', spectralType: 'B0.5IV', constellation: 'Cru', constellationName: 'Crux', distanceLy: 320, lore: 'Foot of the Southern Cross pointing toward the South Celestial Pole.' },
  { id: 'mimosa', name: 'Mimosa', bayer: 'β Crucis', raHours: 12.7953, decDeg: -59.6888, magnitude: 1.25, spectralClass: 'B', spectralType: 'B0.5III', constellation: 'Cru', constellationName: 'Crux', distanceLy: 280 },
  { id: 'gacrux', name: 'Gacrux', bayer: 'γ Crucis', raHours: 12.5194, decDeg: -57.1132, magnitude: 1.63, spectralClass: 'M', spectralType: 'M3.5III', constellation: 'Cru', constellationName: 'Crux', distanceLy: 89 },
  { id: 'imai', name: 'Imai', bayer: 'δ Crucis', raHours: 12.2524, decDeg: -58.7489, magnitude: 2.8, spectralClass: 'B', spectralType: 'B2IV', constellation: 'Cru', constellationName: 'Crux', distanceLy: 345 },

  { id: 'alpha_cen', name: 'Rigil Kentaurus', bayer: 'α Centauri', raHours: 14.6601, decDeg: -60.834, magnitude: -0.27, spectralClass: 'G', spectralType: 'G2V', constellation: 'Cen', constellationName: 'Centaurus', distanceLy: 4.37, lore: 'Nearest star system to the Sun (with Proxima Centauri).' },
  { id: 'hadar', name: 'Hadar', bayer: 'β Centauri', raHours: 14.0637, decDeg: -60.373, magnitude: 0.61, spectralClass: 'B', spectralType: 'B1III', constellation: 'Cen', constellationName: 'Centaurus', distanceLy: 390 },
  { id: 'menkent', name: 'Menkent', bayer: 'θ Centauri', raHours: 14.1114, decDeg: -36.37, magnitude: 2.06, spectralClass: 'K', spectralType: 'K0III', constellation: 'Cen', constellationName: 'Centaurus', distanceLy: 59 },
  { id: 'muhlifain', name: 'Muhlifain', bayer: 'γ Centauri', raHours: 12.6919, decDeg: -48.9599, magnitude: 2.17, spectralClass: 'A', spectralType: 'A1IV', constellation: 'Cen', constellationName: 'Centaurus', distanceLy: 130 },
  { id: 'epsilon_cen', name: 'Epsilon Centauri', bayer: 'ε Centauri', raHours: 13.6648, decDeg: -53.4664, magnitude: 2.29, spectralClass: 'B', spectralType: 'B1III', constellation: 'Cen', constellationName: 'Centaurus', distanceLy: 427 },
  { id: 'eta_cen', name: 'Eta Centauri', bayer: 'η Centauri', raHours: 14.5919, decDeg: -42.1578, magnitude: 2.33, spectralClass: 'B', spectralType: 'B1.5Vne', constellation: 'Cen', constellationName: 'Centaurus', distanceLy: 306 },
  { id: 'zeta_cen', name: 'Zeta Centauri', bayer: 'ζ Centauri', raHours: 13.9255, decDeg: -47.2884, magnitude: 2.55, spectralClass: 'B', spectralType: 'B2.5IV', constellation: 'Cen', constellationName: 'Centaurus', distanceLy: 382 },

  // Carina (Car) — keel of Argo Navis
  { id: 'canopus', name: 'Canopus', bayer: 'α Carinae', raHours: 6.3992, decDeg: -52.6957, magnitude: -0.74, spectralClass: 'A', spectralType: 'A9II', constellation: 'Car', constellationName: 'Carina', distanceLy: 310, lore: 'Helmsman of Menelaus; second-brightest star in Earth’s sky.' },
  { id: 'miaplacidus', name: 'Miaplacidus', bayer: 'β Carinae', raHours: 9.22, decDeg: -69.7172, magnitude: 1.67, spectralClass: 'A', spectralType: 'A1III', constellation: 'Car', constellationName: 'Carina', distanceLy: 113 },
  { id: 'avior', name: 'Avior', bayer: 'ε Carinae', raHours: 8.3752, decDeg: -59.5095, magnitude: 1.86, spectralClass: 'K', spectralType: 'K3III', constellation: 'Car', constellationName: 'Carina', distanceLy: 610 },
  { id: 'aspidiske', name: 'Aspidiske', bayer: 'ι Carinae', raHours: 9.2848, decDeg: -59.2752, magnitude: 2.21, spectralClass: 'A', spectralType: 'A8Ib', constellation: 'Car', constellationName: 'Carina', distanceLy: 770 },
  { id: 'theta_car', name: 'Theta Carinae', bayer: 'θ Carinae', raHours: 10.7159, decDeg: -64.3945, magnitude: 2.74, spectralClass: 'B', spectralType: 'B0.2V', constellation: 'Car', constellationName: 'Carina', distanceLy: 460 },

  // Vela (Vel) — sails of Argo Navis
  { id: 'regor', name: 'Suhail al-Muhlif', bayer: 'γ Velorum', raHours: 8.1589, decDeg: -47.3366, magnitude: 1.75, spectralClass: 'O', spectralType: 'WC8+O7.5', constellation: 'Vel', constellationName: 'Vela', distanceLy: 1100, lore: 'Brightest Wolf–Rayet multiple star system in the sky.' },
  { id: 'alsephina', name: 'Alsephina', bayer: 'δ Velorum', raHours: 8.7451, decDeg: -54.7088, magnitude: 1.93, spectralClass: 'A', spectralType: 'A1Va', constellation: 'Vel', constellationName: 'Vela', distanceLy: 81 },
  { id: 'suhail', name: 'Suhail', bayer: 'λ Velorum', raHours: 9.1333, decDeg: -43.4326, magnitude: 2.23, spectralClass: 'K', spectralType: 'K4Ib', constellation: 'Vel', constellationName: 'Vela', distanceLy: 545 },
  { id: 'markeb', name: 'Markeb', bayer: 'κ Velorum', raHours: 9.3684, decDeg: -55.0107, magnitude: 2.47, spectralClass: 'B', spectralType: 'B2IV', constellation: 'Vel', constellationName: 'Vela', distanceLy: 570 },
  { id: 'mu_vel', name: 'Mu Velorum', bayer: 'μ Velorum', raHours: 10.7795, decDeg: -49.4201, magnitude: 2.69, spectralClass: 'G', spectralType: 'G5III', constellation: 'Vel', constellationName: 'Vela', distanceLy: 117 },

  // Puppis (Pup) — stern of Argo Navis
  { id: 'naos', name: 'Naos', bayer: 'ζ Puppis', raHours: 8.0598, decDeg: -40.0031, magnitude: 2.21, spectralClass: 'O', spectralType: 'O4If', constellation: 'Pup', constellationName: 'Puppis', distanceLy: 1080, lore: 'Greek Naus (“Ship”); rare intensely hot blue O-type supergiant.' },
  { id: 'ahadi', name: 'Pi Puppis', bayer: 'π Puppis', raHours: 7.2857, decDeg: -37.0974, magnitude: 2.71, spectralClass: 'K', spectralType: 'K3Ib', constellation: 'Pup', constellationName: 'Puppis', distanceLy: 810 },
  { id: 'tureis', name: 'Tureis', bayer: 'ρ Puppis', raHours: 8.1257, decDeg: -24.3043, magnitude: 2.83, spectralClass: 'F', spectralType: 'F2m', constellation: 'Pup', constellationName: 'Puppis', distanceLy: 64 },
  { id: 'azmidi', name: 'Azmidi', bayer: 'ξ Puppis', raHours: 7.8226, decDeg: -24.8608, magnitude: 3.34, spectralClass: 'G', spectralType: 'G6Ia', constellation: 'Pup', constellationName: 'Puppis', distanceLy: 1200 },

  // Piscis Austrinus (PsA), Grus (Gru), Pavo (Pav), Triangulum Australe (TrA), Phoenix (Phe)
  { id: 'fomalhaut', name: 'Fomalhaut', bayer: 'α Piscis Austrini', raHours: 22.9608, decDeg: -29.6222, magnitude: 1.16, spectralClass: 'A', spectralType: 'A3V', constellation: 'PsA', constellationName: 'Piscis Austrinus', distanceLy: 25, lore: 'Solitary Royal Star of autumn surrounded by a dusty debris ring.' },
  { id: 'alnair', name: 'Alnair', bayer: 'α Gruis', raHours: 22.1372, decDeg: -46.961, magnitude: 1.73, spectralClass: 'B', spectralType: 'B6V', constellation: 'Gru', constellationName: 'Grus', distanceLy: 101 },
  { id: 'tiaki', name: 'Tiaki', bayer: 'β Gruis', raHours: 22.7112, decDeg: -46.8846, magnitude: 2.07, spectralClass: 'M', spectralType: 'M5III', constellation: 'Gru', constellationName: 'Grus', distanceLy: 177 },
  { id: 'aldhanab', name: 'Aldhanab', bayer: 'γ Gruis', raHours: 21.8989, decDeg: -37.3649, magnitude: 3.0, spectralClass: 'B', spectralType: 'B8III', constellation: 'Gru', constellationName: 'Grus', distanceLy: 211 },
  { id: 'peacock', name: 'Peacock', bayer: 'α Pavonis', raHours: 20.4275, decDeg: -56.7351, magnitude: 1.94, spectralClass: 'B', spectralType: 'B2IV', constellation: 'Pav', constellationName: 'Pavo', distanceLy: 179 },
  { id: 'atria', name: 'Atria', bayer: 'α Trianguli Australis', raHours: 16.8111, decDeg: -69.0277, magnitude: 1.91, spectralClass: 'K', spectralType: 'K2II', constellation: 'TrA', constellationName: 'Triangulum Australe', distanceLy: 391 },
  { id: 'beta_tra', name: 'Beta TrA', bayer: 'β Trianguli Australis', raHours: 15.919, decDeg: -63.4307, magnitude: 2.83, spectralClass: 'F', spectralType: 'F1V', constellation: 'TrA', constellationName: 'Triangulum Australe', distanceLy: 40 },
  { id: 'gamma_tra', name: 'Gamma TrA', bayer: 'γ Trianguli Australis', raHours: 15.3152, decDeg: -68.6795, magnitude: 2.87, spectralClass: 'A', spectralType: 'A1V', constellation: 'TrA', constellationName: 'Triangulum Australe', distanceLy: 184 },
  { id: 'ankaa', name: 'Ankaa', bayer: 'α Phoenicis', raHours: 0.4381, decDeg: -42.306, magnitude: 2.4, spectralClass: 'K', spectralType: 'K0III', constellation: 'Phe', constellationName: 'Phoenix', distanceLy: 85 },
  { id: 'beta_phe', name: 'Beta Phoenicis', bayer: 'β Phoenicis', raHours: 1.1011, decDeg: -46.7185, magnitude: 3.32, spectralClass: 'G', spectralType: 'G8III', constellation: 'Phe', constellationName: 'Phoenix', distanceLy: 200 },
  { id: 'gamma_phe', name: 'Gamma Phoenicis', bayer: 'γ Phoenicis', raHours: 1.4728, decDeg: -43.3182, magnitude: 3.41, spectralClass: 'M', spectralType: 'M0III', constellation: 'Phe', constellationName: 'Phoenix', distanceLy: 235 },

  // Canes Venatici (CVn), Serpens (Ser), Triangulum (Tri), Lupus (Lup), Columba (Col), Lepus (Lep)
  { id: 'cor_caroli', name: 'Cor Caroli', bayer: 'α Canum Venaticorum', raHours: 12.9338, decDeg: 38.3184, magnitude: 2.89, spectralClass: 'A', spectralType: 'A0p', constellation: 'CVn', constellationName: 'Canes Venatici', distanceLy: 110 },
  { id: 'unukalhai', name: 'Unukalhai', bayer: 'α Serpentis', raHours: 15.7378, decDeg: 6.4256, magnitude: 2.63, spectralClass: 'K', spectralType: 'K2III', constellation: 'Ser', constellationName: 'Serpens', distanceLy: 74 },
  { id: 'beta_tri', name: 'Beta Trianguli', bayer: 'β Trianguli', raHours: 2.1591, decDeg: 34.9873, magnitude: 3.0, spectralClass: 'A', spectralType: 'A5III', constellation: 'Tri', constellationName: 'Triangulum', distanceLy: 127 },
  { id: 'mothallah', name: 'Mothallah', bayer: 'α Trianguli', raHours: 1.8847, decDeg: 29.5788, magnitude: 3.42, spectralClass: 'F', spectralType: 'F6IV', constellation: 'Tri', constellationName: 'Triangulum', distanceLy: 63 },
  { id: 'gamma_tri', name: 'Gamma Trianguli', bayer: 'γ Trianguli', raHours: 2.2886, decDeg: 33.8472, magnitude: 4.03, spectralClass: 'A', spectralType: 'A1Vnn', constellation: 'Tri', constellationName: 'Triangulum', distanceLy: 112 },
  { id: 'alpha_lup', name: 'Alpha Lupi', bayer: 'α Lupi', raHours: 14.6989, decDeg: -47.3882, magnitude: 2.3, spectralClass: 'B', spectralType: 'B1.5III', constellation: 'Lup', constellationName: 'Lupus', distanceLy: 460 },
  { id: 'phact', name: 'Phact', bayer: 'α Columbae', raHours: 5.6608, decDeg: -34.0741, magnitude: 2.65, spectralClass: 'B', spectralType: 'B7IV', constellation: 'Col', constellationName: 'Columba', distanceLy: 261 },
  { id: 'arneb', name: 'Arneb', bayer: 'α Leporis', raHours: 5.5455, decDeg: -17.8223, magnitude: 2.58, spectralClass: 'F', spectralType: 'F0Ib', constellation: 'Lep', constellationName: 'Lepus', distanceLy: 2200 },
  { id: 'nihal', name: 'Nihal', bayer: 'β Leporis', raHours: 5.4707, decDeg: -20.7594, magnitude: 2.81, spectralClass: 'G', spectralType: 'G5II', constellation: 'Lep', constellationName: 'Lepus', distanceLy: 160 },
  { id: 'epsilon_lep', name: 'Epsilon Leporis', bayer: 'ε Leporis', raHours: 5.0906, decDeg: -22.371, magnitude: 3.19, spectralClass: 'K', spectralType: 'K4III', constellation: 'Lep', constellationName: 'Lepus', distanceLy: 213 },
  { id: 'mu_lep', name: 'Mu Leporis', bayer: 'μ Leporis', raHours: 5.2155, decDeg: -16.2055, magnitude: 3.29, spectralClass: 'B', spectralType: 'B9IV', constellation: 'Lep', constellationName: 'Lepus', distanceLy: 186 },
];

export const STAR_BY_ID: Record<string, Star> = Object.fromEntries(
  STARS.map((star) => [star.id, star])
);

export interface PrecomputedStarTrig {
  raRad: number;
  decRad: number;
  sinDec: number;
  cosDec: number;
}

export const STAR_TRIG_BY_ID: Record<string, PrecomputedStarTrig> = Object.fromEntries(
  STARS.map((star) => {
    const decRad = star.decDeg * DEG_TO_RAD;
    return [
      star.id,
      {
        raRad: star.raHours * 15 * DEG_TO_RAD,
        decRad,
        sinDec: Math.sin(decRad),
        cosDec: Math.cos(decRad),
      },
    ];
  })
);
