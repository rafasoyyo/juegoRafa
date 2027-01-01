/**
 * «¿Dónde cabe más?» (mundo 4, nivel 7). Pequeños: un cesto lleno y otro vacío. Medianos: el mismo cesto con
 * distinta cantidad. Mayores: cestos de distinta forma, medidos con cuencos; el más alto nunca es en el que cabe más.
 */

import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question, Visual } from '../../types';
import { choice } from './choice';
import type { BasketShape } from './kinds';

const SHAPES: readonly BasketShape[] = ['tall', 'mid', 'wide'];
export const FULL = 0.94;
/** Llenados de los medianos, de menos a más. */
const FILLS = [0.12, 0.32, 0.53, 0.74, FULL] as const;
/** Cuencos que caben en cada forma. */
const BOWLS: Readonly<Record<BasketShape, readonly [number, number]>> = { tall: [3, 5], mid: [4, 7], wide: [5, 8] };

const basket = (shape: BasketShape, fill: number, bowls = 0): Visual => ({ type: 'prehistoria-basket', shape, fill, bowls });

/** Un cesto de cada forma: `amounts` va en el orden de `shapes`. */
function measured(rng: Rng): { shapes: BasketShape[]; amounts: number[] } {
  for (;;) {
    const shapes = rng.shuffle(SHAPES);
    const amounts = shapes.map((s) => rng.int(...BOWLS[s]));
    if (new Set(amounts).size === 3 && amounts[shapes.indexOf('tall')]! < Math.max(...amounts)) return { shapes, amounts };
  }
}

function question(band: AgeBand, rng: Rng): Question {
  let baskets: Visual[];
  let amounts: number[];
  if (band === 'big') {
    const m = measured(rng);
    amounts = m.amounts;
    baskets = m.shapes.map((s, i) => basket(s, FULL, amounts[i]));
  } else {
    const shape = rng.pick(SHAPES);
    amounts = band === 'small' ? rng.shuffle([0, FULL]) : rng.shuffle<number>(FILLS).slice(0, 3);
    baskets = amounts.map((fill) => basket(shape, fill));
  }
  return choice('holds-more', { type: 'prehistoria-ask', ask: 'fullest' }, baskets, amounts.indexOf(Math.max(...amounts)));
}

export function holdsMoreQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => question(band, rng));
}
