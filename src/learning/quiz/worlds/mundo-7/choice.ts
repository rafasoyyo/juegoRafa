/** Montajes comunes de las pruebas de los árabes. */

import { numberChoices } from '../../helpers';
import type { Rng } from '../../rng';
import { resultOf, type Operation, type OperationVisual } from '../../sums';
import { toOptions, type HintKind, type Question, type QuizKind, type Visual } from '../../types';
import type { Thing } from './kinds';

/** Topes de las sumas y restas de cada franja en este mundo (`WorldDef.quizSkills.max`). */
export const MAX_SUM = { medium: 10, big: 20 } as const;

export const one = (thing: Thing): Visual => ({ type: 'arabes-thing', thing });
export const dots = (value: number): Visual => ({ type: 'dots', value });
export const digit = (value: number): Visual => ({ type: 'digit', value });
export const coins = (list: readonly number[]): Visual => ({ type: 'arabes-coins', coins: [...list] });
export const sumOf = (list: readonly number[]): number => list.reduce((a, b) => a + b, 0);
/** Los enteros de `from` a `to`, sin los de `not`. */
export const ints = (from: number, to: number, ...not: number[]): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((v) => !not.includes(v));

/** Un modelo arriba y varias respuestas ya en su orden; `answer` es la posición de la buena. */
export function choice(kind: QuizKind, model: Visual, options: Visual[], answer: number, hint: HintKind = 'dim-wrong', place?: 'scene'): Question {
  return { kind, prompt: { layout: 'picture', items: [model] }, options: toOptions(options, place), answer: { form: 'choice', correct: [answer] }, hint };
}

/** La respuesta buena y las malas, barajadas. */
export function pickOne<T>(kind: QuizKind, rng: Rng, model: Visual, right: T, wrong: readonly T[], draw: (x: T) => Visual, hint?: HintKind): Question {
  const shown = rng.shuffle([right, ...wrong]);
  return choice(kind, model, shown.map(draw), shown.indexOf(right), hint);
}

/** `count` cantidades para elegir, dibujadas con `draw`. `errors`: los resultados equivocados que se ofrecen antes que los cercanos. */
export function howMany(kind: QuizKind, rng: Rng, model: Visual, right: number, draw: (n: number) => Visual, { errors = [], hint, count = 3, min = 1, max = 99 }: { errors?: readonly number[]; hint?: HintKind; count?: number; min?: number; max?: number } = {}): Question {
  const fits = (v: number): boolean => v !== right && v >= min && v <= max;
  const close = numberChoices(rng, right, Math.min(5, max - min + 1), min, max).filter((v) => fits(v) && !errors.includes(v));
  const wrong = [...rng.shuffle([...new Set(errors)].filter(fits)), ...close].slice(0, count - 1);
  return pickOne(kind, rng, model, right, wrong, draw, hint);
}

/** La cuenta escrita de la tercera pregunta: con las cosas hasta los 6 años, y después solo en la pista. */
export function sumQuestion(kind: QuizKind, rng: Rng, band: 'medium' | 'big', o: Operation, thing: Thing): Question {
  const visual: OperationVisual = { type: 'operation', ...o, thing: one(thing), show: band === 'big' ? 'signs' : 'both' };
  return howMany(kind, rng, visual, resultOf(o), digit, { hint: 'reveal' });
}
