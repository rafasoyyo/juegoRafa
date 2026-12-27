/** Altas del mundo 4 (pruebas): el generador de cada tipo y su texto para el adulto. */

import type { QuizEntry } from '../entry';
import { caveFitQuiz } from './cave-fit';
import { handSpansQuiz } from './hand-spans';
import type { QUIZ_KINDS } from './kinds';
import { longestStickQuiz } from './longest-stick';
import { toolRowQuiz } from './tool-row';
import { whoIsTallerQuiz } from './who-is-taller';
import { whosePrintQuiz } from './whose-print';

export const QUIZZES: Readonly<Record<(typeof QUIZ_KINDS)[number], QuizEntry>> = {
  'cave-fit': {
    generate: caveFitQuiz,
    guide: {
      title: '¿Quién cabe en la cueva?',
      goal: 'Comparar tamaños con un hueco: cabe o no cabe.',
      how: '¿Este pasaría por la entrada? Si caben varios, ¿cuál es el más grande?',
    },
  },
  'longest-stick': {
    generate: longestStickQuiz,
    guide: {
      title: 'El bastón más largo',
      goal: 'Comparar largos y leer LARGO y CORTO.',
      how: '¿Dónde empieza y dónde acaba cada bastón? Síguelo con el dedo.',
    },
  },
  'whose-print': {
    generate: whosePrintQuiz,
    guide: {
      title: '¿De quién es la huella?',
      goal: 'Relacionar el tamaño de la huella con el del animal, y leer su nombre.',
      how: '¿Es una huella grande o pequeña? ¿Quién tiene la pata así?',
    },
  },
  'hand-spans': {
    generate: handSpansQuiz,
    guide: {
      title: '¿Cuántas manos mide?',
      goal: 'Medir con una unidad que se repite, y sumar medidas.',
      how: 'Vamos a poner una mano detrás de otra. ¿Cuántas caben hasta el final?',
    },
  },
  'tool-row': {
    generate: toolRowQuiz,
    guide: {
      title: 'La fila de las herramientas',
      goal: 'Ordenar por tamaño y encontrar qué rompe el orden.',
      how: 'Mira de la más pequeña a la más grande. ¿Cuál va aquí?',
    },
  },
  'who-is-taller': {
    generate: whoIsTallerQuiz,
    guide: {
      title: '¿Quién es más alto?',
      goal: 'Comparar alturas de verdad, aunque alguien esté subido a una piedra.',
      how: 'Mira desde los pies hasta la cabeza. ¿Y si se bajan de la piedra?',
    },
  },
};
