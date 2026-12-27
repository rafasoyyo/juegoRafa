/** Altas del mundo 4 (pruebas): el generador de cada tipo y su texto para el adulto. */

import type { QuizEntry } from '../entry';
import { caveFitQuiz } from './cave-fit';
import { clanReviewQuiz } from './clan-review';
import { handSpansQuiz } from './hand-spans';
import { holdsMoreQuiz } from './holds-more';
import type { QUIZ_KINDS } from './kinds';
import { lastsLongerQuiz } from './lasts-longer';
import { longestStickQuiz } from './longest-stick';
import { rolledRopeQuiz } from './rolled-rope';
import { shortestPathQuiz } from './shortest-path';
import { sinkingRaftQuiz } from './sinking-raft';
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
  'holds-more': {
    generate: holdsMoreQuiz,
    guide: {
      title: '¿Dónde cabe más?',
      goal: 'Comparar cuánto cabe, sin fiarse solo de la altura.',
      how: '¿Cuál tiene más hierba? Si hay cuencos, vamos a contarlos.',
    },
  },
  'sinking-raft': {
    generate: sinkingRaftQuiz,
    guide: {
      title: 'La balsa que se hunde',
      goal: 'Comparar pesos: lo que pesa más hunde más la balsa.',
      how: '¿Qué balsa está más metida en el agua? ¿Lo grande siempre pesa más?',
    },
  },
  'rolled-rope': {
    generate: rolledRopeQuiz,
    guide: {
      title: 'La cuerda estirada y la enrollada',
      goal: 'Entender que una cuerda mide lo mismo aunque cambie de forma, y restar tramos.',
      how: 'Si la estiramos otra vez, ¿hasta dónde llega?',
    },
  },
  'lasts-longer': {
    generate: lastsLongerQuiz,
    guide: {
      title: '¿Qué dura más?',
      goal: 'Comparar cuánto duran las cosas, y leer sus nombres.',
      how: '¿Qué se acaba antes? ¿Y qué tarda mucho en acabarse?',
    },
  },
  'shortest-path': {
    generate: shortestPathQuiz,
    guide: {
      title: 'El camino más corto',
      goal: 'Comparar caminos contando pasos, y sumar sus partes.',
      how: 'Síguelo con el dedo. ¿Cuántos pasos da Rufo hasta la hoguera?',
    },
  },
  'clan-review': {
    generate: clanReviewQuiz,
    guide: {
      title: 'Repaso del clan',
      goal: 'Recordar lo aprendido: tres preguntas de pruebas anteriores.',
      how: '¿Te acuerdas de esta? ¿Cómo lo hicimos?',
    },
  },
};
