/** Montaje común de las pruebas de la prehistoria: un modelo arriba y varias respuestas, de las que vale una. */

import { toOptions, type HintKind, type Question, type QuizKind, type Visual } from '../../types';

/** `answer` es la posición de la buena en `options`, que ya vienen en el orden en que se ven. */
export function choice(kind: QuizKind, model: Visual, options: Visual[], answer: number, hint: HintKind = 'dim-wrong'): Question {
  return { kind, prompt: { layout: 'picture', items: [model] }, options: toOptions(options), answer: { form: 'choice', correct: [answer] }, hint };
}
