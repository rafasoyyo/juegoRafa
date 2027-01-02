/**
 * El despegue del principio (`docs/MUNDO-11.md`, «Cómo empieza»): cae una estrella a la que se le apaga la luz y el
 * cohete del taller espera para ir a devolverla. Solo se ve: no cambia el salto ni corta el paso. En el JSON, `"despegue":
 * [{ "x": 21 }]`, el centro del cohete en baldosas. TypeScript puro.
 */

import { feature } from '../../features/feature';

export interface Takeoff {
  x: number;
}

const SIDE = 1.6;

export const takeoff = feature<Takeoff[]>({
  parse: (json, read) => read.list(json, 'despegue', ['x']),
  zones: (data) => data.map((d, i) => ({ name: `despegue[${i}]`, from: d.x - SIDE, to: d.x + SIDE })),
});
