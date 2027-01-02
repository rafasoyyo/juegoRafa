/**
 * Reto «Saltos entre asteroides» (`docs/MUNDO-11.md`, reto D): dos filas de asteroides y una baliza con flechas que dice
 * por cuál se va en cada columna. Medidas en baldosas, desde la orilla de salida. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import type { Grade } from './grade';

/** Arriba o abajo; y, respecto a la anterior, igual, subiendo o bajando. */
export type Heading = 'up' | 'down' | 'right' | 'up-right' | 'down-right';

export interface Asteroid {
  /** Centro. */
  x: number;
  width: number;
  high: boolean;
  /** Columna, de 0 en adelante. */
  col: number;
  good: boolean;
  /** Turno en el que se pisa; los pequeños no llevan orden. */
  order?: number;
}

export interface AsteroidsChallenge {
  arrows: Heading[];
  /** De izquierda a derecha, y en cada columna primero el de arriba. */
  stones: Asteroid[];
}

export const ASTEROID_LAKE = 14.4;
/** Entre los de abajo, Rufo pasa andando; entre los de arriba hay que saltar. */
const LOW_GAP = 0.5;
const HIGH_GAP = 1.9;
const MIN_HIGH = 1.4;

const COLUMNS: Readonly<Record<AgeBand, Readonly<Record<Grade, number>>>> = { small: { 1: 4, 2: 4, 3: 4 }, medium: { 1: 3, 2: 3, 3: 3 }, big: { 1: 4, 2: 4, 3: 5 } };

/** Fila de cada columna siguiendo las flechas: `true`, la de arriba. */
export function rowsOf(arrows: readonly Heading[]): boolean[] {
  let high = false;
  return arrows.map((a) => {
    if (a === 'up' || a === 'up-right') high = true;
    else if (a === 'down' || a === 'down-right') high = false;
    return high;
  });
}

/** Cambios de fila del camino. En el grado 1, uno; en el 3, casi en cada salto. */
const changes = (rows: readonly boolean[]): number => rows.filter((r, i) => i > 0 && r !== rows[i - 1]).length;
const WANTED: Readonly<Record<Grade, (n: number, cols: number) => boolean>> = { 1: (n) => n === 1, 2: (n) => n >= 1, 3: (n, cols) => n >= Math.max(1, cols - 2) };

export function asteroidsChallenge(band: AgeBand, rng: Rng, grade: Grade = 2): AsteroidsChallenge {
  const cols = COLUMNS[band][grade];
  let rows: boolean[];
  do rows = Array.from({ length: cols }, () => band === 'small' || rng.int(0, 1) === 1);
  while (band !== 'small' && !WANTED[grade](changes(rows), cols));
  const arrows = rows.map((high, i): Heading => {
    if (band !== 'big' || i === 0) return high ? 'up' : 'down';
    return high === rows[i - 1] ? 'right' : high ? 'up-right' : 'down-right';
  });
  const pitch = ASTEROID_LAKE / cols;
  const stones = rows.flatMap((way, col) =>
    [true, false].map((high): Asteroid => ({
      x: (col + 0.5) * pitch,
      width: high ? Math.max(MIN_HIGH, pitch - HIGH_GAP) : pitch - LOW_GAP,
      high,
      col,
      good: high === way,
      ...(high === way && band !== 'small' ? { order: col } : {}),
    })),
  );
  return { arrows, stones };
}

/** Cruces de un nivel: dos seguidos no van por el mismo camino (salvo los pequeños, que van siempre por arriba). */
export function asteroidFields(band: AgeBand, rng: Rng): (grade?: Grade) => AsteroidsChallenge {
  let last = '';
  return (grade) => {
    let next = asteroidsChallenge(band, rng, grade);
    while (band !== 'small' && next.arrows.join() === last) next = asteroidsChallenge(band, rng, grade);
    last = next.arrows.join();
    return next;
  };
}
