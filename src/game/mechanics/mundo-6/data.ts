/** Altas del mundo 6: los datos de sus mecánicas. TypeScript puro (sin Phaser). */

import type { Ambient } from '../../levels/ambients';
import { hz, tone } from '../../audio/layers';
import { motionEnemy } from '../../enemies/motions/motions';
import { huecoShape, paredShape, piedrasShape, transporteShape } from '../../challenges/pieces/geometry';
import type { AmbientDefs, ChallengeShapes, EnemyLayouts, FeatureShapes, SfxRecipes, SvgAsset, TrackSources } from '../entry';
import type { AMBIENT_IDS, CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, SFX_NAMES, TRACK_IDS } from './kinds';
import { ARCH_STONES } from './arch-stones';
import { AMPHORA, BOAR, GOOSE, GUARD_DOG, HARBOR_RAT, MAGPIE } from './enemies';
import { engineer } from './engineer';
import { LEGION_ROWS } from './legion-rows';
import { MARKET_CART } from './market-cart';
import { ROAD_SLABS } from './road-slabs';
import { twoWays } from './two-ways';

/** Notas de la flauta: cada grupo que se enciende, una más aguda. */
const FLUTE_NOTES = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'];
const step = (index: number, n: number): number => Math.max(0, Math.round(index)) % n;

/** Zona y tiempo de calma de cada reto. El carro del castillo va sobre el agua: mismas medidas. */
export const CHALLENGES: ChallengeShapes<(typeof CHALLENGE_KINDS)[number]> = {
  'legion-rows': paredShape(LEGION_ROWS),
  'arch-stones': huecoShape(ARCH_STONES),
  'market-cart': transporteShape(MARKET_CART),
  'market-boat': transporteShape(MARKET_CART),
  'road-slabs': piedrasShape(ROAD_SLABS),
};

/** Colocación y alcance de cada enemigo. */
export const ENEMIES: EnemyLayouts<(typeof ENEMY_KINDS)[number], EnemySpawn> = {
  'harbor-rat': motionEnemy('harbor-rat', HARBOR_RAT),
  magpie: motionEnemy('magpie', MAGPIE),
  goose: motionEnemy('goose', GOOSE),
  amphora: motionEnemy('amphora', AMPHORA),
  boar: motionEnemy('boar', BOAR),
  'guard-dog': motionEnemy('guard-dog', GUARD_DOG),
};

/** Lectura, reglas y salto de cada novedad de nivel. */
export const FEATURES: FeatureShapes<(typeof FEATURE_KINDS)[number]> = { caminos: twoWays, ingeniera: engineer };

type Plants = readonly (readonly [name: string, every: number, scale: number])[];

/**
 * Paisaje de este mundo: calzada clara bajo los pies y lo suyo entre las colinas (`plants`, sin el prefijo del
 * mundo). `look` lleva lo que cambie de lo común.
 */
const sunny = <K extends (typeof AMBIENT_IDS)[number]>(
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
  cloud: { tint: 0xfff6e8, alpha: 0.8 },
  decor: 'plain',
  platform: 'slab',
  slab: { mid: 0xdcc8a4, dark: 0xa88c62 },
  ground: 'sand',
  plants: plants.map(([name, every, scale]) => ({ key: `roma-${name}`, every, scale })),
  ...look,
});

