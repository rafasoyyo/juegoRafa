/**
 * Reto «Los azulejos de la fuente» (`docs/MUNDO-7.md`, reto D): qué azulejos valen lo mismo que la fuente. Medidas en
 * baldosas, desde la orilla de salida. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { badPattern } from './geyser';
import { byGrade, type Grade } from './grade';

export interface FountainTile {
  /** Los grupos del azulejo: uno con 3-4 años, dos que se suman desde los 5. */
  parts: number[];
  /** Centro. */
  x: number;
  width: number;
  good: boolean;
}

export interface FountainTilesChallenge {
  target: number;
  /** La fuente y los azulejos llevan cifras en vez de puntos. */
  digits: boolean;
  /** De izquierda a derecha. */
  tiles: FountainTile[];
}

/** Ancho del estanque, y agua entre azulejo y azulejo. */
export const POND = 15.8;
export const POND_GAP = 0.5;
/** Un azulejo malo se salta con comodidad. */
const BAD_W = 1.4;
const COUNTS: Record<AgeBand, { good: number; bad: number }> = { small: { good: 4, bad: 2 }, medium: { good: 4, bad: 2 }, big: { good: 5, bad: 2 } };
export const TILE_MAX: Readonly<Record<AgeBand, number>> = { small: 3, medium: 5, big: 10 };

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);
/** Parejas que suman `n`, sin ceros. */
const pairs = (n: number): number[][] => range(1, n - 1).map((a) => [a, n - a]);

/** `avoid`: el número de la fuente anterior, que no se repite. */
export function fountainTilesChallenge(band: AgeBand, rng: Rng, grade: Grade = 2, avoid?: number): FountainTilesChallenge {
  const { good, bad } = COUNTS[band];
  const target = rng.pick((band === 'small' ? (grade === 1 ? [1, 2] : [2, 3]) : band === 'medium' ? [3, 4, 5] : range(6, 10)).filter((n) => n !== avoid));
  const pool = range(band === 'small' ? 1 : 2, band === 'small' ? 5 : band === 'medium' ? 7 : 12).filter((n) => n !== target);
  const wrong = byGrade(rng.shuffle(pool), (n) => Math.abs(n - target), grade).slice(0, bad);
  // Las sumas buenas van cambiando: el mismo número se hace de varias formas.
  const ways = band === 'small' ? [[target]] : rng.shuffle(pairs(target));
  const width = (POND - POND_GAP * (good + bad + 1) - BAD_W * bad) / good;
  let from = POND_GAP;
  let g = 0;
  const tiles = badPattern(good + bad, bad, rng).map((isBad): FountainTile => {
    const w = isBad ? BAD_W : width;
    const x = from + w / 2;
    from += w + POND_GAP;
    const value = isBad ? wrong.pop()! : target;
    return { parts: isBad ? (band === 'small' ? [value] : rng.pick(pairs(value))) : ways[g++ % ways.length]!, x, width: w, good: !isBad };
  });
  return { target, digits: band === 'big', tiles };
}

/** Fuentes de un nivel: dos seguidas no piden el mismo número. */
export function fountainTiles(band: AgeBand, rng: Rng): (grade?: Grade) => FountainTilesChallenge {
  let last: number | undefined;
  return (grade) => {
    const next = fountainTilesChallenge(band, rng, grade, last);
    last = next.target;
    return next;
  };
}
