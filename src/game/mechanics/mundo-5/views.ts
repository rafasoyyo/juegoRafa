/** Altas del mundo 5: lo que se dibuja con Phaser. */

import type { QUIZ_KINDS, Visual } from '../../../learning/quiz/worlds/mundo-5/kinds';
import type { ChallengeMechanics, EnemyViews, FeatureViews, FinaleDefs, GoalDrawers, QuizLooks, VisualDrawers } from '../view-entry';
import type { CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, FINALE_KINDS, GOAL_KINDS } from './kinds';
import { cobra, dustDevil, nileCroc, nileKite, piedKingfisher, scarab } from './enemies-view';
import { nileBoat } from './nile-boat-view';
import { pushablesView } from './pushables-view';
import { QUIZ_LOOKS, QUIZ_VISUALS } from './quiz-art';
import { pyramidFinale } from './pyramid-finale';
import { pyramidBlocks } from './pyramid-goal-view';
import { scribeView } from './scribe-view';
import { scribeBridge } from './scribe-bridge-view';
import { signDoor } from './sign-door-view';
import { templeSlabsMechanic } from './temple-slabs-view';

/** Mecánica de cada reto: plan, huecos y vista. */
export const CHALLENGES: ChallengeMechanics<(typeof CHALLENGE_KINDS)[number]> = { 'sign-door': signDoor, 'scribe-bridge': scribeBridge, 'nile-boat': nileBoat, 'temple-slabs': templeSlabsMechanic };

export const ENEMIES: EnemyViews<(typeof ENEMY_KINDS)[number], EnemySpawn> = {
  'nile-croc': nileCroc,
  'pied-kingfisher': piedKingfisher,
  scarab,
  cobra,
  'dust-devil': dustDevil,
  'nile-kite': nileKite,
};

/** Comportamiento y dibujo de cada novedad de nivel. */
export const FEATURES: FeatureViews<(typeof FEATURE_KINDS)[number]> = { empujables: pushablesView, escriba: scribeView };

/** Zonas de la pantalla, pictograma y, si la tiene, vista propia de cada prueba. */
export const QUIZZES: QuizLooks<(typeof QUIZ_KINDS)[number]> = QUIZ_LOOKS;

/** Dibujo de cada `Visual` nuevo. */
export const VISUALS: VisualDrawers<Visual> = QUIZ_VISUALS;

/** Meta de 12 piezas del mapa. */
export const GOALS: GoalDrawers<(typeof GOAL_KINDS)[number]> = { 'egipto-pyramid-blocks': pyramidBlocks };

/** Final del mundo, por pasos. */
export const FINALES: FinaleDefs<(typeof FINALE_KINDS)[number]> = { 'egipto-pyramid': pyramidFinale };
