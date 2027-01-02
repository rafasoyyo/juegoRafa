/** Parte de juego de una novedad de nivel (`feature.ts`): lo que se dibuja y lo que hace con el zorro. */

import type Phaser from 'phaser';
import type { AgeBand } from '../../learning/quiz/types';
import type { LaloFlyer } from '../challenges/lalo-flyer';
import type { WorldLevel } from '../levels/types';

/**
 * Lo que la escena del nivel pone a disposición de las novedades. Los valores de lectura son los del
 * fotograma: con el juego acabado o el zorro sin control, los botones se ven sueltos.
 */
export interface FeatureHost {
  readonly scene: Phaser.Scene;
  readonly fox: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  readonly world: WorldLevel;
  readonly band: AgeBand;
  readonly lalo: LaloFlyer;
  readonly pressed: { readonly left: boolean; readonly right: boolean; readonly jump: boolean };
  /** Cuánto crece la luz que lleva el zorro (1, la de siempre): con la antorcha, más. */
  readonly light: number;
  /** El zorro está apoyado. */
  readonly grounded: boolean;
  /** Hace sólido para el zorro y la fresa un objeto con cuerpo físico; al destruirlo deja de serlo. */
  solid(body: Phaser.GameObjects.GameObject): void;
  /** El zorro va sobre algo que no es sólido (un chorro): puede saltar y no cuenta como caída. */
  support(): void;
  /** Mueve al zorro con lo que lo lleva (una rueda, una cinta), en px. */
  carry(dx: number, dy: number): void;
  /** Esconde las piernas del zorro (p. ej. montado). */
  hideLegs(hidden: boolean): void;
  /** Sube `px` el dibujo del zorro sin mover su cuerpo: va montado. Mientras, el poder del mundo espera plegado. */
  lift(px: number): void;
  /** Apaga un bloque «?» sin dar su galleta. */
  spendBlock(index: number): void;
}

export interface FeatureView {
  /** En cada fotograma, con la velocidad del zorro ya decidida y antes de mirar choques. Sin crear objetos. */
  update(time: number, delta: number): void;
  /** El zorro ha golpeado el bloque «?» `index`. */
  onBlock?(index: number): void;
}

/** Monta la novedad al crear el nivel. Lo que cree en la escena se destruye con ella. */
export type FeatureCreate<D = unknown> = (host: FeatureHost, data: D) => FeatureView;

/** Mantiene el tipo de los datos dentro de la entrada y lo borra hacia fuera. */
export function featureView<D>(create: FeatureCreate<D>): FeatureCreate {
  return create as FeatureCreate;
}
