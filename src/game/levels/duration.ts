/**
 * Duración estimada de un nivel a partir de sus datos. TypeScript puro (sin Phaser).
 *
 * Los coeficientes son una estimación del ritmo de un niño que juega con calma; se calibran
 * cronometrando niveles reales en el móvil.
 */

import { flagTile } from './parse';
import { CHALLENGE_SHAPES } from './challenge-shapes';
import { RUN_SPEED, START_TILE, TILE, type LevelData } from './types';

/**
 * Segundos extra por cada elemento al jugar con calma: pararse, colocarse, saltar, subir y bajar. Los de
 * cada reto están en su entrada de `CHALLENGE_SHAPES`.
 */
export const CALM_SECONDS = { block: 2.5, platform: 1.5, step: 1, spikes: 1 } as const;

export interface Duration {
  /** Corriendo a tope sin pararse (en carrera la velocidad horizontal no cambia al saltar). */
  fastS: number;
  /** Con calma y golpeando todos los bloques. */
  calmS: number;
}

export function estimateDuration(level: LevelData): Duration {
  const fastS = ((flagTile(level) - START_TILE) * TILE) / RUN_SPEED;
  const calmS =
    fastS +
    CALM_SECONDS.block * level.blocks.length +
    CALM_SECONDS.platform * level.platforms.length +
    CALM_SECONDS.step * level.steps.length +
    CALM_SECONDS.spikes * level.spikes.length +
    level.challenges.reduce((sum, c) => sum + CHALLENGE_SHAPES[c.kind].calmSeconds, 0);
  // Las novedades del nivel suman o restan lo suyo.
  const extra = (level.features ?? []).map((f) => f.shape.seconds?.(f.data, level) ?? { fast: 0, calm: 0 });
  return { fastS: extra.reduce((s, e) => s + e.fast, fastS), calmS: extra.reduce((s, e) => s + e.calm, calmS) };
}

/** Límites de duración de un nivel (cada mundo da los suyos en `CourseRules.durationLimits`). */
export interface DurationLimits {
  /** Mínimo a tope, en s. */
  minFastS: number;
  /** Mínimo y máximo con calma, en s. */
  minCalmS: number;
  maxCalmS: number;
}

