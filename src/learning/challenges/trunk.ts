/**
 * Reto «El tronco del barranco» (`docs/MUNDO-4.md`, reto A): qué tronco mide lo mismo que el barranco. Todo
 * se mide en manos enteras, así que la mano de ocre siempre mide exacto. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import type { Grade } from './grade';

/** Lo que puede medir el barranco, en manos. */
export const GAP_HANDS = [3, 4] as const;
export type GapHands = (typeof GAP_HANDS)[number];
/** El tronco más largo, en manos. */
export const MAX_HANDS = 5;
/** De 3 a 4 años, el tronco largo mide al menos estas veces lo que el corto. */
export const EASY_RATIO = 1.6;

export interface TrunkChallenge {
  /** Ancho del barranco, en manos. */
  width: GapHands;
  /** Largo del tronco de cada bloque, en manos. Solo uno mide `width`. */
  lengths: number[];
  correct: number;
  /** Sitio que cada tronco deja a su izquierda, en manos: 0 si están alineados. */
  offsets: number[];
  /** Con una marca por mano en los troncos y el cartel en manos, a otra escala. */
  marks: boolean;
}

/** El otro tronco de los pequeños, según el grado: siempre a `EASY_RATIO` del justo o más. */
const SMALL_OTHERS: Record<Grade, Record<GapHands, readonly number[]>> = {
  1: { 3: [1, 5], 4: [1] },
  2: { 3: [1, 5], 4: [1, 2] },
  3: { 3: [5], 4: [2] },
};

/** En el grado 1, los otros troncos están a estas manos o más del justo, para que salte a la vista. */
export const CLEAR_HANDS = 2;

/** Largos que pueden llevar los otros troncos desde los 5 años. En el grado 3, a una mano del justo. */
function others(width: GapHands, grade: Grade): number[] {
  const off = (n: number): number => Math.abs(n - width);
  if (grade === 1) return [1, 2, 3, 4, 5].filter((n) => off(n) >= CLEAR_HANDS);
  return [2, 3, 4, 5].filter((n) => (grade === 3 ? off(n) === 1 : off(n) > 0));
}

export function trunkChallenge(band: AgeBand, rng: Rng, width: GapHands, grade: Grade = 2): TrunkChallenge {
  const wrong = band === 'small' ? [rng.pick(SMALL_OTHERS[grade][width])] : rng.shuffle(others(width, grade)).slice(0, 2);
  const lengths = rng.shuffle([width, ...wrong]);
  const big = band === 'big';
  return { width, lengths, correct: lengths.indexOf(width), offsets: big ? offsets(lengths, rng) : lengths.map(() => 0), marks: big };
}

/** Un sitio al azar para cada tronco sin salirse del bloque, y no todos el mismo. */
function offsets(lengths: readonly number[], rng: Rng): number[] {
  const out = lengths.map((n) => rng.next() * (MAX_HANDS - n));
  const shortest = lengths.indexOf(Math.min(...lengths));
  // El más corto es el que más se puede mover: así se nota siempre que no empiezan a la vez.
  if (Math.max(...out) - Math.min(...out) < 1) out[shortest] = MAX_HANDS - lengths[shortest]!;
  return out;
}

/** Barrancos de un nivel: dos seguidos no miden lo mismo. */
export function gapWidths(rng: Rng): () => GapHands {
  let next = rng.int(0, 1);
  return () => GAP_HANDS[next++ % 2]!;
}
