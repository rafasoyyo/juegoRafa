/** Altas del mundo 12: los datos de sus mecánicas. TypeScript puro (sin Phaser). */

import type { AmbientDefs, ChallengeShapes, EnemyLayouts, FeatureShapes, SfxRecipes, SvgAsset } from '../entry';
import type { AMBIENT_IDS, CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, SFX_NAMES } from './kinds';

/** Zona y tiempo de calma de cada reto. */
export const CHALLENGES: ChallengeShapes<(typeof CHALLENGE_KINDS)[number]> = {};

/** Colocación y alcance de cada enemigo. */
export const ENEMIES: EnemyLayouts<(typeof ENEMY_KINDS)[number], EnemySpawn> = {};

/** Lectura, reglas y salto de cada novedad de nivel. */
export const FEATURES: FeatureShapes<(typeof FEATURE_KINDS)[number]> = {};

export const AMBIENTS: AmbientDefs<(typeof AMBIENT_IDS)[number]> = {};

export const SFX: SfxRecipes<(typeof SFX_NAMES)[number]> = {};

/** Dibujos de `public/assets/svg/` que solo usa este mundo, con el tamaño en que se cargan. */
export const SVGS: readonly SvgAsset[] = [];
