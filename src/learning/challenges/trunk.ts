/**
 * Reto «El tronco del barranco» (`docs/MUNDO-4.md`, reto A): qué tronco mide lo mismo que el barranco. Todo
 * se mide en manos enteras, así que la mano de ocre siempre mide exacto. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';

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

/** El otro tronco de los pequeños: con el de 3 manos, corto o largo; con el de 4 solo cabe corto. */
function easyOthers(width: GapHands): number[] {
  return [1, 2, 3, 4, 5].filter((n) => Math.max(n, width) / Math.min(n, width) >= EASY_RATIO);
}

/** De 5 a 6 años, en el nivel que presenta el reto: a dos manos o más del justo, para que salte a la vista. */
export const CLEAR_HANDS = 2;

/** `clear`: el nivel que presenta el reto, con los largos muy distintos hasta los 6 años. */
export function trunkChallenge(band: AgeBand, rng: Rng, width: GapHands, clear = false): TrunkChallenge {
  const pool = clear && band === 'medium' ? [1, 2, 3, 4, 5].filter((n) => Math.abs(n - width) >= CLEAR_HANDS) : [2, 3, 4, 5].filter((n) => n !== width);
  const others = band === 'small' ? [rng.pick(easyOthers(width))] : rng.shuffle(pool).slice(0, 2);
  const lengths = rng.shuffle([width, ...others]);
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
