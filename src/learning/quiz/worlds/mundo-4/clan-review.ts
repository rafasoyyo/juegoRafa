/**
 * «Repaso del clan» (mundo 4, nivel 12): una pregunta de tres pruebas anteriores de este mundo, distintas entre
 * sí. Cada una conserva su tipo, así que se dibuja como en su nivel; solo la última puede ser de cuentas o de lectura.
 */

import type { Rng } from '../../rng';
import { reviewQuestion } from '../../skills';
import type { AgeBand, Question } from '../../types';
import { caveFitQuiz } from './cave-fit';
import { handSpansQuiz } from './hand-spans';
import { holdsMoreQuiz } from './holds-more';
import { lastsLongerQuiz } from './lasts-longer';
import { longestStickQuiz } from './longest-stick';
import { rolledRopeQuiz } from './rolled-rope';
import { shortestPathQuiz } from './shortest-path';
import { sinkingRaftQuiz } from './sinking-raft';
import { toolRowQuiz } from './tool-row';
import { whoIsTallerQuiz } from './who-is-taller';
import { whosePrintQuiz } from './whose-print';

const POOL = [
  caveFitQuiz,
  longestStickQuiz,
  whosePrintQuiz,
  handSpansQuiz,
  toolRowQuiz,
  whoIsTallerQuiz,
  holdsMoreQuiz,
  sinkingRaftQuiz,
  rolledRopeQuiz,
  lastsLongerQuiz,
  shortestPathQuiz,
] as const;

export function clanReviewQuiz(band: AgeBand, rng: Rng): Question[] {
  return rng
    .shuffle(POOL)
    .slice(0, 3)
    .flatMap((make, i, chosen) => reviewQuestion(make(band, rng), i === chosen.length - 1));
}
