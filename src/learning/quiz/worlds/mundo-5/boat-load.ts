/**
 * «La carga del barco» (mundo 5, nivel 6): cargar lo que piden los signos, como en la barca del Nilo pero sin
 * saltar. Con 7-8 años, la tercera resta la carga que baja.
 */

import { CARGO, nileBoatChallenge } from '../../../challenges/nile-boat';
import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import { operationVisual } from '../../sums';
import type { AgeBand, Question } from '../../types';
import { choice, MAX_SUM, sumChoice, things } from './choice';

function question(band: AgeBand, rng: Rng): Question {
  const { message, count, options, correct } = nileBoatChallenge(band, rng);
  return choice('boat-load', { type: 'egipto-boat', message, count }, options.map((load) => things(...load)), correct);
}

function unload(rng: Rng): Question {
  const all = rng.int(8, MAX_SUM.big);
  // Bajan diez como mucho, que son las que caben en la losa.
  const off = rng.int(2, Math.min(10, all - 2));
  return sumChoice('boat-load', rng, operationVisual({ op: 'sub', a: all, b: off }, 'big', things(rng.pick(CARGO))));
}

export function boatLoadQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => (i === 2 && band === 'big' ? unload(rng) : question(band, rng)));
}
