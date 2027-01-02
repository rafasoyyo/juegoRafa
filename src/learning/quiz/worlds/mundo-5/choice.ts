/** Montajes comunes de las pruebas de los egipcios. */

import type { Sign } from '../../../challenges/egypt-signs';
import { numberChoices } from '../../helpers';
import type { Rng } from '../../rng';
import { resultOf, type OperationVisual } from '../../sums';
import { toOptions, type HintKind, type Question, type QuizKind, type Visual } from '../../types';

/** Topes de las sumas y restas de cada franja en este mundo (`WorldDef.quizSkills.max`). */
export const MAX_SUM = { medium: 10, big: 20 } as const;

export const signs = (...list: Sign[]): Visual => ({ type: 'egipto-signs', signs: list, as: 'sign' });
export const things = (...list: Sign[]): Visual => ({ type: 'egipto-signs', signs: list, as: 'thing' });

/** Un modelo arriba y varias respuestas, de las que vale una. `answer` es la posición de la buena en `options`, que ya vienen en el orden en que se ven. */
export function choice(kind: QuizKind, model: Visual, options: Visual[], answer: number, hint: HintKind = 'dim-wrong'): Question {
  return { kind, prompt: { layout: 'picture', items: [model] }, options: toOptions(options), answer: { form: 'choice', correct: [answer] }, hint };
}

/** Tocar `targets` en su orden entre `options`, que ya vienen en el orden en que se ven. */
export function inOrder(kind: QuizKind, model: Visual, options: Visual[], targets: number[], hint: HintKind = 'dim-wrong'): Question {
  return { kind, prompt: { layout: 'picture', items: [model] }, options: toOptions(options), answer: { form: 'multi', targets, ordered: true }, hint };
}

/** Una cuenta con tres cifras para elegir. `offsets`: los errores que se ofrecen antes. */
export function sumChoice(kind: QuizKind, rng: Rng, sum: OperationVisual, offsets?: number[]): Question {
  const right = resultOf(sum);
  const values = numberChoices(rng, right, 3, 1, 20, offsets);
  return choice(kind, sum, values.map((value): Visual => ({ type: 'digit', value })), values.indexOf(right), 'reveal');
}
