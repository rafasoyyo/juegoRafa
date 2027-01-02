/** Medidas del reto «La puerta de las monedas» en el nivel. TypeScript puro. */

import { TILE } from '../../levels/types';
import { WALL_WIDTH, type WallSize } from '../../challenges/pieces/geometry';

/** Muro (px) a la izquierda y a la derecha de la puerta. */
export const FRONT_LEFT = 24;
const FRONT_RIGHT = 72;

/** Se paga con varios golpes: cuesta más que elegir un bloque. */
export const COIN_GATE: WallSize = { calmSeconds: 13, after: FRONT_RIGHT / TILE + 0.5 };
/** Borde derecho del muro respecto al `x` del reto, en px. */
export const FRONT_END = WALL_WIDTH * TILE + FRONT_RIGHT;
