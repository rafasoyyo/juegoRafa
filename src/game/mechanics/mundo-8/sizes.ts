/** Medidas de los cuatro retos de los caballeros en el nivel. TypeScript puro. */

import { BOARD_LAKE } from '../../../learning/challenges/giant-board';
import { WALL_WIDTH, type GapSize, type RideSize, type StonesSize, type WallSize } from '../../challenges/pieces/geometry';
import { TILE } from '../../levels/types';

/** Muralla (px) a la izquierda y a la derecha de la puerta del escudo. */
export const FRONT_LEFT = 26;
const FRONT_RIGHT = 84;
/** Borde derecho de la muralla respecto al `x` del reto, en px. */
export const FRONT_END = WALL_WIDTH * TILE + FRONT_RIGHT;

export const SPLIT_SHIELD: WallSize = { calmSeconds: 10, after: FRONT_RIGHT / TILE + 0.5 };
export const DRAWBRIDGE: GapSize = { calmSeconds: 11 };
/** El caballo va por delante de la cubierta: al llegar necesita orilla. */
export const FEAST_CAKE: RideSize = { calmSeconds: 13, after: 2.6 };
export const GIANT_BOARD: StonesSize = { calmSeconds: 14, lake: BOARD_LAKE, before: 4.5, after: 1.5 };
