/**
 * «El bastón más largo» (mundo 4, nivel 2). Pequeños y medianos: los bastones salen del mismo suelo. Mayores:
 * cada uno a una altura, y el que llega más arriba no es el más largo. La tercera, desde los 5 años, es de leer:
 * LARGO o CORTO dice qué bastón tocar.
 */

import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question } from '../../types';
import { wordVisual } from '../../words';
import { choice } from './choice';

/** Largos en px lógicos, de menor a mayor: entre dos seguidos hay al menos un 25 %. */
export const LENGTHS = [96, 122, 155, 196, 248] as const;
/** Lo más alto que llega un bastón. */
export const TOP = 320;

const LONG = { text: 'largo', picture: { type: 'prehistoria-ask', ask: 'longest' } } as const;
const SHORT = { text: 'corto', picture: { type: 'prehistoria-ask', ask: 'shortest' } } as const;

/** Tres largos distintos, desordenados. */
const three = (rng: Rng): number[] => rng.shuffle(LENGTHS).slice(0, 3);

const sticks = (lengths: readonly number[], lifts: readonly number[] = []): { type: 'prehistoria-stick'; length: number; lift: number }[] =>
  lengths.map((length, i) => ({ type: 'prehistoria-stick', length, lift: lifts[i] ?? 0 }));

/** Alturas para que el más largo no sea el que llega más arriba: otro lo pasa en 25 px o más. */
function trickyLifts(lengths: readonly number[], rng: Rng): number[] {
  const longest = lengths.indexOf(Math.max(...lengths));
  const other = rng.pick(lengths.map((_, i) => i).filter((i) => i !== longest));
  const base = rng.int(0, 2) * 10;
  return lengths.map((length, i) => {
    if (i === longest) return base;
    const over = lengths[longest]! + base + 25 - length;
    return i === other ? over + rng.int(0, Math.min(30, TOP - length - over)) : rng.int(0, over);
  });
}

function reading(band: AgeBand, rng: Rng): Question {
  const long = band === 'medium' || rng.chance(0.5);
  const lengths = three(rng);
  const target = long ? Math.max(...lengths) : Math.min(...lengths);
  return choice('longest-stick', wordVisual(long ? LONG : SHORT, 'upper', band === 'medium'), sticks(lengths), lengths.indexOf(target), 'reveal');
}

function question(band: AgeBand, rng: Rng): Question {
  let lengths = three(rng);
  if (band === 'small') {
    // Dos, y uno mide al menos vez y media el otro.
    const [short, long] = rng.pick([[0, 2], [0, 3], [1, 3], [1, 4], [2, 4], [0, 4]] as const);
    lengths = rng.shuffle([LENGTHS[short], LENGTHS[long]]);
  }
  const lifts = band === 'big' ? trickyLifts(lengths, rng) : [];
  return choice('longest-stick', LONG.picture, sticks(lengths, lifts), lengths.indexOf(Math.max(...lengths)));
}

export function longestStickQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => (i === 2 && band !== 'small' ? reading(band, rng) : question(band, rng)));
}
