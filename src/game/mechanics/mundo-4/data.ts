/** Altas del mundo 4: los datos de sus mecánicas. TypeScript puro (sin Phaser). */

import type { Ambient } from '../../levels/ambients';
import { hz, tone } from '../../audio/layers';
import { motionEnemy } from '../../enemies/motions/motions';
import { huecoShape, paredShape, piedrasShape, transporteShape } from '../../challenges/pieces/geometry';
import type { AmbientDefs, ChallengeShapes, EnemyLayouts, FeatureShapes, SfxRecipes, SvgAsset, TrackSources } from '../entry';
import type { AMBIENT_IDS, CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, SFX_NAMES, TRACK_IDS } from './kinds';
import { CAVE_BAT, ICICLE, RAVEN, SABERTOOTH, WOOLLY_RHINO } from './enemies';
import { HAND_DOOR } from './hand-door';
import { ICE_FLOES } from './ice-floes';
import { MAMMOTH } from './mammoth';
import { penumbra } from './penumbra';
import { TRUNK } from './trunk';

/** Un palmo de la mano de ocre: cada uno, una nota más arriba. */
const PALM_NOTES = ['G4', 'A4', 'C5', 'D5', 'E5'];

/** Zona y tiempo de calma de cada reto. */
export const CHALLENGES: ChallengeShapes<(typeof CHALLENGE_KINDS)[number]> = {
  trunk: huecoShape(TRUNK.size),
  'hand-door': paredShape(HAND_DOOR),
  mammoth: transporteShape(MAMMOTH),
  'ice-floes': piedrasShape(ICE_FLOES),
};

/** Colocación y alcance de cada enemigo. */
export const ENEMIES: EnemyLayouts<(typeof ENEMY_KINDS)[number], EnemySpawn> = {
  'woolly-rhino': motionEnemy('woolly-rhino', WOOLLY_RHINO),
  raven: motionEnemy('raven', RAVEN),
  icicle: motionEnemy('icicle', ICICLE),
  'cave-bat': motionEnemy('cave-bat', CAVE_BAT),
  sabertooth: motionEnemy('sabertooth', SABERTOOTH),
};

/** Lectura, reglas y salto de cada novedad de nivel. */
export const FEATURES: FeatureShapes<(typeof FEATURE_KINDS)[number]> = {
  penumbra: penumbra((c) => CHALLENGES[c.kind as (typeof CHALLENGE_KINDS)[number]].zone(c.x)),
};

/**
 * Paisaje nevado de este mundo: azules de hielo y pizarra con el sol bajo. `look` lleva lo propio de cada uno:
 * sus dibujos entre las colinas (`plants`, sin el prefijo del mundo) y lo que cambie de lo común.
 */
const snowy = <K extends (typeof AMBIENT_IDS)[number]>(
  id: K,
  sky: readonly [string, string, string],
  hillLight: number,
  hill: number,
  grass: number,
  grassDark: number,
  earth: number,
  { plants, ...look }: { plants: readonly (readonly [name: string, every: number, scale: number])[] } & Partial<Pick<Ambient, 'cloud' | 'decor'>>,
): Ambient & { id: K } => ({
  id,
  sky: [[0, sky[0]], [0.7, sky[1]], [1, sky[2]]],
  hillLight,
  hill,
  grass,
  grassDark,
  earth,
  cloud: { tint: 0xf4f8ff, alpha: 0.85 },
  decor: 'plain',
  platform: 'slab',
  ground: 'snow',
  // Suelo muy claro: la pared del foso lleva más tinta para que el acero destaque.
  pitMix: 0.52,
  pit: 'ice',
  plants: plants.map(([name, every, scale]) => ({ key: `prehistoria-${name}`, every, scale })),
  ...look,
});

/** Bajo techo no hay nubes. */
const INDOORS: Pick<Ambient, 'cloud'> = { cloud: { tint: 0xffffff, alpha: 0 } };

