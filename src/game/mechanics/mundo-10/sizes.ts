/** Medidas de los cuatro retos de los inventos en el nivel. TypeScript puro. */

import { BELT_LAKE } from '../../../learning/challenges/factory-belt';
import { WALL_WIDTH, type GapSize, type RideSize, type StonesSize, type WallSize } from '../../challenges/pieces/geometry';
import { TILE } from '../../levels/types';

/** Fachada del taller (px) a cada lado de la puerta: en ella cabe la fila de engranajes. */
export const FRONT_LEFT = 62;
const FRONT_RIGHT = 120;
/** Borde derecho de la fachada respecto al `x` del reto, en px. */
export const FRONT_END = WALL_WIDTH * TILE + FRONT_RIGHT;

export const GEARS: WallSize = { calmSeconds: 10, after: FRONT_RIGHT / TILE + 0.4 };
export const LIGHT_BRIDGE: GapSize = { calmSeconds: 11 };
/** La locomotora va por delante del vagón: al llegar necesita andén. */
export const STEAM_TRAIN: RideSize = { calmSeconds: 13, after: 4 };
export const FACTORY_BELT: StonesSize = { calmSeconds: 14, lake: BELT_LAKE, before: 4.5, after: 1.5 };
