/** Medidas de los retos del mundo 7. Aparte de `data.ts`, porque las novedades también las miran. TypeScript puro. */

import { huecoShape, paredShape, piedrasShape, transporteShape } from '../../challenges/pieces/geometry';
import type { ChallengeShapes } from '../entry';
import { CARAVAN } from './caravan';
import { COIN_GATE } from './coin-gate';
import { FOUNTAIN_TILES } from './fountain-tiles';
import type { CHALLENGE_KINDS } from './kinds';
import { SOUK_SCALE } from './souk-scale';

/** Zona y tiempo de calma de cada reto. La caravana del castillo es de madera: mismas medidas. */
export const CHALLENGES: ChallengeShapes<(typeof CHALLENGE_KINDS)[number]> = {
  'souk-scale': huecoShape(SOUK_SCALE),
  'coin-gate': paredShape(COIN_GATE),
  caravan: transporteShape(CARAVAN),
  'wooden-caravan': transporteShape(CARAVAN),
  'fountain-tiles': piedrasShape(FOUNTAIN_TILES),
};
