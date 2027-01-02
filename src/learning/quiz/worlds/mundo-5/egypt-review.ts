/**
 * «Repaso de Egipto» (mundo 5, nivel 12): una pregunta de tres pruebas anteriores de este mundo, distintas entre
 * sí. Cada una conserva su tipo, así que se dibuja como en su nivel; solo la última puede ser de cuentas o de lectura.
 */

import type { Rng } from '../../rng';
import { reviewQuestion } from '../../skills';
import type { AgeBand, Question } from '../../types';
import { boatLoadQuiz } from './boat-load';
import { egyptCountQuiz } from './egypt-count';
import { missingSignQuiz } from './missing-sign';
import { pyramidRowsQuiz } from './pyramid-rows';
import { secretCodeQuiz } from './secret-code';
import { signHuntQuiz } from './sign-hunt';
import { signLegendQuiz } from './sign-legend';
import { signOrderQuiz } from './sign-order';
import { signPairsQuiz } from './sign-pairs';
import { twoForOneQuiz } from './two-for-one';
import { writeMessageQuiz } from './write-message';

const POOL = [
  signPairsQuiz,
  signLegendQuiz,
  egyptCountQuiz,
  signOrderQuiz,
  missingSignQuiz,
  boatLoadQuiz,
  twoForOneQuiz,
  signHuntQuiz,
  writeMessageQuiz,
  secretCodeQuiz,
  pyramidRowsQuiz,
] as const;

export function egyptReviewQuiz(band: AgeBand, rng: Rng): Question[] {
  return rng
    .shuffle(POOL)
    .slice(0, 3)
    .flatMap((make, i, chosen) => reviewQuestion(make(band, rng), i === chosen.length - 1));
}
