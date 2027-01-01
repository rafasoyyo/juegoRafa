/**
 * Junta las altas de los mundos 4 en adelante (spec `world-isolation`). No se toca al trabajar en un mundo: cada uno rellena los
 * archivos de su carpeta `mundo-N/`, que ya están aquí.
 */

import * as m4 from './mundo-4/data';
import * as m5 from './mundo-5/data';
import * as m6 from './mundo-6/data';
import * as m7 from './mundo-7/data';
import * as m8 from './mundo-8/data';
import * as m9 from './mundo-9/data';
import * as m10 from './mundo-10/data';
import * as m11 from './mundo-11/data';
import * as m12 from './mundo-12/data';
import type { AmbientDefs, ChallengeShapes, EnemyLayouts, FeatureShapes, SfxRecipes, SvgAsset, TrackSources } from './entry';
import type { WORLD_AMBIENT_IDS, WORLD_CHALLENGE_KINDS, WORLD_ENEMY_KINDS, WORLD_FEATURE_KINDS, WORLD_SFX_NAMES, WORLD_TRACK_IDS, WorldEnemySpawn } from './kinds';

export const WORLD_CHALLENGES: ChallengeShapes<(typeof WORLD_CHALLENGE_KINDS)[number]> = {
  ...m4.CHALLENGES,
  ...m5.CHALLENGES,
  ...m6.CHALLENGES,
  ...m7.CHALLENGES,
  ...m8.CHALLENGES,
  ...m9.CHALLENGES,
  ...m10.CHALLENGES,
  ...m11.CHALLENGES,
  ...m12.CHALLENGES,
};
export const WORLD_ENEMIES: EnemyLayouts<(typeof WORLD_ENEMY_KINDS)[number], WorldEnemySpawn> = {
  ...m4.ENEMIES,
  ...m5.ENEMIES,
  ...m6.ENEMIES,
  ...m7.ENEMIES,
  ...m8.ENEMIES,
  ...m9.ENEMIES,
  ...m10.ENEMIES,
  ...m11.ENEMIES,
  ...m12.ENEMIES,
};
export const WORLD_FEATURES: FeatureShapes<(typeof WORLD_FEATURE_KINDS)[number]> = {
  ...m4.FEATURES,
  ...m5.FEATURES,
  ...m6.FEATURES,
  ...m7.FEATURES,
  ...m8.FEATURES,
  ...m9.FEATURES,
  ...m10.FEATURES,
  ...m11.FEATURES,
  ...m12.FEATURES,
};
export const WORLD_AMBIENTS: AmbientDefs<(typeof WORLD_AMBIENT_IDS)[number]> = {
  ...m4.AMBIENTS,
  ...m5.AMBIENTS,
  ...m6.AMBIENTS,
  ...m7.AMBIENTS,
  ...m8.AMBIENTS,
  ...m9.AMBIENTS,
  ...m10.AMBIENTS,
  ...m11.AMBIENTS,
  ...m12.AMBIENTS,
};
export const WORLD_SFX: SfxRecipes<(typeof WORLD_SFX_NAMES)[number]> = {
  ...m4.SFX,
  ...m5.SFX,
  ...m6.SFX,
  ...m7.SFX,
  ...m8.SFX,
  ...m9.SFX,
  ...m10.SFX,
  ...m11.SFX,
  ...m12.SFX,
};
export const WORLD_TRACKS: TrackSources<(typeof WORLD_TRACK_IDS)[number]> = {
  ...m4.TRACKS,
  ...m5.TRACKS,
  ...m6.TRACKS,
  ...m7.TRACKS,
  ...m8.TRACKS,
  ...m9.TRACKS,
  ...m10.TRACKS,
  ...m11.TRACKS,
  ...m12.TRACKS,
};
export const WORLD_SVGS: readonly SvgAsset[] = [
  ...m4.SVGS,
  ...m5.SVGS,
  ...m6.SVGS,
  ...m7.SVGS,
  ...m8.SVGS,
  ...m9.SVGS,
  ...m10.SVGS,
  ...m11.SVGS,
  ...m12.SVGS,
];
