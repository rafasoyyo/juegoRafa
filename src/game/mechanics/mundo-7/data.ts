/** Altas del mundo 7: los datos de sus mecánicas. TypeScript puro (sin Phaser). */

import { hz, tone } from '../../audio/layers';
import { motionEnemy } from '../../enemies/motions/motions';
import type { Ambient } from '../../levels/ambients';
import type { AmbientDefs, EnemyLayouts, FeatureShapes, SfxRecipes, SvgAsset, TrackSources } from '../entry';
import { BRAZIER, FALCON, JERBOA, LOCUST, SCORPION, WATER_PEACOCK } from './enemies';
import { jets } from './jets';
import type { AMBIENT_IDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, SFX_NAMES, TRACK_IDS } from './kinds';
import { melody } from './melody';
import { sage } from './sage';

export { CHALLENGES } from './shapes';

/** Cuerdas del laúd, de grave a aguda: una por punta de la estrella. */
const LUTE = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6'] as const;
const lute = (index: number): number => hz(LUTE[Math.min(LUTE.length - 1, Math.max(0, Math.round(index)))]!);

/** Colocación y alcance de cada enemigo. */
export const ENEMIES: EnemyLayouts<(typeof ENEMY_KINDS)[number], EnemySpawn> = {
  jerboa: motionEnemy('jerboa', JERBOA),
  locust: motionEnemy('locust', LOCUST),
  scorpion: motionEnemy('scorpion', SCORPION),
  brazier: motionEnemy('brazier', BRAZIER),
  falcon: motionEnemy('falcon', FALCON),
  'water-peacock': motionEnemy('water-peacock', WATER_PEACOCK),
};

/** Lectura, reglas y salto de cada novedad de nivel. */
export const FEATURES: FeatureShapes<(typeof FEATURE_KINDS)[number]> = { surtidores: jets, melodia: melody, sabia: sage };

type Plants = readonly (readonly [name: string, every: number, scale: number])[];

/** Paisaje de este mundo: suelo claro y lo suyo entre las colinas (`plants`, sin el prefijo del mundo). `look` lleva lo que cambie de lo común. */
const place = <K extends (typeof AMBIENT_IDS)[number]>(
  id: K,
  sky: readonly [string, string, string],
  hillLight: number,
  hill: number,
  grass: number,
  grassDark: number,
  earth: number,
  { plants, ...look }: { plants: Plants } & Partial<Pick<Ambient, 'cloud' | 'decor'>>,
): Ambient & { id: K } => ({
  id,
  sky: [[0, sky[0]], [0.6, sky[1]], [1, sky[2]]],
  hillLight,
  hill,
  grass,
  grassDark,
  earth,
  cloud: { tint: 0xfff4e4, alpha: 0.75 },
  decor: 'plain',
  platform: 'slab',
  slab: { mid: 0xf0dfc4, dark: 0x2456a8 },
  ground: 'sand',
  plants: plants.map(([name, every, scale]) => ({ key: `arabes-${name}`, every, scale })),
  ...look,
});

