/**
 * El pintor del principio (`docs/MUNDO-9.md`, «Cómo empieza»): abre la puerta del taller y la ráfaga vacía el cuaderno
 * de la inventora. Solo se ve: no cambia el salto ni corta el paso. En el JSON, `"pintor": [{ "x": 21 }]`, el centro
 * de la puerta en baldosas. TypeScript puro.
 */

import { feature } from '../../features/feature';

export interface Painter {
  x: number;
}

/** Sitio que ocupa a cada lado, en baldosas: a la derecha, la inventora con su cuaderno. */
const LEFT = 2.6;
const RIGHT = 4.4;

export const painter = feature<Painter[]>({
  parse: (json, read) => read.list(json, 'pintor', ['x']),
  zones: (data) => data.map((s, i) => ({ name: `pintor[${i}]`, from: s.x - LEFT, to: s.x + RIGHT })),
});
