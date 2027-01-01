/** Medidas del reto «El carro del mercado» en el nivel. TypeScript puro. */

import type { RideSize } from '../../challenges/pieces/geometry';

/** Los bueyes van por delante de la cubierta: al llegar necesitan orilla. */
export const MARKET_CART: RideSize = { calmSeconds: 13, after: 2.6 };
