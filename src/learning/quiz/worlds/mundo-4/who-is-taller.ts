/**
 * «¿Quién es más alto?» (mundo 4, nivel 6): gente del clan. Pequeños y medianos: en el mismo suelo. Mayores:
 * subidos a piedras distintas, y la cabeza que queda más arriba no es la del más alto.
 */

import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question, Visual } from '../../types';
import { choice } from './choice';

/** Altos en px lógicos, de menor a mayor: entre dos seguidos hay al menos un 15 %. */
export const HEIGHTS = [118, 138, 160, 185, 215] as const;
/** Piedras de los mayores: baja, media y alta. */
export const STONES = [16, 60, 104] as const;
/** Cuánto sobresale, al menos, la cabeza de otro por encima de la del más alto. */
export const OVER = 15;

const person = (height: number, stone: number): Visual => ({ type: 'prehistoria-person', height, stone });

/** Tres personas y sus piedras; el más alto no es el que llega más arriba. */
function onStones(rng: Rng): Visual[] {
  for (;;) {
    const heights = rng.shuffle<number>(HEIGHTS).slice(0, 3);
    const stones = rng.shuffle(STONES);
    const tallest = heights.indexOf(Math.max(...heights));
    const top = (i: number): number => heights[i]! + stones[i]!;
    if (heights.some((_, i) => i !== tallest && top(i) >= top(tallest) + OVER)) return heights.map((h, i) => person(h, stones[i]!));
  }
}

function question(band: AgeBand, rng: Rng): Question {
  let people: Visual[];
  if (band === 'small') {
    const [short, tall] = rng.pick([[0, 2], [0, 3], [0, 4], [1, 3], [1, 4], [2, 4]] as const);
    people = rng.shuffle([person(HEIGHTS[short], 0), person(HEIGHTS[tall], 0)]);
  } else if (band === 'medium') {
    people = rng.shuffle<number>(HEIGHTS).slice(0, 3).map((h) => person(h, 0));
  } else {
    people = onStones(rng);
  }
  const heights = people.map((p) => (p.type === 'prehistoria-person' ? p.height : 0));
  return choice('who-is-taller', { type: 'prehistoria-ask', ask: 'tallest' }, people, heights.indexOf(Math.max(...heights)));
}

export function whoIsTallerQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => question(band, rng));
}
