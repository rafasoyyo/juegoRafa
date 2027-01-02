/**
 * Reto «Las luces de la nave» (`docs/MUNDO-11.md`, reto B): repetir en orden las luces de un panel, o del revés cuando
 * lo dice la flecha. Cada luz tiene su color, su forma y su nota. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import type { Grade } from './grade';

/** Círculo azul, triángulo verde, cuadrado magenta y rombo amarillo. */
export const LIGHTS = ['azul', 'verde', 'magenta', 'amarilla'] as const;
export type Light = (typeof LIGHTS)[number];

export interface ShipLightsChallenge {
  /** Lo que enciende el panel, de izquierda a derecha. */
  shown: Light[];
  /** Se repite de la última a la primera. */
  reversed: boolean;
  /** Luz de cada bloque. */
  options: Light[];
  /** Bloques que hay que golpear, en orden. */
  sequence: number[];
}

/** Luces y bloques de cada franja. */
const BLOCKS: Readonly<Record<AgeBand, number>> = { small: 2, medium: 3, big: 3 };

/** Secuencia de `n` luces con las de `lights`. En el grado 1 no se repite ninguna; en el 3, alguna sí. */
function sequence(rng: Rng, lights: readonly Light[], n: number, grade: Grade): Light[] {
  for (;;) {
    const out = Array.from({ length: n }, () => rng.pick(lights));
    if (out.some((l, i) => i > 0 && l === out[i - 1])) continue;
    const kinds = new Set(out).size;
    if (kinds < 2 || (grade === 1 && kinds < Math.min(n, lights.length)) || (grade === 3 && kinds === n)) continue;
    return out;
  }
}

export function shipLightsChallenge(band: AgeBand, rng: Rng, grade: Grade = 2): ShipLightsChallenge {
  const options = rng.shuffle(LIGHTS).slice(0, BLOCKS[band]);
  if (band === 'small') {
    const shown = rng.shuffle(options);
    return { shown, reversed: false, options, sequence: shown.map((l) => options.indexOf(l)) };
  }
  // Del revés, tres; los mayores empiezan por cuatro en orden.
  const reversed = band === 'big' && grade > 1 && rng.int(0, 1) === 1;
  const n = band === 'big' && !reversed ? 4 : 3;
  for (;;) {
    const shown = sequence(rng, options, n, band === 'big' && n === 4 ? 2 : grade);
    const order = reversed ? [...shown].reverse() : shown;
    // Del revés tiene que notarse.
    if (reversed && order.join() === shown.join()) {
      if (new Set(shown).size < n) return shipLightsChallenge(band, rng, 2);
      continue;
    }
    return { shown, reversed, options, sequence: order.map((l) => options.indexOf(l)) };
  }
}

/** Paneles de un nivel: dos seguidos no suenan igual. */
export function shipLights(band: AgeBand, rng: Rng): (grade?: Grade) => ShipLightsChallenge {
  let last = '';
  return (grade) => {
    let next = shipLightsChallenge(band, rng, grade);
    while (next.shown.join() === last) next = shipLightsChallenge(band, rng, grade);
    last = next.shown.join();
    return next;
  };
}
