/** Contrato de una meta del mapa (`goal-kinds.ts`); los dibujos están en `goals.ts` y en cada mundo. */

import type Phaser from 'phaser';

export interface GoalSpot {
  /** Centro y tamaño en px lógicos. */
  x: number;
  y: number;
  size: number;
  /** Piezas que tiene: los niveles del mundo. */
  count: number;
  /** Piezas ya ganadas (niveles), que se dibujan desde el principio. Las demás, como huecos. */
  painted: readonly number[];
}

/** Lo que el mapa pone para animar una pieza: todo se descarta solo si el niño se salta la animación. */
export interface GoalStage {
  later(ms: number, fn: () => void): void;
  /** Destello del color `tint`. */
  sparkle(x: number, y: number, tint: number): void;
}

export interface MapGoal {
  /** Punto al que va la cámara para ver aparecer la pieza `level`. */
  point(level: number): { x: number; y: number };
  /** Hace aparecer la pieza `level` y devuelve cuánto dura, en ms. */
  reveal(level: number, stage: GoalStage): number;
}

/** Dibuja la meta en el fondo del mapa. */
export type GoalDrawer = (scene: Phaser.Scene, spot: GoalSpot) => MapGoal;
