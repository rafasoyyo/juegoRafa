/**
 * «El mismo signo» (mundo 5, nivel 1): encontrar el gemelo del signo de la losa. Pequeños: entre dos muy
 * distintos. Medianos: entre tres parecidos, de silueta o de color. Mayores: entre cuatro, uno de ellos el mismo girado.
 */

import { alike, sameInk, SIGNS, type Sign } from '../../../challenges/egypt-signs';
import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question, Visual } from '../../types';
import { choice, signs } from './choice';

/** Girado un cuarto de vuelta se ve casi igual: no sirve de trampa. */
const ROUND: readonly Sign[] = ['estrella'];

/** Otros signos que no son `target`, los que más se le parecen delante. */
function lookalikes(rng: Rng, target: Sign): Sign[] {
  const near = (s: Sign): number => (alike(s, target) ? 0 : sameInk(s, target) ? 1 : 2);
  return rng.shuffle(SIGNS.filter((s) => s !== target)).sort((a, b) => near(a) - near(b));
}

function question(band: AgeBand, rng: Rng): Question {
  const target = rng.pick(band === 'big' ? SIGNS.filter((s) => !ROUND.includes(s)) : SIGNS);
  const same = signs(target);
  let others: Visual[];
  if (band === 'small') {
    others = [signs(rng.pick(SIGNS.filter((s) => s !== target && !alike(s, target) && !sameInk(s, target))))];
  } else {
    others = lookalikes(rng, target).slice(0, 2).map((s) => signs(s));
    if (band === 'big') others.push({ type: 'egipto-signs', signs: [target], as: 'sign', turn: rng.pick([90, -90] as const) });
  }
  const options = rng.shuffle([same, ...others]);
  return choice('sign-pairs', { type: 'egipto-signs', signs: [target], as: 'sign', slab: true }, options, options.indexOf(same));
}

export function signPairsQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => question(band, rng));
}
