/** Medidas del reto «La puerta de los signos» en el nivel. TypeScript puro. */

import { TILE } from '../../levels/types';
import { WALL_WIDTH, type WallSize } from '../../challenges/pieces/geometry';

/** Fachada del templo (px) a la izquierda y a la derecha de la puerta. */
export const FRONT_LEFT = 26;
export const FRONT_RIGHT = 84;

export const SIGN_DOOR: WallSize = { calmSeconds: 9, after: FRONT_RIGHT / TILE + 0.5 };
/** Borde derecho de la fachada respecto al `x` del reto, en px. */
export const FRONT_END = WALL_WIDTH * TILE + FRONT_RIGHT;
