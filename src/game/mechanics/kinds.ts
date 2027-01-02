/**
 * Junta las altas de los mundos 4 en adelante (spec `world-isolation`). No se toca al trabajar en un mundo: cada uno rellena los
 * archivos de su carpeta `mundo-N/`, que ya están aquí.
 */

import * as m4 from './mundo-4/kinds';
import * as m5 from './mundo-5/kinds';
import * as m6 from './mundo-6/kinds';
import * as m7 from './mundo-7/kinds';
import * as m8 from './mundo-8/kinds';
import * as m9 from './mundo-9/kinds';
import * as m10 from './mundo-10/kinds';
import * as m11 from './mundo-11/kinds';
import * as m12 from './mundo-12/kinds';

export const WORLD_CHALLENGE_KINDS = [
  ...m4.CHALLENGE_KINDS,
  ...m5.CHALLENGE_KINDS,
  ...m6.CHALLENGE_KINDS,
  ...m7.CHALLENGE_KINDS,
  ...m8.CHALLENGE_KINDS,
  ...m9.CHALLENGE_KINDS,
  ...m10.CHALLENGE_KINDS,
  ...m11.CHALLENGE_KINDS,
  ...m12.CHALLENGE_KINDS,
] as const;
export const WORLD_ENEMY_KINDS = [
  ...m4.ENEMY_KINDS,
  ...m5.ENEMY_KINDS,
  ...m6.ENEMY_KINDS,
  ...m7.ENEMY_KINDS,
  ...m8.ENEMY_KINDS,
  ...m9.ENEMY_KINDS,
  ...m10.ENEMY_KINDS,
  ...m11.ENEMY_KINDS,
  ...m12.ENEMY_KINDS,
] as const;
export const WORLD_FEATURE_KINDS = [
  ...m4.FEATURE_KINDS,
  ...m5.FEATURE_KINDS,
  ...m6.FEATURE_KINDS,
  ...m7.FEATURE_KINDS,
  ...m8.FEATURE_KINDS,
  ...m9.FEATURE_KINDS,
  ...m10.FEATURE_KINDS,
  ...m11.FEATURE_KINDS,
  ...m12.FEATURE_KINDS,
] as const;
export const WORLD_AMBIENT_IDS = [
  ...m4.AMBIENT_IDS,
  ...m5.AMBIENT_IDS,
  ...m6.AMBIENT_IDS,
  ...m7.AMBIENT_IDS,
  ...m8.AMBIENT_IDS,
  ...m9.AMBIENT_IDS,
  ...m10.AMBIENT_IDS,
  ...m11.AMBIENT_IDS,
  ...m12.AMBIENT_IDS,
] as const;
export const WORLD_GOAL_KINDS = [
  ...m4.GOAL_KINDS,
  ...m5.GOAL_KINDS,
  ...m6.GOAL_KINDS,
  ...m7.GOAL_KINDS,
  ...m8.GOAL_KINDS,
  ...m9.GOAL_KINDS,
  ...m10.GOAL_KINDS,
  ...m11.GOAL_KINDS,
  ...m12.GOAL_KINDS,
] as const;
export const WORLD_FINALE_KINDS = [
  ...m4.FINALE_KINDS,
  ...m5.FINALE_KINDS,
  ...m6.FINALE_KINDS,
  ...m7.FINALE_KINDS,
  ...m8.FINALE_KINDS,
  ...m9.FINALE_KINDS,
  ...m10.FINALE_KINDS,
  ...m11.FINALE_KINDS,
  ...m12.FINALE_KINDS,
] as const;
export const WORLD_SFX_NAMES = [
  ...m4.SFX_NAMES,
  ...m5.SFX_NAMES,
  ...m6.SFX_NAMES,
  ...m7.SFX_NAMES,
  ...m8.SFX_NAMES,
  ...m9.SFX_NAMES,
  ...m10.SFX_NAMES,
  ...m11.SFX_NAMES,
  ...m12.SFX_NAMES,
] as const;
export const WORLD_TRACK_IDS = [
  ...m4.TRACK_IDS,
  ...m5.TRACK_IDS,
  ...m6.TRACK_IDS,
  ...m7.TRACK_IDS,
  ...m8.TRACK_IDS,
  ...m9.TRACK_IDS,
  ...m10.TRACK_IDS,
  ...m11.TRACK_IDS,
  ...m12.TRACK_IDS,
] as const;

export type WorldEnemySpawn = m4.EnemySpawn | m5.EnemySpawn | m6.EnemySpawn | m7.EnemySpawn | m8.EnemySpawn | m9.EnemySpawn | m10.EnemySpawn | m11.EnemySpawn | m12.EnemySpawn;
