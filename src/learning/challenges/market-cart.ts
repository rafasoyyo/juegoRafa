/**
 * Reto «El carro del mercado» (`docs/MUNDO-6.md`, reto C): cuánta fruta falta para que las cajas lleven lo mismo
 * y, desde los 7 años, qué cajas de 10 y qué sueltas hacen el número del pedido. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { byGrade, type Grade } from './grade';

/** Lo que lleva un bloque: cajas de 10 y fruta suelta. */
export interface FruitLoad {
  tens: number;
  ones: number;
}

export interface MarketCartChallenge {
  /** Fruta que cabe en cada caja del carro, y la que hay en cada una. Con pedido, el carro va vacío. */
  size: number;
  boxes: number[];
  /** Número del pedido, si lo hay. */
  order?: number;
  options: FruitLoad[];
  correct: number;
}

/** Fruta suelta que cabe en un bloque. */
export const MAX_LOOSE = 5;
export const MAX_ORDER = 50;

const ones = (n: number): FruitLoad => ({ tens: 0, ones: n });
const amount = (l: FruitLoad): number => l.tens * 10 + l.ones;
const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** `avoid`: la respuesta anterior, que no se repite. */
export function marketCartChallenge(band: AgeBand, rng: Rng, grade: Grade = 2, avoid?: number): MarketCartChallenge {
  if (band !== 'big') {
    const size = band === 'medium' ? 5 : grade === 1 ? rng.int(1, 3) : rng.int(2, 3);
    const most = band === 'medium' ? 4 : size;
    const missing = grade === 1 ? 1 : rng.pick(range(grade === 3 ? 2 : 1, most).filter((n) => n !== avoid || most === 2));
    const pool = range(1, band === 'medium' ? 5 : 4).filter((n) => n !== missing);
    const wrong = byGrade(rng.shuffle(pool), (n) => Math.abs(n - missing), grade).slice(0, band === 'small' ? 1 : 2);
    return build(rng, { size, boxes: [size, size - missing] }, ones(missing), wrong.map(ones));
  }
  const right = rng.pick(
    range(grade === 3 ? 3 : 1, grade === 1 ? 2 : 4)
      .flatMap((tens) => range(grade === 1 ? 1 : 2, MAX_LOOSE - 1).map((n) => ({ tens, ones: n })))
      .filter((l) => amount(l) !== avoid && l.tens !== l.ones),
  );
  const { tens, ones: loose } = right;
  // Cambiar cajas por sueltas: 23 no es 32.
  const swapped = { tens: loose, ones: tens };
  const near = [{ tens, ones: loose + rng.pick([-1, 1]) }, { tens: tens + rng.pick([-1, 1]), ones: loose }];
  const wrong = grade === 3 ? near : grade === 2 ? [swapped, rng.pick(near)] : [{ tens: tens + 2, ones: loose }, { tens, ones: loose > 2 ? loose - 2 : loose + 2 }];
  return { ...build(rng, { size: 10, boxes: [] }, right, wrong), order: amount(right) };
}

function build(rng: Rng, cart: Pick<MarketCartChallenge, 'size' | 'boxes'>, right: FruitLoad, wrong: FruitLoad[]): MarketCartChallenge {
  const options = rng.shuffle([right, ...wrong]);
  return { ...cart, options, correct: options.indexOf(right) };
}

/** Carros de un nivel: dos seguidos no tienen la misma respuesta, salvo que solo haya una posible. */
export function marketCarts(band: AgeBand, rng: Rng): (grade?: Grade) => MarketCartChallenge {
  let last: number | undefined;
  return (grade) => {
    const next = marketCartChallenge(band, rng, grade, last);
    last = amount(next.options[next.correct]!);
    return next;
  };
}
