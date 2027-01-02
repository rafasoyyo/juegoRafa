/**
 * La maquinista del principio (`docs/MUNDO-10.md`, «Cómo empieza»): espera junto a su tren parado y enseña el gran
 * reloj sin horas. Solo se ve: no cambia el salto ni corta el paso. En el JSON, `"maquinista": [{ "x": 21 }]`, su
 * centro en baldosas. TypeScript puro.
 */

import { feature } from '../../features/feature';

export interface Driver {
  x: number;
}

/** Sitio que ocupa a cada lado, en baldosas: a la derecha, la locomotora. */
const LEFT = 1;
const RIGHT = 4.6;

export const driver = feature<Driver[]>({
  parse: (json, read) => read.list(json, 'maquinista', ['x']),
  zones: (data) => data.map((d, i) => ({ name: `maquinista[${i}]`, from: d.x - LEFT, to: d.x + RIGHT })),
});
