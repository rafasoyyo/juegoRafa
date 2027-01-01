/** Los animales de la prehistoria y lo que miden, para la cueva y las huellas. */

import type { Reading } from '../../words';
import type { Visual } from '../../types';
import type { Animal, AnimalId } from './kinds';

/** Alto de cada animal adulto en px lógicos. Entre dos seguidos hay al menos un 25 % de diferencia. */
export const HEIGHTS: Readonly<Record<AnimalId, number>> = { mammoth: 124, deer: 90, smilodon: 56, hare: 42 };

/** Tamaño de la cría respecto al adulto. */
export const YOUNG = 0.56;

export const adult = (animal: AnimalId): Animal => ({ animal, young: false });
export const young = (animal: AnimalId): Animal => ({ animal, young: true });

export const heightOf = (a: Animal): number => HEIGHTS[a.animal] * (a.young ? YOUNG : 1);

export const animalVisual = (a: Animal): Visual => ({ type: 'prehistoria-animal', ...a });

/** Nombres que se leen, con su dibujo. */
export const NAMES = {
  mammoth: { text: 'mamut', picture: animalVisual(adult('mammoth')) },
  deer: { text: 'reno', picture: animalVisual(adult('deer')) },
  hare: { text: 'liebre', picture: animalVisual(adult('hare')) },
} as const satisfies Partial<Record<AnimalId, Reading>>;
