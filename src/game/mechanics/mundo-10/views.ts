/** Altas del mundo 10: lo que se dibuja con Phaser. */

import type { QUIZ_KINDS, Visual } from '../../../learning/quiz/worlds/mundo-10/kinds';
import type { ChallengeMechanics, EnemyViews, QuizLooks, VisualDrawers } from '../view-entry';
import type { CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn } from './kinds';

/** Mecánica de cada reto: plan, huecos y vista. */
export const CHALLENGES: ChallengeMechanics<(typeof CHALLENGE_KINDS)[number]> = {};

export const ENEMIES: EnemyViews<(typeof ENEMY_KINDS)[number], EnemySpawn> = {};

/** Zonas de la pantalla, pictograma y, si la tiene, vista propia de cada prueba. */
export const QUIZZES: QuizLooks<(typeof QUIZ_KINDS)[number]> = {};

/** Dibujo de cada `Visual` nuevo. */
export const VISUALS: VisualDrawers<Visual> = {};