export const AMBIENTS: AmbientDefs<(typeof AMBIENT_IDS)[number]> = {
  // La cueva de las pinturas, con la luz de la entrada.
  'cueva-pinturas': snowy('cueva-pinturas', ['#3B3340', '#7A5F5C', '#B98B72'], 0x8a6f63, 0x6e574f, 0xe9e4e6, 0xbdb4bd, 0x5b4f52, { ...INDOORS, plants: [['gruta', 330, 1]] }),
  // La tundra, con el sol bajo.
  'tundra': snowy('tundra', ['#7FA3C4', '#D9D3D6', '#FBD9BF'], 0xd3dbe6, 0xb4c1d2, 0xf4f8fc, 0xcbd9e8, 0x7b8799, { decor: 'sunset', plants: [['roca', 620, 0.7], ['mata', 260, 0.7]] }),
  // El bosque de abedules.
  'abedules': snowy('abedules', ['#8FB0CC', '#DCE3EA', '#F6E3D2'], 0xc6d3df, 0xa5b7c9, 0xf1f6fb, 0xc5d5e4, 0x74808f, { plants: [['abedul', 190, 0.9], ['roca', 900, 0.5]] }),
  // El río helado.
  'rio-helado': snowy('rio-helado', ['#6E9DC0', '#BFDCEB', '#EAF3F6'], 0xbcdbe8, 0x97c0d4, 0xeef8fc, 0xb9d8e6, 0x5f7f98, { plants: [['placas', 380, 0.7], ['glaciar', 700, 0.8]] }),
  // La pradera de los mamuts, al sol de la tarde.
  'pradera-mamuts': snowy('pradera-mamuts', ['#7C93B8', '#E6C3B2', '#FFD9B0'], 0xd9c9c4, 0xb7a8ac, 0xfaf5f1, 0xdccdcb, 0x7d7580, { decor: 'sunset', plants: [['manada', 760, 0.5], ['mata', 300, 0.7]] }),
  // El abrigo de roca, de noche.
  'abrigo-roca': snowy('abrigo-roca', ['#33436A', '#62739B', '#9AA5C4'], 0x7d8db0, 0x627296, 0xc9d6e8, 0x97a9c4, 0x3c465c, { decor: 'night', plants: [['abrigo', 640, 0.8], ['roca', 700, 0.6]] }),
  // La ventisca.
  'ventisca': snowy('ventisca', ['#A9B6C4', '#D3DBE3', '#ECEFF2'], 0xd8dfe6, 0xc0cad5, 0xf9fbfd, 0xd2dbe5, 0x8793a1, { decor: 'snow', plants: [['roca', 560, 0.7]] }),
  // El glaciar.
  'glaciar': snowy('glaciar', ['#5C8FB8', '#A8D2E4', '#DDF0F6'], 0xa9d3e2, 0x7fb4cb, 0xe8f5fa, 0xa8cfe0, 0x4f7896, { decor: 'mountains', plants: [['glaciar', 330, 1.1]] }),
  // La cueva de hielo.
  'cueva-hielo': snowy('cueva-hielo', ['#3A6A8E', '#6CA0BE', '#A6D0E0'], 0x82b4cb, 0x639ab6, 0xd4ebf4, 0x93c0d5, 0x35607e, { ...INDOORS, plants: [['gruta-hielo', 330, 1]] }),
  // La cantera de sílex.
  'cantera-silex': snowy('cantera-silex', ['#6F86A4', '#C3C4CC', '#EFCFB8'], 0xa7a9b4, 0x858896, 0xeceff3, 0xb9bfca, 0x565a68, { plants: [['silex', 400, 0.8], ['roca', 720, 0.6]] }),
  // El desfiladero, al ponerse el sol.
  'desfiladero': snowy('desfiladero', ['#4B5478', '#B48791', '#F5B48E'], 0x8f7f8e, 0x6f6476, 0xe6e6ee, 0xb3b1c4, 0x4e4a5e, { plants: [['aurora', 620, 0.9], ['pared', 430, 0.7]] }),
  // El campamento del clan, al anochecer.
  'campamento-clan': snowy('campamento-clan', ['#26324F', '#6B5D7C', '#E39A76'], 0x6d6681, 0x544f6b, 0xdde4f0, 0xa6b2cb, 0x443f57, {
    plants: [['choza', 760, 0.7], ['abedul', 430, 0.9], ['clan', 3000, 0.8]],
  }),
};

