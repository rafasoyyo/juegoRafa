/**
 * Reto «La barca del Nilo» (`docs/MUNDO-5.md`, reto C): qué carga pide el mensaje de signos. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import type { Sign } from './egypt-signs';

/** Lo que cabe en una barca. */
export const CARGO = ['pan', 'pez', 'flor', 'junco', 'ave'] as const satisfies readonly Sign[];
export type Cargo = (typeof CARGO)[number];

/** Lo difícil que es dentro de su edad: en 1 las cargas malas se distinguen a simple vista y en 3 se parecen. */
export type Grade = 1 | 2 | 3;

export interface NileBoatChallenge {
  /** Lo que piden los signos del mensaje, de izquierda a derecha. */
  message: Cargo[];
  /** Cuántas, si el mensaje lleva también palitos. */
  count?: number;
  /** Cosas de cada bloque, en su orden. */
  options: Cargo[][];
  /** Bloque con la carga del mensaje. */
  correct: number;
}

/** Cosas de siluetas parecidas. */
const ALIKE: readonly (readonly [Cargo, Cargo])[] = [
  ['junco', 'flor'],
  ['pan', 'pez'],
];
const alike = (a: Cargo, b: Cargo): boolean => ALIKE.some((pair) => pair.includes(a) && pair.includes(b));

/** Cuántas cosas puede pedir el mensaje a los mayores. */
export const COUNTS: Record<Grade, { from: number; to: number }> = { 1: { from: 1, to: 3 }, 2: { from: 2, to: 5 }, 3: { from: 2, to: 9 } };

const times = (thing: Cargo, n: number): Cargo[] => Array.from({ length: n }, () => thing);

/** `avoid`: lo primero que pidió la barca anterior, que no se repite. */
export function nileBoatChallenge(band: AgeBand, rng: Rng, grade: Grade = 2, avoid?: Cargo): NileBoatChallenge {
  const things = rng.shuffle(CARGO.filter((c) => c !== avoid));
  const all = rng.shuffle(CARGO);

  if (band === 'small') {
    const fits = (a: Cargo, b: Cargo): boolean => a !== b && (grade === 2 || alike(a, b) === (grade === 3));
    const thing = things.find((a) => all.some((b) => fits(a, b)))!;
    return build(rng, [thing], [thing], [[all.find((b) => fits(thing, b))!]]);
  }
  if (band === 'medium') {
    const first = things[0]!;
    const [second, c, d, e] = all.filter((x) => x !== first) as [Cargo, Cargo, Cargo, Cargo];
    // Cada carga mala deja en su sitio lo que comparte con el mensaje.
    const near: Cargo[][] = rng.shuffle([[first, c], [d, second]]);
    const wrong = grade === 3 ? near : grade === 2 ? [near[0]!, [d, e]] : [[c, d], [e, c]];
    return build(rng, [first, second], [first, second], wrong);
  }
  const thing = things[0]!;
  const { from, to } = COUNTS[grade];
  const counts = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const n = rng.pick(counts);
  const gap = (m: number): number => Math.abs(m - n);
  const other = rng.pick(counts.filter((m) => (grade === 3 ? gap(m) === 1 : grade === 2 ? gap(m) >= 2 : m !== n)));
  // Una carga con otra cantidad y otra con otra cosa: hay que leer el signo y los palitos.
  return { ...build(rng, [thing], times(thing, n), [times(thing, other), times(all.find((x) => x !== thing)!, n)]), count: n };
}

function build(rng: Rng, message: Cargo[], right: Cargo[], wrong: Cargo[][]): NileBoatChallenge {
  const options = rng.shuffle([right, ...wrong]);
  return { message, options, correct: options.indexOf(right) };
}

/** Barcas de un nivel: dos seguidas no empiezan pidiendo lo mismo. */
export function nileBoats(band: AgeBand, rng: Rng): (grade?: Grade) => NileBoatChallenge {
  let last: Cargo | undefined;
  return (grade) => {
    const next = nileBoatChallenge(band, rng, grade, last);
    last = next.message[0];
    return next;
  };
}
