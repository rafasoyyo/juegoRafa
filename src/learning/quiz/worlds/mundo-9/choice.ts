/** Montajes comunes de las pruebas del Renacimiento. */

import type { Rng } from '../../rng';
import { makeOperation, operationQuestion, type Operation, type SkillBand } from '../../sums';
import { toOptions, type HintKind, type Question, type QuizKind, type Visual } from '../../types';
import { readingQuestion, type Reading } from '../../words';

/** Topes de las sumas y restas de cada franja en este mundo (`WorldDef.quizSkills.max`). */
export const MAX_SUM = { medium: 10, big: 20 } as const;

export const art = (name: string): Visual => ({ type: 'renacimiento-art', art: name });
export const row = (...arts: string[]): Visual => ({ type: 'renacimiento-row', arts });
export const others = <T>(list: readonly T[], ...not: readonly T[]): T[] => list.filter((x) => !not.includes(x));
/** `n` de una lista, sin repetir. */
export const some = <T>(rng: Rng, list: readonly T[], n: number): T[] => rng.shuffle(list).slice(0, n);

/** La respuesta buena y las malas, barajadas bajo un modelo. */
export function pickOne<T>(kind: QuizKind, rng: Rng, model: Visual, right: T, wrong: readonly T[], draw: (x: T) => Visual, hint: HintKind = 'dim-wrong'): Question {
  const shown = rng.shuffle([right, ...wrong]);
  return { kind, prompt: { layout: 'picture', items: [model] }, options: toOptions(shown.map(draw)), answer: { form: 'choice', correct: [shown.indexOf(right)] }, hint };
}

/** La tercera pregunta de las pruebas con cuentas. `ok` elige las que tienen que ver con la prueba. */
export function operation(kind: QuizKind, band: SkillBand, rng: Rng, op: 'mul' | 'div', thing: string, ok: (o: Operation) => boolean): Question {
  let o = makeOperation(rng, op, band, MAX_SUM[band]);
  while (!ok(o)) o = makeOperation(rng, op, band, MAX_SUM[band]);
  return operationQuestion(kind, band, rng, o, art(thing));
}

/** La tercera pregunta de las pruebas con lectura: en minúscula, de una lista cerrada. */
export const reading = (kind: QuizKind, band: SkillBand, rng: Rng, list: readonly Reading[]): Question => readingQuestion(kind, band, rng, { letters: 'lower', list });
