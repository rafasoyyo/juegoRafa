/** Zona y salto de los cuatro retos de los inventos. TypeScript puro. */

import { huecoShape, paredShape, piedrasShape, transporteShape } from '../../challenges/pieces/geometry';
import type { ChallengeShapes } from '../entry';
import type { CHALLENGE_KINDS } from './kinds';
import { FACTORY_BELT, GEARS, LIGHT_BRIDGE, STEAM_TRAIN } from './sizes';

/** Zona y tiempo de calma de cada reto. */
export const CHALLENGES: ChallengeShapes<(typeof CHALLENGE_KINDS)[number]> = {
  gears: paredShape(GEARS),
  'light-bridge': huecoShape(LIGHT_BRIDGE),
  'steam-train': transporteShape(STEAM_TRAIN),
  'factory-belt': piedrasShape(FACTORY_BELT),
};
