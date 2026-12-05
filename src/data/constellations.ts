import type { Constellation } from '../astronomy/types';

export const CONSTELLATIONS: Constellation[] = [
  {
    code: 'UMi',
    name: 'Ursa Minor',
    lines: [
      ['polaris', 'yildun'],
      ['yildun', 'urodelus'],
      ['urodelus', 'ahfa_al_farkadain'],
      ['ahfa_al_farkadain', 'kochab'],
      ['kochab', 'pherkad'],
      ['pherkad', 'ahfa_al_farkadain'],
    ],
  },
  {
    code: 'UMa',
    name: 'Ursa Major',
    lines: [
      ['dubhe', 'merak'],
      ['merak', 'phecda'],
      ['phecda', 'megrez'],
      ['megrez', 'dubhe'],
      ['megrez', 'alioth'],
      ['alioth', 'mizar'],
      ['mizar', 'alkaid'],
    ],
  },
  {
    code: 'Cas',
    name: 'Cassiopeia',
    lines: [
      ['caph', 'schedar'],
      ['schedar', 'gamma_cas'],
      ['gamma_cas', 'ruchbah'],
      ['ruchbah', 'segin'],
    ],
  },
  {
    code: 'Ori',
    name: 'Orion',
    lines: [
      ['meissa', 'betelgeuse'],
      ['meissa', 'bellatrix'],
      ['betelgeuse', 'bellatrix'],
      ['betelgeuse', 'alnitak'],
      ['bellatrix', 'mintaka'],
      ['mintaka', 'alnilam'],
      ['alnilam', 'alnitak'],
      ['mintaka', 'rigel'],
      ['alnitak', 'saiph'],
      ['rigel', 'saiph'],
    ],
  },
  {
    code: 'CMa',
    name: 'Canis Major',
    lines: [
      ['sirius', 'mirzam'],
      ['sirius', 'wezen'],
      ['wezen', 'adhara'],
      ['wezen', 'aludra'],
    ],
  },
  {
    code: 'CMi',
    name: 'Canis Minor',
    lines: [['procyon', 'gomeisa']],
  },
  {
    code: 'Gem',
    name: 'Gemini',
    lines: [
      ['castor', 'pollux'],
      ['castor', 'mebsuta'],
      ['pollux', 'wasat'],
      ['wasat', 'alhena'],
    ],
  },
  {
    code: 'Tau',
    name: 'Taurus',
    lines: [
      ['elnath', 'ain'],
      ['ain', 'aldebaran'],
      ['aldebaran', 'tianguan'],
      ['ain', 'alcyone'],
    ],
  },
  {
    code: 'Aur',
    name: 'Auriga',
    lines: [
      ['capella', 'menkalinan'],
      ['menkalinan', 'mahasim'],
      ['mahasim', 'elnath'],
      ['elnath', 'hassaleh'],
      ['hassaleh', 'capella'],
    ],
  },
  {
    code: 'Leo',
    name: 'Leo',
    lines: [
      ['adhafera', 'algieba'],
      ['algieba', 'regulus'],
      ['regulus', 'chertan'],
      ['chertan', 'denebola'],
      ['denebola', 'zosma'],
      ['zosma', 'algieba'],
      ['zosma', 'chertan'],
    ],
  },
  {
    code: 'Boo',
    name: 'Boötes',
    lines: [
      ['arcturus', 'muphrid'],
      ['arcturus', 'izar'],
    ],
  },
  {
    code: 'Lyr',
    name: 'Lyra',
    lines: [
      ['vega', 'sheliak'],
      ['sheliak', 'sulafat'],
      ['sulafat', 'vega'],
    ],
  },
  {
    code: 'Cyg',
    name: 'Cygnus',
    lines: [
      ['deneb', 'sadr'],
      ['sadr', 'albireo'],
      ['fawaris', 'sadr'],
      ['sadr', 'gienah_cyg'],
    ],
  },
  {
    code: 'Aql',
    name: 'Aquila',
    lines: [
      ['tarazed', 'altair'],
      ['altair', 'alshain'],
    ],
  },
  {
    code: 'Sco',
    name: 'Scorpius',
    lines: [
      ['graffias', 'dschubba'],
      ['dschubba', 'antares'],
      ['antares', 'larawag'],
      ['larawag', 'sargas'],
      ['sargas', 'shaula'],
    ],
  },
  {
    code: 'Cru',
    name: 'Crux',
    lines: [
      ['gacrux', 'acrux'],
      ['imai', 'mimosa'],
    ],
  },
  {
    code: 'Cen',
    name: 'Centaurus',
    lines: [['alpha_cen', 'hadar']],
  },
];
