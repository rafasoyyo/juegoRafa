/**
 * «Busca en el muro» (mundo 5, nivel 8): encontrar un signo entre muchos. Pequeños: uno entre seis grandes.
 * Medianos: los tres iguales entre doce. Mayores: contar cuántas veces sale entre quince.
 */

import { SIGNS, type Sign } from '../../../challenges/egypt-signs';
import { distinctQuestions, numberChoices } from '../../helpers';
import type { Rng } from '../../rng';
import { toOptions, type AgeBand, type Question, type Visual } from '../../types';
import { choice, signs } from './choice';

/** Signos del muro de cada franja, y cuántas veces sale como mucho cada uno de los que no se buscan. */
export const WALL: Readonly<Record<AgeBand, number>> = { small: 6, medium: 12, big: 15 };
const FOUND = 3;

function question(band: AgeBand, rng: Rng): Question {
  const [target, ...rest] = rng.shuffle(SIGNS) as [Sign, ...Sign[]];
  const times = band === 'small' ? 1 : band === 'medium' ? FOUND : rng.int(3, 6);
  // Los demás no se repiten hasta que han salido todos.
  const others = Array.from({ length: WALL[band] - times }, (_, i) => rest[i % rest.length]!);
  const wall = rng.shuffle([...Array<Sign>(times).fill(target), ...others]);
  if (band === 'big') {
    const values = numberChoices(rng, times, 3, 2, 8, [1, -1]);
    return choice('sign-hunt', { type: 'egipto-wall', target, signs: wall }, values.map((value): Visual => ({ type: 'digit', value })), values.indexOf(times), 'count-up');
  }
  const found = wall.flatMap((s, i) => (s === target ? [i] : []));
  return {
    kind: 'sign-hunt',
    prompt: { layout: 'picture', items: [{ type: 'egipto-signs', signs: [target], as: 'sign', slab: true }] },
    // Se toca en el propio muro.
    options: toOptions(wall.map((s) => signs(s))).map((o) => ({ ...o, place: 'scene' })),
    answer: band === 'small' ? { form: 'choice', correct: found } : { form: 'multi', targets: found, ordered: false },
    hint: 'dim-wrong',
  };
}

export function signHuntQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => question(band, rng));
}
