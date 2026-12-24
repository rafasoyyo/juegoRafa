/** Medidas del reto «El tronco del barranco» en el nivel. TypeScript puro. */

import { GAP_HANDS, MAX_HANDS } from '../../../learning/challenges/trunk';
import type { GapSize } from '../../challenges/pieces/geometry';

/** Una mano, en baldosas. El barranco mide 3 o 4: el de 3 ya no se salta. */
export const HAND_TILES = 1.5;

const size: GapSize = { calmSeconds: 10, minWidth: Math.min(...GAP_HANDS) * HAND_TILES, maxWidth: Math.max(...GAP_HANDS) * HAND_TILES };

export const TRUNK = { size, maxHands: MAX_HANDS };
