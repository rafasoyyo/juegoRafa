/**
 * «Escribe el mensaje» (mundo 5, nivel 9): al revés que leer, se ven los dibujos y se ponen los signos, con la
 * leyenda a la vista. Uno los pequeños, dos los medianos y tres los mayores. La tercera, desde los 5 años, es
 * de leer: la primera sílaba de una palabra, o los signos de dos palabras.
 */

import { SIGNS, type Sign } from '../../../challenges/egypt-signs';
import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question, Visual } from '../../types';
import { wordVisual, type WordVisual } from '../../words';
import { choice, inOrder, signs, things } from './choice';
import { SPLIT_WORDS } from './syllables';

const SIZE: Readonly<Record<AgeBand, { legend: number; message: number }>> = {
  small: { legend: 2, message: 1 },
  medium: { legend: 3, message: 2 },
  big: { legend: 4, message: 3 },
};

/** Primeras sílabas que se ofrecen además de las de la lista. */
const SYLLABLES = ['PE', 'SO', 'LU'] as const;

function syllable(rng: Rng): Question {
  const { syllables: [first, second], picture } = rng.pick(SPLIT_WORDS);
  const part = (text: string): WordVisual => ({ type: 'word', text, picture, show: false });
  const others = rng.shuffle([...new Set([...SYLLABLES, ...SPLIT_WORDS.map((w) => w.syllables[0])])].filter((s) => s !== first)).slice(0, 2);
  const shown = rng.shuffle([first, ...others]);
  return choice('write-message', { type: 'egipto-syllable', rest: part(second) }, shown.map(part), shown.indexOf(first), 'reveal');
}

function twoWords(rng: Rng): Question {
  const chosen = rng.shuffle(SIGNS).slice(0, 3);
  const message = chosen.slice(0, 2);
  const shown = unsorted(rng, chosen, message);
  const words = message.map((s): Visual => wordVisual({ text: s, picture: things(s) }, 'upper'));
  return inOrder('write-message', { type: 'egipto-write', legend: [], items: words }, shown.map((s) => signs(s)), message.map((s) => shown.indexOf(s)), 'reveal');
}

/** Las respuestas barajadas, sin que las del mensaje queden de izquierda a derecha en su orden. */
function unsorted(rng: Rng, all: readonly Sign[], message: readonly Sign[]): Sign[] {
  let shown = rng.shuffle(all);
  const sorted = (): boolean => message.length > 1 && message.every((s, i) => i === 0 || shown.indexOf(s) > shown.indexOf(message[i - 1]!));
  while (sorted()) shown = rng.shuffle(all);
  return shown;
}

function question(band: AgeBand, rng: Rng): Question {
  const legend = rng.shuffle(SIGNS).slice(0, SIZE[band].legend);
  const message = rng.shuffle(legend).slice(0, SIZE[band].message);
  const shown = unsorted(rng, legend, message);
  const model: Visual = { type: 'egipto-write', legend, items: message.map((s) => things(s)) };
  const targets = message.map((s) => shown.indexOf(s));
  return band === 'small' ? choice('write-message', model, shown.map((s) => signs(s)), targets[0]!) : inOrder('write-message', model, shown.map((s) => signs(s)), targets);
}

export function writeMessageQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => (i < 2 || band === 'small' ? question(band, rng) : band === 'medium' ? syllable(rng) : twoWords(rng)));
}
