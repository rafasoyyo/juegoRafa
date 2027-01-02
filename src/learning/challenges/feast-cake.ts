/**
 * Reto «La tarta del banquete» (`docs/MUNDO-8.md`, reto C): cortarla para que a cada invitado le toque lo mismo y,
 * desde los 7 años, qué trozo es mayor o qué corte da lo mismo que un trozo. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { fair, HALF, isFair, QUARTER, sum, THIRD, WHOLE, type Cut } from './fractions';
import { byGrade, type Grade } from './grade';

export interface FeastCakeChallenge {
  /** `repartir`: un trozo igual para cada invitado. `mayor`: el trozo más grande. `igual`: lo mismo que `sample`. */
  ask: 'repartir' | 'mayor' | 'igual';
  guests: number;
  /** Trozo del primer invitado, si se pide otro igual. */
  sample?: number;
  /** Cada bloque lleva una tarta cortada (`repartir`) o uno o varios trozos. */
  options: Cut[];
  correct: number;
}

interface Wrong {
  cut: Cut;
  /** Lo que se parece a la buena: 1, se ve de lejos; 3, casi igual. */
  like: Grade;
}

/** Cortes que no valen para `n` invitados. */
const WRONG: Readonly<Record<2 | 3 | 4, readonly Wrong[]>> = {
  2: [{ cut: [WHOLE], like: 1 }, { cut: [10, 2], like: 2 }, { cut: [9, 3], like: 2 }, { cut: [8, 4], like: 3 }, { cut: [7, 5], like: 3 }],
  3: [{ cut: [WHOLE], like: 1 }, { cut: fair(2), like: 1 }, { cut: fair(6), like: 1 }, { cut: [8, 2, 2], like: 2 }, { cut: fair(4), like: 2 }, { cut: [6, 3, 3], like: 3 }, { cut: [5, 5, 2], like: 3 }],
  4: [{ cut: [WHOLE], like: 1 }, { cut: fair(2), like: 1 }, { cut: [6, 2, 2, 2], like: 2 }, { cut: fair(3), like: 2 }, { cut: fair(6), like: 2 }, { cut: [4, 2, 4, 2], like: 3 }, { cut: [4, 3, 2, 3], like: 3 }],
};

const BIGGER: Readonly<Record<Grade, readonly (readonly number[])[]>> = {
  1: [[8, THIRD, 1], [HALF, QUARTER, 1], [9, HALF, 2]],
  2: [[HALF, QUARTER, 2], [HALF, THIRD, 2], [8, HALF, QUARTER]],
  3: [[HALF, THIRD, QUARTER], [THIRD, QUARTER, 2]],
};

const SAME: readonly { sample: number; right: Cut[]; wrong: Cut[] }[] = [
  { sample: HALF, right: [[QUARTER, QUARTER], [2, 2, 2]], wrong: [[2], [QUARTER], [THIRD], [QUARTER, 2], [THIRD, THIRD], [QUARTER, QUARTER, QUARTER]] },
  { sample: THIRD, right: [[2, 2]], wrong: [[1], [2], [QUARTER], [QUARTER, 2], [HALF], [QUARTER, QUARTER, QUARTER]] },
  { sample: 9, right: [[HALF, QUARTER], [QUARTER, QUARTER, QUARTER]], wrong: [[QUARTER], [HALF], [THIRD, THIRD], [QUARTER, QUARTER], [HALF, THIRD]] },
];

const id = (c: FeastCakeChallenge): string => `${c.ask}:${c.guests}:${c.sample ?? ''}:${sum(c.options[c.correct]!)}`;

export function feastCakeChallenge(band: AgeBand, rng: Rng, grade: Grade = 2): FeastCakeChallenge {
  if (band !== 'big') {
    const guests = band === 'small' ? 2 : rng.pick([3, 4] as const);
    const all = rng.shuffle(WRONG[guests]);
    // En el grado 2 se mezclan: una que se ve de lejos y otra que hay que mirar.
    const near = all.filter((w) => w.like === grade);
    const wrong = [...near, ...all.filter((w) => !near.includes(w) && Math.abs(w.like - grade) === 1)].slice(0, band === 'small' ? 1 : 2);
    return build(rng, { ask: 'repartir', guests }, fair(guests), wrong.map((w) => w.cut));
  }
  if (rng.next() < 0.5) {
    const [right, ...wrong] = rng.pick(BIGGER[grade]);
    return build(rng, { ask: 'mayor', guests: 1 }, [right!], wrong.map((n) => [n]));
  }
  const { sample, right, wrong } = rng.pick(SAME);
  const gap = (c: Cut): number => Math.abs(sum(c) - sample);
  const bad = byGrade(rng.shuffle(wrong.filter((c) => (grade === 1 ? gap(c) >= 2 : grade === 3 ? gap(c) <= 2 : true))), gap, grade).slice(0, 2);
  return build(rng, { ask: 'igual', guests: 2, sample }, rng.pick(right), bad);
}

function build(rng: Rng, c: Pick<FeastCakeChallenge, 'ask' | 'guests' | 'sample'>, right: Cut, wrong: Cut[]): FeastCakeChallenge {
  const options = rng.shuffle([right, ...wrong]);
  return { ...c, options, correct: options.indexOf(right) };
}

/** ¿Vale `cut` para lo que se pide? */
export function serves(c: FeastCakeChallenge, cut: Cut): boolean {
  if (c.ask === 'repartir') return cut.length === c.guests && isFair(cut);
  if (c.ask === 'igual') return sum(cut) === c.sample;
  return sum(cut) === Math.max(...c.options.map(sum));
}

/** Banquetes de un nivel: dos seguidos no piden lo mismo, salvo que solo haya una posibilidad. */
export function feastCakes(band: AgeBand, rng: Rng): (grade?: Grade) => FeastCakeChallenge {
  let last: string | undefined;
  return (grade) => {
    let next = feastCakeChallenge(band, rng, grade);
    for (let t = 0; t < 30 && band !== 'small' && id(next) === last; t++) next = feastCakeChallenge(band, rng, grade);
    last = id(next);
    return next;
  };
}
