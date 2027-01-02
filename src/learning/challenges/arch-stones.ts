/**
 * Reto «Los arcos del acueducto» (`docs/MUNDO-6.md`, reto B): cuántas piedras pide el cartel, contadas de una
 * en una o por grupos de 2, 5 o 10. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import type { Grade } from './grade';

export interface ArchStonesChallenge {
  /** Piedras de cada grupo del cartel: 1, 2, 5 o 10. */
  size: number;
  groups: number;
  /** Los bloques llevan la cifra y no el montón. */
  digits: boolean;
  /** Piedras de cada bloque. */
  options: number[];
  correct: number;
}

interface Family {
  size: number;
  /** Grupos que puede pedir el cartel. */
  from: number;
  to: number;
  /** Grupos que puede llevar un bloque. */
  max: number;
  /** Separación mínima, en grupos, de las respuestas malas en el grado 1. */
  far: number;
}

const FAMILIES: Record<AgeBand, readonly Family[]> = {
  small: [{ size: 1, from: 1, to: 5, max: 5, far: 3 }],
  medium: [{ size: 2, from: 2, to: 5, max: 5, far: 2 }],
  big: [
    { size: 5, from: 2, to: 6, max: 6, far: 2 },
    { size: 10, from: 2, to: 5, max: 5, far: 2 },
  ],
};

/** `avoid`: los grupos del cartel anterior, que no se repiten. */
export function archStonesChallenge(band: AgeBand, rng: Rng, grade: Grade = 2, avoid?: number): ArchStonesChallenge {
  const { size, from, to, max, far } = rng.pick(FAMILIES[band]);
  const count = band === 'small' ? 1 : 2;
  const candidates = (groups: number): number[] =>
    range(1, max + (grade === 3 ? 1 : 0)).filter((n) => {
      const gap = Math.abs(n - groups);
      return gap > 0 && (grade === 1 ? gap >= far : grade === 3 ? gap === 1 : true);
    });
  const groups = rng.pick(range(from, to).filter((g) => g !== avoid && candidates(g).filter((n) => fits(band, n * size)).length >= count));
  const wrong = rng.shuffle(candidates(groups).filter((n) => fits(band, n * size))).slice(0, count);
  const options = rng.shuffle([groups, ...wrong]).map((n) => n * size);
  return { size, groups, digits: band === 'big', options, correct: options.indexOf(groups * size) };
}

/** Un montón de más de 10 piedras no cabe en un bloque; una cifra, sí. */
const fits = (band: AgeBand, stones: number): boolean => stones <= (band === 'small' ? 5 : band === 'medium' ? 10 : 60);
const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** Arcos de un nivel: dos seguidos no piden los mismos grupos. */
export function archStones(band: AgeBand, rng: Rng): (grade?: Grade) => ArchStonesChallenge {
  let last: number | undefined;
  return (grade) => {
    const next = archStonesChallenge(band, rng, grade, last);
    last = next.groups;
    return next;
  };
}
