/** Altas del mundo 6: lo que se dibuja con Phaser. */

import type { QUIZ_KINDS, Visual } from '../../../learning/quiz/worlds/mundo-6/kinds';
import type { ChallengeMechanics, EnemyViews, FeatureViews, FinaleDefs, GoalDrawers, QuizLooks, VisualDrawers } from '../view-entry';
import type { CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, FINALE_KINDS, GOAL_KINDS } from './kinds';
import { aqueductFinale } from './aqueduct-finale';
import { aqueductGoal } from './aqueduct-goal-view';
import { archStonesMechanic } from './arch-stones-view';
import { amphora, boar, goose, guardDog, harborRat, magpie } from './enemies-view';
import { engineerView } from './engineer-view';
import { legionRowsMechanic } from './legion-rows-view';
import { marketBoat, marketCart } from './market-cart-view';
import { QUIZ_LOOKS, QUIZ_VISUALS } from './quiz-art';
import { roadSlabsMechanic } from './road-slabs-view';
import { twoWaysView } from './two-ways-view';

/** Mecánica de cada reto: plan, huecos y vista. */
export const CHALLENGES: ChallengeMechanics<(typeof CHALLENGE_KINDS)[number]> = {
  'legion-rows': legionRowsMechanic,
  'arch-stones': archStonesMechanic,
  'market-cart': marketCart,
  'market-boat': marketBoat,
  'road-slabs': roadSlabsMechanic,
};

export const ENEMIES: EnemyViews<(typeof ENEMY_KINDS)[number], EnemySpawn> = { 'harbor-rat': harborRat, magpie, goose, amphora, boar, 'guard-dog': guardDog };

/** Comportamiento y dibujo de cada novedad de nivel. */
export const FEATURES: FeatureViews<(typeof FEATURE_KINDS)[number]> = { caminos: twoWaysView, ingeniera: engineerView };

/** Zonas de la pantalla, pictograma y, si la tiene, vista propia de cada prueba. */
export const QUIZZES: QuizLooks<(typeof QUIZ_KINDS)[number]> = QUIZ_LOOKS;

/** Dibujo de cada `Visual` nuevo. */
export const VISUALS: VisualDrawers<Visual> = QUIZ_VISUALS;

/** Meta de 12 piezas del mapa. */
export const GOALS: GoalDrawers<(typeof GOAL_KINDS)[number]> = { 'roma-aqueduct': aqueductGoal };

/** Final del mundo, por pasos. */
export const FINALES: FinaleDefs<(typeof FINALE_KINDS)[number]> = { 'roma-fountain': aqueductFinale };
