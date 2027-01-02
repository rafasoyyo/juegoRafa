/**
 * Reto «El puente de los escribas» (`docs/MUNDO-5.md`, reto B): cuántas piedras dice el número de la losa,
 * escrito con palitos (1) y asas (10). TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import type { Grade } from './grade';

export interface ScribeBridgeChallenge {
  /** El número de la losa. */
  target: number;
  /** Lo que lleva cada bloque. */
  options: number[];
  /** Bloque con tantas piedras como dice la losa. */
  correct: number;
  /** Los bloques llevan cifras en vez de piedras. */
  digits: boolean;
}

export const TEN = 10;
export const MAX_NUMBER = 50;

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** Números que se confunden con `n` al leerlo: las asas por los palitos, una decena o uno de más o de menos. */
function slips(n: number, max: number): number[] {
  const swapped = (n % TEN) * TEN + Math.floor(n / TEN);
  const near = [n - TEN, n + TEN, n - 1, n + 1].filter((m) => m >= TEN && m <= max);
  return [...new Set(swapped >= TEN && swapped <= max && swapped !== n ? [swapped, ...near] : near)];
}

function others(band: AgeBand, rng: Rng, n: number, grade: Grade): number[] {
  if (band === 'small') return [rng.pick(range(1, 5).filter((m) => (grade === 3 ? Math.abs(m - n) === 1 : Math.abs(m - n) >= 2)))];
  if (band === 'medium') {
    // Una de diferencia entre un grupo y el siguiente: hay que leer hasta el último palito.
    if (grade === 3) return n === 10 ? [11, 12] : n === 15 ? [13, 14] : [n - 1, n + 1];
    // Dos piedras de diferencia, al menos, entre todos: no hay que contar con lupa.
    const far = range(10, 15).filter((m) => Math.abs(m - n) >= 2);
    const pairs = far.flatMap((a) => far.filter((b) => b - a >= 2).map((b) => [a, b]));
    return rng.pick(pairs);
  }
  // Cambiar asas por palitos es el error que más enseña: si se puede, siempre está.
  const [first, ...rest] = slips(n, BIG_MAX[grade]);
  return [first!, rng.pick(rest)];
}

const BIG_MAX: Record<Grade, number> = { 1: 20, 2: 35, 3: MAX_NUMBER };

function numbers(band: AgeBand, grade: Grade): number[] {
  if (band === 'small') return range(1, grade === 1 ? 3 : 5);
  if (band === 'medium') return range(10, grade === 1 ? 12 : 15);
  return range(10, BIG_MAX[grade]);
}

/** `used`: números que ya han salido, para no repetirlos mientras queden otros. `grade`: hasta qué número y cuánto se parecen los demás. */
export function scribeBridgeChallenge(band: AgeBand, rng: Rng, used: readonly number[] = [], grade: Grade = 2): ScribeBridgeChallenge {
  const all = numbers(band, grade);
  const fresh = all.filter((n) => !used.includes(n));
  const target = rng.pick(fresh.length > 0 ? fresh : all);
  const options = rng.shuffle([target, ...others(band, rng, target, grade)]);
  return { target, options, correct: options.indexOf(target), digits: band === 'big' };
}

/** Puentes de un nivel: no se repite número. */
export function scribeBridges(band: AgeBand, rng: Rng, grade?: Grade): () => ScribeBridgeChallenge {
  const used: number[] = [];
  return () => {
    const next = scribeBridgeChallenge(band, rng, used, grade);
    used.push(next.target);
    return next;
  };
}
