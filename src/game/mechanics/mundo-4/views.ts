/** Altas del mundo 4: lo que se dibuja con Phaser. */

import type { QUIZ_KINDS, Visual } from '../../../learning/quiz/worlds/mundo-4/kinds';
import type { ChallengeMechanics, EnemyViews, FeatureViews, FinaleDefs, GoalDrawers, QuizLooks, VisualDrawers } from '../view-entry';
import type { CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, FINALE_KINDS, GOAL_KINDS } from './kinds';
import { caveBat, icicle, raven, sabertooth, woollyRhino } from './enemies-view';
import { handDoor } from './hand-door-view';
import { hearthStones } from './hearth-view';
import { hearthFinale } from './hearth-finale';
import { iceFloesMechanic } from './ice-floes-view';
import { mammoth } from './mammoth-view';
import { penumbraView } from './penumbra-view';
import { AMOUNT_LOOKS, AMOUNT_VISUALS } from './quiz-amount-art';
import { SIZE_LOOKS, SIZE_VISUALS } from './quiz-size-art';
import { trunk } from './trunk-view';

/** Mecánica de cada reto: plan, huecos y vista. */
export const CHALLENGES: ChallengeMechanics<(typeof CHALLENGE_KINDS)[number]> = { trunk, 'hand-door': handDoor, mammoth, 'ice-floes': iceFloesMechanic };

export const ENEMIES: EnemyViews<(typeof ENEMY_KINDS)[number], EnemySpawn> = { 'woolly-rhino': woollyRhino, raven, icicle, 'cave-bat': caveBat, sabertooth };

/** Comportamiento y dibujo de cada novedad de nivel. */
export const FEATURES: FeatureViews<(typeof FEATURE_KINDS)[number]> = { penumbra: penumbraView };

/** Zonas de la pantalla, pictograma y, si la tiene, vista propia de cada prueba. */
export const QUIZZES: QuizLooks<(typeof QUIZ_KINDS)[number]> = { ...SIZE_LOOKS, ...AMOUNT_LOOKS };

/** Dibujo de cada `Visual` nuevo. */
export const VISUALS: VisualDrawers<Visual> = { ...SIZE_VISUALS, ...AMOUNT_VISUALS };

/** Meta de 12 piezas del mapa. */
export const GOALS: GoalDrawers<(typeof GOAL_KINDS)[number]> = { 'prehistoria-hearth-stones': hearthStones };

/** Final del mundo, por pasos. */
export const FINALES: FinaleDefs<(typeof FINALE_KINDS)[number]> = { 'prehistoria-hearth': hearthFinale };
