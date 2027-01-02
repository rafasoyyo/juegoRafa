/**
 * Reto «El puente del espejo» (`docs/MUNDO-9.md`, reto B): la mitad que falta de un puente, o su reflejo en el agua.
 * TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { byGrade, type Grade } from './grade';

export const DETAILS = ['torre', 'jarron', 'farola', 'bola'] as const;
export type Detail = (typeof DETAILS)[number];
export type BridgeShape = 'arco' | 'recto';
type Slots = readonly [Detail | null, Detail | null, Detail | null];

/** Media pasarela: lo que lleva encima, de la orilla al centro, y hacia dónde está vuelta. */
export interface Half {
  shape: BridgeShape;
  slots: Slots;
  /** Vuelta de izquierda a derecha, como en un espejo. */
  flipX: boolean;
  /** Vuelta de arriba abajo, como en el agua. */
  flipY: boolean;
}

export interface MirrorBridgeChallenge {
  /** `lado`: la otra mitad. `agua`: el reflejo de arriba abajo. */
  mirror: 'lado' | 'agua';
  /** La mitad que ya está hecha, sin volver. */
  sample: Half;
  options: Half[];
  correct: number;
}

const other = (s: BridgeShape): BridgeShape => (s === 'arco' ? 'recto' : 'arco');
const same = (a: Half, b: Half): boolean => JSON.stringify(a) === JSON.stringify(b);
const swap = ([a, b, c]: Slots, k: number): Slots => (k === 0 ? [b, a, c] : k === 1 ? [a, c, b] : [c, b, a]);

/** Cuántas cosas se ven distintas entre dos mitades. */
export function halfDistance(a: Half, b: Half): number {
  const slots = a.slots.filter((d, i) => d !== b.slots[i]).length;
  return slots + (a.shape === b.shape ? 0 : 3) + (a.flipX === b.flipX ? 0 : 2) + (a.flipY === b.flipY ? 0 : 3);
}

/** La mitad que pide el reto. */
export const reflected = (c: Pick<MirrorBridgeChallenge, 'mirror' | 'sample'>): Half => ({ ...c.sample, flipX: c.mirror === 'lado', flipY: c.mirror === 'agua' });

function wrongs(band: AgeBand, right: Half, details: readonly Detail[], grade: Grade): Half[] {
  const moved = [0, 1, 2].map((k) => ({ ...right, slots: swap(right.slots, k) }));
  if (band === 'small') {
    const [, here] = right.slots;
    const shapes = [{ ...right, shape: other(right.shape) }];
    const kinds: Half[] = details.filter((d) => d !== here).map((d) => ({ ...right, slots: [null, d, null] }));
    return grade === 1 ? shapes.map((h, i) => ({ ...h, slots: kinds[i]!.slots })) : grade === 2 ? [...shapes, ...kinds] : moved.slice(0, 2);
  }
  const spare = details.find((d) => !right.slots.includes(d))!;
  const changed: Half[] = [0, 1, 2].map((k) => ({ ...right, slots: right.slots.map((d, i) => (i === k ? spare : d)) as unknown as Slots }));
  if (band === 'medium') {
    const shapes = [...moved, ...changed].map((h) => ({ ...h, shape: other(right.shape) }));
    return grade === 1 ? shapes : grade === 2 ? [...moved, ...changed, ...shapes.slice(0, 2)] : moved;
  }
  // En el agua, los errores de siempre: dejarla sin volver o girarla en vez de volverla.
  const plain = { ...right, flipY: false };
  const turned = { ...right, flipX: true };
  return grade === 1 ? [plain, { ...right, shape: other(right.shape) }, { ...plain, shape: other(right.shape) }] : grade === 2 ? [plain, turned, ...moved] : [turned, ...moved];
}

/** `avoid`: la mitad anterior, que no se repite. */
export function mirrorBridgeChallenge(band: AgeBand, rng: Rng, grade: Grade = 2, avoid?: Half): MirrorBridgeChallenge {
  const shape = rng.pick<BridgeShape>(['arco', 'recto']);
  const details = rng.shuffle(DETAILS);
  const slots: Slots = band === 'small' ? [null, details[0]!, null] : [details[0]!, details[1]!, details[2]!];
  const sample: Half = { shape, slots, flipX: false, flipY: false };
  if (avoid && same(sample, avoid)) return mirrorBridgeChallenge(band, rng, grade, avoid);
  const mirror = band === 'big' ? 'agua' : 'lado';
  const right = reflected({ mirror, sample });
  const gap = (h: Half): number => halfDistance(h, right);
  const bad = byGrade(rng.shuffle(wrongs(band, right, details, grade)), gap, grade).slice(0, band === 'small' ? 1 : 2);
  const options = rng.shuffle([right, ...bad]);
  return { mirror, sample, options, correct: options.indexOf(right) };
}

/** Puentes de un nivel: dos seguidos no son iguales. */
export function mirrorBridges(band: AgeBand, rng: Rng): (grade?: Grade) => MirrorBridgeChallenge {
  let last: Half | undefined;
  return (grade) => {
    const next = mirrorBridgeChallenge(band, rng, grade, last);
    last = next.sample;
    return next;
  };
}
