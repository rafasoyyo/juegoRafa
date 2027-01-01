/**
 * «La balsa que se hunde» (mundo 4, nivel 8): cuanto más pesa la carga, más se mete la balsa en el agua.
 * Pequeños y medianos: la que lleva más peso. Mayores: ordenar de la más ligera a la más pesada, siempre con el
 * montón de hierba, grande y ligero, y la roca, pequeña y pesada.
 */

import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question, Visual } from '../../types';
import { choice, inOrder } from './choice';
import type { LoadId } from './kinds';

/** Peso de cada carga: lo que baja su balsa. */
export const WEIGHTS: Readonly<Record<LoadId, number>> = { hare: 1, hay: 2, furs: 3, deer: 4, rock: 5, mammoth: 6 };
const LOADS = Object.keys(WEIGHTS) as LoadId[];

/** Grupos de `n` cargas con `gap` o más de peso entre cada una y la siguiente. */
function groups(n: number, gap: number, from = 0): LoadId[][] {
  if (n === 0) return [[]];
  return LOADS.flatMap((load, i) => (i < from ? [] : groups(n - 1, gap, i + gap).map((rest) => [load, ...rest])));
}
const PAIRS = groups(2, 3);
const TRIOS = groups(3, 2);

const raft = (load: LoadId): Visual => ({ type: 'prehistoria-raft', load });

function question(band: AgeBand, rng: Rng): Question {
  if (band === 'big') {
    const loads: LoadId[] = ['hay', 'rock', rng.pick(['hare', 'furs', 'deer', 'mammoth'] as const)];
    return inOrder('sinking-raft', 'raft', loads.sort((a, b) => WEIGHTS[a] - WEIGHTS[b]).map(raft), rng);
  }
  const loads = rng.pick(band === 'small' ? PAIRS : TRIOS);
  const shown = rng.shuffle(loads);
  return choice('sinking-raft', { type: 'prehistoria-ask', ask: 'heaviest' }, shown.map(raft), shown.indexOf(loads[loads.length - 1]!));
}

export function sinkingRaftQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => question(band, rng));
}
