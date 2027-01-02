/** Medidas de los cuatro retos del universo en el nivel. TypeScript puro. */

import { ASTEROID_LAKE } from '../../../learning/challenges/asteroids';
import { type RideSize, type StonesSize, type WallSize } from '../../challenges/pieces/geometry';

/** Más alta que lo que se sube con la gravedad baja desde encima de un bloque. */
const MOON_WALL = 530;

export const ARROW_ROBOT: WallSize = { calmSeconds: 11, height: MOON_WALL, after: 1.4 };
export const SHIP_LIGHTS: WallSize = { calmSeconds: 13, height: MOON_WALL, after: 1.4 };
export const SHUTTLE: RideSize = { calmSeconds: 13, lake: 11, deck: 4.2, after: 1.4 };
export const ASTEROIDS: StonesSize = { calmSeconds: 14, lake: ASTEROID_LAKE, before: 4.5, after: 1.5 };
