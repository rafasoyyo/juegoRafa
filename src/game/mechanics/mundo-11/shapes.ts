/** Zona y salto de los cuatro retos del universo. TypeScript puro. */

import { paredShape, piedrasShape, transporteShape } from '../../challenges/pieces/geometry';
import type { ChallengeShapes } from '../entry';
import type { CHALLENGE_KINDS } from './kinds';
import { ARROW_ROBOT, ASTEROIDS, SHIP_LIGHTS, SHUTTLE } from './sizes';

/** Zona y tiempo de calma de cada reto. */
export const CHALLENGES: ChallengeShapes<(typeof CHALLENGE_KINDS)[number]> = {
  'arrow-robot': paredShape(ARROW_ROBOT),
  'ship-lights': paredShape(SHIP_LIGHTS),
  shuttle: transporteShape(SHUTTLE),
  asteroids: piedrasShape(ASTEROIDS),
};