export const AMBIENTS: AmbientDefs<(typeof AMBIENT_IDS)[number]> = {
  // Las dunas al amanecer, con una caravana a lo lejos.
  dunas: place('dunas', ['#7C93C8', '#F2B9A0', '#FBDDA6'], 0xeeb784, 0xdd9a68, 0xf2d6a2, 0xd0a066, 0xa8764a, { cloud: { tint: 0xffdcc8, alpha: 0.7 }, plants: [['camellos', 900, 0.8], ['palmera', 1250, 0.8]] }),
  // El oasis: palmeras y jaimas.
  oasis: place('oasis', ['#59AFCB', '#BFE3DC', '#F6ECC0'], 0xa4c68a, 0x6fa06c, 0xe9d8a4, 0xb9a064, 0x94754a, { plants: [['palmera', 260, 1], ['jaima', 880, 0.85]] }),
  // El camino de las caravanas, a mediodía.
  'camino-caravanas': place('camino-caravanas', ['#5BA6CE', '#DCE6D4', '#FBE7B4'], 0xe8c284, 0xd2a464, 0xf0d9a6, 0xc69c62, 0x9c724a, { plants: [['camellos', 620, 0.95], ['jaima', 1000, 0.8], ['fardo', 740, 0.7]] }),
  // Las murallas rojas de la ciudad.
  'murallas-rojas': place('murallas-rojas', ['#5F9BC4', '#F0CFAE', '#F8DDA8'], 0xd59a72, 0xb87452, 0xeccfa4, 0xbd8a5c, 0x8c5b40, { plants: [['muralla', 760, 0.95], ['palmera', 980, 0.9]] }),
  // El zoco, entre telas de colores.
  zoco: place('zoco', ['#6DB0CC', '#E6E4CC', '#FBE4B2'], 0xe6bf90, 0xd09c6a, 0xf0dcb2, 0xc59f6e, 0x94694a, { plants: [['puesto', 560, 0.85], ['telas', 820, 0.85], ['puesto-azul', 1180, 0.85]] }),
  // Las callejas de noche, con las ventanas encendidas.
  'callejas-noche': place('callejas-noche', ['#16214E', '#33407E', '#7A5F8C'], 0x3b4a86, 0x2a366c, 0xa99c9a, 0x6f6684, 0x45406a, { cloud: { tint: 0x9aa8dc, alpha: 0.22 }, plants: [['calleja', 620, 0.95], ['farol', 410, 0.8]] }),
  // La huerta, con sus norias.
  'huerta-norias': place('huerta-norias', ['#57AAC8', '#C2E2D0', '#EEF0C4'], 0x9cc488, 0x68a070, 0xe4dca8, 0xa8a464, 0x86744c, { plants: [['noria-alta', 760, 0.85], ['naranjo', 340, 0.9], ['cipres', 900, 0.8]] }),
  // El patio de los naranjos.
  'patio-naranjos': place('patio-naranjos', ['#62B2CE', '#D4E8D8', '#FAEFC4'], 0xcfd8a4, 0xa8b87c, 0xf4e6c6, 0xcbab7c, 0x9c7450, { plants: [['arcada-verde', 820, 0.95], ['naranjo', 300, 1]] }),
  // El taller, con el horno de los azulejos.
  'taller-azulejos': place('taller-azulejos', ['#6AA8CA', '#EAD9C0', '#F8DDB0'], 0xe2b492, 0xc88c68, 0xf0d8b6, 0xc08f66, 0x8f5b42, { plants: [['taller', 700, 0.9], ['horno', 560, 0.85], ['cipres', 1000, 0.8]] }),
  // El jardín de los surtidores.
  'jardin-surtidores': place('jardin-surtidores', ['#4FA8C8', '#BCE2DC', '#ECF2CC'], 0x8cc49c, 0x56987a, 0xf2e8cc, 0xbcae80, 0x8c7654, { plants: [['surtidor', 520, 0.85], ['cipres', 330, 0.95], ['arcada', 1150, 0.85]] }),
  // El observatorio, con las primeras estrellas.
  'observatorio-estrellas': place('observatorio-estrellas', ['#1B2A5E', '#54548E', '#D08A80'], 0x5c5c94, 0x424678, 0xd6b8a0, 0x957a84, 0x5f4e6a, { cloud: { tint: 0xc0a8d4, alpha: 0.3 }, plants: [['observatorio', 820, 0.95], ['cipres', 470, 0.85], ['farol', 690, 0.8]] }),
  // El patio de la cúpula, a última hora de la tarde.
  'patio-cupula': place('patio-cupula', ['#4C74B0', '#EDB894', '#FBDDA4'], 0xd8a884, 0xb9846a, 0xf6e6c8, 0xcca37a, 0x9a6a50, { cloud: { tint: 0xffd8c0, alpha: 0.75 }, plants: [['casa-sabios', 1150, 0.85], ['arcada', 860, 0.85], ['cipres', 520, 0.9]] }),
};

/** Tintineo de una moneda: dos notas muy juntas. */
const clink = (start: number, f: number, gain: number) => [tone(start, 0.16, 'triangle', f, gain, 0.005), tone(start + 0.035, 0.2, 'sine', f * 1.5, gain * 0.7, 0.005)];

