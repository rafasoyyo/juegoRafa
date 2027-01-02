/** Medidas del reto «Las placas de hielo» en el nivel. TypeScript puro. */

import { FLOES_LAKE } from '../../../learning/challenges/ice-floes';
import type { StonesSize } from '../../challenges/pieces/geometry';

/** Centro y ancho (px) del reno, desde la otra orilla. */
export const REINDEER_X = 135;
export const REINDEER_W = 190;

export const ICE_FLOES: StonesSize = { calmSeconds: 13, lake: FLOES_LAKE, before: 4.5, after: 3 };
