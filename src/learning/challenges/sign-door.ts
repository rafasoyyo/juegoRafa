/**
 * Reto «La puerta de los signos» (`docs/MUNDO-5.md`, reto A): qué dibujo dice lo mismo que los signos de la
 * puerta, con una leyenda a la vista. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { SIGNS, type Sign } from './egypt-signs';

export interface SignDoorChallenge {
  /** Signos grabados en la puerta, de izquierda a derecha. */
  message: Sign[];
  /** Filas de la leyenda, de arriba abajo: cada signo junto a su dibujo. */
  legend: Sign[];
  /** Dibujos de cada bloque, en su orden. */
  options: Sign[][];
  /** Bloque que dice lo mismo que la puerta. */
  correct: number;
  /** La puerta enseña también el dibujo: a los pequeños se les pide encontrar uno igual. */
  shown: boolean;
}

/** Signos de siluetas parecidas: a los pequeños no les salen juntos. */
const ALIKE: readonly (readonly [Sign, Sign])[] = [
  ['junco', 'flor'],
  ['sol', 'estrella'],
];

const alike = (a: Sign, b: Sign): boolean => ALIKE.some((pair) => pair.includes(a) && pair.includes(b));

/** `avoid`: los signos de la puerta anterior, que no se repiten. */
export function signDoorChallenge(band: AgeBand, rng: Rng, avoid: readonly Sign[] = []): SignDoorChallenge {
  const [first, ...rest] = rng.shuffle(SIGNS.filter((s) => !avoid.includes(s))) as [Sign, ...Sign[]];

  if (band === 'small') {
    const other = rest.find((s) => !alike(s, first))!;
    return build(rng, [first], [first], [[other]], true);
  }
  if (band === 'medium') {
    const others = rest.slice(0, 2);
    return build(rng, [first], [first, ...others], others.map((s) => [s]), false);
  }
  const length = rng.int(2, 3);
  const message = [first, ...rest.slice(0, length - 1)];
  const legend = [first, ...rest.slice(0, 3)];
  // Una tira con dos dibujos cambiados de sitio y otra con uno que no está en la puerta.
  const at = rng.int(0, length - 2);
  const swapped = [...message];
  [swapped[at], swapped[at + 1]] = [message[at + 1]!, message[at]!];
  const changed = [...message];
  changed[rng.int(0, length - 1)] = rng.pick(legend.slice(length));
  return build(rng, message, legend, [swapped, changed], false);
}

function build(rng: Rng, message: Sign[], legend: readonly Sign[], wrong: readonly Sign[][], shown: boolean): SignDoorChallenge {
  const options = rng.shuffle([message, ...wrong]);
  return { message, legend: rng.shuffle(legend), options, correct: options.indexOf(message), shown };
}

/** Puertas de un nivel: dos seguidas no llevan ningún signo en común. */
export function signDoors(band: AgeBand, rng: Rng): () => SignDoorChallenge {
  let last: readonly Sign[] = [];
  return () => {
    const next = signDoorChallenge(band, rng, last);
    last = next.message;
    return next;
  };
}
