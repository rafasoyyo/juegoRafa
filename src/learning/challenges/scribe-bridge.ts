/**
 * Reto «El puente de los escribas» (`docs/MUNDO-5.md`, reto B): cuántas piedras dice el número de la losa,
 * escrito con palitos (1) y asas (10). TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';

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
function slips(n: number): number[] {
  const swapped = (n % TEN) * TEN + Math.floor(n / TEN);
  const near = [n - TEN, n + TEN, n - 1, n + 1].filter((m) => m >= TEN && m <= MAX_NUMBER);
  return [...new Set(swapped >= TEN && swapped <= MAX_NUMBER && swapped !== n ? [swapped, ...near] : near)];
}

function others(band: AgeBand, rng: Rng, n: number): number[] {
  if (band === 'small') return [rng.pick(range(1, 5).filter((m) => Math.abs(m - n) >= 2))];
  if (band === 'medium') {
    // Dos piedras de diferencia, al menos, entre todos: no hay que contar con lupa.
    const far = range(10, 15).filter((m) => Math.abs(m - n) >= 2);
    const pairs = far.flatMap((a) => far.filter((b) => b - a >= 2).map((b) => [a, b]));
    return rng.pick(pairs);
  }
  // Cambiar asas por palitos es el error que más enseña: si se puede, siempre está.
  const [first, ...rest] = slips(n);
  return [first!, rng.pick(rest)];
}

const NUMBERS: Record<AgeBand, readonly number[]> = { small: range(1, 5), medium: range(10, 15), big: range(10, MAX_NUMBER) };

/** `used`: números que ya han salido, para no repetirlos mientras queden otros. */
export function scribeBridgeChallenge(band: AgeBand, rng: Rng, used: readonly number[] = []): ScribeBridgeChallenge {
  const fresh = NUMBERS[band].filter((n) => !used.includes(n));
  const target = rng.pick(fresh.length > 0 ? fresh : NUMBERS[band]);
  const options = rng.shuffle([target, ...others(band, rng, target)]);
  return { target, options, correct: options.indexOf(target), digits: band === 'big' };
}

/** Puentes de un nivel: no se repite número. */
export function scribeBridges(band: AgeBand, rng: Rng): () => ScribeBridgeChallenge {
  const used: number[] = [];
  return () => {
    const next = scribeBridgeChallenge(band, rng, used);
    used.push(next.target);
    return next;
  };
}
