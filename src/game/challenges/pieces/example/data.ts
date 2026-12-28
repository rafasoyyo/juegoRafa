/**
 * Retos de ejemplo, uno por pieza y por modo de responder: para las pruebas, para copiar su forma y para
 * probar las piezas en el navegador (`dev.ts`). No están dados de alta: ningún nivel del juego los usa.
 */

import type { AnswerRule } from '../../../../learning/challenges/ladder';
import type { Rng } from '../../../../learning/quiz/rng';
import type { AgeBand } from '../../../../learning/quiz/types';
import { badPattern } from '../../../../learning/challenges/geyser';
import type { ChallengeShape } from '../../../levels/challenge-shapes';
import type { ChallengeData, ChallengeKind, LevelData } from '../../../levels/types';
import { huecoShape, paredShape, piedrasShape, transporteShape, type GapSize, type RideSize, type StonesSize, type WallSize } from '../geometry';
import { MIN_STONE, type Stone } from '../stones';

/** Reto de bloques: cada uno lleva `values[i]` puntos y la muestra, lo que se pide. */
export interface DotsPlan {
  values: number[];
  sample: number[];
  rule: AnswerRule;
  /** Ancho del hueco, en baldosas. */
  width: number;
}

/** El mismo número que la muestra, con dos bloques para los pequeños. */
export function samePlan(band: AgeBand, rng: Rng): DotsPlan {
  const values = rng.shuffle([1, 2, 3, 4, 5]).slice(0, band === 'small' ? 2 : 3);
  const correct = rng.int(0, values.length - 1);
  return { values, sample: [values[correct]!], rule: { mode: 'uno', correct }, width: rng.pick([4.5, 6]) };
}

/** Repetir una serie de 2, 3 o 4, que puede repetir bloque. */
export function orderPlan(band: AgeBand, rng: Rng): DotsPlan {
  const values = [1, 2, 3];
  const sequence = Array.from({ length: { small: 2, medium: 3, big: 4 }[band] }, () => rng.int(0, 2));
  return { values, sample: sequence.map((i) => values[i]!), rule: { mode: 'orden', sequence }, width: 4.5 };
}

/** Llegar justo a un número con bloques de 1, 2 y 5. */
export function sumPlan(band: AgeBand, rng: Rng): DotsPlan {
  const values = band === 'small' ? [1, 2] : [1, 2, 5];
  const target = rng.int(2, band === 'small' ? 3 : 9);
  return { values, sample: [target], rule: { mode: 'suma', amounts: values, target }, width: 4.5 };
}

export interface StonesPlan {
  stones: Stone[];
}

const STEP = 1.75;

/** Una fila en la que nunca hay dos malas seguidas. */
export function rowPlan(_band: AgeBand, rng: Rng): StonesPlan {
  return { stones: badPattern(6, 2, rng).map((bad, i) => ({ x: MIN_STONE + i * STEP, width: MIN_STONE, good: !bad })) };
}

/**
 * Dos filas: en cada columna, una buena arriba o abajo, en orden. Las de abajo van seguidas: se sigue
 * andando y se sube saltando. Con huecos abajo, un salto normal acabaría siempre en la de arriba.
 */
export function twoRowsPlan(_band: AgeBand, rng: Rng): StonesPlan {
  const stones: Stone[] = [];
  for (let i = 0; i < 4; i++) {
    const up = rng.chance(0.5);
    for (const high of [false, true]) stones.push({ x: 1.25 + i * 2.5, width: high ? MIN_STONE : 2.5, high, good: high === up, ...(high === up ? { order: i } : {}) });
  }
  return { stones };
}

export const WALL: WallSize = { calmSeconds: 9 };
export const GAP: GapSize = { calmSeconds: 10, maxWidth: 6 };
export const RIDE: RideSize = { calmSeconds: 12 };
export const ROW: StonesSize = { calmSeconds: 10, lake: 11.25 };
export const TWO_ROWS: StonesSize = { calmSeconds: 12, lake: 10 };

export const EXAMPLE_KINDS = ['ejemplo-pared', 'ejemplo-orden', 'ejemplo-suma', 'ejemplo-hueco', 'ejemplo-transporte', 'ejemplo-piedras', 'ejemplo-dos-filas'] as const;
export type ExampleKind = (typeof EXAMPLE_KINDS)[number];

export const EXAMPLE_SHAPES: Readonly<Record<ExampleKind, ChallengeShape>> = {
  'ejemplo-pared': paredShape(WALL),
  'ejemplo-orden': paredShape(WALL),
  'ejemplo-suma': paredShape(WALL),
  'ejemplo-hueco': huecoShape(GAP),
  'ejemplo-transporte': transporteShape(RIDE),
  'ejemplo-piedras': piedrasShape(ROW),
  'ejemplo-dos-filas': piedrasShape(TWO_ROWS),
};

/** Un nivel con los siete, uno detrás de otro; con `demo`, todos los enseña Lalo. */
export function exampleLevel(id: string, demo = false): LevelData {
  const challenges: ChallengeData[] = [];
  let at = 14;
  for (const name of EXAMPLE_KINDS) {
    const { zone } = EXAMPLE_SHAPES[name];
    const x = at - zone(0).from;
    challenges.push({ kind: name as string as ChallengeKind, x, show: 'dots', reverse: false, demo });
    at = Math.ceil(zone(x).to) + 4;
  }
  return { id, ambient: 'prado', length: at + 12, steps: [], platforms: [], blocks: [], spikes: [], challenges };
}
