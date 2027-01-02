/**
 * Reto «La máquina voladora» (`docs/MUNDO-9.md`, reto C): la máquina que es la del plano, vista de otra manera según
 * la edad. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { byGrade, type Grade } from './grade';

/** Cola en punta, redonda o partida. */
export const TAILS = ['t', 'r', 'f'] as const;
export type Tail = (typeof TAILS)[number];

export interface Machine {
  /** Alas: una o dos, una encima de otra. */
  wings: 1 | 2;
  tail: Tail;
  /** Con ruedas o con patines. */
  wheels: boolean;
}

export interface FlyingMachineChallenge {
  /** Cómo se ve en el plano: la silueta, de lado o desde arriba. */
  plan: 'silueta' | 'lado' | 'arriba';
  model: Machine;
  options: Machine[];
  correct: number;
}

export const MACHINES: readonly Machine[] = ([1, 2] as const).flatMap((wings) => TAILS.flatMap((tail) => [false, true].map((wheels) => ({ wings, tail, wheels }))));

/** Partes en las que se diferencian. */
export const machineDistance = (a: Machine, b: Machine): number => Number(a.wings !== b.wings) + Number(a.tail !== b.tail) + Number(a.wheels !== b.wheels);

/** ¿La máquina `m` da lo que se ve en el plano? Desde arriba solo se distingue la cola. */
export const fitsPlan = (c: Pick<FlyingMachineChallenge, 'plan' | 'model'>, m: Machine): boolean => (c.plan === 'arriba' ? m.tail === c.model.tail : machineDistance(c.model, m) === 0);

/** `avoid`: la máquina anterior, que no se repite. */
export function flyingMachineChallenge(band: AgeBand, rng: Rng, grade: Grade = 2, avoid?: Machine): FlyingMachineChallenge {
  const model = rng.pick(MACHINES.filter((m) => !avoid || (band === 'big' ? m.tail !== avoid.tail : machineDistance(m, avoid) > 0)));
  const gap = (m: Machine): number => machineDistance(m, model);
  let bad: Machine[];
  if (band === 'big') {
    // Las otras dos colas: lejos, con otras alas y otras ruedas; cerca, solo cambia la cola.
    bad = TAILS.filter((t) => t !== model.tail).map((tail) => {
      const like = MACHINES.filter((m) => m.tail === tail);
      return grade === 2 ? rng.pick(like) : byGrade(rng.shuffle(like), gap, grade)[0]!;
    });
  } else {
    const pool = MACHINES.filter((m) => (grade === 1 ? gap(m) >= 2 : grade === 3 ? gap(m) === 1 && m.wheels === model.wheels : gap(m) >= 1));
    bad = byGrade(rng.shuffle(pool), gap, grade).slice(0, band === 'small' ? 1 : 2);
  }
  const options = rng.shuffle([model, ...bad]);
  return { plan: band === 'small' ? 'silueta' : band === 'medium' ? 'lado' : 'arriba', model, options, correct: options.indexOf(model) };
}

/** Máquinas de un nivel: dos planos seguidos no son iguales. */
export function flyingMachines(band: AgeBand, rng: Rng): (grade?: Grade) => FlyingMachineChallenge {
  let last: Machine | undefined;
  return (grade) => {
    const next = flyingMachineChallenge(band, rng, grade, last);
    last = next.model;
    return next;
  };
}
