/**
 * «¿Quién cabe en la cueva?» (mundo 4, nivel 1): los animales y la entrada están a la misma escala. Pequeños
 * y medianos: solo cabe uno. Mayores: caben varios y se pide el más grande de ellos.
 */

import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question } from '../../types';
import { adult, animalVisual, heightOf, young } from './animals';
import { choice } from './choice';
import type { Animal } from './kinds';

/** De mayor a menor, cada uno al menos un 20 % más alto que el siguiente. */
export const VISITORS: readonly Animal[] = [adult('mammoth'), adult('deer'), young('mammoth'), adult('smilodon'), adult('hare')];

/** Parejas de los pequeños: uno mide al menos el doble que el otro. */
const PAIRS: readonly (readonly [number, number])[] = [[0, 3], [0, 4], [1, 4]];

/** Tríos de los medianos. */
const TRIOS: readonly (readonly [number, number, number])[] = [[0, 1, 3], [0, 1, 4], [0, 2, 4], [0, 3, 4], [1, 3, 4], [0, 1, 2]];

/** Entrada entre el más pequeño de los que no caben y el más grande de los que caben. */
function openingBetween(out: Animal, fits: Animal): number {
  return Math.round(Math.sqrt(heightOf(out) * heightOf(fits)));
}

function question(band: AgeBand, rng: Rng): Question {
  let group: number[];
  let fits: number;
  if (band === 'big') {
    // Cuatro de los cinco; el más grande nunca cabe y siempre caben dos o tres.
    const gone = rng.int(1, 4);
    group = [0, 1, 2, 3, 4].filter((i) => i !== gone);
    fits = rng.int(1, 2);
  } else {
    group = [...rng.pick<readonly number[]>(band === 'small' ? PAIRS : TRIOS)];
    fits = group.length - 1;
  }
  const animals = group.map((i) => VISITORS[i]!);
  const target = animals[fits]!;
  const shown = rng.shuffle(animals);
  const cave = { type: 'prehistoria-cave', opening: openingBetween(animals[fits - 1]!, target), biggest: band === 'big' } as const;
  return choice('cave-fit', cave, shown.map(animalVisual), shown.indexOf(target));
}

export function caveFitQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => question(band, rng));
}
