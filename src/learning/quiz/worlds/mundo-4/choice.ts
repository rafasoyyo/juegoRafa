/** Montajes comunes de las pruebas de la prehistoria. */

import type { Rng } from '../../rng';
import { toOptions, type HintKind, type Question, type QuizKind, type Visual } from '../../types';

/** Un modelo arriba y varias respuestas, de las que vale una. `answer` es la posición de la buena en `options`, que ya vienen en el orden en que se ven. */
export function choice(kind: QuizKind, model: Visual, options: Visual[], answer: number, hint: HintKind = 'dim-wrong'): Question {
  return { kind, prompt: { layout: 'picture', items: [model] }, options: toOptions(options), answer: { form: 'choice', correct: [answer] }, hint };
}

/** Tocar `sorted` en su orden; arriba, una casilla por paso que lo enseña. Nunca salen ya ordenadas. */
export function inOrder(kind: QuizKind, of: 'raft' | 'time', sorted: readonly Visual[], rng: Rng): Question {
  let shown = rng.shuffle(sorted);
  while (shown.every((v, i) => v === sorted[i])) shown = rng.shuffle(sorted);
  return {
    kind,
    prompt: { layout: 'row', items: sorted.map((_, i): Visual => ({ type: 'prehistoria-rank', of, step: i + 1 })) },
    options: toOptions(shown),
    answer: { form: 'multi', targets: sorted.map((v) => shown.indexOf(v)), ordered: true },
    hint: 'dim-wrong',
  };
}
