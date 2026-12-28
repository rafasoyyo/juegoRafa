/**
 * Reto «La puerta de las manos» (`docs/MUNDO-4.md`, reto B): una fila de manos de pequeña a grande con uno o
 * dos huecos, y qué mano va en cada uno. Los tamaños son niveles enteros, de 0 a `top`. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { byGrade, type Grade } from './grade';

export interface HandDoorChallenge {
  /** Tamaño de cada mano de la fila, de menor a mayor, con las que faltan. */
  row: number[];
  /** Posiciones de la fila que faltan, de izquierda a derecha. */
  holes: number[];
  /** Tamaño de la mano de cada bloque. */
  options: number[];
  /** Bloque que va en cada hueco, en el orden de `holes`. */
  answers: number[];
  /** El tamaño más grande de esta franja: la mano mayor que cabe en un bloque. */
  top: number;
}

/** Fila, tamaños posibles y huecos de cada franja. */
const BANDS: Record<AgeBand, { row: number[]; top: number; holes: number[][]; blocks: number }> = {
  small: { row: [1, 2, 3], top: 3, holes: [[2]], blocks: 2 },
  medium: { row: [1, 2, 3, 4], top: 5, holes: [[1], [2]], blocks: 3 },
  // Nunca seguidos: en el primero de dos huecos juntos valdrían dos manos.
  big: { row: [1, 2, 3, 4, 5], top: 6, holes: [[0, 2], [0, 3], [0, 4], [1, 3], [1, 4], [2, 4]], blocks: 3 },
};

/** Tamaño de las vecinas del hueco `hole`: la menor y la mayor, o infinito si no hay. */
export function neighbours(row: readonly number[], hole: number): { below: number; above: number } {
  return { below: row[hole - 1] ?? -Infinity, above: row[hole + 1] ?? Infinity };
}

/** ¿Está `size` claramente fuera de sitio en el hueco? Igual que una vecina no lo está. */
export function outOfPlace(row: readonly number[], hole: number, size: number): boolean {
  const { below, above } = neighbours(row, hole);
  return size < below || size > above;
}

/** Manos que se ven fuera de sitio en todos los huecos. */
function wrongHands(row: readonly number[], top: number, holes: readonly number[]): number[] {
  return Array.from({ length: top + 1 }, (_, n) => n).filter((n) => holes.every((h) => outOfPlace(row, h, n)));
}

/** Tamaños que separan a `size` de la mano que falta más parecida. */
export function handDistance(row: readonly number[], holes: readonly number[], size: number): number {
  return Math.min(...holes.map((h) => Math.abs(row[h]! - size)));
}

/** En el grado 1, los huecos en los que cabe una mano equivocada a tantos tamaños de la buena. */
const CLEAR_SIZES = 3;

/** `last`: los huecos del reto anterior, para no repetirlos si hay otros. */
export function handDoorChallenge(band: AgeBand, rng: Rng, last?: readonly number[], grade: Grade = 2): HandDoorChallenge {
  const { row, top, holes: all, blocks } = BANDS[band];
  const clear = all.filter((holes) => wrongHands(row, top, holes).some((n) => handDistance(row, holes, n) >= CLEAR_SIZES));
  const sets = grade === 1 && clear.length > 0 ? clear : all;
  const fresh = sets.filter((h) => h.join() !== last?.join());
  const holes = rng.pick(fresh.length > 0 ? fresh : sets);
  const right = holes.map((h) => row[h]!);
  const wrong = byGrade(rng.shuffle(wrongHands(row, top, holes)), (n) => handDistance(row, holes, n), grade);
  // Si se puede, una se pasa y otra se queda corta; dos parecidas entre sí no enseñan nada.
  const others: number[] = [];
  for (const n of wrong) {
    if (others.length === blocks - right.length) break;
    if (others.every((o) => o < right[0]! !== n < right[0]!)) others.push(n);
  }
  const options = rng.shuffle([...right, ...others]);
  return { row: [...row], holes: [...holes], options, answers: right.map((n) => options.indexOf(n)), top };
}

/** Puertas de un nivel: dos seguidas no tienen los huecos en el mismo sitio, salvo si solo hay uno posible. */
export function handDoors(band: AgeBand, rng: Rng, grade?: Grade): () => HandDoorChallenge {
  let last: readonly number[] | undefined;
  return () => {
    const next = handDoorChallenge(band, rng, last, grade);
    last = next.holes;
    return next;
  };
}
