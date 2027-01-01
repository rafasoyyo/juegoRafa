/**
 * La escriba del principio (`docs/MUNDO-5.md`, «Cómo empieza»): espera junto al camino del primer nivel y le da a
 * Rufo la punta dorada en su bolsa de lino. Solo se ve: no cambia el salto ni corta el paso. En el JSON,
 * `"escriba": [{ "x": 21 }]`, su centro en baldosas. TypeScript puro.
 */

import { feature } from '../../features/feature';

export interface Scribe {
  x: number;
}

/** Medio sitio que ocupa, en baldosas. */
const HALF = 1;

export const scribe = feature<Scribe[]>({
  parse: (json, read) => read.list(json, 'escriba', ['x']),
  zones: (data) => data.map((s, i) => ({ name: `escriba[${i}]`, from: s.x - HALF, to: s.x + HALF })),
});
