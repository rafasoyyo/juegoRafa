/**
 * Reto «La puerta de los signos» (`docs/MUNDO-5.md`, reto A): qué dibujo dice lo mismo que los signos de la
 * puerta, con una leyenda a la vista. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { alike, sameInk, SIGNS, type Sign } from './egypt-signs';
import type { Grade } from './grade';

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

/** ¿Se confunden? Por la silueta o por ir pintados del mismo color. */
const close = (a: Sign, b: Sign): boolean => alike(a, b) || sameInk(a, b);

/**
 * `avoid`: los signos de la puerta anterior, que no se repiten. `grade`: en el 1, signos muy distintos o mensaje
 * corto; en el 3, signos parecidos o una tira con los mismos dibujos en otro orden.
 */
export function signDoorChallenge(band: AgeBand, rng: Rng, avoid: readonly Sign[] = [], grade: Grade = 2): SignDoorChallenge {
  const [first, ...rest] = rng.shuffle(SIGNS.filter((s) => !avoid.includes(s))) as [Sign, ...Sign[]];

  if (band === 'small') {
    const fits = (s: Sign): boolean => (grade === 1 ? !close(s, first) : grade === 2 ? !alike(s, first) : close(s, first));
    return build(rng, [first], [first], [[rest.find(fits)!]], true);
  }
  if (band === 'medium') {
    const pool = grade === 3 ? rest.filter((s) => close(s, first)) : grade === 1 ? rest.filter((s) => !close(s, first)) : rest;
    const second = pool[0]!;
    const third = pool.slice(1).find((s) => grade !== 1 || !close(s, second))!;
    return build(rng, [first], [first, second, third], [[second], [third]], false);
  }
  const length = grade === 1 ? 2 : 3;
  const message = [first, ...rest.slice(0, length - 1)];
  const legend = [first, ...rest.slice(0, 3)];
  // Tiras con un dibujo que no está en la puerta, cada una en otro sitio.
  const changed = rng.shuffle(message.map((_, i) => i)).map((i) => message.map((s, k) => (k === i ? rng.pick(legend.slice(length)) : s)));
  if (grade < 3) return build(rng, message, legend, changed.slice(0, 2), false);
  // Y otra con los mismos dibujos y dos cambiados de sitio: hay que leer en orden.
  const at = rng.int(0, length - 2);
  const swapped = [...message];
  [swapped[at], swapped[at + 1]] = [message[at + 1]!, message[at]!];
  return build(rng, message, legend, [swapped, changed[0]!], false);
}

function build(rng: Rng, message: Sign[], legend: readonly Sign[], wrong: readonly Sign[][], shown: boolean): SignDoorChallenge {
  const options = rng.shuffle([message, ...wrong]);
  return { message, legend: rng.shuffle(legend), options, correct: options.indexOf(message), shown };
}

/** Puertas de un nivel: dos seguidas no llevan ningún signo en común. */
export function signDoors(band: AgeBand, rng: Rng, grade?: Grade): () => SignDoorChallenge {
  let last: readonly Sign[] = [];
  return () => {
    const next = signDoorChallenge(band, rng, last, grade);
    last = next.message;
    return next;
  };
}
