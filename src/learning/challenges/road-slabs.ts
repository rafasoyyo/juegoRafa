/**
 * Reto «Las losas de la calzada» (`docs/MUNDO-6.md`, reto D): qué losas llevan la misma cantidad que el miliario.
 * Medidas en baldosas, desde la orilla de salida. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { badPattern } from './geyser';
import { byGrade, type Grade } from './grade';

/** Cómo van colocados los puntos: en fila, en corro o repartidos en dos filas. */
export type DotForm = 'fila' | 'corro' | 'filas';
const FORMS: readonly DotForm[] = ['fila', 'corro', 'filas'];

/** Lo grabado en una losa o en el miliario: puntos o signos I, V y X, que valen 1, 5 y 10. */
export type Mark = { dots: number; form: DotForm } | { signs: RomanSign[] };
export type RomanSign = 'I' | 'V' | 'X';
export const ROMAN_VALUE: Readonly<Record<RomanSign, number>> = { I: 1, V: 5, X: 10 };

export const markValue = (m: Mark): number => ('dots' in m ? m.dots : m.signs.reduce((n, s) => n + ROMAN_VALUE[s], 0));

export interface RoadSlab {
  mark: Mark;
  /** Centro. */
  x: number;
  width: number;
  good: boolean;
}

export interface RoadSlabsChallenge {
  target: Mark;
  /** De izquierda a derecha. */
  slabs: RoadSlab[];
}

/** Ancho del tramo inundado, y agua entre losa y losa. */
export const ROAD_LAKE = 15.8;
export const ROAD_GAP = 0.5;
/** Una losa mala se salta con comodidad. */
const BAD_W = 1.4;
const COUNTS: Record<AgeBand, { good: number; bad: number }> = { small: { good: 4, bad: 2 }, medium: { good: 4, bad: 2 }, big: { good: 5, bad: 2 } };
/** Signos que caben en una losa. */
export const MAX_SIGNS = 5;

/** Todas las formas de escribir `value` con I, V y X que caben en una losa, de mayor a menor signo. */
export function spellings(value: number): RomanSign[][] {
  const all: RomanSign[][] = [];
  for (let x = Math.floor(value / 10); x >= 0; x--) {
    for (let v = Math.floor((value - x * 10) / 5); v >= 0; v--) {
      const i = value - x * 10 - v * 5;
      if (x + v + i <= MAX_SIGNS) all.push([...Array<RomanSign>(x).fill('X'), ...Array<RomanSign>(v).fill('V'), ...Array<RomanSign>(i).fill('I')]);
    }
  }
  return all;
}

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);
/** Lo que puede pedir el miliario de los mayores: cantidades que se escriben con pocos signos. */
export const ROMAN_TARGETS: readonly number[] = range(5, 20).filter((n) => spellings(n).length > 0);

/** `avoid`: la cantidad del miliario anterior, que no se repite. */
export function roadSlabsChallenge(band: AgeBand, rng: Rng, grade: Grade = 2, avoid?: number): RoadSlabsChallenge {
  const { good, bad } = COUNTS[band];
  const values = (band === 'big' ? ROMAN_TARGETS.filter((n) => grade === 1 || spellings(n).length > 1) : band === 'medium' ? range(3, 6) : [2, 3]).filter((n) => n !== avoid);
  const value = rng.pick(values);
  const pool = (band === 'big' ? ROMAN_TARGETS : range(1, band === 'medium' ? 7 : 5)).filter((n) => n !== value);
  const wrong = byGrade(rng.shuffle(pool), (n) => Math.abs(n - value), grade).slice(0, bad);

  // En el grado 1 las buenas son iguales que el miliario; en el 3, ninguna lo es.
  const forms = rng.shuffle(FORMS);
  const ways = band === 'big' ? spellings(value) : [];
  const mark = (n: number, k: number): Mark => {
    if (band === 'big') {
      const own = n === value ? ways : spellings(n);
      const others = own.slice(1);
      return { signs: grade === 1 || others.length === 0 ? own[0]! : grade === 3 ? others[k % others.length]! : own[k % own.length]! };
    }
    return { dots: n, form: grade === 1 ? forms[0]! : grade === 3 ? forms[1 + (k % 2)]! : forms[k % 3]! };
  };
  const target: Mark = band === 'big' ? { signs: ways[0]! } : { dots: value, form: forms[0]! };

  const width = (ROAD_LAKE - ROAD_GAP * (good + bad + 1) - BAD_W * bad) / good;
  let from = ROAD_GAP;
  let g = 0;
  const slabs = badPattern(good + bad, bad, rng).map((isBad): RoadSlab => {
    const w = isBad ? BAD_W : width;
    const x = from + w / 2;
    from += w + ROAD_GAP;
    return { mark: isBad ? mark(wrong.pop()!, g) : mark(value, g++), x, width: w, good: !isBad };
  });
  return { target, slabs };
}

/** Calzadas de un nivel: dos seguidas no piden la misma cantidad. */
export function roadSlabs(band: AgeBand, rng: Rng): (grade?: Grade) => RoadSlabsChallenge {
  let last: number | undefined;
  return (grade) => {
    const next = roadSlabsChallenge(band, rng, grade, last);
    last = markValue(next.target);
    return next;
  };
}
