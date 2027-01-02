/** Medidas de los cuatro retos de la inteligencia artificial en el nivel. TypeScript puro. */

import { SECRET_LAKE } from '../../../learning/challenges/secret-rule';
import { WALL_WIDTH, type GapSize, type RideSize, type StonesSize, type WallSize } from '../../challenges/pieces/geometry';
import { TILE } from '../../levels/types';

/** Pared (px) a cada lado de la puerta: a la derecha espera el robot. */
export const FRONT_LEFT = 92;
const FRONT_RIGHT = 150;
/** Borde derecho de la pared respecto al `x` del reto, en px. */
export const FRONT_END = WALL_WIDTH * TILE + FRONT_RIGHT;

export const TEACH: WallSize = { calmSeconds: 10, after: FRONT_RIGHT / TILE + 0.2 };
export const FIX: GapSize = { calmSeconds: 11 };
export const PREDICT: RideSize = { calmSeconds: 13 };
export const SECRET: StonesSize = { calmSeconds: 14, lake: SECRET_LAKE, before: 4.5, after: 1.5 };
