/**
 * «Dos signos, una cosa» (mundo 5, nivel 7): dos piezas se juntan y forman otra. Pequeños: las dos mitades de
 * un signo. Medianos: qué forman dos signos. Mayores: qué signo falta para formarlo.
 */

import { SIGNS, type Sign } from '../../../challenges/egypt-signs';
import { distinctQuestions, QUESTIONS_PER_QUIZ } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question } from '../../types';
import { choice, signs, things } from './choice';

export interface Recipe {
  pieces: readonly [Sign, Sign];
  result: Sign;
}

/** Una casa en el agua es una barca; un junco con sol, una flor; un animal del agua, un pez. */
export const RECIPES: readonly Recipe[] = [
  { pieces: ['casa', 'agua'], result: 'barca' },
  { pieces: ['sol', 'junco'], result: 'flor' },
  { pieces: ['ave', 'agua'], result: 'pez' },
];

/** Signos con las dos mitades iguales. */
export const SYMMETRIC: readonly Sign[] = ['sol', 'ojo', 'pan', 'junco', 'estrella', 'casa', 'flor'];

function halves(rng: Rng): Question {
  const target = rng.pick(SYMMETRIC);
  const shown = rng.shuffle([target, rng.pick(SIGNS.filter((s) => s !== target))]);
  return choice('two-for-one', { type: 'egipto-join', pieces: [target, target], result: 'hole', halves: true }, shown.map((s) => things(s)), shown.indexOf(target));
}

function recipe(band: AgeBand, rng: Rng, { pieces, result }: Recipe): Question {
  const [a, b] = rng.shuffle(pieces) as [Sign, Sign];
  // Ni las piezas ni lo que forma ninguna receta: no puede haber otra respuesta que también valga.
  const others = rng.shuffle(SIGNS.filter((s) => !pieces.includes(s) && RECIPES.every((r) => r.result !== s))).slice(0, 2);
  const answer = band === 'big' ? a : result;
  const shown = rng.shuffle([answer, ...others]);
  if (band === 'big') {
    const model = { type: 'egipto-join', pieces: rng.pick([['hole', b], [b, 'hole']] as [Sign | 'hole', Sign | 'hole'][]), result } as const;
    return choice('two-for-one', model, shown.map((s) => signs(s)), shown.indexOf(answer));
  }
  return choice('two-for-one', { type: 'egipto-join', pieces: [a, b], result: 'hole' }, shown.map((s) => things(s)), shown.indexOf(answer));
}

export function twoForOneQuiz(band: AgeBand, rng: Rng): Question[] {
  const recipes = rng.shuffle(RECIPES).slice(0, QUESTIONS_PER_QUIZ);
  return distinctQuestions((i) => (band === 'small' ? halves(rng) : recipe(band, rng, recipes[i]!)));
}
