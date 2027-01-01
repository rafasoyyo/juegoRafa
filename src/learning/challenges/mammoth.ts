/**
 * Reto «El mamut» (`docs/MUNDO-4.md`, reto C): qué cesto lleva la hierba que pide la marca. Las cantidades
 * son puñados enteros. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { byGrade, type Grade } from './grade';

/** `same`: el cesto de siempre. Los otros caben lo mismo con otra forma. */
export type BasketShape = 'same' | 'tall' | 'wide';

export interface Basket {
  shape: BasketShape;
  /** Puñados de hierba que lleva. */
  amount: number;
}

export interface MammothChallenge {
  /** Puñados que pide la marca del cesto del mamut, que tiene la forma `same`. */
  mark: number;
  /** Puñados que llenan un cesto. */
  full: number;
  baskets: Basket[];
  correct: number;
  /** Con un punto por puñado junto a cada cesto y a la marca. */
  dots: boolean;
}

/** Puñados que llenan el cesto de los pequeños y los medianos, y el de los mayores. */
const FULL = 4;
const BIG_FULL = 5;

/** Puñados del cesto equivocado de los pequeños: vacío al presentarlo y, al final, a la mitad. */
const SMALL_WRONG: Record<Grade, number> = { 1: 0, 2: 1, 3: 2 };
/** En el grado 1, los otros cestos están a estos puñados o más de la marca. */
const CLEAR_AMOUNT = 2;

/** `last`: la marca del reto anterior, para no repetirla. */
export function mammothChallenge(band: AgeBand, rng: Rng, last?: number, grade: Grade = 2): MammothChallenge {
  if (band === 'small') {
    const amounts = rng.shuffle([FULL, SMALL_WRONG[grade]]);
    return { mark: FULL, full: FULL, baskets: amounts.map((amount) => ({ shape: 'same', amount })), correct: amounts.indexOf(FULL), dots: false };
  }
  const big = band === 'big';
  const all = big ? [2, 3, 4, 5] : [1, 2, 3, 4];
  const mark = rng.pick(all.filter((n) => n !== last));
  const off = (n: number): number => Math.abs(n - mark);
  // Al presentarlo cabe también un cesto con menos hierba que ninguna marca, para que se distingan bien.
  const wrong = grade === 1 ? [all[0]! - 1, ...all].filter((n) => off(n) >= CLEAR_AMOUNT) : all.filter((n) => n !== mark);
  const others = byGrade(rng.shuffle(wrong), off, grade).slice(0, 2);
  // Los mayores: el bueno nunca tiene la forma del cesto del mamut, para que no baste con mirar la altura.
  const shapes: BasketShape[] = big ? rng.shuffle<BasketShape>(['tall', 'wide']) : ['same', 'same'];
  const right: Basket = { shape: shapes[0]!, amount: mark };
  const baskets = rng.shuffle<Basket>([right, { shape: shapes[1]!, amount: others[0]! }, { shape: 'same', amount: others[1]! }]);
  return { mark, full: big ? BIG_FULL : FULL, baskets, correct: baskets.findIndex((b) => b.amount === mark), dots: big };
}

/** Mamuts de un nivel: dos marcas seguidas son distintas, salvo con los pequeños, que siempre buscan el lleno. */
export function mammoths(band: AgeBand, rng: Rng, grade?: Grade): () => MammothChallenge {
  let last: number | undefined;
  return () => {
    const next = mammothChallenge(band, rng, last, grade);
    last = next.mark;
    return next;
  };
}
