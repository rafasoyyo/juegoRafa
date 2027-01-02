/**
 * Reto «La balanza del zoco» (`docs/MUNDO-7.md`, reto A): qué pesa deja los dos platos igual. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { byGrade, type Grade } from './grade';

export interface SoukScaleChallenge {
  /** Lo que pesa el plato lleno. */
  full: number;
  /** Lo que ya hay en el otro: 0 si está vacío. */
  have: number;
  /** Las pesas y los platos llevan cifras en vez de puntos. */
  digits: boolean;
  options: number[];
  correct: number;
}

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** `avoid`: la respuesta anterior, que no se repite. */
export function soukScaleChallenge(band: AgeBand, rng: Rng, grade: Grade = 2, avoid?: number): SoukScaleChallenge {
  const most = band === 'big' ? 9 : 5;
  // En el grado 1 tiene que caber una pesa muy distinta; en el 3, las dos vecinas.
  const missing = rng.pick(range(band === 'big' ? 3 : grade === 3 ? 2 : 1, grade === 3 ? most - 1 : most).filter((n) => n !== avoid));
  const have = band === 'small' ? 0 : band === 'medium' ? rng.int(1, 10 - missing) : rng.int(Math.max(2, 11 - missing), 20 - missing);
  const top = band === 'big' ? 12 : band === 'medium' ? 6 : 5;
  const wrong = byGrade(rng.shuffle(range(1, top).filter((n) => n !== missing)), (n) => Math.abs(n - missing), grade).slice(0, band === 'small' ? 1 : 2);
  const options = rng.shuffle([missing, ...wrong]);
  return { full: have + missing, have, digits: band === 'big', options, correct: options.indexOf(missing) };
}

/** Balanzas de un nivel: dos seguidas no tienen la misma respuesta. */
export function soukScales(band: AgeBand, rng: Rng): (grade?: Grade) => SoukScaleChallenge {
  let last: number | undefined;
  return (grade) => {
    const next = soukScaleChallenge(band, rng, grade, last);
    last = next.options[next.correct];
    return next;
  };
}
