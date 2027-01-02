/**
 * Reto «Las placas de hielo» (`docs/MUNDO-4.md`, reto D): qué placas aguantan, comparando su ancho con el de
 * una huella. Medidas en baldosas, desde la orilla de salida. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { badPattern } from './geyser';
import type { Grade } from './grade';

export interface Floe {
  /** Centro. */
  x: number;
  width: number;
  /** Levantada sobre una placa demasiado grande, que no se podría saltar de otra forma. */
  high?: boolean;
  /** Aguanta. */
  good: boolean;
}

export interface IceFloesChallenge {
  /** Ancho de la huella: aguantan las placas más grandes. */
  print: number;
  /** Los mayores: una segunda huella, y aguantan las placas más pequeñas que ella. */
  under?: number;
  /** De izquierda a derecha; la levantada va justo después de la que tiene debajo. */
  floes: Floe[];
}

/** Ancho del lago. Lo que no ocupan las placas se reparte en huecos iguales. */
export const FLOES_LAKE = 14.2;
/** Placa más pequeña: fallar es elegir mal, no quedarse corto en el salto. */
export const MIN_FLOE = 1.5;
/** Lo que cambian entre sí las tres buenas, para que no sean copias. */
const VARIETY = [-0.1, 0, 0.1];

interface Sizes {
  print: number;
  under?: number;
  /** Ancho medio de las tres buenas que flotan, y el de cada mala. */
  good: number;
  bad: readonly number[];
}

/**
 * Con más grado, menos diferencia entre la huella y las placas. El número de placas es el de la edad. Las
 * placas llenan el lago lo justo para que siempre se salve una mala de un salto cómodo (lo miran las pruebas).
 */
const SIZES: Record<AgeBand, Record<Grade, Sizes>> = {
  small: {
    1: { print: 2.2, good: 2.9, bad: [MIN_FLOE, MIN_FLOE] },
    2: { print: 2.15, good: 2.8, bad: [MIN_FLOE, MIN_FLOE] },
    3: { print: 2.3, good: 2.82, bad: [1.6, 1.6] },
  },
  medium: {
    1: { print: 1.85, good: 2.28, bad: [MIN_FLOE, MIN_FLOE, MIN_FLOE] },
    2: { print: 1.8, good: 2.15, bad: [MIN_FLOE, MIN_FLOE, MIN_FLOE] },
    3: { print: 1.8, good: 2.14, bad: [1.6, 1.6, 1.6] },
  },
  big: {
    1: { print: 1.9, under: 2.8, good: 2.35, bad: [MIN_FLOE, 3.2] },
    2: { print: 1.85, under: 2.7, good: 2.3, bad: [MIN_FLOE, 3.1] },
    3: { print: 1.9, under: 2.7, good: 2.35, bad: [1.6, 3] },
  },
};

/** ¿Pide la muestra una placa de este ancho? */
export function holds({ print, under }: Pick<IceFloesChallenge, 'print' | 'under'>, width: number): boolean {
  return width > print && (under === undefined || width < under);
}

export function iceFloesChallenge(band: AgeBand, rng: Rng, grade: Grade = 2): IceFloesChallenge {
  const { print, under, good, bad } = SIZES[band][grade];
  const sinking = rng.shuffle(bad);
  const holding = rng.shuffle(VARIETY).map((v) => good + v);
  const widths = badPattern(bad.length + holding.length, bad.length, rng).map((isBad) => (isBad ? sinking : holding).pop()!);
  const gap = (FLOES_LAKE - widths.reduce((a, b) => a + b, 0)) / (widths.length + 1);
  let from = gap;
  const floes = widths.flatMap((width): Floe[] => {
    const x = from + width / 2;
    from += width + gap;
    const floe = { x, width, good: holds({ print, under }, width) };
    return under !== undefined && width > under ? [floe, { x, width: good, high: true, good: true }] : [floe];
  });
  return { print, under, floes };
}

/** Lagos de un nivel: dos seguidos nunca tienen las malas en los mismos sitios. */
export function iceFloes(band: AgeBand, rng: Rng, grade?: Grade): () => IceFloesChallenge {
  const path = (c: IceFloesChallenge): string => c.floes.map((f) => Number(f.good)).join('');
  let last = '';
  return () => {
    let next = iceFloesChallenge(band, rng, grade);
    while (path(next) === last) next = iceFloesChallenge(band, rng, grade);
    last = path(next);
    return next;
  };
}