export const AMBIENTS: AmbientDefs<(typeof AMBIENT_IDS)[number]> = {
  // El puerto al amanecer: el barco del trigo y las ánforas del muelle.
  'puerto-romano': sunny('puerto-romano', ['#7FA9CC', '#F0CDB4', '#FBE2B8'], 0x8fc0c8, 0x5f9fb0, 0xecdcb8, 0xc4ab7c, 0x94795a, { cloud: { tint: 0xffe6d4, alpha: 0.8 }, plants: [['barco', 720, 0.8], ['anforas', 560, 0.5], ['casa', 980, 0.8]] }),
  // La calzada entre cipreses.
  calzada: sunny('calzada', ['#6FB0CF', '#D3E6DE', '#F8ECC8'], 0xc2cb94, 0xa3b273, 0xe6d8b8, 0xb9a57c, 0x8b7357, { plants: [['cipres', 210, 0.75], ['casa', 1150, 0.7]] }),
  // El mercado: puestos con toldo.
  'mercado-romano': sunny('mercado-romano', ['#73B4D0', '#DCE9DC', '#FBEBC6'], 0xe0c79a, 0xcfae7c, 0xf0e0bc, 0xc8ae80, 0x967a58, { plants: [['puesto', 430, 0.75], ['casa', 620, 0.85]] }),
  // El campo de olivos.
  olivares: sunny('olivares', ['#6DB3CC', '#D2E6D2', '#F4EFC6'], 0xbcc686, 0x98a760, 0xe7dbae, 0xb5a86c, 0x8a744c, { plants: [['olivo', 250, 0.8], ['cipres', 1000, 0.6]] }),
  // El campamento de la legión que construye.
  campamento: sunny('campamento', ['#6AA9C6', '#D6E3D0', '#F7E9C0'], 0xc9c48c, 0xaaa968, 0xe6d6ac, 0xb8a26e, 0x8c714c, { plants: [['tienda', 360, 0.85], ['soldado', 820, 0.5], ['pino', 1100, 0.7]] }),
  // El taller de ánforas, de noche, con los hornos encendidos.
  alfareria: sunny('alfareria', ['#232C4E', '#4A4468', '#8A5E5C'], 0x5a4c60, 0x453a50, 0xb99a7c, 0x8a6a54, 0x5c4438, { cloud: { tint: 0xb9a8c8, alpha: 0.25 }, plants: [['horno', 480, 0.85], ['anforas', 360, 0.6]] }),
  // El puente sobre el río.
  'puente-romano': sunny('puente-romano', ['#5FADCB', '#C4E3E2', '#EAF1D4'], 0x94c4c4, 0x6aa6ac, 0xe9dcb8, 0xbfab80, 0x8e7757, { plants: [['arcos', 560, 0.9], ['cipres', 760, 0.6]] }),
  // El acueducto en obras, con su grúa.
  'acueducto-obras': sunny('acueducto-obras', ['#6BAFCF', '#D8E6DC', '#FBECC8'], 0xd8c596, 0xbfa873, 0xeedfba, 0xc3aa7c, 0x917656, { plants: [['obra', 640, 0.95], ['arcos', 900, 0.8], ['soldado', 980, 0.5]] }),
  // La colina de los pinos, a última hora.
  'colina-pinos': sunny('colina-pinos', ['#5B8FB4', '#F0BE96', '#FBDCA8'], 0xb3ac74, 0x8d8f58, 0xe2cfa2, 0xae9a68, 0x836a48, { cloud: { tint: 0xffdcc0, alpha: 0.8 }, plants: [['pino', 300, 0.95], ['cipres', 900, 0.6]] }),
  // Las termas, con vapor.
  termas: sunny('termas', ['#8FB3BE', '#DCE4DE', '#F4EBD8'], 0xcfc9b4, 0xb3ab94, 0xeee3ca, 0xc3b494, 0x91806a, { cloud: { tint: 0xffffff, alpha: 0.95 }, plants: [['termas', 760, 0.85], ['columna', 420, 0.7]] }),
  // El foro de columnas.
  foro: sunny('foro', ['#66AACB', '#D3E4E0', '#F9ECCB'], 0xe0cfa6, 0xcab384, 0xf3e6c8, 0xcab38a, 0x997f60, { plants: [['templo', 860, 0.85], ['columna', 330, 0.8]] }),
  // La plaza de la fuente, al atardecer.
  'plaza-fuente': sunny('plaza-fuente', ['#4F6590', '#E0987C', '#F8CE98'], 0xb98a72, 0x98705f, 0xedd3a8, 0xbe9a74, 0x856350, { cloud: { tint: 0xffd6bc, alpha: 0.75 }, plants: [['templo', 1100, 0.8], ['fuente', 780, 0.7], ['casa', 640, 0.85]] }),
};

