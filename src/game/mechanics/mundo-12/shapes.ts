/** Zona y salto de los cuatro retos de la inteligencia artificial. TypeScript puro. */

import { huecoShape, paredShape, piedrasShape, transporteShape } from '../../challenges/pieces/geometry';
import type { ChallengeShapes } from '../entry';
import type { CHALLENGE_KINDS } from './kinds';
import { FIX, PREDICT, SECRET, TEACH } from './sizes';

/** Zona y tiempo de calma de cada reto. */
export const CHALLENGES: ChallengeShapes<(typeof CHALLENGE_KINDS)[number]> = {
  'teach-robot': paredShape(TEACH),
  'fix-robot': huecoShape(FIX),
  'predict-robot': transporteShape(PREDICT),
  'secret-rule': piedrasShape(SECRET),
};
