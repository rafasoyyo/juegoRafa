/** Altas del mundo 9: los datos de sus mecánicas. TypeScript puro (sin Phaser). */

import { hz, tone } from '../../audio/layers';
import { motionEnemy } from '../../enemies/motions/motions';
import type { Ambient } from '../../levels/ambients';
import type { AmbientDefs, EnemyLayouts, FeatureShapes, SfxRecipes, SvgAsset, TrackSources } from '../entry';
import { DRAWINGS } from './drawings';
import { AIR_SCREW, CLOCK_LION, LIZARD, PAINT_POT, PIGEON, ROOF_CAT } from './enemies';
import type { AMBIENT_IDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, SFX_NAMES, TRACK_IDS } from './kinds';
import { painter } from './painter';
import { sketches } from './sketches';
import { wings } from './wings';

export { CHALLENGES } from './shapes';

/** Colocación y alcance de cada enemigo. */
export const ENEMIES: EnemyLayouts<(typeof ENEMY_KINDS)[number], EnemySpawn> = {
  lizard: motionEnemy('lizard', LIZARD),
  'air-screw': motionEnemy('air-screw', AIR_SCREW),
  pigeon: motionEnemy('pigeon', PIGEON),
  'paint-pot': motionEnemy('paint-pot', PAINT_POT),
  'clock-lion': motionEnemy('clock-lion', CLOCK_LION),
  'roof-cat': motionEnemy('roof-cat', ROOF_CAT),
};

/** Lectura, reglas y salto de cada novedad de nivel. */
export const FEATURES: FeatureShapes<(typeof FEATURE_KINDS)[number]> = { alas: wings, bocetos: sketches, pintor: painter };

type Plants = readonly (readonly [name: string, every: number, scale: number])[];

/**
 * Paisaje de este mundo: campo o empedrado bajo los pies y lo suyo entre las colinas (`plants`, sin el prefijo del
 * mundo). `look` lleva lo que cambie de lo común.
 */
const realm = <K extends (typeof AMBIENT_IDS)[number]>(
  id: K,
  sky: readonly [string, string, string],
  hillLight: number,
  hill: number,
  grass: number,
  grassDark: number,
  earth: number,
  { plants, ...look }: { plants: Plants } & Partial<Pick<Ambient, 'cloud' | 'decor' | 'ground'>>,
): Ambient & { id: K } => ({
  id,
  sky: [[0, sky[0]], [0.6, sky[1]], [1, sky[2]]],
  hillLight,
  hill,
  grass,
  grassDark,
  earth,
  cloud: { tint: 0xfff4dc, alpha: 0.85 },
  decor: 'plain',
  ground: 'grass',
  platform: 'slab',
  slab: { mid: 0xb4583c, dark: 0x7f3d2b },
  plants: plants.map(([name, every, scale]) => ({ key: `renacimiento-${name}`, every, scale })),
  ...look,
});

