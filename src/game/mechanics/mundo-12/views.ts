/** Altas del mundo 12: lo que se dibuja con Phaser. */

import type { QUIZ_KINDS, Visual } from '../../../learning/quiz/worlds/mundo-12/kinds';
import type { ChallengeMechanics, EnemyViews, FeatureViews, FinaleDefs, GoalDrawers, QuizLooks, VisualDrawers } from '../view-entry';
import { companionView } from './companion-view';
import { clawArm, glitchBug, lostDrone, spark, vacuumBot, wingedMail } from './enemies-view';
import { fixRobotMechanic } from './fix-robot-view';
import type { CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, FINALE_KINDS, GOAL_KINDS } from './kinds';
import { memoriesGoal } from './memories-goal-view';
import { photoView } from './photo-view';
import { predictRobotMechanic } from './predict-robot-view';
import { QUIZ_LOOKS, QUIZ_VISUALS } from './quiz-art';
import { rainbowFinale } from './rainbow-finale';
import { secretRuleMechanic } from './secret-rule-view';
import { teachRobotMechanic } from './teach-robot-view';
import { wakeView } from './wake-view';

/** Mecánica de cada reto: plan, huecos y vista. */
export const CHALLENGES: ChallengeMechanics<(typeof CHALLENGE_KINDS)[number]> = {
  'teach-robot': teachRobotMechanic,
  'fix-robot': fixRobotMechanic,
  'predict-robot': predictRobotMechanic,
  'secret-rule': secretRuleMechanic,
};

export const ENEMIES: EnemyViews<(typeof ENEMY_KINDS)[number], EnemySpawn> = {
  'glitch-bug': glitchBug,
  'winged-mail': wingedMail,
  spark,
  'lost-drone': lostDrone,
  'vacuum-bot': vacuumBot,
  'claw-arm': clawArm,
};

/** Comportamiento y dibujo de cada novedad de nivel. */
export const FEATURES: FeatureViews<(typeof FEATURE_KINDS)[number]> = { companero: companionView, fotos: photoView, despertar: wakeView };

/** Zonas de la pantalla, pictograma y, si la tiene, vista propia de cada prueba. */
export const QUIZZES: QuizLooks<(typeof QUIZ_KINDS)[number]> = QUIZ_LOOKS;

/** Dibujo de cada `Visual` nuevo. */
export const VISUALS: VisualDrawers<Visual> = QUIZ_VISUALS;

/** Meta de 12 piezas del mapa. */
export const GOALS: GoalDrawers<(typeof GOAL_KINDS)[number]> = { 'ia-memories': memoriesGoal };

/** Final del mundo, por pasos. */
export const FINALES: FinaleDefs<(typeof FINALE_KINDS)[number]> = { 'ia-rainbow': rainbowFinale };
