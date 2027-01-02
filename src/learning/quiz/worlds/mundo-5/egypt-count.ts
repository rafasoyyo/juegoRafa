/**
 * «El número de los palitos» (mundo 5, nivel 3): leer cuánto vale un número de palitos (1) y asas (10), como en
 * el puente de los escribas. Desde los 5 años, la tercera suma los números de dos losas.
 */

import { scribeBridgeChallenge } from '../../../challenges/scribe-bridge';
import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import { makeOperation, operationVisual, type SkillBand } from '../../sums';
import type { AgeBand, Question, Visual } from '../../types';
import { choice, MAX_SUM, sumChoice } from './choice';

const STICK: Visual = { type: 'egipto-number', n: 1 };

function question(band: AgeBand, rng: Rng): Question {
  const { target, options, correct, digits } = scribeBridgeChallenge(band, rng);
  const shown = options.map((n): Visual => (digits ? { type: 'digit', value: n } : { type: 'egipto-stones', n }));
  return choice('egypt-count', { type: 'egipto-number', n: target }, shown, correct, 'count-up');
}

function sum(band: SkillBand, rng: Rng): Question {
  if (band === 'medium') return sumChoice('egypt-count', rng, operationVisual(makeOperation(rng, 'add', band, MAX_SUM.medium), band, STICK));
  // Siempre hay un asa. Contarla como un palito, nueve menos, es uno de los errores que se ofrecen.
  const total = rng.int(11, MAX_SUM.big);
  const large = rng.int(10, total - 1);
  const [a, b] = rng.shuffle([large, total - large]) as [number, number];
  return sumChoice('egypt-count', rng, operationVisual({ op: 'add', a, b }, band, STICK), [1, -1, -9]);
}

export function egyptCountQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => (i === 2 && band !== 'small' ? sum(band, rng) : question(band, rng)));
}
