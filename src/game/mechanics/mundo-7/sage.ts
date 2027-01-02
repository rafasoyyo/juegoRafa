/**
 * La sabia del principio (`docs/MUNDO-7.md`, «Cómo empieza»): enseña a Rufo la cúpula con el hueco de la estrella.
 * Solo se ve: no cambia el salto ni corta el paso. En el JSON, `"sabia": [{ "x": 16 }]`, su centro en baldosas.
 * TypeScript puro.
 */

import { feature } from '../../features/feature';

export interface Sage {
  x: number;
}

/** Sitio que ocupa a cada lado, en baldosas: a la derecha, la maqueta. */
const LEFT = 1;
const RIGHT = 3;

export const sage = feature<Sage[]>({
  parse: (json, read) => read.list(json, 'sabia', ['x']),
  zones: (data) => data.map((s, i) => ({ name: `sabia[${i}]`, from: s.x - LEFT, to: s.x + RIGHT })),
});
