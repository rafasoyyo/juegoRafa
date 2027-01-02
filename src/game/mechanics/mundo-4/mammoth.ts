/** Medidas del reto «El mamut» en el nivel. TypeScript puro. */

import type { RideSize } from '../../challenges/pieces/geometry';

/** Ancho de la tierra (px) que tapa la cabeza del mamut cuando llega a la otra orilla. */
export const FAR_BANK = 130;

/** El lomo es la cubierta; el agua libre es la de la barca, así que tampoco se salta. */
export const MAMMOTH: RideSize = { calmSeconds: 13, lake: 9.75, deck: 3.25, after: 2 };
