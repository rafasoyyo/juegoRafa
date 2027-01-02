/**
 * «¿Qué significa?» (mundo 5, nivel 2): pasar de los signos a sus dibujos con la leyenda a la vista. Dos signos
 * los pequeños, tres los medianos, y cuatro con un mensaje de dos los mayores, que en la tercera leen: qué
 * palabra dice lo mismo que el signo.
 */

import { SIGNS, type Sign } from '../../../challenges/egypt-signs';
import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question, Visual } from '../../types';
import { wordVisual, type Reading } from '../../words';
import { choice, things } from './choice';

const sign = (s: Sign): Reading => ({ text: s, picture: things(s) });
const MONO: Reading = { text: 'mono', picture: { type: 'egipto-word-picture', of: 'mono' } };
const MANTA: Reading = { text: 'manta', picture: { type: 'egipto-word-picture', of: 'manta' } };
const ABEJA: Reading = { text: 'abeja', picture: { type: 'object', object: 'bee' } };
const GALLETA: Reading = { text: 'galleta', picture: { type: 'object', object: 'cookie' } };
const PINO: Reading = { text: 'pino', picture: { type: 'landmark', id: 'pine' } };
const HOJA: Reading = { text: 'hoja', picture: { type: 'weight', id: 'leaf' } };
const FRESA: Reading = { text: 'fresa', picture: { type: 'weight', id: 'berry' } };

/** Cada signo con dos palabras que se le parecen al leer: por cómo empiezan, por cómo acaban o por su largo. */
export const LOOKALIKE_WORDS: Readonly<Record<Sign, readonly [Reading, Reading]>> = {
  mano: [MONO, MANTA],
  casa: [sign('barca'), MANTA],
  barca: [sign('casa'), FRESA],
  pan: [PINO, sign('pez')],
  pez: [sign('pan'), PINO],
  ojo: [HOJA, sign('junco')],
  junco: [sign('ojo'), MONO],
  sol: [sign('flor'), sign('ojo')],
  flor: [sign('sol'), FRESA],
  ave: [ABEJA, sign('agua')],
  agua: [sign('ave'), HOJA],
  estrella: [GALLETA, ABEJA],
};

function reading(rng: Rng): Question {
  const target = rng.pick(SIGNS);
  const right = sign(target);
  const words = rng.shuffle([right, ...LOOKALIKE_WORDS[target]]);
  const model: Visual = { type: 'egipto-signs', signs: [target], as: 'sign', slab: true };
  return choice('sign-legend', model, words.map((w) => wordVisual(w, 'upper')), words.indexOf(right), 'reveal');
}

function question(band: AgeBand, rng: Rng): Question {
  const legend = rng.shuffle(SIGNS).slice(0, band === 'small' ? 2 : band === 'medium' ? 3 : 4);
  if (band !== 'big') {
    const target = rng.pick(legend);
    const shown = rng.shuffle(legend);
    return choice('sign-legend', { type: 'egipto-legend', legend, message: [target] }, shown.map((s) => things(s)), shown.indexOf(target));
  }
  const [a, b, c] = rng.shuffle(legend) as [Sign, Sign, Sign, Sign];
  // Los mismos al revés, y otro que cambia uno de los dos: hay que leer los dos signos y en su orden.
  const right = [a, b];
  const shown = rng.shuffle([right, [b, a], rng.pick([[a, c], [c, b]])]);
  return choice('sign-legend', { type: 'egipto-legend', legend, message: right }, shown.map((pair) => things(...pair)), shown.indexOf(right));
}

export function signLegendQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => (i === 2 && band === 'big' ? reading(rng) : question(band, rng)));
}