export const AMBIENTS: AmbientDefs<(typeof AMBIENT_IDS)[number]> = {
  // Las colinas de cipreses, por la mañana.
  'colinas-cipreses': realm('colinas-cipreses', ['#7FB7D6', '#D6E6DC', '#FBE8BE'], 0xb9c98f, 0x93ad70, 0x8fae5a, 0x6a8a42, 0x9a7248, { plants: [['cipres', 210, 0.85], ['villa', 820, 0.72], ['olivo', 560, 0.55]] }),
  // El camino de carros, entre trigales.
  'camino-carros': realm('camino-carros', ['#86BBD2', '#E6E6CC', '#FBE2A8'], 0xdcc47c, 0xc2a558, 0xb9a550, 0x8f7c38, 0x9a7248, { plants: [['trigo', 380, 0.85], ['carro', 690, 0.72], ['pino', 540, 0.8]] }),
  // La puerta de la ciudad, con sus pinos.
  'puerta-ciudad': realm('puerta-ciudad', ['#7DB3CE', '#DDE4D4', '#F8E2B8'], 0xc9b98c, 0xaa9a70, 0xb0a468, 0x867b48, 0x94704c, { plants: [['puerta', 860, 0.9], ['pino', 430, 0.85], ['cipres', 330, 0.75]] }),
  // El mercado de colores y telas.
  'mercado-colores': realm('mercado-colores', ['#7FB7D6', '#F0E6CC', '#FBDCA4'], 0xd9b98a, 0xc19c6c, 0xd2b184, 0xa88858, 0x8f7454, { ground: 'sand', plants: [['puesto-pinturas', 520, 0.72], ['telas', 640, 0.72], ['puesto-fruta', 830, 0.72]] }),
  // La calle de los talleres.
  talleres: realm('talleres', ['#8DBACB', '#EBDDBF', '#F6CF98'], 0xcfa67c, 0xb58a60, 0xc8a680, 0x9c7c58, 0x80654a, { ground: 'sand', plants: [['taller', 560, 0.82], ['casa', 700, 0.85], ['caballete', 410, 0.6]] }),
  // El canal, con barcas y reflejos.
  canal: realm('canal', ['#78B4C8', '#CFE6DF', '#F3EBCB'], 0x93c3c4, 0x6ca6ac, 0xcbb58c, 0x9c865e, 0x7f6a50, { ground: 'sand', plants: [['barca', 520, 0.75], ['casa-roja', 610, 0.8], ['farol', 370, 0.8]] }),
  // El puente de las casas, de noche y con las ventanas encendidas.
  'puente-casas': realm('puente-casas', ['#171A36', '#2C3059', '#4B4674'], 0x3b3f66, 0x2c3052, 0x6b6484, 0x4c4766, 0x3a3650, { ground: 'sand', cloud: { tint: 0xa9a6d6, alpha: 0.25 }, plants: [['puente', 760, 0.85], ['casas-noche', 590, 0.8], ['farol', 340, 0.85]] }),
  // El jardín de setos y fuentes.
  'jardin-setos': realm('jardin-setos', ['#7FBBD0', '#D9EBD6', '#F6EFC8'], 0xa6c693, 0x7fa772, 0x7fb063, 0x578544, 0x86684a, { plants: [['seto', 430, 0.85], ['fuente', 720, 0.75], ['cipres', 290, 0.8]] }),
  // La plaza de las estatuas.
  'plaza-estatuas': realm('plaza-estatuas', ['#82B6D2', '#EAE6D2', '#F9DEB0'], 0xdcc7a0, 0xc0a87c, 0xdcc9a2, 0xb19d74, 0x94805e, { ground: 'sand', plants: [['estatua', 410, 0.72], ['arcada', 640, 0.85], ['fuente', 980, 0.75]] }),
  // Los tejados, con sus palomares.
  tejados: realm('tejados', ['#6FA9CB', '#F1DDBB', '#F6B98A'], 0xc97a52, 0xa85c3c, 0xb85c3c, 0x84402a, 0x7c4a34, { ground: 'sand', cloud: { tint: 0xffe6cc, alpha: 0.85 }, plants: [['tejado', 430, 0.85], ['palomar', 560, 0.85], ['cupula', 1180, 0.7]] }),
  // Los andamios de la cúpula en obras.
  andamios: realm('andamios', ['#7DB3CE', '#E3E3D0', '#F6D8A4'], 0xcdb68a, 0xae966a, 0xc2a26c, 0x947648, 0x7f6446, { ground: 'sand', plants: [['andamio', 540, 0.85], ['grua', 720, 0.82], ['arcada', 960, 0.75]] }),
  // La cúpula, al atardecer.
  cupula: realm('cupula', ['#5A4A7C', '#D9766A', '#FBC47C'], 0x9c6f78, 0x7d5766, 0xc79a70, 0x97704e, 0x6e5044, { ground: 'sand', cloud: { tint: 0xffcfae, alpha: 0.75 }, plants: [['cupula', 620, 0.85], ['casa-roja', 480, 0.75], ['cipres', 350, 0.8]] }),
};

/** Notas de las campanas, de grave a agudo: lo que se cuenta sube. */
const BELL_NOTES = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6', 'A6'];
const bell = (index: number): number => hz(BELL_NOTES[Math.min(BELL_NOTES.length - 1, Math.max(0, Math.round(index)))]!);
const puff = (start: number, dur: number, gain: number, filterHz: number, q = 0.8, attack = 0.04) => ({ kind: 'noise' as const, start, dur, attack, gain, filterHz, q });

