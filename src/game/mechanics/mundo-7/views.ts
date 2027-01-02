/** Altas del mundo 7: lo que se dibuja con Phaser. */

import type { QUIZ_KINDS, Visual } from '../../../learning/quiz/worlds/mundo-7/kinds';
import type { ChallengeMechanics, EnemyViews, FeatureViews, FinaleDefs, GoalDrawers, QuizLooks, VisualDrawers } from '../view-entry';
import { caravan, woodenCaravan } from './caravan-view';
import { coinGateMechanic } from './coin-gate-view';
import { domeFinale } from './dome-finale';
import { brazier, falcon, jerboa, locust, scorpion, waterPeacock } from './enemies-view';
import { fountainTilesMechanic } from './fountain-tiles-view';
import { jetsView } from './jets-view';
import type { CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, FINALE_KINDS, GOAL_KINDS } from './kinds';
import { melodyView } from './melody-view';
import { QUIZ_LOOKS, QUIZ_VISUALS } from './quiz-art';
import { sageView } from './sage-view';
import { soukScaleMechanic } from './souk-scale-view';
import { starGoal } from './star-goal-view';

/** Mecánica de cada reto: plan, huecos y vista. */
export const CHALLENGES: ChallengeMechanics<(typeof CHALLENGE_KINDS)[number]> = {
  'souk-scale': soukScaleMechanic,
  'coin-gate': coinGateMechanic,
  caravan,
  'wooden-caravan': woodenCaravan,
  'fountain-tiles': fountainTilesMechanic,
};

export const ENEMIES: EnemyViews<(typeof ENEMY_KINDS)[number], EnemySpawn> = { jerboa, locust, scorpion, brazier, falcon, 'water-peacock': waterPeacock };

/** Comportamiento y dibujo de cada novedad de nivel. */
export const FEATURES: FeatureViews<(typeof FEATURE_KINDS)[number]> = { surtidores: jetsView, melodia: melodyView, sabia: sageView };

/** Zonas de la pantalla, pictograma y, si la tiene, vista propia de cada prueba. */
export const QUIZZES: QuizLooks<(typeof QUIZ_KINDS)[number]> = QUIZ_LOOKS;

/** Dibujo de cada `Visual` nuevo. */
export const VISUALS: VisualDrawers<Visual> = QUIZ_VISUALS;

/** Meta de 12 piezas del mapa. */
export const GOALS: GoalDrawers<(typeof GOAL_KINDS)[number]> = { 'arabes-star': starGoal };

/** Final del mundo, por pasos. */
export const FINALES: FinaleDefs<(typeof FINALE_KINDS)[number]> = { 'arabes-dome': domeFinale };
