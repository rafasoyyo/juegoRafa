/**
 * «La fila de las herramientas» (mundo 4, nivel 5): hachas de sílex por tamaño. Pequeños: la más grande.
 * Medianos: la que va en el hueco. Mayores: la fila entera, y hay que tocar la que está fuera de sitio.
 */

import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question, Visual } from '../../types';
import { choice } from './choice';

/** Tamaños en px lógicos, de menor a mayor. */
export const AXES = [40, 56, 72, 88, 104, 120, 136] as const;
/** Hachas de la fila. */
export const ROW = 5;

const axe = (size: number): Visual => ({ type: 'prehistoria-axe', size });
const at = (level: number): number => AXES[level]!;

/** Pequeños: tres hachas con dos tamaños o más entre cada una. */
function biggest(rng: Rng): Question {
  const levels = rng.pick<readonly number[]>([[0, 2, 4], [0, 2, 5], [0, 3, 5], [0, 3, 6], [1, 3, 5], [1, 4, 6], [2, 4, 6]]);
  const shown = rng.shuffle(levels);
  return choice('tool-row', { type: 'prehistoria-ask', ask: 'biggest' }, shown.map((l) => axe(at(l))), shown.indexOf(Math.max(...levels)));
}

/** Medianos: falta una de en medio; las otras respuestas se llevan dos tamaños o más con ella. */
function gap(rng: Rng): Question {
  const first = rng.int(0, AXES.length - ROW);
  const hole = rng.int(1, ROW - 2);
  const right = first + hole;
  const others = rng.shuffle(AXES.map((_, l) => l).filter((l) => Math.abs(l - right) >= 2)).slice(0, 2);
  const shown = rng.shuffle([right, ...others]);
  const sizes = Array.from({ length: ROW }, (_, i) => at(first + i));
  return choice('tool-row', { type: 'prehistoria-axe-row', sizes, hole }, shown.map((l) => axe(at(l))), shown.indexOf(right));
}

/** Mayores: una se ha movido dos sitios o más, así que solo quitándola quedan las demás en orden. */
function misplaced(rng: Rng): Question {
  const levels = rng.shuffle(AXES.map((_, l) => l)).slice(0, ROW).sort((a, b) => a - b);
  const from = rng.int(0, ROW - 1);
  const to = rng.pick(levels.map((_, i) => i).filter((i) => Math.abs(i - from) >= 2));
  const [moved] = levels.splice(from, 1);
  levels.splice(to, 0, moved!);
  return choice('tool-row', { type: 'prehistoria-ask', ask: 'misplaced' }, levels.map((l) => axe(at(l))), to);
}

const MAKE: Readonly<Record<AgeBand, (rng: Rng) => Question>> = { small: biggest, medium: gap, big: misplaced };

export function toolRowQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => MAKE[band](rng));
}
