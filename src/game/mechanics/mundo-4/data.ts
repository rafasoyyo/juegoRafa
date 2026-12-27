/** Altas del mundo 4: los datos de sus mecánicas. TypeScript puro (sin Phaser). */

import { hz, tone } from '../../audio/layers';
import { huecoShape, paredShape } from '../../challenges/pieces/geometry';
import type { AmbientDefs, ChallengeShapes, EnemyLayouts, FeatureShapes, SfxRecipes, SvgAsset } from '../entry';
import type { AMBIENT_IDS, CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, SFX_NAMES } from './kinds';
import { HAND_DOOR } from './hand-door';
import { TRUNK } from './trunk';

/** Un palmo de la mano de ocre: cada uno, una nota más arriba. */
const PALM_NOTES = ['G4', 'A4', 'C5', 'D5', 'E5'];

/** Zona y tiempo de calma de cada reto. */
export const CHALLENGES: ChallengeShapes<(typeof CHALLENGE_KINDS)[number]> = {
  trunk: huecoShape(TRUNK.size),
  'hand-door': paredShape(HAND_DOOR),
};

/** Colocación y alcance de cada enemigo. */
export const ENEMIES: EnemyLayouts<(typeof ENEMY_KINDS)[number], EnemySpawn> = {};

/** Lectura, reglas y salto de cada novedad de nivel. */
export const FEATURES: FeatureShapes<(typeof FEATURE_KINDS)[number]> = {};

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
};

/** Dibujos de `public/assets/svg/` que solo usa este mundo, con el tamaño en que se cargan. */
export const SVGS: readonly SvgAsset[] = [];
