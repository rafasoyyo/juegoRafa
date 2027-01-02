/**
 * «El camino más corto» (mundo 4, nivel 11): de Rufo a la hoguera por una cuadrícula, así que todos los pasos
 * miden lo mismo. Pequeños: uno recto y otro con vueltas. Medianos: tres caminos. Mayores: con sus pasos, para
 * contarlos. La tercera, desde los 5 años, suma los pasos de las dos partes de un camino.
 */

import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import { makeOperation, operationQuestion, operationVisual, resultOf } from '../../sums';
import type { AgeBand, Question, Visual } from '../../types';
import { choice } from './choice';
import { MAX_SUM } from './sums-max';

/** Columnas de la cuadrícula: los pasos del camino recto. */
export const COLS = 5;
/** Lo que sube o baja como mucho un camino. */
export const REACH = 2;

/** Pasos de un camino: uno por columna y los que sube y baja. Sale y llega a la altura 0. */
export function pathSteps(heights: readonly number[]): number {
  return heights.length + [...heights, 0].reduce((sum, h, i) => sum + Math.abs(h - (heights[i - 1] ?? 0)), 0);
}

/** Todos los caminos posibles, por sus pasos. */
const BY_STEPS: ReadonlyMap<number, number[][]> = (() => {
  let paths: number[][] = [[]];
  for (let c = 0; c < COLS; c++) paths = paths.flatMap((p) => Array.from({ length: REACH * 2 + 1 }, (_, i) => [...p, i - REACH]));
  const out = new Map<number, number[][]>();
  for (const p of paths) out.set(pathSteps(p), [...(out.get(pathSteps(p)) ?? []), p]);
  return out;
})();

const LONG: Readonly<Record<AgeBand, readonly number[]>> = { small: [9, 11], medium: [5, 7, 9, 11], big: [7, 9, 11, 13] };
const ASK: Visual = { type: 'prehistoria-ask', ask: 'quickest' };

/** Mayores: dos caminos en dos partes, sin dibujo. */
function twoSums(rng: Rng): Question {
  for (;;) {
    const sums = [0, 1].map(() => makeOperation(rng, 'add', 'big', MAX_SUM.big));
    const totals = sums.map(resultOf);
    if (totals[0] === totals[1]) continue;
    return choice('shortest-path', ASK, sums.map((s) => operationVisual(s, 'big', { type: 'prehistoria-step' })), totals.indexOf(Math.min(...totals)), 'reveal');
  }
}

function question(band: AgeBand, rng: Rng): Question {
  const lengths = band === 'small' ? rng.shuffle([COLS, rng.pick(LONG.small)]) : rng.shuffle(LONG[band]).slice(0, 3);
  const paths = lengths.map((n): Visual => ({ type: 'prehistoria-path', heights: rng.pick(BY_STEPS.get(n)!), steps: band === 'big' }));
  return choice('shortest-path', ASK, paths, lengths.indexOf(Math.min(...lengths)));
}

function third(band: AgeBand, rng: Rng): Question {
  return band === 'big' ? twoSums(rng) : operationQuestion('shortest-path', 'medium', rng, makeOperation(rng, 'add', 'medium', MAX_SUM.medium), { type: 'prehistoria-step' });
}

export function shortestPathQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => (i === 2 && band !== 'small' ? third(band, rng) : question(band, rng)));
}
