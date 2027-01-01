/**
 * «¿De quién es la huella?» (mundo 4, nivel 3). Pequeños: grande o pequeña. Medianos: tres tamaños. Mayores:
 * la misma forma en dos tamaños, la del adulto y la de la cría. La tercera, desde los 5 años, es de leer el nombre.
 */

import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question, Visual } from '../../types';
import { wordVisual } from '../../words';
import { adult, animalVisual, NAMES, young } from './animals';
import { choice } from './choice';
import type { Animal, AnimalId } from './kinds';

/** Un animal grande y uno pequeño. */
const PAIRS: readonly (readonly [AnimalId, AnimalId])[] = [['mammoth', 'hare'], ['mammoth', 'smilodon'], ['deer', 'hare']];
/** Los que tienen cría en las preguntas de los mayores. */
const FAMILIES: readonly AnimalId[] = ['mammoth', 'deer', 'smilodon'];

const print = (a: Animal, beside?: 'animal' | 'other'): Visual => ({ type: 'prehistoria-print', ...a, ...(beside && { beside }) });

/** La huella junto al animal y sus nombres (medianos), o la huella sola (mayores). */
function reading(band: AgeBand, rng: Rng): Question {
  const names: (keyof typeof NAMES)[] = band === 'big' ? ['mammoth', 'deer', 'hare'] : ['mammoth', 'deer'];
  const target = rng.pick(names);
  const shown = rng.shuffle(names);
  const words = shown.map((n) => wordVisual(NAMES[n], 'upper'));
  return choice('whose-print', print(adult(target), band === 'big' ? undefined : 'animal'), words, shown.indexOf(target), 'reveal');
}

function question(band: AgeBand, rng: Rng): Question {
  let animals: Animal[];
  let target: Animal;
  if (band === 'small') {
    animals = rng.pick(PAIRS).map(adult);
    target = rng.pick(animals);
  } else if (band === 'medium') {
    animals = [adult('mammoth'), adult(rng.pick(['deer', 'smilodon'] as const)), adult('hare')];
    target = rng.pick(animals);
  } else {
    const family = rng.pick(FAMILIES);
    animals = [adult(family), young(family), adult(rng.pick(FAMILIES.filter((f) => f !== family)))];
    target = animals[rng.int(0, 1)]!;
  }
  const shown = rng.shuffle(animals);
  return choice('whose-print', print(target, band === 'big' ? 'other' : undefined), shown.map(animalVisual), shown.indexOf(target));
}

export function whosePrintQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => (i === 2 && band !== 'small' ? reading(band, rng) : question(band, rng)));
}
