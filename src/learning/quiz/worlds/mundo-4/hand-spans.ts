/**
 * «¿Cuántas manos mide?» (mundo 4, nivel 4): un palo y las manos que mide. Pequeños: una o dos, en puntos.
 * Medianos: hasta 5. Mayores: hasta 10 y con la fila de manos sin terminar. La tercera, desde los 5 años, suma
 * las manos de dos palos.
 */

import { distinctQuestions, numberChoices } from '../../helpers';
import type { Rng } from '../../rng';
import { makeOperation, operationQuestion } from '../../sums';
import type { AgeBand, Question, Visual } from '../../types';
import { choice } from './choice';

/** Colores de palo. */
export const TONES = 3;
/** Tope de las sumas de cada franja: el del mundo (`quizSkills.max`). */
const MAX_SUM = { medium: 5, big: 10 } as const;

function question(band: AgeBand, rng: Rng): Question {
  const tone = rng.int(0, TONES - 1);
  if (band === 'small') {
    const hands = rng.int(1, 2);
    const values = rng.shuffle([1, 2]);
    return choice('hand-spans', { type: 'prehistoria-measure', hands, painted: hands, tone }, values.map((value): Visual => ({ type: 'dots', value })), values.indexOf(hands));
  }
  const hands = band === 'medium' ? rng.int(2, 5) : rng.int(6, 10);
  const painted = band === 'medium' ? hands : rng.int(2, 4);
  const values = band === 'medium' ? numberChoices(rng, hands, 3, 1, 6) : numberChoices(rng, hands, 4, 4, 12);
  return choice('hand-spans', { type: 'prehistoria-measure', hands, painted, tone }, values.map((value): Visual => ({ type: 'digit', value })), values.indexOf(hands));
}

export function handSpansQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) =>
    i === 2 && band !== 'small'
      ? operationQuestion('hand-spans', band, rng, makeOperation(rng, 'add', band, MAX_SUM[band]), { type: 'prehistoria-span' })
      : question(band, rng),
  );
}
