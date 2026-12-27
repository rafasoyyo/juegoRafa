/** Altas del mundo 4: los datos de sus mecánicas. TypeScript puro (sin Phaser). */

import { hz, tone } from '../../audio/layers';
import { motionEnemy } from '../../enemies/motions/motions';
import { huecoShape, paredShape, piedrasShape, transporteShape } from '../../challenges/pieces/geometry';
import type { AmbientDefs, ChallengeShapes, EnemyLayouts, FeatureShapes, SfxRecipes, SvgAsset } from '../entry';
import type { AMBIENT_IDS, CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, SFX_NAMES } from './kinds';
import { CAVE_BAT, ICICLE, SABERTOOTH } from './enemies';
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
  icicle: motionEnemy('icicle', ICICLE),
  'cave-bat': motionEnemy('cave-bat', CAVE_BAT),
  sabertooth: motionEnemy('sabertooth', SABERTOOTH),
};

/** Lectura, reglas y salto de cada novedad de nivel. */
export const FEATURES: FeatureShapes<(typeof FEATURE_KINDS)[number]> = {
  penumbra: penumbra((c) => CHALLENGES[c.kind as (typeof CHALLENGE_KINDS)[number]].zone(c.x)),
};

export const AMBIENTS: AmbientDefs<(typeof AMBIENT_IDS)[number]> = {};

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
  { file: 'prehistoria-smilodon', width: 413, height: 238 },
  { file: 'prehistoria-smilodon-cabeza', width: 130, height: 113 },
  { file: 'prehistoria-persona', width: 198, height: 430 },
  { file: 'prehistoria-liebre', width: 138, height: 108 },
  { file: 'prehistoria-hacha', width: 146, height: 274 },
];
