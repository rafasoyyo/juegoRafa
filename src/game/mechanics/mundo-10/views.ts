/** Altas del mundo 10: lo que se dibuja con Phaser. */

import type { QUIZ_KINDS, Visual } from '../../../learning/quiz/worlds/mundo-10/kinds';
import type { ChallengeMechanics, EnemyViews, FeatureViews, FinaleDefs, GoalDrawers, QuizLooks, VisualDrawers } from '../view-entry';
import { beltsView } from './belts-view';
import { clockGoal } from './clock-goal-view';
import { driverView } from './driver-view';
import { dropHammer, ironBull, lampMoth, steamCart, valve, windupMouse } from './enemies-view';
import { factoryBeltMechanic } from './factory-belt-view';
import { gearsMechanic } from './gears-view';
import type { CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, FINALE_KINDS, GOAL_KINDS } from './kinds';
import { lightBridgeMechanic } from './light-bridge-view';
import { QUIZ_LOOKS, QUIZ_VISUALS } from './quiz-art';
import { steamTrainMechanic } from './steam-train-view';
import { strikesFinale } from './strikes-finale';
import { streetClocksView } from './street-clock-view';
import { wheelsView } from './wheels-view';

/** Mecánica de cada reto: plan, huecos y vista. */
export const CHALLENGES: ChallengeMechanics<(typeof CHALLENGE_KINDS)[number]> = {
  gears: gearsMechanic,
  'light-bridge': lightBridgeMechanic,
  'steam-train': steamTrainMechanic,
  'factory-belt': factoryBeltMechanic,
};

export const ENEMIES: EnemyViews<(typeof ENEMY_KINDS)[number], EnemySpawn> = {
  'windup-mouse': windupMouse,
  'lamp-moth': lampMoth,
  'steam-cart': steamCart,
  valve,
  'drop-hammer': dropHammer,
  'iron-bull': ironBull,
};

/** Comportamiento y dibujo de cada novedad de nivel. */
export const FEATURES: FeatureViews<(typeof FEATURE_KINDS)[number]> = { cintas: beltsView, ruedas: wheelsView, relojes: streetClocksView, maquinista: driverView };

/** Zonas de la pantalla, pictograma y, si la tiene, vista propia de cada prueba. */
export const QUIZZES: QuizLooks<(typeof QUIZ_KINDS)[number]> = QUIZ_LOOKS;

/** Dibujo de cada `Visual` nuevo. */
export const VISUALS: VisualDrawers<Visual> = QUIZ_VISUALS;

/** Meta de 12 piezas del mapa. */
export const GOALS: GoalDrawers<(typeof GOAL_KINDS)[number]> = { 'inventos-clock': clockGoal };

/** Final del mundo, por pasos. */
export const FINALES: FinaleDefs<(typeof FINALE_KINDS)[number]> = { 'inventos-strikes': strikesFinale };
