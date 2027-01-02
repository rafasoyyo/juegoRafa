/** Altas del mundo 8: los datos de sus mecánicas. TypeScript puro (sin Phaser). */

import type { Ambient } from '../../levels/ambients';
import { hz, tone } from '../../audio/layers';
import { motionEnemy } from '../../enemies/motions/motions';
import type { AmbientDefs, EnemyLayouts, FeatureShapes, SfxRecipes, SvgAsset, TrackSources } from '../entry';
import type { AMBIENT_IDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, SFX_NAMES, TRACK_IDS } from './kinds';
import { DRAGON_KITE, DRAGONFLY, DUMMY, HAY_BALE, RAM, WALKING_ARMOR } from './enemies';
import { horse } from './horse';
import { squire } from './squire';

export { CHALLENGES } from './shapes';

/** Notas del laúd, de grave a agudo: lo que se cuenta sube. */
const LUTE_NOTES = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6'];
/** Notas de las anillas ensartadas: una escala larga que no se repite. */
const RING_NOTES = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6'];
const note = (list: readonly string[], index: number): number => hz(list[Math.min(list.length - 1, Math.max(0, Math.round(index)))]!);

/** Colocación y alcance de cada enemigo. */
export const ENEMIES: EnemyLayouts<(typeof ENEMY_KINDS)[number], EnemySpawn> = {
  ram: motionEnemy('ram', RAM),
  dragonfly: motionEnemy('dragonfly', DRAGONFLY),
  dummy: motionEnemy('dummy', DUMMY),
  'hay-bale': motionEnemy('hay-bale', HAY_BALE),
  'dragon-kite': motionEnemy('dragon-kite', DRAGON_KITE),
  'walking-armor': motionEnemy('walking-armor', WALKING_ARMOR),
};

/** Lectura, reglas y salto de cada novedad de nivel. */
export const FEATURES: FeatureShapes<(typeof FEATURE_KINDS)[number]> = { caballo: horse, escudero: squire };

type Plants = readonly (readonly [name: string, every: number, scale: number])[];

