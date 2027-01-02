/**
 * «La cuerda estirada y la enrollada» (mundo 4, nivel 9). Pequeños: la más larga de dos cuerdas estiradas.
 * Medianos: se ve una cuerda antes y después de enrollarla, y se busca cuál es al estirarla. Mayores: contar
 * tramos, porque la que ocupa más no es la más larga. La tercera, desde los 5 años, resta los tramos que se cortan.
 */

import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import { makeOperation, operationQuestion } from '../../sums';
import type { AgeBand, Question, Visual } from '../../types';
import { choice } from './choice';
import { MAX_SUM } from './sums-max';

/** Largos en px lógicos, de menor a mayor: entre dos seguidos hay al menos un 25 %. */
export const ROPES = [64, 84, 110, 142, 180] as const;
/** Largo de cada tramo de las cuerdas de los mayores. */
export const SEGMENT = 34;
/** Lo que ocupa más, al menos, una cuerda que no es la más larga. */
export const WIDER = 12;

const rope = (length: number): Visual => ({ type: 'prehistoria-rope', length });

function knots(rng: Rng): Question {
  for (;;) {
    const straight = rng.int(3, 5);
    const zigzags = [rng.int(5, 8), rng.int(4, 8)];
    const ropes = [
      { segments: straight, width: straight * SEGMENT },
      // En zigzag cada tramo avanza entre la mitad y tres cuartos de su largo.
      ...zigzags.map((segments) => ({ segments, width: Math.min(168, segments * rng.int(17, 25)) })),
    ];
    const shown = rng.shuffle(ropes);
    const counts = shown.map((r) => r.segments);
    const answer = counts.indexOf(Math.max(...counts));
    if (new Set(counts).size < 3 || !shown.some((r) => r.width >= shown[answer]!.width + WIDER)) continue;
    return choice('rolled-rope', { type: 'prehistoria-ask', ask: 'longest' }, shown.map((r): Visual => ({ type: 'prehistoria-knots', ...r })), answer);
  }
}

function question(band: AgeBand, rng: Rng): Question {
  if (band === 'big') return knots(rng);
  if (band === 'medium') {
    const lengths = rng.shuffle<number>(ROPES).slice(0, 3);
    const answer = rng.int(0, 2);
    return choice('rolled-rope', { type: 'prehistoria-rolled', length: lengths[answer]! }, lengths.map(rope), answer);
  }
  const [short, long] = rng.pick([[0, 2], [0, 3], [0, 4], [1, 3], [1, 4], [2, 4]] as const);
  const lengths = rng.shuffle([ROPES[short], ROPES[long]]);
  return choice('rolled-rope', { type: 'prehistoria-ask', ask: 'longest' }, lengths.map(rope), lengths.indexOf(ROPES[long]));
}

export function rolledRopeQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) =>
    i === 2 && band !== 'small'
      ? operationQuestion('rolled-rope', band, rng, makeOperation(rng, 'sub', band, MAX_SUM[band]), { type: 'prehistoria-rope-piece' })
      : question(band, rng),
  );
}