export const SFX: SfxRecipes<(typeof SFX_NAMES)[number]> = {
  // Cuerda de laúd pulsada. `index`: de la más grave a la más aguda.
  'arabes-laud': ({ index = 0 }) => {
    const f = lute(index);
    return {
      layers: [
        tone(0, 0.55, 'triangle', [[0, f * 1.012], [0.05, f]], 0.34, 0.005),
        tone(0, 0.3, 'sine', f * 2, 0.12, 0.005),
        tone(0, 0.09, 'sawtooth', f, 0.07, 0.005),
        { kind: 'noise', start: 0, dur: 0.03, attack: 0.005, gain: 0.1, filterHz: 2400, q: 1.1 },
      ],
    };
  },
  // El agua sube por el caño o corre por la acequia.
  'arabes-agua': () => ({
    layers: [
      { kind: 'noise', start: 0, dur: 1, attack: 0.18, gain: 0.15, filterHz: 1500, q: 0.7 },
      ...[0.1, 0.32, 0.55].map((start, k) => tone(start, 0.1, 'sine' as const, [[0, 520 + k * 80], [0.08, 800 + k * 80]], 0.07, 0.01)),
    ],
  }),
  // El aviso del surtidor: burbujas cada vez más seguidas.
  'arabes-borboteo': () => ({
    layers: [0, 0.2, 0.37, 0.51, 0.62, 0.7].map((start, k) => tone(start, 0.1, 'sine' as const, [[0, 230 + k * 35], [0.08, 420 + k * 45]], 0.16, 0.01)),
  }),
  // Un azulejo que se hunde.
  'arabes-chapuzon': () => ({
    layers: [
      { kind: 'noise', start: 0, dur: 0.34, attack: 0.012, gain: 0.25, filterHz: 720, q: 0.7 },
      tone(0.18, 0.12, 'sine', [[0, 270], [0.1, 430]], 0.13, 0.01),
      tone(0.32, 0.12, 'sine', [[0, 330], [0.1, 540]], 0.1, 0.01),
    ],
  }),
  // Una moneda en la bandeja. `index`: cuántas van, cada una más aguda.
  'arabes-moneda': ({ index = 1 }) => ({ layers: clink(0, 1250 + Math.min(12, Math.max(0, index)) * 75, 0.24) }),
  // Las monedas vuelven, o la bandeja entera suena.
  'arabes-monedas': () => ({ layers: [0, 0.07, 0.13, 0.22, 0.29].flatMap((start, k) => clink(start, [1500, 1250, 1650, 1350, 1150][k]!, 0.15)) }),
  // Cascabel de camello. `index`: el camello que suena.
  'arabes-cascabel': ({ index = 0 }) => {
    const f = lute(5 + (Math.max(0, Math.round(index)) % 7));
    return {
      layers: [tone(0, 0.3, 'sine', f, 0.24, 0.005), tone(0, 0.18, 'sine', f * 2.76, 0.09, 0.005), { kind: 'noise', start: 0, dur: 0.08, attack: 0.005, gain: 0.07, filterHz: 3600, q: 1.4 }],
    };
  },
  // El brasero crepita antes de soltar chispas.
  'arabes-brasas': () => ({
    layers: [0, 0.11, 0.18, 0.31, 0.38, 0.52, 0.6].map((start, k) => ({ kind: 'noise' as const, start, dur: 0.05, attack: 0.005, gain: 0.14 + 0.015 * k, filterHz: 1900 + ((k * 7) % 5) * 380, q: 1.6 })),
  }),
  // El halcón avisa desde lo alto: dos gritos cortos que caen.
  'arabes-halcon': () => ({
    layers: [0, 0.24].map((start) => tone(start, 0.2, 'triangle' as const, [[0, 1550], [0.05, 1900], [0.18, 1350]], 0.16, 0.012)),
  }),
  // La máquina del pavo: cinco dientes de rueda y un toque de latón.
  'arabes-pavo': () => ({
    layers: [...[0, 0.16, 0.32, 0.48, 0.64].map((start, k) => tone(start, 0.05, 'triangle' as const, 480 + k * 70, 0.24, 0.005)), tone(0.84, 0.28, 'triangle', [[0, 780], [0.2, 620]], 0.16, 0.01)],
  }),
};

/** Partitura de cada melodía: bucle de compases de 4 pulsos en Do mayor pentatónico (`audio/score.ts`). */
export const TRACKS: TrackSources<(typeof TRACK_IDS)[number]> = {
  // Laúd del jardín: frases que giran sobre sí mismas, como una tracería, con el pulso de una caravana.
  'arabes-nivel': {
    bpm: 104,
    loop: true,
    lead: [
      'A4/.5 C5/.5 D5/.5 E5/.5 D5/.5 C5/.5 A4/1',
      'G4/.5 A4/.5 C5/.5 A4/.5 G4/1 E4/1',
      'A4/.5 C5/.5 D5/.5 E5/.5 G5/.5 E5/.5 D5/1',
      'E5/.5 D5/.5 C5/.5 D5/.5 A4/2',
      'E5/1 G5/.5 E5/.5 D5/.5 E5/.5 C5/1',
      'D5/.5 C5/.5 A4/.5 C5/.5 D5/1 -/1',
      'G5/.5 E5/.5 D5/.5 C5/.5 D5/.5 C5/.5 A4/.5 G4/.5',
      'A4/.5 C5/.5 G4/.5 A4/.5 C5/1 -/1',
    ].join(' '),
    bass: [
      'A2/1.5 E3/.5 A2/1 E3/1',
      'C3/1.5 G3/.5 C3/1 G2/1',
      'A2/1.5 E3/.5 G2/1 D3/1',
      'A2/1.5 E3/.5 A2/2',
      'C3/1.5 G3/.5 C3/1 G3/1',
      'D3/1.5 A2/.5 D3/1 A2/1',
      'C3/1.5 G3/.5 A2/1 E3/1',
      'G2/1.5 G3/.5 C3/2',
    ].join(' '),
    drums: { kick: [0, 1.5, 2], hat: [1, 2.5, 3, 3.5] },
  },
};

