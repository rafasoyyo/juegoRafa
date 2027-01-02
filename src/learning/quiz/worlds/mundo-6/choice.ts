/** Montajes comunes de las pruebas de Roma. */

import { numberChoices } from '../../helpers';
import type { Rng } from '../../rng';
import { resultOf, type Operation, type OperationVisual } from '../../sums';
import { toOptions, type HintKind, type Question, type QuizKind, type Visual } from '../../types';
import type { Thing } from './kinds';

/** Topes de las sumas y restas de cada franja en este mundo (`WorldDef.quizSkills.max`). */
export const MAX_SUM = { medium: 10, big: 20 } as const;

export const one = (thing: Thing): Visual => ({ type: 'roma-things', thing, n: 1 });
export const dots = (value: number): Visual => ({ type: 'dots', value });
const digit = (value: number): Visual => ({ type: 'digit', value });

/** Un modelo arriba y varias respuestas ya barajadas; `answer` es la posición de la buena. */
export function choice(kind: QuizKind, model: Visual, options: Visual[], answer: number, hint: HintKind = 'dim-wrong'): Question {
  return { kind, prompt: { layout: 'picture', items: [model] }, options: toOptions(options), answer: { form: 'choice', correct: [answer] }, hint };
}

/** La respuesta buena y las malas, barajadas. */
export function pickOne<T>(kind: QuizKind, rng: Rng, model: Visual, right: T, wrong: readonly T[], draw: (x: T) => Visual): Question {
  const shown = rng.shuffle([right, ...wrong]);
  return choice(kind, model, shown.map(draw), shown.indexOf(right));
}

/** Tres cifras para elegir. `errors`: los resultados equivocados que se ofrecen antes que los cercanos. */
export function howMany(kind: QuizKind, rng: Rng, model: Visual, right: number, errors: readonly number[] = [], hint: HintKind = 'dim-wrong'): Question {
  const close = numberChoices(rng, right, 5, 0, 99).filter((v) => v !== right && !errors.includes(v));
  const wrong = [...rng.shuffle([...new Set(errors)].filter((v) => v !== right && v >= 0)), ...close].slice(0, 2);
  const values = rng.shuffle([right, ...wrong]);
  return choice(kind, model, values.map(digit), values.indexOf(right), hint);
}

/** La cuenta de la tercera pregunta: las cosas van con los signos hasta los 6 años, y después solo en la pista. */
export const sum = (o: Operation, band: 'medium' | 'big', thing: Thing): OperationVisual => ({ type: 'operation', ...o, thing: one(thing), show: band === 'big' ? 'signs' : 'both' });

/** Una cuenta con tres cifras para elegir. `model`: el dibujo que la lleva, si no es la cuenta sola. */
export const sumChoice = (kind: QuizKind, rng: Rng, o: OperationVisual, model: Visual = o): Question => howMany(kind, rng, model, resultOf(o), [], 'reveal');
