/**
 * Reto «La cinta de la fábrica» (`docs/MUNDO-10.md`, reto D): qué placas se pisan para montar el juguete del panel, y
 * en qué orden. Medidas en baldosas, desde la orilla de salida. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { badPattern } from './geyser';
import type { Grade } from './grade';

/** Cada juguete, con sus piezas en el orden en que se montan. */
export const TOYS = {
  vagoneta: ['ruedas', 'caja', 'techo', 'chimenea'],
  barco: ['casco', 'cabina', 'vela', 'bandera'],
} as const;
export type Toy = keyof typeof TOYS;
export type Piece = (typeof TOYS)[Toy][number];
const TOY_IDS = Object.keys(TOYS) as Toy[];

export interface Plate {
  piece: Piece;
  /** Centro. */
  x: number;
  width: number;
  good: boolean;
  /** Paso que le toca, si el panel lleva más de uno. */
  order?: number;
}

export interface FactoryBeltChallenge {
  toy: Toy;
  /** Pasos del panel: los primeros del juguete. */
  steps: Piece[];
  /** De izquierda a derecha. */
  plates: Plate[];
}

/** Ancho del canal, y agua entre placa y placa. */
export const BELT_LAKE = 15.8;
const GAP = 0.5;
/** Una placa mala se salta con comodidad. */
const BAD_W = 1.4;

const COUNTS: Record<AgeBand, { steps: number; good: number }> = { small: { steps: 1, good: 4 }, medium: { steps: 3, good: 3 }, big: { steps: 4, good: 4 } };
const BAD = 2;
/** Cuántas de las malas son del mismo juguete, pero de otro paso. */
const SAME_TOY: Record<Grade, number> = { 1: 0, 2: 1, 3: 2 };

export function factoryBeltChallenge(band: AgeBand, rng: Rng, grade: Grade = 2, avoid?: Toy): FactoryBeltChallenge {
  const { steps: count, good } = COUNTS[band];
  const toy = rng.pick(TOY_IDS.filter((t) => t !== avoid));
  const all: readonly Piece[] = TOYS[toy];
  const steps = all.slice(0, count);
  const strangers = rng.shuffle<Piece>(TOY_IDS.filter((t) => t !== toy).flatMap((t) => [...TOYS[t]]));
  const same = rng.shuffle(Array.from({ length: BAD }, (_, i) => i < SAME_TOY[grade]));
  const used = new Set<Piece>();
  let step = 0;
  const plan = badPattern(good + BAD, BAD, rng).map((isBad): Omit<Plate, 'x' | 'width'> => {
    if (!isBad) {
      const order = step++;
      return { piece: steps[order % count]!, good: true, ...(count > 1 ? { order } : {}) };
    }
    if (!same.pop()) return { piece: strangers.pop()!, good: false };
    // Ni la que toca ni la siguiente: esa ya tocaría si Rufo diera un paso atrás.
    const out = all.filter((p) => (count === 1 ? p !== steps[0] : p !== steps[step] && p !== steps[step + 1]) && !used.has(p));
    const piece = rng.pick(out);
    used.add(piece);
    return { piece, good: false };
  });
  const width = (BELT_LAKE - GAP * (good + BAD + 1) - BAD_W * BAD) / good;
  let from = GAP;
  const plates = plan.map((p): Plate => {
    const w = p.good ? width : BAD_W;
    const x = from + w / 2;
    from += w + GAP;
    return { ...p, x, width: w };
  });
  return { toy, steps, plates };
}

/** Cintas de un nivel: dos seguidas no montan el mismo juguete. */
export function factoryBelts(band: AgeBand, rng: Rng): (grade?: Grade) => FactoryBeltChallenge {
  let last: Toy | undefined;
  return (grade) => {
    const next = factoryBeltChallenge(band, rng, grade, last);
    last = next.toy;
    return next;
  };
}
