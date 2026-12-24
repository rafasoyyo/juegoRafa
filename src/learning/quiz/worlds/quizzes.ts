/**
 * Junta las altas de los mundos 4 en adelante (spec `world-isolation`). No se toca al trabajar en un mundo: cada uno rellena los
 * archivos de su carpeta `mundo-N/`, que ya están aquí.
 */

import * as m4 from './mundo-4/quizzes';
import * as m5 from './mundo-5/quizzes';
import * as m6 from './mundo-6/quizzes';
import * as m7 from './mundo-7/quizzes';
import * as m8 from './mundo-8/quizzes';
import * as m9 from './mundo-9/quizzes';
import * as m10 from './mundo-10/quizzes';
import * as m11 from './mundo-11/quizzes';
import * as m12 from './mundo-12/quizzes';
import type { QuizEntry } from './entry';
import type { WORLD_QUIZ_KINDS } from './kinds';

export const WORLD_QUIZZES: Readonly<Record<(typeof WORLD_QUIZ_KINDS)[number], QuizEntry>> = {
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

/** Un dato de cada prueba de los mundos 4 en adelante, por tipo. */
export function worldQuizzes<T>(pick: (entry: QuizEntry) => T): Record<(typeof WORLD_QUIZ_KINDS)[number], T> {
  const entries = Object.entries<QuizEntry>(WORLD_QUIZZES).map(([kind, entry]) => [kind, pick(entry)] as const);
  return Object.fromEntries(entries) as Record<(typeof WORLD_QUIZ_KINDS)[number], T>;
}