export const SFX: SfxRecipes<(typeof SFX_NAMES)[number]> = {
  // Tronco que encaja: golpe hueco y corto, más agudo que el de piedra.
  'prehistoria-madera': () => ({
    layers: [
      tone(0, 0.14, 'triangle', [[0, 330], [0.1, 210]], 0.5, 0.005),
      { kind: 'noise', start: 0, dur: 0.06, attack: 0.005, gain: 0.25, filterHz: 1100, q: 1.2 },
    ],
  }),
  // `index`: el palmo que se mide (0, 1, 2…).
  'prehistoria-palmo': ({ index = 0 }) => ({
    layers: [tone(0, 0.16, 'sine', hz(PALM_NOTES[Math.max(0, Math.min(PALM_NOTES.length - 1, Math.round(index)))]!), 0.3, 0.006)],
  }),
  // Soplo de ocre que estampa una mano en la piedra: aire suave y un toque grave.
  'prehistoria-soplo': () => ({
    layers: [
      { kind: 'noise', start: 0, dur: 0.22, attack: 0.03, gain: 0.3, filterHz: 1500, q: 0.8 },
      tone(0.02, 0.12, 'sine', [[0, 240], [0.1, 170]], 0.35, 0.005),
    ],
  }),
  // Hierba que cae o que se mastica: dos roces secos.
  'prehistoria-hierba': () => ({
    layers: [
      { kind: 'noise', start: 0, dur: 0.12, attack: 0.02, gain: 0.16, filterHz: 2600, q: 0.7 },
      { kind: 'noise', start: 0.16, dur: 0.14, attack: 0.02, gain: 0.13, filterHz: 2000, q: 0.7 },
    ],
  }),
  // El mamut devuelve la hierba: soplido corto, sin enfado.
  'prehistoria-resoplido': () => ({
    layers: [
      { kind: 'noise', start: 0, dur: 0.3, attack: 0.04, gain: 0.26, filterHz: 700, q: 0.9 },
      tone(0, 0.22, 'triangle', [[0, 130], [0.2, 95]], 0.25, 0.03),
    ],
  }),
  // Llamada del mamut: trompeta grave y suave que sube y baja.
  'prehistoria-mamut': () => ({
    layers: [
      tone(0, 0.6, 'triangle', [[0, 196], [0.2, 330], [0.55, 262]], 0.4, 0.05),
      tone(0, 0.6, 'sine', [[0, 98], [0.2, 165], [0.55, 131]], 0.3, 0.05),
    ],
  }),
  // Placa que aguanta: toque limpio de hielo, cada paso una nota más arriba.
  'prehistoria-hielo': ({ index = 0 }) => ({
    layers: [
      tone(0, 0.3, 'sine', hz(PALM_NOTES[Math.max(0, Math.min(PALM_NOTES.length - 1, Math.round(index)))]!) * 2, 0.26, 0.006),
      { kind: 'noise', start: 0, dur: 0.05, attack: 0.006, gain: 0.14, filterHz: 3800, q: 1 },
    ],
  }),
  // Antorcha que prende: soplo que crece y dos chasquidos.
  'prehistoria-llama': () => ({
    layers: [
      { kind: 'noise', start: 0, dur: 0.4, attack: 0.12, gain: 0.24, filterHz: 900, q: 0.7 },
      { kind: 'noise', start: 0.2, dur: 0.05, attack: 0.006, gain: 0.2, filterHz: 3000, q: 1.2 },
      { kind: 'noise', start: 0.33, dur: 0.04, attack: 0.006, gain: 0.16, filterHz: 2400, q: 1.2 },
    ],
  }),
  // El hielo cruje antes de caer: chasquidos secos cada vez más juntos.
  'prehistoria-crujido': () => ({
    layers: [0, 0.2, 0.34, 0.44].map((start, i) => ({ kind: 'noise' as const, start, dur: 0.05, attack: 0.005, gain: 0.16 + i * 0.03, filterHz: 2600 + i * 300, q: 2 })),
  }),
  // Carámbano que se rompe en el suelo: golpe corto y cristales.
  'prehistoria-rotura': () => ({
    layers: [
      { kind: 'noise', start: 0, dur: 0.12, attack: 0.005, gain: 0.28, filterHz: 1800, q: 0.8 },
      tone(0.03, 0.18, 'sine', hz('E6'), 0.14, 0.006),
      tone(0.09, 0.2, 'sine', hz('B5'), 0.12, 0.006),
    ],
  }),
  // El dientes de sable olfatea: tres inspiraciones cortas.
  'prehistoria-olfateo': () => ({
    layers: [0, 0.2, 0.4].map((start) => ({ kind: 'noise' as const, start, dur: 0.13, attack: 0.05, gain: 0.2, filterHz: 1100, q: 1 })),
  }),
  // El reno se sacude la nieve: roces blandos y seguidos.
  'prehistoria-nieve': () => ({
    layers: [0, 0.14, 0.28, 0.42].map((start) => ({ kind: 'noise' as const, start, dur: 0.12, attack: 0.03, gain: 0.18, filterHz: 1700, q: 0.6 })),
  }),
};

