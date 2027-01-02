/**
 * Reto «El puente levadizo» (`docs/MUNDO-8.md`, reto B): una cadena de muestra y dos barras que dicen si la que
 * falta es igual, la mitad o el doble. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { byGrade, type Grade } from './grade';

export type Ratio = 'igual' | 'mitad' | 'doble';

export interface DrawbridgeChallenge {
  /** Eslabones de la muestra. */
  sample: number;
  ratio: Ratio;
  /** Los bloques llevan la cifra y no la cadena. */
  digits: boolean;
  /** Eslabones de cada bloque. */
  options: number[];
  correct: number;
}

const FACTOR: Readonly<Record<Ratio, number>> = { igual: 1, mitad: 0.5, doble: 2 };
export const linksFor = (c: Pick<DrawbridgeChallenge, 'sample' | 'ratio'>): number => c.sample * FACTOR[c.ratio];

/** Eslabones que caben dibujados en un bloque, y tope de las cifras. */
export const MAX_DRAWN = 5;
export const MAX_LINKS = 20;

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** `avoid`: la respuesta anterior, que no se repite. */
export function drawbridgeChallenge(band: AgeBand, rng: Rng, grade: Grade = 2, avoid?: number): DrawbridgeChallenge {
  const ratio: Ratio = band === 'small' ? 'igual' : band === 'medium' ? 'mitad' : rng.pick(['mitad', 'doble']);
  const top = band === 'big' ? MAX_LINKS : MAX_DRAWN;
  const answers = band === 'small' ? range(2, 5) : band === 'medium' ? range(2, 4) : ratio === 'mitad' ? range(3, 10) : range(3, 10).map((n) => n * 2);
  const right = rng.pick(answers.filter((n) => n !== avoid));
  const sample = right / FACTOR[ratio];
  const gap = (n: number): number => Math.abs(n - right);
  const near = range(1, top).filter((n) => n !== right && (grade === 1 ? gap(n) >= 2 : grade === 3 ? gap(n) <= 2 : gap(n) <= 4));
  // El error de siempre: dar los de la muestra, sin la mitad ni el doble.
  const same = grade === 2 && sample !== right && sample <= top ? [sample] : [];
  const pool = [...same, ...byGrade(rng.shuffle(near.filter((n) => !same.includes(n))), gap, grade)];
  const options = rng.shuffle([right, ...pool.slice(0, band === 'small' ? 1 : 2)]);
  return { sample, ratio, digits: band === 'big', options, correct: options.indexOf(right) };
}

/** Puentes de un nivel: dos seguidos no tienen la misma respuesta. */
export function drawbridges(band: AgeBand, rng: Rng): (grade?: Grade) => DrawbridgeChallenge {
  let last: number | undefined;
  return (grade) => {
    const next = drawbridgeChallenge(band, rng, grade, last);
    last = next.options[next.correct];
    return next;
  };
}
