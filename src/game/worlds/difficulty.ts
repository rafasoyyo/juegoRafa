/**
 * Dificultad que sube (specs `level-courses`, `level-enemies` y `course-challenges`), para los mundos con
 * `risingDifficulty`: el grado de cada reto y las reglas que comprueban las pruebas. TypeScript puro.
 */

import { CASTLE_GRADE, gradeAt, type Grade } from '../../learning/challenges/grade';
import type { ChallengeKind } from '../levels/types';
import { WORLD_ENEMY_KINDS } from '../mechanics/kinds';
import type { WorldDef } from './types';

/** Lo que hace falta de un mundo para medir su dificultad. */
export type Measured = Pick<WorldDef, 'id' | 'levels' | 'enemies' | 'course'>;

/** Grado del reto `kind` en el nivel `level`, o en el castillo. Sin `risingDifficulty`, ninguno. */
export function challengeGrade(world: Pick<WorldDef, 'levels' | 'risingDifficulty'>, kind: ChallengeKind, level: number | 'castle'): Grade | undefined {
  if (!world.risingDifficulty) return undefined;
  if (level === 'castle') return CASTLE_GRADE;
  const first = world.levels.findIndex((l) => l.challenges.some((c) => c.kind === kind)) + 1;
  return gradeAt(first, level);
}

/** Lo que no puede bajar, nivel a nivel. */
function counts(world: Measured): { rivales: readonly number[]; fosos: readonly number[]; retos: readonly number[] } {
  return { rivales: world.enemies.perLevel, fosos: world.course.spikesPerLevel, retos: world.levels.map((l) => l.challenges.length) };
}

/**
 * Dónde baja la dificultad de `world`: de un nivel al siguiente y, en rivales y fosos, frente al mismo nivel de
 * los mundos `earlier`. Vacío si sube bien.
 */
export function difficultyErrors(world: Measured, earlier: readonly Measured[]): string[] {
  const errors: string[] = [];
  const own = counts(world);
  for (const what of ['rivales', 'fosos', 'retos'] as const) {
    const values = own[what];
    values.forEach((n, i) => {
      if (i > 0 && n < values[i - 1]!) errors.push(`${world.id}: el nivel ${i + 1} tiene menos ${what} (${n}) que el ${i} (${values[i - 1]})`);
    });
    const last = values.length;
    if (last > 1 && values[last - 1]! <= values[0]!) errors.push(`${world.id}: el nivel ${last} no tiene más ${what} que el 1`);
  }
  for (const other of earlier) {
    const before = counts(other);
    for (const what of ['rivales', 'fosos'] as const) {
      own[what].forEach((n, i) => {
        const min = before[what][i] ?? 0;
        if (n < min) errors.push(`${world.id}: el nivel ${i + 1} tiene menos ${what} (${n}) que el de ${other.id} (${min})`);
      });
    }
  }
  return errors;
}

/** Rivales de `world` que no son suyos: los comunes de los mundos 1 a 3 y los que usa otro de `others`. */
export function borrowedRivals(world: Measured, others: readonly Measured[]): string[] {
  const own: readonly string[] = WORLD_ENEMY_KINDS;
  return world.enemies.kinds
    .map((k) => k.kind)
    .filter((kind) => !own.includes(kind) || others.some((o) => o.id !== world.id && o.enemies.kinds.some((k) => k.kind === kind)));
}
