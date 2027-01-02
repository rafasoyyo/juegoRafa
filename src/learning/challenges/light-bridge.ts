/**
 * Reto «El puente de la luz» (`docs/MUNDO-10.md`, reto B): el trozo de cable que cierra el camino de la pila a la
 * bombilla. Cada trozo une dos lados de su casilla. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import type { Grade } from './grade';

/** Lados de la casilla: izquierda, derecha, arriba y abajo. */
export type Side = 'l' | 'r' | 'u' | 'd';
/** Roto por el medio, tan corto que no llega a ningún lado, o sin la punta del segundo lado. */
export type Flaw = 'roto' | 'corto' | 'punta';

export interface Wire {
  a: Side;
  b: Side;
  flaw?: Flaw;
}

export interface LightBridgeChallenge {
  /** Por dónde llega el cable al hueco y por dónde sigue. */
  need: readonly [Side, Side];
  /** Con dos caminos: el que está cortado y a cuántas casillas del hueco. */
  cut?: { side: 'u' | 'd'; at: number };
  options: Wire[];
  correct: number;
}

/** ¿Une los dos lados del hueco? */
export const closes = (need: readonly [Side, Side], w: Wire): boolean => !w.flaw && ((w.a === need[0] && w.b === need[1]) || (w.a === need[1] && w.b === need[0]));

/** Casillas de cada camino desde el hueco, para colocar el corte. */
export const PATH_CELLS = 3;

const EXITS: readonly Side[] = ['r', 'u', 'd'];
/** Trozos que no llegan al cable por la izquierda. */
const AWAY: readonly Wire[] = [
  { a: 'r', b: 'u' },
  { a: 'r', b: 'd' },
  { a: 'u', b: 'd' },
];

export function lightBridgeChallenge(band: AgeBand, rng: Rng, grade: Grade = 2): LightBridgeChallenge {
  const finish = (need: readonly [Side, Side], wrong: Wire[], cut?: LightBridgeChallenge['cut']): LightBridgeChallenge => {
    const good: Wire = { a: need[0], b: need[1] };
    const options = rng.shuffle([good, ...wrong]);
    return { need, options, correct: options.indexOf(good), ...(cut ? { cut } : {}) };
  };
  const flawed = (b: Side, flaw: Flaw): Wire => ({ a: 'l', b, flaw });

  if (band === 'small') return finish(['l', 'r'], [flawed('r', grade === 1 ? 'roto' : grade === 2 ? rng.pick(['roto', 'corto']) : 'punta')]);

  if (band === 'medium') {
    const to = rng.pick(EXITS);
    const near = EXITS.filter((s) => s !== to).map((b): Wire => ({ a: 'l', b }));
    // Grado 1: se ven rotos o cortos. Grado 3: llegan por un lado y fallan por el otro.
    if (grade === 1) return finish(['l', to], [flawed(to, 'roto'), flawed(to, 'corto')]);
    if (grade === 2) return finish(['l', to], [rng.pick(near), rng.pick(AWAY)]);
    return finish(['l', to], near);
  }

  const to = rng.pick(['u', 'd'] as const);
  const other = to === 'u' ? 'd' : 'u';
  const at = grade === 1 ? 1 : grade === 2 ? 2 : PATH_CELLS;
  const third: Wire = grade === 1 ? flawed(to, 'roto') : grade === 2 ? { a: 'l', b: 'r' } : flawed(to, 'punta');
  return finish(['l', to], [{ a: 'l', b: other }, third], { side: other, at });
}

const keyOf = (c: LightBridgeChallenge): string => `${c.need[1]} ${c.correct}`;

/** Puentes de un nivel: dos seguidos no tienen la respuesta en el mismo bloque y con la misma forma. */
export function lightBridges(band: AgeBand, rng: Rng): (grade?: Grade) => LightBridgeChallenge {
  let last = '';
  return (grade) => {
    let next = lightBridgeChallenge(band, rng, grade);
    while (keyOf(next) === last) next = lightBridgeChallenge(band, rng, grade);
    last = keyOf(next);
    return next;
  };
}
