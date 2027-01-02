/** Altas del mundo 8: lo que se dibuja con Phaser. */

import type { QUIZ_KINDS, Visual } from '../../../learning/quiz/worlds/mundo-8/kinds';
import type { ChallengeMechanics, EnemyViews, FeatureViews, FinaleDefs, GoalDrawers, QuizLooks, VisualDrawers } from '../view-entry';
import type { CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, FINALE_KINDS, GOAL_KINDS } from './kinds';
import { banquetFinale } from './banquet-finale';
import { drawbridgeMechanic } from './drawbridge-view';
import { dragonfly, dragonKite, dummy, hayBale, ram, walkingArmor } from './enemies-view';
import { feastCakeMechanic } from './feast-cake-view';
import { giantBoardMechanic } from './giant-board-view';
import { horseView } from './horse-view';
import { QUIZ_LOOKS, QUIZ_VISUALS } from './quiz-art';
import { splitShieldMechanic } from './split-shield-view';
import { squireView } from './squire-view';
import { tableGoal } from './table-view';

/** Mecánica de cada reto: plan, huecos y vista. */
export const CHALLENGES: ChallengeMechanics<(typeof CHALLENGE_KINDS)[number]> = {
  'split-shield': splitShieldMechanic,
  drawbridge: drawbridgeMechanic,
  'feast-cake': feastCakeMechanic,
  'giant-board': giantBoardMechanic,
};

export const ENEMIES: EnemyViews<(typeof ENEMY_KINDS)[number], EnemySpawn> = { ram, dragonfly, dummy, 'hay-bale': hayBale, 'dragon-kite': dragonKite, 'walking-armor': walkingArmor };

/** Comportamiento y dibujo de cada novedad de nivel. */
export const FEATURES: FeatureViews<(typeof FEATURE_KINDS)[number]> = { caballo: horseView, escudero: squireView };

/** Zonas de la pantalla, pictograma y, si la tiene, vista propia de cada prueba. */
export const QUIZZES: QuizLooks<(typeof QUIZ_KINDS)[number]> = QUIZ_LOOKS;

/** Dibujo de cada `Visual` nuevo. */
export const VISUALS: VisualDrawers<Visual> = QUIZ_VISUALS;

/** Meta de 12 piezas del mapa. */
export const GOALS: GoalDrawers<(typeof GOAL_KINDS)[number]> = { 'caballeros-round-table': tableGoal };

/** Final del mundo, por pasos. */
export const FINALES: FinaleDefs<(typeof FINALE_KINDS)[number]> = { 'caballeros-banquet': banquetFinale };
