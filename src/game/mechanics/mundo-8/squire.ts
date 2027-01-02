/**
 * El escudero del principio (`docs/MUNDO-8.md`, «Cómo empieza»): espera con un caballo y enseña la mesa vacía. Solo
 * se ve: no cambia el salto ni corta el paso. En el JSON, `"escudero": [{ "x": 21 }]`, su centro en baldosas.
 * TypeScript puro.
 */

import { feature } from '../../features/feature';

export interface Squire {
  x: number;
}

/** Sitio que ocupa a cada lado, en baldosas: a la derecha, el caballo. */
const LEFT = 1;
const RIGHT = 3.2;

export const squire = feature<Squire[]>({
  parse: (json, read) => read.list(json, 'escudero', ['x']),
  zones: (data) => data.map((s, i) => ({ name: `escudero[${i}]`, from: s.x - LEFT, to: s.x + RIGHT })),
});
