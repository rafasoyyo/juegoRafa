/** Zona y salto de los cuatro retos de los caballeros, aparte para que la novedad del caballo los mida. TypeScript puro. */

import { huecoShape, paredShape, piedrasShape, transporteShape } from '../../challenges/pieces/geometry';
import type { ChallengeShapes } from '../entry';
import type { CHALLENGE_KINDS } from './kinds';
import { DRAWBRIDGE, FEAST_CAKE, GIANT_BOARD, SPLIT_SHIELD } from './sizes';

/** Zona y tiempo de calma de cada reto. */
export const CHALLENGES: ChallengeShapes<(typeof CHALLENGE_KINDS)[number]> = {
  'split-shield': paredShape(SPLIT_SHIELD),
  drawbridge: huecoShape(DRAWBRIDGE),
  'feast-cake': transporteShape(FEAST_CAKE),
  'giant-board': piedrasShape(GIANT_BOARD),
};
