import type { Star } from '../astronomy/types';

/**
 * Curated catalog of ~78 prominent real stars (J2000 epoch) covering
 * major northern and southern constellations for accurate sky tracking.
 */
export const STARS: Star[] = [
  // Ursa Minor
  { id: 'polaris', name: 'Polaris', raHours: 2.5303, decDeg: 89.2641, magnitude: 1.98, spectralClass: 'F', spectralType: 'F7Ib', constellation: 'UMi', constellationName: 'Ursa Minor', distanceLy: 433 },
  { id: 'kochab', name: 'Kochab', raHours: 14.8451, decDeg: 74.1555, magnitude: 2.08, spectralClass: 'K', spectralType: 'K4III', constellation: 'UMi', constellationName: 'Ursa Minor', distanceLy: 131 },
  { id: 'pherkad', name: 'Pherkad', raHours: 15.3455, decDeg: 71.834, magnitude: 3.05, spectralClass: 'A', spectralType: 'A3II', constellation: 'UMi', constellationName: 'Ursa Minor', distanceLy: 487 },
  { id: 'yildun', name: 'Yildun', raHours: 17.5369, decDeg: 86.5863, magnitude: 4.35, spectralClass: 'A', spectralType: 'A1Vn', constellation: 'UMi', constellationName: 'Ursa Minor', distanceLy: 172 },
  { id: 'urodelus', name: 'Epsilon UMi', raHours: 16.7662, decDeg: 82.0373, magnitude: 4.21, spectralClass: 'G', spectralType: 'G5III', constellation: 'UMi', constellationName: 'Ursa Minor', distanceLy: 303 },
  { id: 'ahfa_al_farkadain', name: 'Zeta UMi', raHours: 15.7343, decDeg: 77.7945, magnitude: 4.29, spectralClass: 'A', spectralType: 'A3Vn', constellation: 'UMi', constellationName: 'Ursa Minor', distanceLy: 369 },

  // Ursa Major (Big Dipper)
  { id: 'dubhe', name: 'Dubhe', raHours: 11.0621, decDeg: 61.751, magnitude: 1.79, spectralClass: 'K', spectralType: 'K0III', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 123 },
  { id: 'merak', name: 'Merak', raHours: 11.0307, decDeg: 56.3824, magnitude: 2.37, spectralClass: 'A', spectralType: 'A1V', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 79 },
  { id: 'phecda', name: 'Phecda', raHours: 11.8972, decDeg: 53.6948, magnitude: 2.44, spectralClass: 'A', spectralType: 'A0Ve', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 83 },
  { id: 'megrez', name: 'Megrez', raHours: 12.257, decDeg: 57.0326, magnitude: 3.31, spectralClass: 'A', spectralType: 'A3V', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 81 },
  { id: 'alioth', name: 'Alioth', raHours: 12.9005, decDeg: 55.9598, magnitude: 1.77, spectralClass: 'A', spectralType: 'A1III', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 82 },
  { id: 'mizar', name: 'Mizar', raHours: 13.3988, decDeg: 54.9254, magnitude: 2.23, spectralClass: 'A', spectralType: 'A2Vp', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 83 },
  { id: 'alkaid', name: 'Alkaid', raHours: 13.7923, decDeg: 49.3133, magnitude: 1.86, spectralClass: 'B', spectralType: 'B3V', constellation: 'UMa', constellationName: 'Ursa Major', distanceLy: 104 },

  // Cassiopeia
  { id: 'schedar', name: 'Schedar', raHours: 0.6751, decDeg: 56.5373, magnitude: 2.23, spectralClass: 'K', spectralType: 'K0IIIa', constellation: 'Cas', constellationName: 'Cassiopeia', distanceLy: 228 },
  { id: 'caph', name: 'Caph', raHours: 0.1529, decDeg: 59.1498, magnitude: 2.27, spectralClass: 'F', spectralType: 'F2III', constellation: 'Cas', constellationName: 'Cassiopeia', distanceLy: 55 },
  { id: 'gamma_cas', name: 'Navi', raHours: 0.9451, decDeg: 60.7167, magnitude: 2.47, spectralClass: 'B', spectralType: 'B0.5IV', constellation: 'Cas', constellationName: 'Cassiopeia', distanceLy: 550 },
  { id: 'ruchbah', name: 'Ruchbah', raHours: 1.4303, decDeg: 60.2353, magnitude: 2.68, spectralClass: 'A', spectralType: 'A5IV', constellation: 'Cas', constellationName: 'Cassiopeia', distanceLy: 99 },
  { id: 'segin', name: 'Segin', raHours: 1.9066, decDeg: 63.6701, magnitude: 3.37, spectralClass: 'B', spectralType: 'B3III', constellation: 'Cas', constellationName: 'Cassiopeia', distanceLy: 410 },

  // Orion
  { id: 'betelgeuse', name: 'Betelgeuse', raHours: 5.9195, decDeg: 7.4071, magnitude: 0.42, spectralClass: 'M', spectralType: 'M1-2Ia', constellation: 'Ori', constellationName: 'Orion', distanceLy: 548 },
  { id: 'rigel', name: 'Rigel', raHours: 5.2423, decDeg: -8.2016, magnitude: 0.13, spectralClass: 'B', spectralType: 'B8Ia', constellation: 'Ori', constellationName: 'Orion', distanceLy: 863 },
  { id: 'bellatrix', name: 'Bellatrix', raHours: 5.4189, decDeg: 6.3497, magnitude: 1.64, spectralClass: 'B', spectralType: 'B2III', constellation: 'Ori', constellationName: 'Orion', distanceLy: 250 },
  { id: 'mintaka', name: 'Mintaka', raHours: 5.5334, decDeg: -0.2991, magnitude: 2.23, spectralClass: 'O', spectralType: 'O9.5II', constellation: 'Ori', constellationName: 'Orion', distanceLy: 1200 },
  { id: 'alnilam', name: 'Alnilam', raHours: 5.6036, decDeg: -1.2019, magnitude: 1.69, spectralClass: 'B', spectralType: 'B0Ia', constellation: 'Ori', constellationName: 'Orion', distanceLy: 2000 },
  { id: 'alnitak', name: 'Alnitak', raHours: 5.6793, decDeg: -1.9426, magnitude: 1.77, spectralClass: 'O', spectralType: 'O9.5Ib', constellation: 'Ori', constellationName: 'Orion', distanceLy: 1260 },
  { id: 'saiph', name: 'Saiph', raHours: 5.7959, decDeg: -9.6696, magnitude: 2.09, spectralClass: 'B', spectralType: 'B0.5Ia', constellation: 'Ori', constellationName: 'Orion', distanceLy: 650 },
  { id: 'meissa', name: 'Meissa', raHours: 5.5856, decDeg: 9.9342, magnitude: 3.33, spectralClass: 'O', spectralType: 'O8III', constellation: 'Ori', constellationName: 'Orion', distanceLy: 1100 },

  // Canis Major
  { id: 'sirius', name: 'Sirius', raHours: 6.7525, decDeg: -16.7161, magnitude: -1.46, spectralClass: 'A', spectralType: 'A1V', constellation: 'CMa', constellationName: 'Canis Major', distanceLy: 8.6 },
  { id: 'adhara', name: 'Adhara', raHours: 6.9771, decDeg: -28.9721, magnitude: 1.5, spectralClass: 'B', spectralType: 'B2II', constellation: 'CMa', constellationName: 'Canis Major', distanceLy: 430 },
  { id: 'wezen', name: 'Wezen', raHours: 7.1399, decDeg: -26.3932, magnitude: 1.84, spectralClass: 'F', spectralType: 'F8Ia', constellation: 'CMa', constellationName: 'Canis Major', distanceLy: 1600 },
  { id: 'mirzam', name: 'Mirzam', raHours: 6.3783, decDeg: -17.9559, magnitude: 1.98, spectralClass: 'B', spectralType: 'B1II', constellation: 'CMa', constellationName: 'Canis Major', distanceLy: 500 },
  { id: 'aludra', name: 'Aludra', raHours: 7.4016, decDeg: -29.3031, magnitude: 2.45, spectralClass: 'B', spectralType: 'B5Ia', constellation: 'CMa', constellationName: 'Canis Major', distanceLy: 2000 },

  // Canis Minor
  { id: 'procyon', name: 'Procyon', raHours: 7.655, decDeg: 5.225, magnitude: 0.34, spectralClass: 'F', spectralType: 'F5IV', constellation: 'CMi', constellationName: 'Canis Minor', distanceLy: 11.5 },
  { id: 'gomeisa', name: 'Gomeisa', raHours: 7.4525, decDeg: 8.2893, magnitude: 2.89, spectralClass: 'B', spectralType: 'B8Ve', constellation: 'CMi', constellationName: 'Canis Minor', distanceLy: 162 },

  // Gemini
  { id: 'pollux', name: 'Pollux', raHours: 7.7553, decDeg: 28.0262, magnitude: 1.14, spectralClass: 'K', spectralType: 'K0III', constellation: 'Gem', constellationName: 'Gemini', distanceLy: 34 },
  { id: 'castor', name: 'Castor', raHours: 7.5767, decDeg: 31.8883, magnitude: 1.58, spectralClass: 'A', spectralType: 'A1V', constellation: 'Gem', constellationName: 'Gemini', distanceLy: 51 },
  { id: 'alhena', name: 'Alhena', raHours: 6.6285, decDeg: 16.3993, magnitude: 1.93, spectralClass: 'A', spectralType: 'A1.5IV', constellation: 'Gem', constellationName: 'Gemini', distanceLy: 109 },
  { id: 'wasat', name: 'Wasat', raHours: 7.3355, decDeg: 21.9823, magnitude: 3.53, spectralClass: 'F', spectralType: 'F0IV', constellation: 'Gem', constellationName: 'Gemini', distanceLy: 60 },
  { id: 'mebsuta', name: 'Mebsuta', raHours: 6.7322, decDeg: 25.1311, magnitude: 2.98, spectralClass: 'G', spectralType: 'G8Ib', constellation: 'Gem', constellationName: 'Gemini', distanceLy: 840 },

  // Taurus
  { id: 'aldebaran', name: 'Aldebaran', raHours: 4.5987, decDeg: 16.5093, magnitude: 0.85, spectralClass: 'K', spectralType: 'K5III', constellation: 'Tau', constellationName: 'Taurus', distanceLy: 65 },
  { id: 'elnath', name: 'Elnath', raHours: 5.4382, decDeg: 28.6075, magnitude: 1.65, spectralClass: 'B', spectralType: 'B7III', constellation: 'Tau', constellationName: 'Taurus', distanceLy: 134 },
  { id: 'alcyone', name: 'Alcyone (Pleiades)', raHours: 3.7914, decDeg: 24.1051, magnitude: 2.87, spectralClass: 'B', spectralType: 'B7IIIe', constellation: 'Tau', constellationName: 'Taurus', distanceLy: 440 },
  { id: 'tianguan', name: 'Tianguan', raHours: 5.6274, decDeg: 21.1425, magnitude: 3.0, spectralClass: 'B', spectralType: 'B2IV', constellation: 'Tau', constellationName: 'Taurus', distanceLy: 440 },
  { id: 'ain', name: 'Ain', raHours: 4.477, decDeg: 19.1804, magnitude: 3.53, spectralClass: 'K', spectralType: 'K0III', constellation: 'Tau', constellationName: 'Taurus', distanceLy: 147 },

  // Auriga
  { id: 'capella', name: 'Capella', raHours: 5.2782, decDeg: 45.998, magnitude: 0.08, spectralClass: 'G', spectralType: 'G8III', constellation: 'Aur', constellationName: 'Auriga', distanceLy: 43 },
  { id: 'menkalinan', name: 'Menkalinan', raHours: 5.9921, decDeg: 44.9474, magnitude: 1.9, spectralClass: 'A', spectralType: 'A1IV', constellation: 'Aur', constellationName: 'Auriga', distanceLy: 81 },
  { id: 'mahasim', name: 'Mahasim', raHours: 5.9951, decDeg: 37.2126, magnitude: 2.62, spectralClass: 'A', spectralType: 'A0p', constellation: 'Aur', constellationName: 'Auriga', distanceLy: 166 },
  { id: 'hassaleh', name: 'Hassaleh', raHours: 4.9499, decDeg: 33.1661, magnitude: 2.69, spectralClass: 'K', spectralType: 'K3II', constellation: 'Aur', constellationName: 'Auriga', distanceLy: 494 },

  // Leo
  { id: 'regulus', name: 'Regulus', raHours: 10.1395, decDeg: 11.9672, magnitude: 1.35, spectralClass: 'B', spectralType: 'B8IVn', constellation: 'Leo', constellationName: 'Leo', distanceLy: 79 },
  { id: 'denebola', name: 'Denebola', raHours: 11.8177, decDeg: 14.5721, magnitude: 2.14, spectralClass: 'A', spectralType: 'A3Va', constellation: 'Leo', constellationName: 'Leo', distanceLy: 36 },
  { id: 'algieba', name: 'Algieba', raHours: 10.3329, decDeg: 19.8415, magnitude: 2.08, spectralClass: 'K', spectralType: 'K1III', constellation: 'Leo', constellationName: 'Leo', distanceLy: 130 },
  { id: 'zosma', name: 'Zosma', raHours: 11.2351, decDeg: 20.5237, magnitude: 2.56, spectralClass: 'A', spectralType: 'A4V', constellation: 'Leo', constellationName: 'Leo', distanceLy: 58 },
  { id: 'chertan', name: 'Chertan', raHours: 11.2373, decDeg: 15.4296, magnitude: 3.34, spectralClass: 'A', spectralType: 'A2V', constellation: 'Leo', constellationName: 'Leo', distanceLy: 165 },
  { id: 'adhafera', name: 'Adhafera', raHours: 10.2782, decDeg: 23.4173, magnitude: 3.44, spectralClass: 'F', spectralType: 'F0III', constellation: 'Leo', constellationName: 'Leo', distanceLy: 274 },

  // Bootes & Virgo
  { id: 'arcturus', name: 'Arcturus', raHours: 14.261, decDeg: 19.1824, magnitude: -0.05, spectralClass: 'K', spectralType: 'K1.5III', constellation: 'Boo', constellationName: 'Boötes', distanceLy: 37 },
  { id: 'izar', name: 'Izar', raHours: 14.7498, decDeg: 27.0742, magnitude: 2.37, spectralClass: 'K', spectralType: 'K0II', constellation: 'Boo', constellationName: 'Boötes', distanceLy: 203 },
  { id: 'muphrid', name: 'Muphrid', raHours: 13.9114, decDeg: 18.3977, magnitude: 2.68, spectralClass: 'G', spectralType: 'G0IV', constellation: 'Boo', constellationName: 'Boötes', distanceLy: 37 },
  { id: 'spica', name: 'Spica', raHours: 13.4199, decDeg: -11.1613, magnitude: 0.97, spectralClass: 'B', spectralType: 'B1III', constellation: 'Vir', constellationName: 'Virgo', distanceLy: 250 },

  // Summer Triangle: Lyra, Cygnus, Aquila
  { id: 'vega', name: 'Vega', raHours: 18.6156, decDeg: 38.7837, magnitude: 0.03, spectralClass: 'A', spectralType: 'A0Va', constellation: 'Lyr', constellationName: 'Lyra', distanceLy: 25 },
  { id: 'sheliak', name: 'Sheliak', raHours: 18.8347, decDeg: 33.3627, magnitude: 3.52, spectralClass: 'B', spectralType: 'B7Ve', constellation: 'Lyr', constellationName: 'Lyra', distanceLy: 960 },
  { id: 'sulafat', name: 'Sulafat', raHours: 18.9824, decDeg: 32.6896, magnitude: 3.24, spectralClass: 'B', spectralType: 'B9III', constellation: 'Lyr', constellationName: 'Lyra', distanceLy: 620 },

  { id: 'deneb', name: 'Deneb', raHours: 20.6905, decDeg: 45.2803, magnitude: 1.25, spectralClass: 'A', spectralType: 'A2Ia', constellation: 'Cyg', constellationName: 'Cygnus', distanceLy: 2615 },
  { id: 'sadr', name: 'Sadr', raHours: 20.3705, decDeg: 40.2567, magnitude: 2.2, spectralClass: 'F', spectralType: 'F8Ib', constellation: 'Cyg', constellationName: 'Cygnus', distanceLy: 1800 },
  { id: 'gienah_cyg', name: 'Aljanah', raHours: 20.7702, decDeg: 33.9703, magnitude: 2.48, spectralClass: 'K', spectralType: 'K0III', constellation: 'Cyg', constellationName: 'Cygnus', distanceLy: 73 },
  { id: 'fawaris', name: 'Fawaris', raHours: 19.7496, decDeg: 45.1308, magnitude: 2.87, spectralClass: 'B', spectralType: 'B9.5III', constellation: 'Cyg', constellationName: 'Cygnus', distanceLy: 165 },
  { id: 'albireo', name: 'Albireo', raHours: 19.512, decDeg: 27.9597, magnitude: 3.08, spectralClass: 'K', spectralType: 'K3II', constellation: 'Cyg', constellationName: 'Cygnus', distanceLy: 430 },

  { id: 'altair', name: 'Altair', raHours: 19.8464, decDeg: 8.8683, magnitude: 0.76, spectralClass: 'A', spectralType: 'A7V', constellation: 'Aql', constellationName: 'Aquila', distanceLy: 16.7 },
  { id: 'tarazed', name: 'Tarazed', raHours: 19.771, decDeg: 10.6133, magnitude: 2.72, spectralClass: 'K', spectralType: 'K3II', constellation: 'Aql', constellationName: 'Aquila', distanceLy: 395 },
  { id: 'alshain', name: 'Alshain', raHours: 19.9219, decDeg: 6.4068, magnitude: 3.71, spectralClass: 'G', spectralType: 'G8IV', constellation: 'Aql', constellationName: 'Aquila', distanceLy: 45 },

  // Scorpius
  { id: 'antares', name: 'Antares', raHours: 16.4901, decDeg: -26.432, magnitude: 0.96, spectralClass: 'M', spectralType: 'M1.5Iab', constellation: 'Sco', constellationName: 'Scorpius', distanceLy: 550 },
  { id: 'shaula', name: 'Shaula', raHours: 17.5601, decDeg: -37.1038, magnitude: 1.63, spectralClass: 'B', spectralType: 'B2IV', constellation: 'Sco', constellationName: 'Scorpius', distanceLy: 570 },
  { id: 'sargas', name: 'Sargas', raHours: 17.622, decDeg: -42.9978, magnitude: 1.87, spectralClass: 'F', spectralType: 'F1II', constellation: 'Sco', constellationName: 'Scorpius', distanceLy: 300 },
  { id: 'dschubba', name: 'Dschubba', raHours: 16.0056, decDeg: -22.6217, magnitude: 2.32, spectralClass: 'B', spectralType: 'B0.3IV', constellation: 'Sco', constellationName: 'Scorpius', distanceLy: 444 },
  { id: 'graffias', name: 'Acrab', raHours: 16.0906, decDeg: -19.8055, magnitude: 2.62, spectralClass: 'B', spectralType: 'B1V', constellation: 'Sco', constellationName: 'Scorpius', distanceLy: 404 },
  { id: 'larawag', name: 'Larawag', raHours: 16.836, decDeg: -34.2932, magnitude: 2.29, spectralClass: 'K', spectralType: 'K1III', constellation: 'Sco', constellationName: 'Scorpius', distanceLy: 64 },

  // Southern Skies: Crux, Centaurus, Carina, Piscis Austrinus, Eridanus
  { id: 'acrux', name: 'Acrux', raHours: 12.4433, decDeg: -63.0991, magnitude: 0.77, spectralClass: 'B', spectralType: 'B0.5IV', constellation: 'Cru', constellationName: 'Crux', distanceLy: 320 },
  { id: 'mimosa', name: 'Mimosa', raHours: 12.7953, decDeg: -59.6888, magnitude: 1.25, spectralClass: 'B', spectralType: 'B0.5III', constellation: 'Cru', constellationName: 'Crux', distanceLy: 280 },
  { id: 'gacrux', name: 'Gacrux', raHours: 12.5194, decDeg: -57.1132, magnitude: 1.63, spectralClass: 'M', spectralType: 'M3.5III', constellation: 'Cru', constellationName: 'Crux', distanceLy: 89 },
  { id: 'imai', name: 'Imai', raHours: 12.2524, decDeg: -58.7489, magnitude: 2.8, spectralClass: 'B', spectralType: 'B2IV', constellation: 'Cru', constellationName: 'Crux', distanceLy: 345 },

  { id: 'alpha_cen', name: 'Rigil Kentaurus', raHours: 14.6601, decDeg: -60.834, magnitude: -0.27, spectralClass: 'G', spectralType: 'G2V', constellation: 'Cen', constellationName: 'Centaurus', distanceLy: 4.37 },
  { id: 'hadar', name: 'Hadar', raHours: 14.0637, decDeg: -60.373, magnitude: 0.61, spectralClass: 'B', spectralType: 'B1III', constellation: 'Cen', constellationName: 'Centaurus', distanceLy: 390 },
  { id: 'canopus', name: 'Canopus', raHours: 6.3992, decDeg: -52.6957, magnitude: -0.74, spectralClass: 'A', spectralType: 'A9II', constellation: 'Car', constellationName: 'Carina', distanceLy: 310 },
  { id: 'achernar', name: 'Achernar', raHours: 1.6286, decDeg: -57.2367, magnitude: 0.46, spectralClass: 'B', spectralType: 'B6Vep', constellation: 'Eri', constellationName: 'Eridanus', distanceLy: 139 },
  { id: 'fomalhaut', name: 'Fomalhaut', raHours: 22.9608, decDeg: -29.6222, magnitude: 1.16, spectralClass: 'A', spectralType: 'A3V', constellation: 'PsA', constellationName: 'Piscis Austrinus', distanceLy: 25 },
];

export const STAR_BY_ID: Record<string, Star> = Object.fromEntries(
  STARS.map((star) => [star.id, star])
);
