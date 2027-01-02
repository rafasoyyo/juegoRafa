/**
 * «El mensaje en orden» (mundo 5, nivel 4): los signos se leen de izquierda a derecha. Pequeños: qué va
 * primero. Medianos: poner tres dibujos en el orden del mensaje. Mayores: encontrar el que no está en su sitio.
 */

import { SIGNS, type Sign } from '../../../challenges/egypt-signs';
import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import { toOptions, type AgeBand, type Question, type Visual } from '../../types';
import { choice, things } from './choice';

function question(band: AgeBand, rng: Rng): Question {
  const pool = rng.shuffle(SIGNS);
  if (band === 'small') {
    const message = pool.slice(0, 2);
    const shown = rng.shuffle(message);
    return choice('sign-order', { type: 'egipto-message', signs: message, mark: 'arrow' }, shown.map((s) => things(s)), shown.indexOf(message[0]!));
  }
  if (band === 'medium') {
    const message = pool.slice(0, 3);
    // Nunca salen ya ordenados.
    let shown = rng.shuffle(message);
    while (shown.every((s, i) => s === message[i])) shown = rng.shuffle(message);
    return {
      kind: 'sign-order',
      prompt: { layout: 'row', items: message.map((sign): Visual => ({ type: 'egipto-slot', sign })) },
      options: toOptions(shown.map((s) => things(s))),
      answer: { form: 'multi', targets: message.map((s) => shown.indexOf(s)), ordered: true },
      hint: 'dim-wrong',
    };
  }
  const message = pool.slice(0, 4);
  const wrong = rng.int(0, 3);
  const row: Sign[] = message.map((s, i) => (i === wrong ? pool[4]! : s));
  return choice('sign-order', { type: 'egipto-message', signs: message, mark: 'columns' }, row.map((s) => things(s)), wrong);
}

export function signOrderQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => question(band, rng));
}
