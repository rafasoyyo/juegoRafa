/** Forma de las altas de un mundo que se dibujan con Phaser (`mundo-N/views.ts`). */

import type Phaser from 'phaser';
import type { ChallengeMechanic } from '../challenges/mechanic';
import type { EnemyView } from '../enemies/enemy-views';
import type { FeatureCreate } from '../features/feature-view';
import type { GoalDrawer } from '../map/goal';
import type { FinaleDef } from '../story/finale';
import type { QuizArea } from '../ui/quiz/areas';
import type { QuizView, ViewHost } from '../ui/quiz/view';

/** Cada entrada se crea con `mechanic` (`challenges/mechanic.ts`). */
export type ChallengeMechanics<K extends string> = Readonly<Record<K, ChallengeMechanic>>;

export type EnemyViews<K extends string, S extends { kind: string }> = {
  readonly [T in K]: (scene: Phaser.Scene, spawn: Extract<S, { kind: T }>, groundY: number) => EnemyView;
};

/** Cada entrada se crea con `featureView` (`features/feature-view.ts`). */
export type FeatureViews<K extends string> = Readonly<Record<K, FeatureCreate>>;

export interface QuizLook {
  area: QuizArea;
  /** Dibujo de la prueba sobre el círculo amarillo, centrado en (0, 0) y con `size` de diámetro. */
  pictogram(scene: Phaser.Scene, size: number): Phaser.GameObjects.GameObject[];
  /** Vista propia; sin ella, `QuizScene` dibuja la pregunta con sus piezas comunes. */
  view?(host: ViewHost): QuizView;
}
export type QuizLooks<K extends string> = Readonly<Record<K, QuizLook>>;

/** Dibuja el visual centrado en (0, 0) dentro de w×h. */
export type VisualDrawers<V extends { type: string }> = {
  readonly [T in V['type']]: (scene: Phaser.Scene, v: Extract<V, { type: T }>, w: number, h: number) => Phaser.GameObjects.Container;
};

export type GoalDrawers<K extends string> = Readonly<Record<K, GoalDrawer>>;

export type FinaleDefs<K extends string> = Readonly<Record<K, FinaleDef>>;