export const SFX: SfxRecipes<(typeof SFX_NAMES)[number]> = {
  // Tambor de la legión. `index`: el soldado que da el paso; el primero de cada fila suena más fuerte.
  'roma-tambor': ({ index = 0 }) => ({
    layers: [
      tone(0, 0.2, 'sine', [[0, index === 0 ? 190 : 165], [0.14, 82]], index === 0 ? 0.6 : 0.46, 0.006),
      { kind: 'noise', start: 0, dur: 0.06, attack: 0.005, gain: 0.16, filterHz: 900, q: 0.9 },
    ],
  }),
  // Flauta. `index`: el grupo que se enciende (0, 1, 2…).
  'roma-flauta': ({ index = 0 }) => {
    const f = hz(FLUTE_NOTES[Math.min(FLUTE_NOTES.length - 1, Math.max(0, Math.round(index)))]!);
    return { layers: [tone(0, 0.34, 'sine', f, 0.3, 0.03), tone(0.02, 0.28, 'triangle', f * 2, 0.06, 0.03), { kind: 'noise', start: 0, dur: 0.1, attack: 0.02, gain: 0.04, filterHz: 2600, q: 1 }] };
  },
  // Martillo sobre piedra: un golpe por punto. `index` lo afina un poco.
  'roma-martillo': ({ index = 0 }) => ({
    layers: [
      tone(0, 0.09, 'triangle', 620 + step(index, 6) * 70, 0.26, 0.005),
      { kind: 'noise', start: 0, dur: 0.05, attack: 0.005, gain: 0.2, filterHz: 2100, q: 1.2 },
    ],
  }),
  // El agua corre por el canal.
  'roma-agua': () => ({
    layers: [
      { kind: 'noise', start: 0, dur: 1.5, attack: 0.3, gain: 0.16, filterHz: 1100, q: 0.7 },
      ...[0.2, 0.5, 0.75, 1.05].map((start, k) => tone(start, 0.1, 'sine' as const, [[0, 420 + k * 60], [0.08, 640 + k * 60]], 0.08, 0.01)),
    ],
  }),
  // La última gota de la fuente seca.
  'roma-gota': () => ({ layers: [tone(0.38, 0.16, 'sine', [[0, 520], [0.1, 1050]], 0.24, 0.006)] }),
  // Una losa que se hunde: el golpe en el agua y dos burbujas.
  'roma-chapuzon': () => ({
    layers: [
      { kind: 'noise', start: 0, dur: 0.35, gain: 0.26, attack: 0.012, filterHz: 650, q: 0.7 },
      tone(0.2, 0.12, 'sine', [[0, 250], [0.1, 400]], 0.14, 0.01),
      tone(0.34, 0.12, 'sine', [[0, 310], [0.1, 500]], 0.1, 0.01),
    ],
  }),
  // La oca grazna al darse la vuelta: dos notas nasales y cortas.
  'roma-graznido': () => ({
    layers: [0, 0.2].map((start) => tone(start, 0.15, 'triangle' as const, [[0, 330], [0.05, 410], [0.14, 300]], 0.18, 0.01)),
  }),
  // El perro gruñe bajito antes de correr.
  'roma-grunido': () => ({
    layers: [0, 0.14, 0.28, 0.42].map((start) => tone(start, 0.13, 'triangle' as const, [[0, 105], [0.12, 88]], 0.3, 0.02)),
  }),
};

