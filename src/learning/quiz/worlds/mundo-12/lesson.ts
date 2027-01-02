/** Montajes comunes de las pruebas del robot. */

import type { Card, Trait } from '../../../challenges/robot-cards';
import type { Rng } from '../../rng';
import { toOptions, type HintKind, type Question, type QuizKind, type Visual } from '../../types';
import type { Reading } from '../../words';
import type { Cell, Pic } from './kinds';

/** Topes de las sumas y restas de cada franja en este mundo (`WorldDef.quizSkills.max`). */
export const MAX_SUM = { medium: 10, big: 20 } as const;

export const pic = (p: Pic): Visual => ({ type: 'ia-pic', pic: p });
export const svg = (key: string): Visual => pic({ is: 'svg', key });
export const obj = (name: string): Visual => svg(`obj-${name}`);
export const cardPic = (card: Card): Visual => pic({ is: 'card', card });
export const rulePic = (...rule: Trait[]): Visual => pic({ is: 'rule', rule });
export const digit = (value: number): Visual => ({ type: 'digit', value });
export const read = (text: string, name: string): Reading => ({ text, picture: obj(name) });

type Extra = Omit<Extract<Visual, { type: 'ia-lesson' }>, 'type' | 'cells'>;
export const lesson = (cells: Cell[], extra: Extra = {}): Visual => ({ type: 'ia-lesson', cells, ...extra });
export const cell = (p: Visual | null, more: Omit<Cell, 'pic'> = {}): Cell => ({ pic: p, ...more });

/** Un modelo arriba y varias respuestas ya en su orden; `answer` es la posición de la buena. */
export function choice(kind: QuizKind, model: Visual, options: Visual[], answer: number, hint: HintKind = 'rhythm', place?: 'scene'): Question {
  return { kind, prompt: { layout: 'picture', items: [model] }, options: toOptions(options, place), answer: { form: 'choice', correct: [answer] }, hint };
}

/** La respuesta buena y las malas, barajadas. */
export function pickOne<T>(kind: QuizKind, rng: Rng, model: Visual, right: T, wrong: readonly T[], draw: (x: T) => Visual, hint?: HintKind): Question {
  const shown = rng.shuffle([right, ...wrong]);
  return choice(kind, model, shown.map(draw), shown.indexOf(right), hint);
}

/** Se toca dentro del dibujo la tarjeta que no va, o todas las que no van. */
export function tapIn(kind: QuizKind, cells: Cell[], bad: readonly number[], extra: Extra = {}, hint: HintKind = 'rhythm'): Question {
  const options = toOptions(cells.map((_, at): Visual => ({ type: 'ia-spot', at })), 'scene');
  const answer: Question['answer'] = bad.length === 1 ? { form: 'choice', correct: [...bad] } : { form: 'multi', targets: [...bad], ordered: false };
  return { kind, prompt: { layout: 'picture', items: [lesson(cells, { ...extra, tap: true })] }, options, answer, hint };
}
