/**
 * Reto «Las losas del templo» (`docs/MUNDO-5.md`, reto D): qué losas se pisan, y en qué orden, para seguir el
 * mensaje de signos. Medidas en baldosas, desde la orilla de salida. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { alike, SIGNS, type Sign } from './egypt-signs';
import { badPattern } from './geyser';
import type { Grade } from './grade';

export interface Slab {
  sign: Sign;
  /** Centro. */
  x: number;
  width: number;
  good: boolean;
  /** Posición que le toca, si el mensaje lleva más de un signo. */
  order?: number;
}

export interface TempleSlabsChallenge {
  /** Signos que se repiten en su orden hasta la otra orilla. */
  message: Sign[];
  /** De izquierda a derecha. */
  slabs: Slab[];
}

/** Ancho del estanque, y agua entre losa y losa. */
export const SLABS_LAKE = 15.8;
export const SLABS_GAP = 0.5;
/** Una losa mala se salta con comodidad. */
const BAD_W = 1.4;
/**
 * Tras una losa ancha, la siguiente no se alcanza sin pisarla. Va delante de la mala que repite su signo:
 * a esa solo se llega cuando ya no toca.
 */
export const WIDE_W = 3.2;

const COUNTS: Record<AgeBand, { signs: number; good: number; bad: number }> = {
  small: { signs: 1, good: 4, bad: 2 },
  medium: { signs: 2, good: 4, bad: 2 },
  big: { signs: 3, good: 6, bad: 2 },
};

/** Cuántas de las malas llevan un signo del mensaje fuera de su turno. */
const OUT_OF_TURN: Record<Grade, number> = { 1: 0, 2: 1, 3: 2 };

export function templeSlabsChallenge(band: AgeBand, rng: Rng, grade: Grade = 2): TempleSlabsChallenge {
  const { signs, good, bad } = COUNTS[band];
  const all = rng.shuffle(SIGNS);
  const lookalike = (s: Sign): Sign | undefined => SIGNS.find((o) => alike(o, s));
  const first = band === 'small' && grade === 3 ? all.find(lookalike)! : all[0]!;
  // En un mensaje no van juntos dos signos parecidos.
  const message = [first];
  for (const s of all) if (message.length < signs && s !== first && !message.some((m) => alike(m, s))) message.push(s);
  const strangers = all.filter((s) => !message.includes(s) && (grade === 2 || !message.some((m) => alike(m, s))));

  const pattern = badPattern(good + bad, bad, rng);
  const outOfTurn = rng.shuffle(Array.from({ length: bad }, (_, i) => i < OUT_OF_TURN[grade]));
  const wide = new Set<number>();
  let step = 0;
  const plan = pattern.map((isBad): Omit<Slab, 'x' | 'width'> => {
    if (!isBad) {
      const order = step++;
      return { sign: message[order % signs]!, good: true, ...(signs > 1 ? { order } : {}) };
    }
    const trap = outOfTurn.pop();
    if (!trap) return { sign: strangers.pop()!, good: false };
    if (signs === 1) return { sign: grade === 3 ? lookalike(first)! : strangers.pop()!, good: false };
    // El que va después del que toca. Con dos signos es el que se acaba de pisar: antes va una losa ancha.
    if (signs === 2 && step > 0) wide.add(step - 1);
    return { sign: message[(step + 1) % signs]!, good: false };
  });

  const free = SLABS_LAKE - SLABS_GAP * (good + bad + 1) - BAD_W * bad - WIDE_W * wide.size;
  const width = free / (good - wide.size);
  let from = SLABS_GAP;
  let k = 0;
  const slabs = plan.map((s): Slab => {
    const w = !s.good ? BAD_W : wide.has(k++) ? WIDE_W : width;
    const x = from + w / 2;
    from += w + SLABS_GAP;
    return { ...s, x, width: w };
  });
  return { message, slabs };
}

/** Estanques de un nivel: dos seguidos no empiezan por el mismo signo. */
export function templeSlabs(band: AgeBand, rng: Rng): (grade?: Grade) => TempleSlabsChallenge {
  let last: Sign | undefined;
  return (grade) => {
    let next = templeSlabsChallenge(band, rng, grade);
    while (next.message[0] === last) next = templeSlabsChallenge(band, rng, grade);
    last = next.message[0];
    return next;
  };
}
