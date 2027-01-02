/**
 * Reto «Los engranajes» (`docs/MUNDO-10.md`, reto A): a la fila que mueve la puerta le falta una rueda o, desde los
 * 7 años, hay que decir hacia dónde gira la última. El tamaño de una rueda son sus dientes. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import type { Grade } from './grade';

/** Sentido de giro: 1, como las agujas del reloj. */
export type Spin = 1 | -1;

export type GearsChallenge =
  | {
      ask: 'hueco';
      /** Ruedas a los lados del hueco. */
      sides: readonly [number, number];
      /** Dientes de la que cabe. */
      hole: number;
      options: number[];
      correct: number;
    }
  | {
      ask: 'giro';
      /** Dientes de cada rueda, de izquierda a derecha. */
      row: number[];
      /** Hacia dónde gira la primera. */
      first: Spin;
      options: Spin[];
      correct: number;
    };

export const MIN_TEETH = 8;
export const MAX_TEETH = 20;

/** Dientes que separan las ruedas de los bloques, en cada grado. */
const STEP: Record<'small' | 'medium', Record<Grade, number>> = {
  small: { 1: 10, 2: 8, 3: 5 },
  medium: { 1: 6, 2: 5, 3: 3 },
};
/** Ruedas de la fila a los 7-8 años. */
const ROW: Record<Grade, readonly number[]> = { 1: [2], 2: [2, 3], 3: [3, 4] };
const SIDES = [14, 16, 18] as const;
const ROW_TEETH = [10, 12, 14] as const;

/** Cada rueda gira al revés que su vecina. */
export const spinOf = (first: Spin, index: number): Spin => (index % 2 === 0 ? first : (-first as Spin));

export function gearsChallenge(band: AgeBand, rng: Rng, grade: Grade = 2): GearsChallenge {
  if (band === 'big') {
    const n = rng.pick(ROW[grade]);
    const first = rng.pick([1, -1] as const);
    // Las flechas no cambian de sitio: la izquierda gira hacia la izquierda.
    const options: Spin[] = [-1, 1];
    return { ask: 'giro', row: Array.from({ length: n }, () => rng.pick(ROW_TEETH)), first, options, correct: options.indexOf(spinOf(first, n - 1)) };
  }
  const count = band === 'small' ? 2 : 3;
  const step = STEP[band][grade];
  const from = rng.int(MIN_TEETH, MAX_TEETH - step * (count - 1));
  const options = rng.shuffle(Array.from({ length: count }, (_, i) => from + i * step));
  const correct = rng.int(0, count - 1);
  return { ask: 'hueco', sides: [rng.pick(SIDES), rng.pick(SIDES)], hole: options[correct]!, options, correct };
}

const keyOf = (c: GearsChallenge): string => (c.ask === 'giro' ? `${c.row.length} ${c.first}` : String(c.hole));

/** Filas de un nivel: dos seguidas no piden lo mismo. */
export function gearRows(band: AgeBand, rng: Rng): (grade?: Grade) => GearsChallenge {
  let last = '';
  return (grade) => {
    let next = gearsChallenge(band, rng, grade);
    while (keyOf(next) === last) next = gearsChallenge(band, rng, grade);
    last = keyOf(next);
    return next;
  };
}