/**
 * Paisaje de este mundo: prado verde o patio de piedra bajo los pies y lo suyo entre las colinas (`plants`, sin el
 * prefijo del mundo). `look` lleva lo que cambie de lo común.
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
  cloud: { tint: 0xffffff, alpha: 0.8 },
  decor: 'plain',
  ground: 'grass',
  platform: 'slab',
  slab: { mid: 0xa8743f, dark: 0x6b4526 },
  plants: plants.map(([name, every, scale]) => ({ key: `caballeros-${name}`, every, scale })),
  ...look,
});

export const AMBIENTS: AmbientDefs<(typeof AMBIENT_IDS)[number]> = {
  // La aldea por la mañana.
  'aldea-medieval': realm('aldea-medieval', ['#7FB4CF', '#CFE3DC', '#F6E3B8'], 0xa7c7b2, 0x7fa886, 0x6fa050, 0x4f7f3e, 0x8a6a4a, { plants: [['casa', 520, 0.72], ['casa-teja', 830, 0.66], ['roble', 640, 0.7]] }),
  // El molino de viento en su loma.
  'molino-viento': realm('molino-viento', ['#6FA9CB', '#DDECE2', '#F3ECC8'], 0xbccf9c, 0x95b276, 0x7dab55, 0x587f3c, 0x8a6a4a, { plants: [['molino', 620, 0.9], ['paca', 430, 0.5], ['roble', 900, 0.65]] }),
  // El prado del torneo, con sus tiendas.
  'prado-torneo': realm('prado-torneo', ['#6FA9CB', '#DDECE2', '#F7EFD0'], 0xa7c7b2, 0x86b07e, 0x77ab58, 0x52833f, 0x8a6a4a, { plants: [['tienda', 520, 0.75], ['tienda-verde', 760, 0.7], ['banderola', 340, 0.75]] }),
  // El bosque de robles.
  'bosque-robles': realm('bosque-robles', ['#6C9FA6', '#BFD8BE', '#E3E7BC'], 0x7fa886, 0x5c8a5e, 0x5c8a48, 0x3f6a36, 0x6e553c, { plants: [['roble', 260, 0.95], ['pino', 410, 0.95]] }),
  // El río y su puente de piedra.
  'puente-piedra': realm('puente-piedra', ['#6FA9CB', '#CFE6E6', '#EEF0D2'], 0x9fc8c4, 0x76a8a4, 0x74a557, 0x4f803f, 0x84694c, { plants: [['puente', 640, 0.9], ['pino', 520, 0.8], ['roble', 930, 0.7]] }),
  // La posada, de noche, con las ventanas encendidas.
  'posada-noche': realm('posada-noche', ['#141C33', '#263357', '#3D4A70'], 0x31456a, 0x263a55, 0x3d5b4a, 0x2b4538, 0x3e352f, { cloud: { tint: 0x9db0d8, alpha: 0.25 }, plants: [['posada', 820, 0.8], ['pino', 300, 0.9]] }),
  // Los viñedos, en otoño.
  vinedos: realm('vinedos', ['#8DB0BE', '#E9DDBE', '#F5D9A6'], 0xcdb877, 0xb39a58, 0xa8a04b, 0x857c36, 0x7f5f41, { cloud: { tint: 0xfff0d8, alpha: 0.8 }, plants: [['vides', 350, 0.95], ['roble-otono', 620, 0.75], ['casa-teja', 1150, 0.6]] }),
  // Las ruinas, con niebla clara.
  'ruinas-niebla': realm('ruinas-niebla', ['#A9BBBE', '#CDD6CF', '#E6E8DD'], 0xb4c2b8, 0x97aa9d, 0x8ba083, 0x6e8469, 0x77705f, { cloud: { tint: 0xffffff, alpha: 0.95 }, plants: [['ruina', 560, 0.9], ['roble-niebla', 380, 0.85]] }),
  // El taller, con las telas tendidas.
  'taller-estandartes': realm('taller-estandartes', ['#7FB4CF', '#E4E6D4', '#F8E6C0'], 0xc9bd92, 0xaa9f74, 0xb9a980, 0x8f8160, 0x7d6449, { ground: 'sand', plants: [['telas', 480, 0.85], ['carretes', 380, 0.7], ['casa', 1000, 0.7]] }),
  // Las cocinas, a la luz del hogar.
  cocinas: realm('cocinas', ['#8C6A50', '#B98F66', '#E0BC88'], 0x9a7d60, 0x84694f, 0xb59a80, 0x8f775f, 0x5d564e, { ground: 'sand', cloud: { tint: 0xe8d8c0, alpha: 0 }, plants: [['hogar', 620, 0.95], ['cazuelas', 440, 0.85]] }),
  // Lo alto de la muralla.
  muralla: realm('muralla', ['#6FA9CB', '#D5E8E8', '#F3EFD4'], 0x8fb89c, 0x6f9f7c, 0xa9a69c, 0x84827b, 0x6f6c65, { ground: 'sand', plants: [['almenas', 420, 0.9], ['torre', 760, 0.9], ['banderola', 530, 0.7]] }),
  // El patio de armas, al atardecer.
  'patio-armas': realm('patio-armas', ['#4D4B77', '#C9736A', '#F7C27C'], 0x8d6f7c, 0x735a6a, 0xb5aa98, 0x8c8172, 0x6b6058, { ground: 'sand', cloud: { tint: 0xffd2b4, alpha: 0.7 }, plants: [['torre-tejado', 560, 0.9], ['almenas', 700, 0.8], ['banderola', 400, 0.75]] }),
};

/** Nota pulsada: ataque corto y un armónico. */
const pluck = (start: number, f: number, gain = 0.3) => [tone(start, 0.5, 'triangle', f, gain, 0.005), tone(start, 0.22, 'sine', f * 2, gain * 0.35, 0.005)];

