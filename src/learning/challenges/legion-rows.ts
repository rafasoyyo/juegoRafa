/**
 * Reto «La legión en filas» (`docs/MUNDO-6.md`, reto A): cuántos soldados le faltan a la fila corta para que
 * todas sean iguales y, desde los 7 años, cuántos hay en total. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { byGrade, type Grade } from './grade';

export interface LegionRowsChallenge {
  /** Soldados de una fila completa. */
  size: number;
  /** Soldados que hay en cada fila, de arriba abajo. Si a una le faltan, es la última. */
  rows: number[];
  /** `grupo`: los bloques llevan los soldados que faltan. `total`: llevan la cifra de todos. */
  ask: 'grupo' | 'total';
  options: number[];
  correct: number;
}

/** Filas completas y soldados por fila. */
export const LEGION = { maxRows: 4, maxSize: 5 } as const;

/** `avoid`: la respuesta anterior, que no se repite. */
export function legionRowsChallenge(band: AgeBand, rng: Rng, grade: Grade = 2, avoid?: number): LegionRowsChallenge {
  if (band === 'small') {
    // En el grado 1 falta uno y el otro bloque trae de más; en los demás pueden faltar los dos.
    const missing = grade === 1 ? 1 : rng.pick([1, 2].filter((n) => n !== avoid));
    const wrong = grade === 1 ? 3 : grade === 3 ? 3 - missing : rng.pick([1, 2, 3].filter((n) => n !== missing));
    return build(rng, 2, [2, ...(rng.next() < 0.5 ? [2] : []), 2 - missing], 'grupo', missing, [wrong]);
  }
  if (band === 'medium') {
    const size = grade === 3 ? LEGION.maxSize : rng.int(3, LEGION.maxSize);
    const missing = grade === 1 ? 1 : rng.pick(range(1, size - 1).filter((n) => n !== avoid));
    const wrong = byGrade(rng.shuffle(range(1, 5).filter((n) => n !== missing)), (n) => Math.abs(n - missing), grade).slice(0, 2);
    return build(rng, size, [size, size, size - missing], 'grupo', missing, wrong);
  }
  const shapes = range(2, LEGION.maxRows)
    .flatMap((rows) => range(2, LEGION.maxSize).map((size) => ({ rows, size })))
    .filter(({ rows, size }) => rows * size !== avoid && (grade === 1 ? rows === 2 : grade === 3 ? size >= 4 && rows >= 3 : true));
  const { rows, size } = rng.pick(shapes);
  const total = rows * size;
  const near = [total - 1, total + 1];
  // Una fila de más o de menos: lo que sale si se cuenta mal una fila.
  const row = [total - size, total + size];
  const wrong = grade === 3 ? near : grade === 1 ? [total + size + 2, total * 2 + 3] : [rng.pick(row), rng.pick(near.filter((n) => !row.includes(n)))];
  return build(rng, size, Array.from({ length: rows }, () => size), 'total', total, wrong);
}

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);

function build(rng: Rng, size: number, rows: number[], ask: 'grupo' | 'total', right: number, wrong: number[]): LegionRowsChallenge {
  const options = rng.shuffle([right, ...wrong]);
  return { size, rows, ask, options, correct: options.indexOf(right) };
}

/** Legiones de un nivel: dos seguidas no tienen la misma respuesta, salvo que solo haya una posible. */
export function legionRows(band: AgeBand, rng: Rng): (grade?: Grade) => LegionRowsChallenge {
  let last: number | undefined;
  return (grade) => {
    const next = legionRowsChallenge(band, rng, grade, last);
    last = next.options[next.correct];
    return next;
  };
}