/** Partitura de cada melodía: bucle de compases de 4 pulsos en Do mayor pentatónico (`audio/score.ts`). */
export const TRACKS: TrackSources<(typeof TRACK_IDS)[number]> = {
  // Marcha de tambor por la nieve: melodía grave que descansa en La, con dos golpes de bombo seguidos.
  'prehistoria-nivel': {
    bpm: 112,
    loop: true,
    lead: [
      'A4/1 C5/.5 D5/.5 E5/2',
      'D5/.5 C5/.5 A4/1 G4/1 A4/1',
      'A4/1 C5/.5 D5/.5 E5/1 G5/1',
      'E5/.5 D5/.5 C5/1 D5/2',
      'G5/1 E5/.5 D5/.5 E5/2',
      'D5/.5 E5/.5 D5/.5 C5/.5 A4/2',
      'C5/1 D5/1 E5/.5 D5/.5 C5/1',
      'G4/1 A4/.5 C5/.5 A4/1 -/1',
    ].join(' '),
    bass: [
      'A2/1.5 A2/.5 E3/2',
      'A2/1.5 A2/.5 G2/2',
      'A2/1.5 A2/.5 E3/2',
      'C3/1.5 C3/.5 G2/2',
      'C3/1.5 C3/.5 G2/2',
      'A2/1.5 A2/.5 E3/2',
      'C3/1.5 C3/.5 G2/2',
      'G2/1.5 G2/.5 A2/2',
    ].join(' '),
    drums: { kick: [0, 1.5, 2], hat: [1, 3] },
  },
};

/** Dibujos de `public/assets/svg/` que solo usa este mundo, con el tamaño en que se cargan. */
export const SVGS: readonly SvgAsset[] = [
  { file: 'prehistoria-mamut', width: 413, height: 313 },
  { file: 'prehistoria-trompa', width: 131, height: 196 },
  { file: 'prehistoria-reno', width: 348, height: 404 },
  { file: 'prehistoria-bisonte', width: 460, height: 300 },
  { file: 'prehistoria-cuerno', width: 132, height: 114 },
  { file: 'prehistoria-carambano', width: 100, height: 216 },
  { file: 'prehistoria-murcielago', width: 54, height: 108 },
  { file: 'prehistoria-murcielago-ala', width: 144, height: 108 },
  { file: 'prehistoria-rinoceronte', width: 195, height: 135 },
  { file: 'prehistoria-cuervo', width: 146, height: 83 },
  { file: 'prehistoria-cuervo-ala', width: 73, height: 83 },
  { file: 'prehistoria-smilodon', width: 413, height: 238 },
  { file: 'prehistoria-smilodon-cabeza', width: 130, height: 113 },
  { file: 'prehistoria-persona', width: 198, height: 430 },
  { file: 'prehistoria-liebre', width: 138, height: 108 },
  { file: 'prehistoria-hacha', width: 146, height: 274 },
  { file: 'prehistoria-cueva', width: 330, height: 286, drop: 'pebbles' },
  { file: 'prehistoria-abedul', width: 74, height: 222, drop: 'dry-leaves' },
  { file: 'prehistoria-choza', width: 288, height: 190, drop: 'snow' },
  { file: 'prehistoria-glaciar', width: 248, height: 148, drop: 'snow' },
  { file: 'prehistoria-pico', width: 420, height: 280, drop: 'snow' },
  { file: 'prehistoria-gruta', width: 340, height: 620, drop: 'pebbles' },
  { file: 'prehistoria-gruta-hielo', width: 340, height: 620, drop: 'snow' },
  { file: 'prehistoria-roca', width: 220, height: 130, drop: 'pebbles' },
  { file: 'prehistoria-mata', width: 150, height: 92, drop: 'green-leaves' },
  { file: 'prehistoria-placas', width: 260, height: 120, drop: 'snow' },
  { file: 'prehistoria-manada', width: 334, height: 256, drop: 'snow' },
  { file: 'prehistoria-abrigo', width: 420, height: 330, drop: 'pebbles' },
  { file: 'prehistoria-silex', width: 300, height: 190, drop: 'sparks' },
  { file: 'prehistoria-aurora', width: 900, height: 620, drop: 'sparks' },
  { file: 'prehistoria-pared', width: 360, height: 460, drop: 'pebbles' },
  { file: 'prehistoria-clan', width: 430, height: 300, drop: 'notes' },
  { file: 'prehistoria-gran-hogar', width: 420, height: 246 },
  // La medalla del castillo, pequeña y grande, se ve también en el selector desde otros mundos.
  { file: 'prehistoria-medalla', width: 48, common: true },
  { key: 'prehistoria-medalla-l', file: 'prehistoria-medalla', width: 200, common: true },
];
