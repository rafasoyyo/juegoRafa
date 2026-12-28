/**
 * «¿Qué dura más?» (mundo 4, nivel 10). Pequeños: algo que se acaba enseguida o una noche. Medianos: la hoguera
 * con más leña. Mayores: ordenar tres cosas de la que dura menos a la que dura más. La tercera, desde los 5
 * años, es de leer SALTO, NOCHE e INVIERNO.
 */

import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question, Visual } from '../../types';
import { wordVisual } from '../../words';
import { choice, inOrder } from './choice';
import type { TimeId } from './kinds';

/** De lo que dura menos a lo que dura más. El salto y el bocado duran casi lo mismo: nunca salen juntos, ni la hoguera con la noche. */
export const LASTS: readonly TimeId[] = ['jump', 'bite', 'fire', 'night', 'winter'];
/** Dibujos distintos de la noche: con luna creciente o llena. */
export const LOOKS = 2;
/** Leños de más, al menos, de la hoguera que dura más. */
export const MORE_LOGS = 2;

const time = (what: TimeId, look = 0): Visual => ({ type: 'prehistoria-time', what, look });
const ASK: Visual = { type: 'prehistoria-ask', ask: 'lasts' };

const JUMP = { text: 'salto', picture: time('jump') };
const NIGHT = { text: 'noche', picture: time('night') };
const WINTER = { text: 'invierno', picture: time('winter') };

function reading(band: AgeBand, rng: Rng): Question {
  const words = band === 'big' ? [JUMP, NIGHT, WINTER] : [JUMP, NIGHT];
  const shown = rng.shuffle(words);
  return choice('lasts-longer', ASK, shown.map((w) => wordVisual(w, 'upper', band === 'medium')), shown.indexOf(words[words.length - 1]!), 'reveal');
}

function question(band: AgeBand, rng: Rng): Question {
  const soon = rng.pick(['jump', 'bite'] as const);
  if (band === 'small') {
    const night = time('night', rng.int(0, LOOKS - 1));
    const shown = rng.shuffle([time(soon), night]);
    return choice('lasts-longer', ASK, shown, shown.indexOf(night));
  }
  if (band === 'big') return inOrder('lasts-longer', 'time', [time(soon), time(rng.pick(['fire', 'night'] as const)), time('winter')], rng);
  for (;;) {
    const logs = rng.shuffle([1, 2, 3, 4, 5, 6]).slice(0, 3);
    const [most, next] = [...logs].sort((a, b) => b - a);
    if (most! - next! < MORE_LOGS) continue;
    return choice('lasts-longer', ASK, logs.map((n): Visual => ({ type: 'prehistoria-fire', logs: n })), logs.indexOf(most!));
  }
}

export function lastsLongerQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => (i === 2 && band !== 'small' ? reading(band, rng) : question(band, rng)));
}