/** Dibujos de `public/assets/svg/` que solo usa este mundo, con el tamaño en que se cargan. */
export const SVGS: readonly SvgAsset[] = [
  { file: 'arabes-sabia', width: 225, height: 426 },
  { file: 'arabes-mercader', width: 225, height: 432 },
  { file: 'arabes-guia', width: 225, height: 426 },
  { file: 'arabes-camello', width: 378, height: 318 },
  { file: 'arabes-camello-madera', width: 390, height: 348 },
  { file: 'arabes-camellos', width: 420, height: 150, drop: 'notes' },
  { file: 'arabes-escorpion', width: 206, height: 120 },
  { file: 'arabes-brasero', width: 124, height: 156 },
  { file: 'arabes-ascuas', width: 124, height: 156 },
  { file: 'arabes-halcon', width: 190, height: 138 },
  { file: 'arabes-jerbo', width: 240, height: 170 },
  { file: 'arabes-langosta', width: 240, height: 170 },
  { file: 'arabes-langosta-alas', width: 240, height: 170 },
  { file: 'arabes-pavo', width: 240, height: 170 },
  { file: 'arabes-pavo-abanico', width: 240, height: 170 },
  { file: 'arabes-palmera', width: 186, height: 333, drop: 'dates' },
  { file: 'arabes-naranjo', width: 130, height: 208, drop: 'petals' },
  { file: 'arabes-cipres', width: 78, height: 258, drop: 'green-leaves' },
  { file: 'arabes-noria', width: 230, height: 230 },
  { file: 'arabes-noria-alta', width: 300, height: 290, drop: 'water' },
  { file: 'arabes-farol', width: 138, height: 171, drop: 'sparks' },
  { file: 'arabes-cesta', width: 200, height: 140 },
  { file: 'arabes-saco', width: 150, height: 175 },
  { file: 'arabes-jarra', width: 150, height: 200 },
  { file: 'arabes-datil', width: 60, height: 40 },
  { file: 'arabes-naranja', width: 90, height: 90 },
  { file: 'arabes-caballo', width: 160, height: 220 },
  { file: 'arabes-caballo-barro', width: 160, height: 220 },
  { file: 'arabes-jaima', width: 260, height: 170, drop: 'notes' },
  { file: 'arabes-muralla', width: 360, height: 260, drop: 'pebbles' },
  { file: 'arabes-puesto', width: 300, height: 230, drop: 'dates' },
  { file: 'arabes-puesto-azul', width: 300, height: 230, drop: 'sparks' },
  { file: 'arabes-calleja', width: 330, height: 280, drop: 'sparks' },
  { file: 'arabes-arcada', width: 380, height: 250, drop: 'petals' },
  { file: 'arabes-arcada-verde', width: 380, height: 250, drop: 'petals' },
  { file: 'arabes-taller', width: 320, height: 250, drop: 'pebbles' },
  { file: 'arabes-horno', width: 200, height: 190, drop: 'sparks' },
  { file: 'arabes-surtidor', width: 240, height: 220, drop: 'water' },
  { file: 'arabes-observatorio', width: 260, height: 330, drop: 'sparks' },
  { file: 'arabes-casa-sabios', width: 440, height: 330, drop: 'notes' },
  { file: 'arabes-telas', width: 300, height: 170, drop: 'petals' },
  { file: 'arabes-fardo', width: 150, height: 110, drop: 'pebbles' },
  { file: 'arabes-estrella8', width: 160, height: 160 },
  // La medalla del castillo, pequeña y grande, y el icono del selector se ven también desde otros mundos.
  { file: 'arabes-medalla', width: 48, height: 60, common: true },
  { key: 'arabes-medalla-l', file: 'arabes-medalla', width: 200, height: 250, common: true },
  { file: 'arabes-icono', width: 192, common: true },
];
