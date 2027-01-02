/** Zona y salto de los cuatro retos del Renacimiento, aparte para que las alas los midan. TypeScript puro. */

import { huecoShape, paredShape, piedrasShape, transporteShape } from '../../challenges/pieces/geometry';
import type { ChallengeShapes } from '../entry';
import type { CHALLENGE_KINDS } from './kinds';
import { CANVASES, FLYING_MACHINE, MIRROR_BRIDGE, PAINT_STUDIO } from './sizes';

/** Zona y tiempo de calma de cada reto. */
export const CHALLENGES: ChallengeShapes<(typeof CHALLENGE_KINDS)[number]> = {
  'paint-studio': paredShape(PAINT_STUDIO),
  'mirror-bridge': huecoShape(MIRROR_BRIDGE),
  'flying-machine': transporteShape(FLYING_MACHINE),
  canvases: piedrasShape(CANVASES),
};
