/**
 * Reto «La puerta de las monedas» (`docs/MUNDO-7.md`, reto B): pagar justo echando monedas en la bandeja, una por
 * golpe. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { solution, type AnswerRule } from './ladder';
import type { Grade } from './grade';

export const COINS = [1, 2, 5] as const;

export interface CoinGateChallenge {
  price: number;
  /** Lo que echa cada bloque. Con 3-4 años son monedas de 1, sueltas o de dos en dos. */
  amounts: readonly number[];
  /** Moneda que ya está en la bandeja, si el cartel pide una forma de pagar. */
  paid: number;
  /** Huecos de la bandeja que quedan por llenar: solo desde los 7 años. */
  holes?: number;
}

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** Las monedas de menos con las que se paga `price`, de mayor a menor. */
export function fewestCoins(price: number): number[] {
  return solution({ mode: 'suma', amounts: COINS, target: price }).map((i) => COINS[i]!);
}

export const payRule = (c: CoinGateChallenge): AnswerRule => ({
  mode: 'suma',
  amounts: c.amounts,
  target: c.price - c.paid,
  ...(c.holes === undefined ? {} : { maxHits: c.holes }),
});

/** `avoid`: el precio anterior, que no se repite. */
export function coinGateChallenge(band: AgeBand, rng: Rng, grade: Grade = 2, avoid?: number): CoinGateChallenge {
  const fresh = (prices: number[]): number => rng.pick(prices.filter((p) => p !== avoid));
  if (band === 'small') return { price: fresh(grade === 1 ? [1, 2] : grade === 3 ? [2, 3] : [1, 2, 3]), amounts: rng.shuffle([1, 2]), paid: 0 };
  const coins = (p: number): number => fewestCoins(p).length;
  const fits = (p: number): boolean => (grade === 1 ? coins(p) <= 2 : grade === 3 ? coins(p) >= 3 : coins(p) >= 2);
  const amounts = rng.shuffle([...COINS]);
  if (band === 'medium') return { price: fresh(range(3, 10).filter(fits)), amounts, paid: 0 };
  const price = fresh(range(6, 20).filter((p) => fits(p) && coins(p) <= 4));
  // Con una moneda ya puesta, a veces hay que pagar de otra forma que la más corta.
  const other = [1, 2].filter((c) => coins(price - c) <= 4 && coins(price - c) >= 2);
  const paid = grade === 1 || rng.next() < 0.5 || other.length === 0 ? 0 : rng.pick(other);
  return { price, amounts, paid, holes: coins(price - paid) };
}

/** Puertas de un nivel: dos seguidas no tienen el mismo precio. */
export function coinGates(band: AgeBand, rng: Rng): (grade?: Grade) => CoinGateChallenge {
  let last: number | undefined;
  return (grade) => {
    const next = coinGateChallenge(band, rng, grade, last);
    last = next.price;
    return next;
  };
}
