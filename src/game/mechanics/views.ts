/**
 * Junta las altas de los mundos 4 en adelante (spec `world-isolation`). No se toca al trabajar en un mundo: cada uno rellena los
 * archivos de su carpeta `mundo-N/`, que ya están aquí.
 */

import type { WORLD_QUIZ_KINDS, WorldVisual } from '../../learning/quiz/worlds/kinds';
import * as m4 from './mundo-4/views';
import * as m5 from './mundo-5/views';
import * as m6 from './mundo-6/views';
import * as m7 from './mundo-7/views';
import * as m8 from './mundo-8/views';
import * as m9 from './mundo-9/views';
import * as m10 from './mundo-10/views';
import * as m11 from './mundo-11/views';
import * as m12 from './mundo-12/views';
import type { WORLD_CHALLENGE_KINDS, WORLD_ENEMY_KINDS, WORLD_FEATURE_KINDS, WORLD_FINALE_KINDS, WORLD_GOAL_KINDS, WorldEnemySpawn } from './kinds';
import type { ChallengeMechanics, EnemyViews, FeatureViews, FinaleDefs, GoalDrawers, QuizLooks, VisualDrawers } from './view-entry';

export const WORLD_CHALLENGE_MECHANICS: ChallengeMechanics<(typeof WORLD_CHALLENGE_KINDS)[number]> = {
  ...m4.CHALLENGES,
  ...m5.CHALLENGES,
  ...m6.CHALLENGES,
  ...m7.CHALLENGES,
  ...m8.CHALLENGES,
  ...m9.CHALLENGES,
  ...m10.CHALLENGES,
  ...m11.CHALLENGES,
  ...m12.CHALLENGES,
};
export const WORLD_ENEMY_VIEWS: EnemyViews<(typeof WORLD_ENEMY_KINDS)[number], WorldEnemySpawn> = {
  ...m4.ENEMIES,
  ...m5.ENEMIES,
  ...m6.ENEMIES,
  ...m7.ENEMIES,
  ...m8.ENEMIES,
  ...m9.ENEMIES,
  ...m10.ENEMIES,
  ...m11.ENEMIES,
  ...m12.ENEMIES,
};
export const WORLD_FEATURE_VIEWS: FeatureViews<(typeof WORLD_FEATURE_KINDS)[number]> = {
  ...m4.FEATURES,
  ...m5.FEATURES,
  ...m6.FEATURES,
  ...m7.FEATURES,
  ...m8.FEATURES,
  ...m9.FEATURES,
  ...m10.FEATURES,
  ...m11.FEATURES,
  ...m12.FEATURES,
};
export const WORLD_QUIZ_LOOKS: QuizLooks<(typeof WORLD_QUIZ_KINDS)[number]> = {
  ...m4.QUIZZES,
  ...m5.QUIZZES,
  ...m6.QUIZZES,
  ...m7.QUIZZES,
  ...m8.QUIZZES,
  ...m9.QUIZZES,
  ...m10.QUIZZES,
  ...m11.QUIZZES,
  ...m12.QUIZZES,
};
export const WORLD_VISUALS: VisualDrawers<WorldVisual> = {
  ...m4.VISUALS,
  ...m5.VISUALS,
  ...m6.VISUALS,
  ...m7.VISUALS,
  ...m8.VISUALS,
  ...m9.VISUALS,
  ...m10.VISUALS,
  ...m11.VISUALS,
  ...m12.VISUALS,
};
export const WORLD_GOALS: GoalDrawers<(typeof WORLD_GOAL_KINDS)[number]> = {
  ...m4.GOALS,
  ...m5.GOALS,
  ...m6.GOALS,
  ...m7.GOALS,
  ...m8.GOALS,
  ...m9.GOALS,
  ...m10.GOALS,
  ...m11.GOALS,
  ...m12.GOALS,
};
export const WORLD_FINALES: FinaleDefs<(typeof WORLD_FINALE_KINDS)[number]> = {
  ...m4.FINALES,
  ...m5.FINALES,
  ...m6.FINALES,
  ...m7.FINALES,
  ...m8.FINALES,
  ...m9.FINALES,
  ...m10.FINALES,
  ...m11.FINALES,
  ...m12.FINALES,
};
