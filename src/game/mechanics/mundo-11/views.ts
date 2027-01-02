/** Altas del mundo 11: lo que se dibuja con Phaser. */

import type { QUIZ_KINDS, Visual } from '../../../learning/quiz/worlds/mundo-11/kinds';
import type { ChallengeMechanics, EnemyViews, FeatureViews, FinaleDefs, GoalDrawers, QuizLooks, VisualDrawers } from '../view-entry';
import { arrowRobotMechanic } from './arrow-robot-view';
import { asteroidsMechanic } from './asteroids-view';
import { constellationFinale } from './constellation-finale';
import { constellationGoal } from './constellation-goal';
import { constellationsView } from './constellations-view';
import { cargoRover, eyeProbe, littleComet, meteor, patrolBot, satellite } from './enemies-view';
import { floatsView } from './floats-view';
import { gravityView } from './gravity-view';
import type { CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, FINALE_KINDS, GOAL_KINDS } from './kinds';
import { QUIZ_LOOKS, QUIZ_VISUALS } from './quiz-art';
import { shipLightsMechanic } from './ship-lights-view';
import { shuttleMechanic } from './shuttle-view';
import { takeoffView } from './takeoff-view';

/** Mecánica de cada reto: plan, huecos y vista. */
export const CHALLENGES: ChallengeMechanics<(typeof CHALLENGE_KINDS)[number]> = {
  'arrow-robot': arrowRobotMechanic,
  'ship-lights': shipLightsMechanic,
  shuttle: shuttleMechanic,
  asteroids: asteroidsMechanic,
};

export const ENEMIES: EnemyViews<(typeof ENEMY_KINDS)[number], EnemySpawn> = {
  'cargo-rover': cargoRover,
  'eye-probe': eyeProbe,
  satellite,
  meteor,
  'patrol-bot': patrolBot,
  'little-comet': littleComet,
};

/** Comportamiento y dibujo de cada novedad de nivel. */
export const FEATURES: FeatureViews<(typeof FEATURE_KINDS)[number]> = { gravedad: gravityView, flotantes: floatsView, constelaciones: constellationsView, despegue: takeoffView };

/** Zonas de la pantalla, pictograma y, si la tiene, vista propia de cada prueba. */
export const QUIZZES: QuizLooks<(typeof QUIZ_KINDS)[number]> = QUIZ_LOOKS;

/** Dibujo de cada `Visual` nuevo. */
export const VISUALS: VisualDrawers<Visual> = QUIZ_VISUALS;

/** Meta de 12 piezas del mapa. */
export const GOALS: GoalDrawers<(typeof GOAL_KINDS)[number]> = { 'universo-constellation': constellationGoal };

/** Final del mundo, por pasos. */
export const FINALES: FinaleDefs<(typeof FINALE_KINDS)[number]> = { 'universo-constellation': constellationFinale };
