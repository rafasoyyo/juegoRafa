/** Altas del mundo 9: lo que se dibuja con Phaser. */

import type { QUIZ_KINDS, Visual } from '../../../learning/quiz/worlds/mundo-9/kinds';
import type { ChallengeMechanics, EnemyViews, FeatureViews, FinaleDefs, GoalDrawers, QuizLooks, VisualDrawers } from '../view-entry';
import { canvasesMechanic } from './canvases-view';
import { airScrew, clockLion, lizard, paintPot, pigeon, roofCat } from './enemies-view';
import { flyingMachineMechanic } from './flying-machine-view';
import { gearsFinale } from './gears-finale';
import type { CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, FINALE_KINDS, GOAL_KINDS } from './kinds';
import { mirrorBridgeMechanic } from './mirror-bridge-view';
import { notebookGoal } from './notebook-view';
import { paintStudioMechanic } from './paint-studio-view';
import { painterView } from './painter-view';
import { QUIZ_LOOKS, QUIZ_VISUALS } from './quiz-art';
import { sketchesView } from './sketches-view';
import { wingsView } from './wings-view';

/** Mecánica de cada reto: plan, huecos y vista. */
export const CHALLENGES: ChallengeMechanics<(typeof CHALLENGE_KINDS)[number]> = {
  'paint-studio': paintStudioMechanic,
  'mirror-bridge': mirrorBridgeMechanic,
  'flying-machine': flyingMachineMechanic,
  canvases: canvasesMechanic,
};

export const ENEMIES: EnemyViews<(typeof ENEMY_KINDS)[number], EnemySpawn> = { lizard, 'air-screw': airScrew, pigeon, 'paint-pot': paintPot, 'clock-lion': clockLion, 'roof-cat': roofCat };

/** Comportamiento y dibujo de cada novedad de nivel. */
export const FEATURES: FeatureViews<(typeof FEATURE_KINDS)[number]> = { alas: wingsView, bocetos: sketchesView, pintor: painterView };

/** Zonas de la pantalla, pictograma y, si la tiene, vista propia de cada prueba. */
export const QUIZZES: QuizLooks<(typeof QUIZ_KINDS)[number]> = QUIZ_LOOKS;

/** Dibujo de cada `Visual` nuevo. */
export const VISUALS: VisualDrawers<Visual> = QUIZ_VISUALS;

/** Meta de 12 piezas del mapa. */
export const GOALS: GoalDrawers<(typeof GOAL_KINDS)[number]> = { 'renacimiento-notebook': notebookGoal };

/** Final del mundo, por pasos. */
export const FINALES: FinaleDefs<(typeof FINALE_KINDS)[number]> = { 'renacimiento-gears': gearsFinale };