export const SFX: SfxRecipes<(typeof SFX_NAMES)[number]> = {
  // Cascos al galope: tres golpes de madera.
  'caballeros-casco': () => ({
    layers: [0, 0.07, 0.15].map((start, k) => tone(start, 0.06, 'triangle' as const, [[0, 300 - k * 40], [0.05, 150]], 0.2, 0.005)),
  }),
  // Relincho corto, que tiembla al bajar.
  'caballeros-relincho': () => ({
    layers: [tone(0, 0.55, 'triangle', [[0, 620], [0.08, 980], [0.16, 820], [0.24, 920], [0.32, 720], [0.4, 780], [0.52, 430]], 0.2, 0.03)],
  }),
  // Trompeta de torneo: tres notas.
  'caballeros-trompeta': () => ({
    layers: [['G4', 0, 0.13], ['C5', 0.14, 0.13], ['E5', 0.28, 0.42]].flatMap(([n, start, dur]) => [
      tone(start as number, dur as number, 'triangle' as const, hz(n as string), 0.32, 0.015),
      tone(start as number, dur as number, 'sine' as const, hz(n as string) * 3, 0.05, 0.02),
    ]),
  }),
  // Laúd. `index`: lo que se cuenta (0, 1, 2…), cada vez más agudo.
  'caballeros-laud': ({ index = 0 }) => ({ layers: pluck(0, note(LUTE_NOTES, index)) }),
  // Un eslabón que se engancha.
  'caballeros-cadena': ({ index = 0 }) => ({
    layers: [tone(0, 0.09, 'triangle', 1180 + (Math.max(0, Math.round(index)) % 6) * 90, 0.16, 0.005), { kind: 'noise', start: 0, dur: 0.06, attack: 0.005, gain: 0.14, filterHz: 3400, q: 1.4 }],
  }),
  // Anilla ensartada. `index`: las que lleva ya.
  'caballeros-anilla': ({ index = 0 }) => {
    const f = note(RING_NOTES, index);
    return { layers: [tone(0, 0.55, 'sine', f, 0.32, 0.005), tone(0, 0.3, 'sine', f * 2.02, 0.1, 0.005)] };
  },
  // Tela al viento.
  'caballeros-tela': () => ({
    layers: [0, 0.16, 0.34].map((start, k) => ({ kind: 'noise' as const, start, dur: 0.2, attack: 0.06, gain: 0.2 - k * 0.04, filterHz: 900 + k * 260, q: 0.8 })),
  }),
  // Paso de lata.
  'caballeros-lata': () => ({
    layers: [tone(0, 0.1, 'triangle', [[0, 720], [0.08, 520]], 0.09, 0.005), { kind: 'noise', start: 0, dur: 0.05, attack: 0.005, gain: 0.08, filterHz: 2600, q: 1.6 }],
  }),
  // Una casilla que se hunde en el foso.
  'caballeros-chapuzon': () => ({
    layers: [
      { kind: 'noise', start: 0, dur: 0.35, gain: 0.26, attack: 0.012, filterHz: 620, q: 0.7 },
      tone(0.2, 0.12, 'sine', [[0, 240], [0.1, 390]], 0.14, 0.01),
      tone(0.34, 0.12, 'sine', [[0, 300], [0.1, 480]], 0.1, 0.01),
    ],
  }),
};

/** Partitura de cada melodía: bucle de compases de 4 pulsos en Do mayor pentatónico (`audio/score.ts`). */
export const TRACKS: TrackSources<(typeof TRACK_IDS)[number]> = {
  // Danza de torneo: el laúd salta de tres en tres, como al trote, sobre un bordón.
  'caballeros-nivel': {
    bpm: 126,
    loop: true,
    lead: [
      'C5/.5 C5/.5 D5/.5 E5/1 D5/.5 C5/1',
      'E5/.5 E5/.5 G5/.5 A5/1 G5/.5 E5/1',
      'D5/.5 D5/.5 E5/.5 D5/1 C5/.5 A4/1',
      'C5/1 A4/.5 G4/1.5 -/1',
      'G5/.5 G5/.5 A5/.5 G5/1 E5/.5 D5/1',
      'E5/.5 E5/.5 D5/.5 C5/1 D5/.5 E5/1',
      'A4/.5 C5/.5 D5/.5 E5/1 D5/.5 C5/1',
      'D5/.5 C5/.5 A4/.5 C5/1.5 -/1',
    ].join(' '),
    bass: [
      'C3/1.5 G3/.5 C3/2',
      'C3/1.5 G3/.5 A2/2',
      'G2/1.5 D3/.5 A2/2',
      'C3/1.5 G2/.5 C3/2',
      'C3/1.5 G3/.5 G2/2',
      'C3/1.5 G3/.5 C3/2',
      'A2/1.5 E3/.5 G2/2',
      'G2/1.5 G2/.5 C3/2',
    ].join(' '),
    drums: { kick: [0, 2], hat: [1.5, 3, 3.5] },
  },
};

