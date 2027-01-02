/** Altas del mundo 10 (pruebas): el generador de cada tipo y su texto para el adulto. */

import type { QuizEntry } from '../entry';
import type { QUIZ_KINDS } from './kinds';

export const QUIZZES: Readonly<Record<(typeof QUIZ_KINDS)[number], QuizEntry>> = {};
