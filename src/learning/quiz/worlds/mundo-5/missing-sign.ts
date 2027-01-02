/**
 * «El signo borrado» (mundo 5, nivel 5): a la pared se le ha borrado un signo y la serie dice cuál era. Un signo
 * que se repite los pequeños, series de dos los medianos y de tres los mayores.
 */

import { SIGNS } from '../../../challenges/egypt-signs';
import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import { toOptions, type AgeBand, type Question, type Visual } from '../../types';
import { signs } from './choice';

/** Signos de la fila, primer sitio que puede faltar (la serie ya se ha visto una vez) y respuestas. */
const SHAPE: Readonly<Record<AgeBand, { unit: number; length: number; from: number; options: number }>> = {
  small: { unit: 1, length: 4, from: 1, options: 2 },
  medium: { unit: 2, length: 5, from: 2, options: 3 },
  big: { unit: 3, length: 6, from: 3, options: 3 },
};

function question(band: AgeBand, rng: Rng): Question {
  const { unit, length, from, options } = SHAPE[band];
  const pool = rng.shuffle(SIGNS);
  const row = Array.from({ length }, (_, i) => pool[i % unit]!);
  const holeIndex = rng.int(from, length - 1);
  const shown = rng.shuffle(pool.slice(0, options));
  return {
    kind: 'missing-sign',
    prompt: { layout: 'row', items: row.map((s): Visual => ({ type: 'egipto-signs', signs: [s], as: 'sign', slab: true })), holeIndex },
    options: toOptions(shown.map((s) => signs(s))),
    answer: { form: 'choice', correct: [shown.indexOf(row[holeIndex]!)] },
    hint: band === 'small' ? 'dim-wrong' : 'rhythm',
  };
}

export function missingSignQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => question(band, rng));
}