export const SFX: SfxRecipes<(typeof SFX_NAMES)[number]> = {
  // Dos pasadas de pincel sobre el lienzo.
  'renacimiento-pincel': () => ({ layers: [puff(0, 0.16, 0.16, 2400), puff(0.15, 0.2, 0.13, 3100)] }),
  // Pintura espesa que cae del bote.
  'renacimiento-verter': () => ({ layers: [0, 0.1, 0.2, 0.29].map((start, k) => tone(start, 0.14, 'sine' as const, [[0, 300 + k * 50], [0.12, 170 + k * 35]], 0.2, 0.012)) }),
  // Campana pequeña de torre. `index`: lo que se cuenta (0, 1, 2…), cada vez más aguda.
  'renacimiento-campana': ({ index = 0 }) => {
    const f = bell(index);
    return { layers: [tone(0, 0.9, 'sine', f, 0.26, 0.006), tone(0, 0.5, 'sine', f * 2.4, 0.08, 0.006), tone(0, 0.25, 'sine', f * 3.9, 0.04, 0.006)] };
  },
  // Madera que cruje y encaja.
  'renacimiento-madera': () => ({ layers: [tone(0, 0.3, 'triangle', [[0, 150], [0.12, 190], [0.28, 130]], 0.16, 0.03), tone(0.3, 0.1, 'triangle', [[0, 260], [0.08, 120]], 0.3, 0.006)] }),
  // La tela de las alas se abre y coge aire.
  'renacimiento-lona': () => ({ layers: [puff(0, 0.1, 0.26, 700, 0.9, 0.01), puff(0.08, 0.42, 0.14, 1100, 0.6, 0.12)] }),
  // La llave de la cuerda: cinco dientes.
  'renacimiento-cuerda': () => ({ layers: [0, 0.09, 0.18, 0.27, 0.36].map((start, k) => tone(start, 0.045, 'square' as const, 900 + k * 70, 0.05, 0.006)) }),
  // Hojas de papel al vuelo.
  'renacimiento-papel': () => ({ layers: [puff(0, 0.07, 0.13, 3400, 1.1, 0.008), puff(0.07, 0.06, 0.1, 3900, 1.1, 0.008), puff(0.15, 0.09, 0.09, 3700, 1.1, 0.008)] }),
  // La hélice arranca: golpes de aire cada vez más seguidos.
  'renacimiento-helice': () => ({ layers: [0, 0.16, 0.29, 0.39, 0.47, 0.54, 0.6, 0.66].map((start) => puff(start, 0.07, 0.15, 480, 1.2, 0.015)) }),
  // Burbujas que avisan.
  'renacimiento-burbuja': () => ({ layers: [0, 0.13, 0.27].map((start, k) => tone(start, 0.1, 'sine' as const, [[0, 210 + k * 40], [0.08, 420 + k * 70]], 0.15, 0.01)) }),
  // Un lienzo que se hunde en el patio.
  'renacimiento-chapuzon': () => ({ layers: [puff(0, 0.34, 0.24, 560, 0.7, 0.012), tone(0.2, 0.13, 'sine', [[0, 220], [0.11, 360]], 0.13, 0.01)] }),
};

/** Partitura de cada melodía: bucle de compases de 4 pulsos en Do mayor pentatónico (`audio/score.ts`). */
export const TRACKS: TrackSources<(typeof TRACK_IDS)[number]> = {
  // Paso de danza cortesana: una frase que sube como por una escalera y otra que contesta bajando, a paso tranquilo.
  'renacimiento-nivel': {
    bpm: 108,
    loop: true,
    lead: [
      'G4/1 A4/.5 C5/.5 D5/1 E5/1',
      'G5/1.5 E5/.5 D5/1 C5/1',
      'A4/1 C5/.5 D5/.5 E5/1 D5/1',
      'C5/.5 D5/.5 A4/1 G4/1.5 -/.5',
      'E5/1 E5/.5 G5/.5 A5/1 G5/1',
      'C6/1.5 A5/.5 G5/1 E5/1',
      'D5/.5 E5/.5 G5/.5 E5/.5 D5/1 A4/1',
      'D5/1 E5/.5 D5/.5 C5/1.5 -/.5',
    ].join(' '),
    bass: [
      'C3/2 G2/1 C3/1',
      'C3/2 G2/2',
      'A2/2 E3/1 A2/1',
      'D3/1 A2/1 G2/2',
      'C3/2 E3/1 C3/1',
      'A2/2 C3/2',
      'D3/2 G2/1 A2/1',
      'G2/2 C3/2',
    ].join(' '),
    drums: { kick: [0, 2], hat: [1, 2.5, 3] },
  },
};

/** Dibujos de `public/assets/svg/` que solo usa este mundo, con el tamaño en que se cargan. */
export const SVGS: readonly SvgAsset[] = [
  ...DRAWINGS,
  // La medalla del castillo, pequeña y grande, y el icono del selector se ven también desde otros mundos.
  { file: 'renacimiento-medalla', width: 48, height: 60, common: true },
  { key: 'renacimiento-medalla-l', file: 'renacimiento-medalla', width: 200, height: 250, common: true },
  { file: 'renacimiento-icono', width: 192, common: true },
];