/** Dibujos de `public/assets/svg/` que solo usa este mundo, con el tamaño en que se cargan. */
export const SVGS: readonly SvgAsset[] = [
  { file: 'caballeros-casa', width: 280, height: 388, drop: 'pebbles' },
  { file: 'caballeros-casa-teja', width: 280, height: 388, drop: 'pebbles' },
  { file: 'caballeros-posada', width: 420, height: 340, drop: 'sparks' },
  { file: 'caballeros-molino', width: 300, height: 334, drop: 'green-leaves' },
  { file: 'caballeros-tienda', width: 240, height: 283, drop: 'notes' },
  { file: 'caballeros-tienda-verde', width: 240, height: 283, drop: 'notes' },
  { file: 'caballeros-roble', width: 270, height: 296, drop: 'green-leaves' },
  { file: 'caballeros-roble-niebla', width: 270, height: 296, drop: 'green-leaves' },
  { file: 'caballeros-roble-otono', width: 270, height: 296, drop: 'petals' },
  { file: 'caballeros-pino', width: 150, height: 233, drop: 'green-leaves' },
  { file: 'caballeros-puente', width: 460, height: 148, drop: 'water' },
  { file: 'caballeros-vides', width: 330, height: 109, drop: 'petals' },
  { file: 'caballeros-ruina', width: 300, height: 240, drop: 'pebbles' },
  { file: 'caballeros-torre', width: 150, height: 419, drop: 'notes' },
  { file: 'caballeros-almenas', width: 380, height: 155, drop: 'pebbles' },
  { file: 'caballeros-torre-tejado', width: 150, height: 481, drop: 'notes' },
  { file: 'caballeros-banderola', width: 110, height: 256, drop: 'notes' },
  { file: 'caballeros-telas', width: 360, height: 250, drop: 'petals' },
  { file: 'caballeros-carretes', width: 240, height: 106, drop: 'petals' },
  { file: 'caballeros-hogar', width: 330, height: 340, drop: 'sparks' },
  { file: 'caballeros-cazuelas', width: 300, height: 265, drop: 'apples' },
  { file: 'caballeros-vidriera', width: 140, height: 440, drop: 'petals' },
  { file: 'caballeros-castillo', width: 440, height: 478, drop: 'notes' },
  { file: 'caballeros-escudero', width: 150, height: 362, drop: 'notes' },
  { file: 'caballeros-dama', width: 150, height: 362, drop: 'notes' },
  { file: 'caballeros-cocinera', width: 150, height: 362, drop: 'notes' },
  { file: 'caballeros-pintor', width: 150, height: 362, drop: 'notes' },
  { file: 'caballeros-comensal-1', width: 126, height: 186 },
  { file: 'caballeros-comensal-2', width: 126, height: 186 },
  { file: 'caballeros-comensal-3', width: 126, height: 186 },
  { file: 'caballeros-comensal-4', width: 126, height: 186 },
  { file: 'caballeros-caballo', width: 310, height: 254 },
  { file: 'caballeros-caballo-salta', width: 310, height: 216 },
  { file: 'caballeros-pica', width: 210, height: 10 },
  { file: 'caballeros-carnero', width: 228, height: 139 },
  { file: 'caballeros-libelula', width: 240, height: 166 },
  { file: 'caballeros-cometa', width: 260, height: 184 },
  { file: 'caballeros-armadura', width: 160, height: 201 },
  { file: 'caballeros-muneco', width: 102, height: 309 },
  { file: 'caballeros-paca', width: 150, height: 150, drop: 'dry-leaves' },
  { file: 'caballeros-manzana', width: 90, height: 90 },
  { file: 'caballeros-farol', width: 76, height: 120 },
  { file: 'caballeros-jarra', width: 90, height: 92 },
  { file: 'caballeros-yelmo', width: 84, height: 97 },
  { file: 'caballeros-estandarte-1', width: 114, height: 120 },
  { file: 'caballeros-estandarte-2', width: 114, height: 120 },
  { file: 'caballeros-estandarte-3', width: 114, height: 120 },
  { file: 'caballeros-estandarte-4', width: 114, height: 120 },
  { file: 'caballeros-estandarte-5', width: 114, height: 120 },
  { file: 'caballeros-estandarte-6', width: 114, height: 120 },
  { file: 'caballeros-estandarte-7', width: 114, height: 120 },
  { file: 'caballeros-estandarte-8', width: 114, height: 120 },
  { file: 'caballeros-estandarte-9', width: 114, height: 120 },
  { file: 'caballeros-estandarte-10', width: 114, height: 120 },
  { file: 'caballeros-estandarte-11', width: 114, height: 120 },
  { file: 'caballeros-estandarte-12', width: 114, height: 120 },
  { file: 'caballeros-lienzo', width: 320, height: 221 },
  // La medalla del castillo, pequeña y grande, y el icono del selector se ven también desde otros mundos.
  { file: 'caballeros-medalla', width: 48, height: 60, common: true },
  { key: 'caballeros-medalla-l', file: 'caballeros-medalla', width: 200, height: 250, common: true },
  { file: 'caballeros-icono', width: 192, common: true },
];
