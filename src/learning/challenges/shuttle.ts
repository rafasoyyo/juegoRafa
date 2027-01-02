/**
 * Reto «La lanzadera» (`docs/MUNDO-11.md`, reto C): buscar al piloto por sus pistas. Un alienígena se distingue por su
 * color, sus ojos, sus antenas y el dibujo de su piel. Lo usa también la prueba «¿Quién es el alienígena?». TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import type { Grade } from './grade';

export const ALIEN_COLORS = ['verde', 'violeta', 'naranja', 'azul'] as const;
export const EYES = [1, 2, 3] as const;
export const SKINS = ['lisa', 'rayas', 'manchas'] as const;

export interface Alien {
  color: (typeof ALIEN_COLORS)[number];
  eyes: (typeof EYES)[number];
  antennae: boolean;
  skin: (typeof SKINS)[number];
}

/** Lo que dice una pista; con `not`, justo lo contrario. */
export type Clue = ({ trait: 'color'; value: Alien['color'] } | { trait: 'eyes'; value: Alien['eyes'] } | { trait: 'antennae'; value: true } | { trait: 'skin'; value: 'rayas' | 'manchas' }) & { not?: boolean };
type Trait = Clue['trait'];

export const meets = (a: Alien, c: Clue): boolean => (a[c.trait] === c.value) !== (c.not === true);
export const isIt = (a: Alien, clues: readonly Clue[]): boolean => clues.every((c) => meets(a, c));

export interface ShuttleChallenge {
  clues: Clue[];
  options: Alien[];
  correct: number;
}

const TRAITS: readonly Trait[] = ['color', 'eyes', 'antennae', 'skin'];
/** Todas las pistas posibles de un rasgo. */
const CLUES: Readonly<Record<Trait, readonly Clue[]>> = {
  color: ALIEN_COLORS.map((value) => ({ trait: 'color', value })),
  eyes: EYES.map((value) => ({ trait: 'eyes', value })),
  antennae: [{ trait: 'antennae', value: true }],
  skin: [{ trait: 'skin', value: 'rayas' }, { trait: 'skin', value: 'manchas' }],
};

export function randomAlien(rng: Rng): Alien {
  return { color: rng.pick(ALIEN_COLORS), eyes: rng.pick(EYES), antennae: rng.int(0, 1) === 1, skin: rng.pick(SKINS) };
}

/** Cambia el rasgo de la pista para que `a` la cumpla, o no. */
export function withClue(rng: Rng, a: Alien, c: Clue, met: boolean): Alien {
  if (meets(a, c) === met) return a;
  const values: readonly Alien[Trait][] = c.trait === 'color' ? ALIEN_COLORS : c.trait === 'eyes' ? EYES : c.trait === 'skin' ? SKINS : [true, false];
  return { ...a, [c.trait]: rng.pick(values.filter((v) => (v === c.value) !== (c.not === true) === met)) } as Alien;
}

/**
 * Tres alienígenas y las pistas de uno. En el grado 1, los otros no cumplen ninguna; desde el 2, cada uno falla solo en
 * una, así que hacen falta todas; en el 3, además, se parecen en lo demás.
 */
export function alienLineup(rng: Rng, clues: readonly Clue[], grade: Grade, count = 3): { options: Alien[]; correct: number } {
  for (;;) {
    let right = randomAlien(rng);
    for (const c of clues) right = withClue(rng, right, c, true);
    const wrong = Array.from({ length: count - 1 }, (_, i) => {
      let a = grade === 3 ? { ...right } : randomAlien(rng);
      // El tercero cambia además en un rasgo del que no hablan las pistas, o habría dos iguales.
      if (grade === 3 && i > 0) {
        const free = rng.pick(TRAITS.filter((t) => !clues.some((c) => c.trait === t)));
        a = { ...a, [free]: randomAlien(rng)[free] };
      }
      clues.forEach((c, k) => (a = withClue(rng, a, c, grade !== 1 && k !== i % clues.length)));
      return a;
    });
    const all = [right, ...wrong];
    if (new Set(all.map((a) => JSON.stringify(a))).size < count) continue;
    const options = rng.shuffle(all);
    return { options, correct: options.indexOf(right) };
  }
}

/** Pistas de cada franja: una, dos o dos con un «no». */
export function cluesFor(band: AgeBand, rng: Rng): Clue[] {
  const traits = rng.shuffle(TRAITS).slice(0, band === 'small' ? 1 : 2);
  return traits.map((t, i) => ({ ...rng.pick(CLUES[t]), ...(band === 'big' && i === 1 ? { not: true } : {}) }));
}

export function shuttleChallenge(band: AgeBand, rng: Rng, grade: Grade = 2): ShuttleChallenge {
  const clues = cluesFor(band, rng);
  return { clues, ...alienLineup(rng, clues, grade) };
}

/** Lanzaderas de un nivel: dos seguidas no piden lo mismo. */
export function shuttles(band: AgeBand, rng: Rng): (grade?: Grade) => ShuttleChallenge {
  let last = '';
  return (grade) => {
    let next = shuttleChallenge(band, rng, grade);
    while (JSON.stringify(next.clues) === last) next = shuttleChallenge(band, rng, grade);
    last = JSON.stringify(next.clues);
    return next;
  };
}
