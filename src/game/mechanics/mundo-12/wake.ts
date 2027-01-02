/**
 * El robot del principio (`docs/MUNDO-12.md`, «Cómo empieza»): espera apagado y, cuando llega Rufo, abre los ojos con
 * la pantalla vacía y Lalo le enseña el arcoíris. Solo se ve. En el JSON, `"despertar": [{ "x": 21 }]`. TypeScript puro.
 */

import { feature } from '../../features/feature';

export interface Waking {
  /** Centro del robot, en baldosas. */
  x: number;
}

const LEFT = 1;
const RIGHT = 3.2;

export const waking = feature<Waking[]>({
  parse: (json, read) => read.list(json, 'despertar', ['x']),
  zones: (data) => data.map((d, i) => ({ name: `despertar[${i}]`, from: d.x - LEFT, to: d.x + RIGHT })),
});
