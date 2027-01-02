/** Contrato de la mecánica de un reto del recorrido y ayudas para darla de alta. */

import type Phaser from 'phaser';
import type { Grade } from '../../learning/challenges/grade';
import type { Rng } from '../../learning/quiz/rng';
import type { AgeBand } from '../../learning/quiz/types';
import type { ChallengeData, WorldSpike } from '../levels/types';
import type { ChallengeHooks, ChallengeView } from './challenge-view';

/** Un reto del nivel, en px del mundo. */
export type WorldChallenge = ChallengeData & { index: number };
type Fox = Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;

/**
 * Prepara el plan de los retos de un tipo en un nivel: devuelve la función que da el plan de cada uno, en
 * orden. Lo que comparten los retos del mismo nivel (p. ej. no repetir respuestas) vive aquí. `grade` llega solo
 * en los mundos con `risingDifficulty`: con más grado, las respuestas malas se parecen más a la buena.
 */
export type Planner<P> = (band: AgeBand, rng: Rng, grade?: Grade) => (data: WorldChallenge) => P;

/**
 * Mecánica de un tipo de reto con su plan `P` (los valores que salen de la franja de edad y cambian en
 * cada partida). Se declaran como métodos para que una entrada con su plan concreto quepa en el registro.
 */
export interface ChallengeMechanic<P = unknown> {
  planner: Planner<P>;
  /** Agua o lava del reto antes de resolverlo, para el suelo y los enemigos. */
  holes(x: number, plan: P): WorldSpike[];
  view(scene: Phaser.Scene, fox: Fox, data: WorldChallenge, plan: P, hooks: ChallengeHooks): ChallengeView;
}

/** Mantiene el tipo del plan dentro de la entrada y lo borra hacia fuera (la escena solo lo devuelve a la misma entrada). */
export function mechanic<P>(m: ChallengeMechanic<P>): ChallengeMechanic {
  return m as ChallengeMechanic;
}

/** Plan sin estado compartido: cada reto sale solo de la franja, el azar y el grado. */
export function each<P>(make: (band: AgeBand, rng: Rng, grade?: Grade) => P): Planner<P> {
  return (band, rng, grade) => () => make(band, rng, grade);
}
