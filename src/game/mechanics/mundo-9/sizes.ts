/** Medidas de los cuatro retos del Renacimiento en el nivel. TypeScript puro. */

import { PATIO } from '../../../learning/challenges/canvases';
import { WALL_WIDTH, type GapSize, type RideSize, type StonesSize, type WallSize } from '../../challenges/pieces/geometry';
import { TILE } from '../../levels/types';

/** Fachada del taller (px) a la izquierda y a la derecha de su puerta. */
export const FRONT_LEFT = 24;
const FRONT_RIGHT = 96;
/** Borde derecho de la fachada respecto al `x` del reto, en px. */
export const FRONT_END = WALL_WIDTH * TILE + FRONT_RIGHT;

export const PAINT_STUDIO: WallSize = { calmSeconds: 11, after: FRONT_RIGHT / TILE + 0.5 };
export const MIRROR_BRIDGE: GapSize = { calmSeconds: 11 };
/** La cola de la máquina asoma por detrás de la cubierta y el morro por delante: al llegar necesita orilla. */
export const FLYING_MACHINE: RideSize = { calmSeconds: 13, after: 2 };
export const CANVASES: StonesSize = { calmSeconds: 14, lake: PATIO, before: 4.5, after: 1.5 };
