/**
 * «La pirámide de bloques» (mundo 5, nivel 11): a una pirámide le falta un bloque. Pequeños: completar la fila
 * de abajo. Medianos: seguir la regla de la fila. Mayores: cada bloque depende de los dos en los que se apoya.
 * La tercera, desde los 5 años, es de números: cada bloque vale la suma de los dos de abajo.
 */

import { SIGNS, type Sign } from '../../../challenges/egypt-signs';
import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import { makeOperation, operationVisual, type Operation, type SkillBand } from '../../sums';
import type { AgeBand, Question, Visual } from '../../types';
import { choice, MAX_SUM, signs, sumChoice } from './choice';
import type { Brick } from './kinds';

const STONE: Visual = { type: 'egipto-stones', n: 1, fill: true };

/** Lo que va encima de dos signos: dos iguales suben igual y dos distintos, como estrella. */
export const above = (a: Sign, b: Sign): Sign => (a === b ? a : 'estrella');

/** Filas de abajo de sol y agua, y el hueco de la de arriba cuya regla se ve cumplida en otro sitio. */
const RULES: readonly { base: readonly Sign[]; hole: number }[] = Array.from({ length: 16 }, (_, k) => [0, 1, 2, 3].map((i): Sign => ((k >> i) & 1 ? 'agua' : 'sol'))).flatMap((base) => {
  const same = [0, 1, 2].map((i) => base[i] === base[i + 1]);
  // Con una fila de un solo signo no hay regla que descubrir.
  if (same.every(Boolean)) return [];
  return [0, 1, 2].filter((i) => same.some((s, k) => k !== i && s === same[i])).map((hole) => ({ base, hole }));
});

function withHole(row: readonly Brick[], hole: number): Brick[] {
  return row.map((b, i) => (i === hole ? 'hole' : b));
}

function question(band: AgeBand, rng: Rng): Question {
  if (band === 'big') {
    const { base, hole } = rng.pick(RULES);
    const top = [0, 1, 2].map((i) => above(base[i]!, base[i + 1]!));
    const shown = rng.shuffle<Sign>(['sol', 'agua', 'estrella']);
    return choice('pyramid-rows', { type: 'egipto-pyramid', rows: [withHole(top, hole), [...base]] }, shown.map((s) => signs(s)), shown.indexOf(top[hole]!));
  }
  const [a, b, c, d] = rng.shuffle(SIGNS) as [Sign, Sign, Sign, Sign];
  if (band === 'small') {
    const shown = rng.shuffle([a, b]);
    return choice('pyramid-rows', { type: 'egipto-pyramid', rows: [[c], [d, d], withHole([a, a, a], rng.int(0, 2))] }, shown.map((s) => signs(s)), shown.indexOf(a));
  }
  const row = [a, b, a, b, a];
  const hole = rng.int(2, 4);
  const shown = rng.shuffle([a, b, c]);
  return choice('pyramid-rows', { type: 'egipto-pyramid', rows: [[c], [d, d], withHole(row, hole)] }, shown.map((s) => signs(s)), shown.indexOf(row[hole]!));
}

function numbers(band: SkillBand, rng: Rng): Question {
  let rows: Brick[][];
  let sum: Operation;
  if (band === 'medium') {
    sum = makeOperation(rng, 'add', band, MAX_SUM.medium);
    rows = [['hole'], [sum.a, sum.b]];
  } else {
    let base: [number, number, number];
    do base = [rng.int(1, 9), rng.int(1, 6), rng.int(1, 9)];
    while (base[0] + 2 * base[1] + base[2] > MAX_SUM.big || base[0] + 2 * base[1] + base[2] < 9);
    const [a, b, c] = base;
    const mid = [a + b, b + c] as const;
    // Falta uno de en medio, que se suma, o uno de los lados de abajo, que se resta.
    const side = rng.int(0, 1);
    const adds = rng.int(0, 1) === 0;
    sum = adds ? { op: 'add', a: side === 0 ? a : b, b: side === 0 ? b : c } : { op: 'sub', a: mid[side]!, b };
    rows = [[mid[0] + mid[1]], adds ? withHole(mid, side) : [...mid], adds ? base : withHole(base, side * 2)];
  }
  const visual = operationVisual(sum, band, STONE);
  const q = sumChoice('pyramid-rows', rng, visual);
  return { ...q, prompt: { layout: 'picture', items: [{ type: 'egipto-pyramid', rows, sum: visual }] } };
}

export function pyramidRowsQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => (i === 2 && band !== 'small' ? numbers(band, rng) : question(band, rng)));
}
