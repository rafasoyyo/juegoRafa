import type { GuideText } from '../guide-text';
import type { Rng } from '../rng';
import type { AgeBand, Question, QuizContext } from '../types';

export type QuizGenerator = (band: AgeBand, rng: Rng, ctx: QuizContext) => Question[];

/** Lo que `src/learning/` necesita de un tipo de prueba. */
export interface QuizEntry {
  generate: QuizGenerator;
  /** Bocadillo de Lalo «Para el adulto» (35 palabras como mucho). */
  guide: GuideText;
}