/** Partitura de cada melodía: bucle de compases de 4 pulsos en Do mayor pentatónico (`audio/score.ts`). */
export const TRACKS: TrackSources<(typeof TRACK_IDS)[number]> = {
  // Marcha de los constructores: la flauta anda a paso firme, con el tambor en cada pulso fuerte.
  'roma-nivel': {
    bpm: 112,
    loop: true,
    lead: [
      'G4/1 C5/1 C5/.5 D5/.5 E5/1',
      'D5/1 C5/.5 A4/.5 G4/2',
      'A4/1 C5/1 D5/.5 E5/.5 G5/1',
      'E5/.5 D5/.5 C5/1 D5/2',
      'G5/1 E5/.5 G5/.5 A5/1 G5/1',
      'E5/1 D5/.5 C5/.5 A4/2',
      'C5/.5 D5/.5 E5/1 D5/.5 C5/.5 A4/1',
      'C5/1 D5/.5 E5/.5 C5/1 -/1',
    ].join(' '),
    bass: [
      'C3/1 G3/1 C3/1 G3/1',
      'G2/1 D3/1 G2/1 D3/1',
      'A2/1 E3/1 C3/1 G3/1',
      'C3/1 G3/1 G2/2',
      'C3/1 G3/1 A2/1 E3/1',
      'C3/1 G3/1 A2/2',
      'A2/1 E3/1 G2/1 D3/1',
      'C3/1 G2/1 C3/2',
    ].join(' '),
    drums: { kick: [0, 1, 2], hat: [2.5, 3] },
  },
};

/** Dibujos de `public/assets/svg/` que solo usa este mundo, con el tamaño en que se cargan. */
export const SVGS: readonly SvgAsset[] = [
  { file: 'roma-soldado', width: 120, height: 260, drop: 'notes' },
  { file: 'roma-ingeniera', width: 225, height: 390 },
  { file: 'roma-buey', width: 450, height: 300 },
  { file: 'roma-granada', width: 80, height: 88 },
  { file: 'roma-sandalia', width: 80, height: 160 },
  { file: 'roma-mano', width: 120, height: 140 },
  { file: 'roma-cubo', width: 100, height: 112 },
  { file: 'roma-anfora', width: 110, height: 180 },
  { file: 'roma-jabali', width: 260, height: 170 },
  { file: 'roma-oca', width: 204, height: 180 },
  { file: 'roma-cipres', width: 90, height: 360, drop: 'green-leaves' },
  { file: 'roma-pino', width: 300, height: 330, drop: 'green-leaves' },
  { file: 'roma-olivo', width: 280, height: 280, drop: 'green-leaves' },
  { file: 'roma-casa', width: 280, height: 210, drop: 'pebbles' },
  { file: 'roma-templo', width: 440, height: 320, drop: 'petals' },
  { file: 'roma-tienda', width: 260, height: 173, drop: 'notes' },
  { file: 'roma-barco', width: 420, height: 308, drop: 'water' },
  { file: 'roma-rata', width: 240, height: 116 },
  { file: 'roma-perro', width: 240, height: 156 },
  { file: 'roma-urraca', width: 226, height: 80 },
  { file: 'roma-urraca-ala-lejos', width: 86, height: 88 },
  { file: 'roma-urraca-ala', width: 70, height: 90 },
  { file: 'roma-puesto', width: 300, height: 200, drop: 'apples' },
  { file: 'roma-horno', width: 200, height: 181, drop: 'sparks' },
  { file: 'roma-termas', width: 460, height: 301, drop: 'water' },
  { file: 'roma-fuente', width: 280, height: 225, drop: 'water' },
  { file: 'roma-fuente-llena', width: 280, height: 289 },
  { file: 'roma-casa-agua', width: 420, height: 288 },
  { file: 'roma-columna', width: 93, height: 390, drop: 'petals' },
  { file: 'roma-anforas', width: 240, height: 192, drop: 'pebbles' },
  { file: 'roma-arcos', width: 420, height: 240, drop: 'water' },
  { file: 'roma-obra', width: 420, height: 303, drop: 'pebbles' },
  { file: 'roma-gente', width: 300, height: 156, drop: 'notes' },
  { file: 'roma-rueda', width: 120, height: 120 },
  { file: 'roma-jardin', width: 450, height: 357 },
  // La medalla del castillo, pequeña y grande, y el icono del selector se ven también desde otros mundos.
  { file: 'roma-medalla', width: 48, height: 60, common: true },
  { key: 'roma-medalla-l', file: 'roma-medalla', width: 200, height: 250, common: true },
  { file: 'roma-icono', width: 192, common: true },
];
