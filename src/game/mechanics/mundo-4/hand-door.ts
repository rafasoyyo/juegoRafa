/** Medidas del reto «La puerta de las manos» en el nivel. TypeScript puro. */

import { TILE } from '../../levels/types';
import { WALL_WIDTH, type WallSize } from '../../challenges/pieces/geometry';

/** Ancho (px) de la losa: caben cinco manos. Su cuerpo es el de la pieza; el resto es dibujo hacia la derecha. */
export const SLAB_W = 300;
/** Roca a cada lado de la losa. */
export const ROCK_SIDE = 34;

export const HAND_DOOR: WallSize = { calmSeconds: 10, after: (SLAB_W + ROCK_SIDE) / TILE - WALL_WIDTH + 0.5 };
