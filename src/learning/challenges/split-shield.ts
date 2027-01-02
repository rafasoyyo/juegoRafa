/**
 * Reto «El escudo partido» (`docs/MUNDO-8.md`, reto A): al escudo de la puerta le falta una parte y hay que dar el
 * trozo, o los trozos, que la llenan justo. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { HALF, QUARTER, sum, THIRD, WHOLE, type Cut } from './fractions';
import { byGrade, type Grade } from './grade';

export interface SplitShieldChallenge {
  /** Dónde empieza el hueco y cuánto ocupa, en doceavos de vuelta. */
  from: number;
  hole: number;
  /** Trozos de cada bloque. */
  options: Cut[];
  correct: number;
}

interface Family {
  hole: number;
  right: Cut[];
  wrong: Cut[];
}

/** Las malas de cada hueco van de mitades, tercios y cuartos: a veces sobra y a veces falta. */
const FAMILIES: Record<AgeBand, readonly Family[]> = {
  small: [{ hole: HALF, right: [[HALF]], wrong: [[2], [QUARTER], [THIRD], [8], [9]] }],
  medium: [
    { hole: HALF, right: [[HALF]], wrong: [[2], [QUARTER], [THIRD], [8], [9]] },
    { hole: QUARTER, right: [[QUARTER]], wrong: [[1], [2], [THIRD], [HALF], [8]] },
  ],
  big: [
    { hole: 9, right: [[HALF, QUARTER], [QUARTER, QUARTER, QUARTER]], wrong: [[QUARTER], [HALF], [QUARTER, QUARTER], [THIRD, THIRD], [HALF, THIRD], [THIRD, THIRD, QUARTER]] },
    { hole: HALF, right: [[QUARTER, QUARTER]], wrong: [[QUARTER], [2], [HALF, QUARTER], [QUARTER, QUARTER, QUARTER], [THIRD], [THIRD, QUARTER], [THIRD, THIRD]] },
  ],
};

/** Lo que se aparta una mala de la buena, en doceavos, en cada grado. */
const FAR: Record<Grade, readonly [from: number, to: number]> = { 1: [3, WHOLE], 2: [1, WHOLE], 3: [1, 2] };

/** `avoid`: el hueco anterior, que no se repite si hay otro. */
export function splitShieldChallenge(band: AgeBand, rng: Rng, grade: Grade = 2, avoid?: number): SplitShieldChallenge {
  const all = FAMILIES[band];
  const { hole, right, wrong } = rng.pick(all.length > 1 ? all.filter((f) => f.hole !== avoid) : all);
  const gap = (c: Cut): number => Math.abs(sum(c) - hole);
  const [from, to] = FAR[grade];
  const good = rng.pick(right);
  const bad = byGrade(rng.shuffle(wrong.filter((c) => gap(c) >= from && gap(c) <= to)), gap, grade).slice(0, band === 'small' ? 1 : 2);
  const options = rng.shuffle([good, ...bad]);
  // Recto en el grado 1; en el 3, siempre girado.
  const turn = grade === 1 ? rng.pick([0, 6]) : grade === 2 ? rng.pick([0, 3, 6, 9]) : rng.pick([1, 2, 4, 5, 7, 8, 10, 11]);
  return { from: turn, hole, options, correct: options.indexOf(good) };
}

/** Escudos de un nivel: dos seguidos no tienen el mismo hueco, salvo que solo haya uno posible. */
export function splitShields(band: AgeBand, rng: Rng): (grade?: Grade) => SplitShieldChallenge {
  let last: number | undefined;
  return (grade) => {
    const next = splitShieldChallenge(band, rng, grade, last);
    last = next.hole;
    return next;
  };
}
