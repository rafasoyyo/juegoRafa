/** Montajes comunes de las pruebas de los caballeros. */

import { numberChoices } from '../../helpers';
import type { Rng } from '../../rng';
import { makeOperation, operationQuestion, type Operation, type SkillBand } from '../../sums';
import { toOptions, type HintKind, type Question, type QuizKind, type Visual } from '../../types';
import type { Round, Thing } from './kinds';

/** Topes de las sumas y restas de cada franja en este mundo (`WorldDef.quizSkills.max`). */
export const MAX_SUM = { medium: 10, big: 20 } as const;

export const things = (thing: Thing, n: number): Visual => ({ type: 'caballeros-things', thing, n });
export const round = (look: Round, cut: readonly number[], from = 0): Visual => ({ type: 'caballeros-round', look, cut: [...cut], from });
/** Redondo al que le faltan los trozos `gaps`. */
export const gapped = (look: Round, cut: readonly number[], gaps: readonly number[], from = 0): Visual => ({ type: 'caballeros-round', look, cut: [...cut], from, gaps: [...gaps] });
export const pieces = (look: Round, sizes: readonly number[], from = 0): Visual => ({ type: 'caballeros-pieces', look, sizes: [...sizes], from });
export const equal = (same: boolean): Visual => ({ type: 'caballeros-equal', same });
export const without = (n: number, from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((k) => k !== n);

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
export function howMany(kind: QuizKind, rng: Rng, model: Visual, right: number, errors: readonly number[] = []): Question {
  const close = numberChoices(rng, right, 5, 1, 99).filter((v) => v !== right && !errors.includes(v));
  const wrong = [...rng.shuffle([...new Set(errors)].filter((v) => v !== right && v > 0)), ...close].slice(0, 2);
  return pickOne(kind, rng, model, right, wrong, (value) => ({ type: 'digit', value }));
}

/** La tercera pregunta de las pruebas con cuentas. `ok` elige las que tienen que ver con la prueba. */
export function operation(kind: QuizKind, band: SkillBand, rng: Rng, op: 'mul' | 'div', thing: Thing, ok: (o: Operation) => boolean = () => true): Question {
  let o = makeOperation(rng, op, band, MAX_SUM[band]);
  while (!ok(o)) o = makeOperation(rng, op, band, MAX_SUM[band]);
  return operationQuestion(kind, band, rng, o, things(thing, 1));
}
