/** Medidas del reto «La legión en filas» en el nivel. TypeScript puro. */

import { TILE } from '../../levels/types';
import { WALL_WIDTH, type WallSize } from '../../challenges/pieces/geometry';

/** Muralla (px) a la izquierda y a la derecha de la puerta. */
export const FRONT_LEFT = 26;
const FRONT_RIGHT = 84;

export const LEGION_ROWS: WallSize = { calmSeconds: 10, after: FRONT_RIGHT / TILE + 0.5 };
/** Borde derecho de la muralla respecto al `x` del reto, en px. */
export const FRONT_END = WALL_WIDTH * TILE + FRONT_RIGHT;
