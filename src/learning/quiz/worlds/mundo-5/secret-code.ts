/**
 * «El código secreto» (mundo 5, nivel 10): la leyenda cambia y un signo puede querer decir otra cosa. Pequeños:
 * un color por un signo. Medianos: dos dibujos por sus signos. Mayores: leer tres signos, y en la tercera, una
 * palabra en la que cada signo vale una sílaba.
 */

import { SIGNS, type Sign } from '../../../challenges/egypt-signs';
import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question, Visual } from '../../types';
import type { WordVisual } from '../../words';
import { choice, signs, things } from './choice';
import { SPLIT_WORDS } from './syllables';

/** Colores que se distinguen también por su claridad. */
export const COLORS = [0x2f7fc4, 0xc9472c, 0xf0be4a, 0x3f8f4f] as const;

function colors(rng: Rng): Question {
  const pair = rng.shuffle<number>(COLORS).slice(0, 2);
  const code = rng.shuffle(SIGNS).slice(0, 2);
  const answer = rng.int(0, 1);
  const shown = rng.shuffle(code);
  const paint = (color: number): Visual => ({ type: 'egipto-color', color });
  const model: Visual = { type: 'egipto-code', rows: pair.map((c, i) => ({ from: paint(c), to: signs(code[i]!) })), ask: [paint(pair[answer]!)], engraved: false };
  return choice('secret-code', model, shown.map((s) => signs(s)), shown.indexOf(code[answer]!));
}

/** `n` signos y lo que quieren decir ahora: nunca lo suyo. */
function newCode(rng: Rng, n: number): { sign: Sign; means: Sign }[] {
  const from = rng.shuffle(SIGNS).slice(0, n);
  let to = rng.shuffle(SIGNS).slice(0, n);
  while (to.some((s, i) => s === from[i])) to = rng.shuffle(SIGNS).slice(0, n);
  return from.map((sign, i) => ({ sign, means: to[i]! }));
}

function swap(band: 'medium' | 'big', rng: Rng): Question {
  const code = newCode(rng, band === 'medium' ? 3 : 4);
  const length = band === 'medium' ? 2 : 3;
  const order = rng.shuffle(code.map((_, i) => i));
  const right = order.slice(0, length);
  const spare = order[length]!;
  const at = rng.int(0, length - 1);
  // Lo mismo al revés, y otro con uno cambiado.
  const shown = rng.shuffle([right, [...right].reverse(), right.map((k, i) => (i === at ? spare : k))]);
  const sign = (k: number): Sign => code[k]!.sign;
  const means = (k: number): Sign => code[k]!.means;
  const [ask, answer] = band === 'medium' ? [means, sign] : [sign, means];
  const model: Visual = {
    type: 'egipto-code',
    rows: code.map((c) => ({ from: signs(c.sign), to: things(c.means) })),
    ask: right.map((k) => (band === 'medium' ? things(ask(k)) : signs(ask(k)))),
    engraved: band === 'big',
  };
  return choice('secret-code', model, shown.map((ks) => (band === 'medium' ? signs(...ks.map(answer)) : things(...ks.map(answer)))), shown.indexOf(right));
}

function syllables(rng: Rng): Question {
  const word = rng.pick(SPLIT_WORDS);
  const rest = rng.shuffle(SPLIT_WORDS.filter((w) => w !== word));
  // Si alguna comparte sílaba, es la que más obliga a leer la otra: su sílaba suelta también está en la leyenda.
  const near = rest.find((w) => w.syllables.some((s) => word.syllables.includes(s))) ?? rest[0]!;
  const far = rest.find((w) => w !== near)!;
  const extra = near.syllables.find((s) => !word.syllables.includes(s))!;
  const code = rng.shuffle(SIGNS).slice(0, 3);
  const texts = [...word.syllables, extra];
  const part = (text: string): WordVisual => ({ type: 'word', text, picture: word.picture, show: false });
  const model: Visual = {
    type: 'egipto-code',
    rows: rng.shuffle(texts.map((text, i) => ({ from: signs(code[i]!), to: part(text) }))),
    ask: [signs(code[0]!), signs(code[1]!)],
    engraved: true,
  };
  const shown = rng.shuffle([word, near, far]);
  return choice('secret-code', model, shown.map((w) => w.picture), shown.indexOf(word), 'reveal');
}

export function secretCodeQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => (band === 'small' ? colors(rng) : i === 2 && band === 'big' ? syllables(rng) : swap(band, rng)));
}
