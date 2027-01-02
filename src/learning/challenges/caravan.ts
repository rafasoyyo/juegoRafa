/**
 * Reto «La caravana» (`docs/MUNDO-7.md`, reto C): llegan o se van camellos a la vista y hay que decir cuántos
 * quedan. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { byGrade, type Grade } from './grade';

export interface CaravanChallenge {
  start: number;
  /** Camellos que llegan (positivo) o se van (negativo), en orden. */
  changes: number[];
  options: number[];
  correct: number;
}

export const CARAVAN_MAX: Readonly<Record<AgeBand, number>> = { small: 5, medium: 10, big: 20 };
/** Los más que llegan o se van de una vez. */
export const CARAVAN_STEP: Readonly<Record<AgeBand, number>> = { small: 1, medium: 4, big: 5 };

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** `avoid`: la respuesta anterior, que no se repite. */
export function caravanChallenge(band: AgeBand, rng: Rng, grade: Grade = 2, avoid?: number): CaravanChallenge {
  const [max, step] = [CARAVAN_MAX[band], CARAVAN_STEP[band]];
  // En el grado 1 cambia un camello; en el 3, los más que admite la edad (con dos cambios, uno de ellos).
  const size = grade === 1 ? 1 : grade === 3 ? step : rng.int(Math.min(2, step), step);
  const low = band === 'big' ? 8 : 1;
  const totals = range(low, max).filter((n) => n !== avoid);
  const ways = totals.flatMap((total) =>
    [size, -size].flatMap((first) => {
      if (band !== 'big') return [{ total, changes: [first] }];
      const others = grade === 1 ? [1, -1] : [-4, -3, -2, 2, 3, 4];
      return others.map((second) => ({ total, changes: rng.next() < 0.5 ? [first, second] : [second, first] }));
    }),
  );
  const sum = (ns: readonly number[]): number => ns.reduce((a, b) => a + b, 0);
  const { total, changes } = rng.pick(
    ways.filter(({ total: t, changes: c }) => {
      const start = t - sum(c);
      // Ni se vacía ni se pasa del tope en ningún momento, y al final no queda como empezó.
      return sum(c) !== 0 && start >= low && start <= max && start + c[0]! >= 1 && start + c[0]! <= max;
    }),
  );
  const start = total - sum(changes);
  // Lo que sale si no se mira el cambio, o si se mira uno de los dos.
  const slips = [start, ...(changes.length > 1 ? [start + changes[0]!] : [])];
  const pool = [...new Set([...slips, ...rng.shuffle(range(Math.max(1, total - 5), Math.min(max, total + 5)))])].filter((n) => n !== total);
  const wrong = byGrade(pool, (n) => Math.abs(n - total), grade).slice(0, band === 'small' ? 1 : 2);
  const options = rng.shuffle([total, ...wrong]);
  return { start, changes, options, correct: options.indexOf(total) };
}

/** Caravanas de un nivel: dos seguidas no acaban con los mismos camellos. */
export function caravans(band: AgeBand, rng: Rng): (grade?: Grade) => CaravanChallenge {
  let last: number | undefined;
  return (grade) => {
    const next = caravanChallenge(band, rng, grade, last);
    last = next.options[next.correct];
    return next;
  };
}
