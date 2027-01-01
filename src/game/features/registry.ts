/** Novedades de nivel: la parte pura de todas y lo que el motor calcula con ellas. TypeScript puro. */

import { NORMAL_JUMP, type JumpProfile } from '../levels/jump';
import type { LevelData } from '../levels/types';
import { WORLD_FEATURES } from '../mechanics/data';
import { WORLD_FEATURE_KINDS } from '../mechanics/kinds';
import type { FeatureShape, FeatureZone } from './feature';

/** Cada una es también su clave en el JSON del nivel. */
export const FEATURE_KINDS = WORLD_FEATURE_KINDS;
export const FEATURES: Readonly<Record<string, FeatureShape>> = WORLD_FEATURES;

/** Novedad de un nivel ya leída. */
export interface LevelFeature {
  kind: string;
  shape: FeatureShape;
  data: unknown;
}

/** Salto del zorro en `x` (baldosas). Sin novedades, siempre `NORMAL_JUMP`. */
export function jumpAt(features: readonly LevelFeature[] | undefined, x: number): Readonly<JumpProfile> {
  let jump: Readonly<JumpProfile> = NORMAL_JUMP;
  if (features) for (const f of features) if (f.shape.jumpAt) jump = f.shape.jumpAt(f.data, x, jump);
  return jump;
}

/** Tramos que ocupan las novedades del nivel, en baldosas. */
export function featureZones(level: LevelData): (FeatureZone & { everywhere: boolean })[] {
  return (level.features ?? []).flatMap((f) => f.shape.zones(f.data, level).map((z) => ({ ...z, everywhere: f.shape.everywhere === true })));
}

/** Bloques «?» que cuentan para las estrellas. */
export function countedBlocks(level: Pick<LevelData, 'blocks' | 'features'>): number {
  return (level.features ?? []).reduce((n, f) => (f.shape.blocksTotal ? Math.min(n, f.shape.blocksTotal(f.data, level as LevelData)) : n), level.blocks.length);
}
