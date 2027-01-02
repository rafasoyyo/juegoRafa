/**
 * La ingeniera del principio (`docs/MUNDO-6.md`, «Cómo empieza»): junto a la fuente seca del puerto despliega el
 * plano del acueducto. Solo se ve: no cambia el salto ni corta el paso. En el JSON, `"ingeniera": [{ "x": 21 }]`, su
 * centro en baldosas. TypeScript puro.
 */

import { feature } from '../../features/feature';

export interface Engineer {
  x: number;
}

/** Sitio que ocupa a cada lado, en baldosas: a la derecha, la fuente. */
const LEFT = 1;
const RIGHT = 3;

export const engineer = feature<Engineer[]>({
  parse: (json, read) => read.list(json, 'ingeniera', ['x']),
  zones: (data) => data.map((s, i) => ({ name: `ingeniera[${i}]`, from: s.x - LEFT, to: s.x + RIGHT })),
});
