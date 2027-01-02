/**
 * Reto «El tren de vapor» (`docs/MUNDO-10.md`, reto C): el reloj que dice lo mismo que el cartel de salida: de día o
 * de noche, la hora en punto o, desde los 7 años, también la media. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import type { Grade } from './grade';

export interface ClockTime {
  /** De 1 a 12. */
  h: number;
  m: 0 | 30;
}

/** Momentos del día que puede enseñar el cartel. */
export type Moment = 'manana' | 'mediodia' | 'tarde' | 'noche';
export type Sky = 'dia' | 'noche';
export const skyOf = (m: Moment): Sky => (m === 'noche' ? 'noche' : 'dia');

export type SteamTrainChallenge =
  | { ask: 'cielo'; sign: Moment; /** La hora que marcan los dos relojes: no da pistas. */ hour: number; options: Sky[]; correct: number }
  | { ask: 'hora'; sign: ClockTime; options: ClockTime[]; correct: number };

/** Medias horas desde las doce: de 0 a 23. */
export const halves = (t: ClockTime): number => (t.h % 12) * 2 + (t.m === 30 ? 1 : 0);
export const clockAt = (half: number): ClockTime => {
  const k = ((half % 24) + 24) % 24;
  return { h: Math.floor(k / 2) || 12, m: k % 2 ? 30 : 0 };
};
/** Lo que se separan dos horas en la esfera, en medias horas. */
export const apart = (a: ClockTime, b: ClockTime): number => {
  const d = Math.abs(halves(a) - halves(b));
  return Math.min(d, 24 - d);
};
export const sameTime = (a: ClockTime, b: ClockTime): boolean => a.h === b.h && a.m === b.m;

/** De día, el cartel del grado 1 es el más claro; en el 3 puede ser el atardecer. */
const DAYS: Record<Grade, readonly Moment[]> = { 1: ['mediodia'], 2: ['mediodia', 'manana'], 3: ['manana', 'tarde'] };
/** Horas que se apartan las malas de la buena. */
const FAR: Record<Grade, readonly number[]> = { 1: [3, 4, 5, 6], 2: [2, 3, 4, 5, 6], 3: [1, 2] };

export function steamTrainChallenge(band: AgeBand, rng: Rng, grade: Grade = 2): SteamTrainChallenge {
  if (band === 'small') {
    const sign = rng.pick([rng.pick(DAYS[grade]), 'noche'] as const);
    const options = rng.shuffle<Sky>(['dia', 'noche']);
    return { ask: 'cielo', sign, hour: rng.int(1, 12), options, correct: options.indexOf(skyOf(sign)) };
  }
  const right = clockAt(rng.int(0, 11) * 2 + (band === 'big' && rng.pick([true, false]) ? 1 : 0));
  const shifts = rng.shuffle(FAR[grade].flatMap((h) => [h * 2, -h * 2]));
  let wrong: ClockTime[];
  if (band === 'big' && grade > 1) {
    // La misma hora con la otra aguja larga, y otra con la misma: hay que mirar las dos.
    const other: ClockTime = { h: right.h, m: right.m === 30 ? 0 : 30 };
    wrong = [other, clockAt(halves(right) + shifts[0]!)];
  } else {
    const first = clockAt(halves(right) + shifts[0]!);
    const min = FAR[grade][0]! * 2;
    const second = shifts.map((s) => clockAt(halves(right) + s)).find((t) => apart(t, first) >= min);
    wrong = [first, second ?? clockAt(halves(right) - shifts[0]!)];
  }
  const options = rng.shuffle([right, ...wrong]);
  return { ask: 'hora', sign: right, options, correct: options.indexOf(right) };
}

const keyOf = (c: SteamTrainChallenge): string => (c.ask === 'cielo' ? `${skyOf(c.sign)} ${c.correct}` : String(halves(c.sign)));

/** Trenes de un nivel: dos seguidos no salen a la misma hora ni, con dos relojes, del mismo bloque. */
export function steamTrains(band: AgeBand, rng: Rng): (grade?: Grade) => SteamTrainChallenge {
  let last = '';
  return (grade) => {
    let next = steamTrainChallenge(band, rng, grade);
    while (keyOf(next) === last) next = steamTrainChallenge(band, rng, grade);
    last = keyOf(next);
    return next;
  };
}
