/** Altas del mundo 5 (pruebas): el generador de cada tipo y su texto para el adulto. */

import type { QuizEntry } from '../entry';
import { boatLoadQuiz } from './boat-load';
import { egyptCountQuiz } from './egypt-count';
import type { QUIZ_KINDS } from './kinds';
import { missingSignQuiz } from './missing-sign';
import { signLegendQuiz } from './sign-legend';
import { signOrderQuiz } from './sign-order';
import { signPairsQuiz } from './sign-pairs';

export const QUIZZES: Readonly<Record<(typeof QUIZ_KINDS)[number], QuizEntry>> = {
  'sign-pairs': {
    generate: signPairsQuiz,
    guide: {
      title: 'El mismo signo',
      goal: 'Fijarse en los detalles para encontrar dos dibujos iguales.',
      how: '¿Cuál es igual que el de la piedra? Cuidado, que uno puede estar girado.',
    },
  },
  'sign-legend': {
    generate: signLegendQuiz,
    guide: {
      title: '¿Qué significa?',
      goal: 'Entender que un signo representa una cosa, y leer su palabra.',
      how: 'Busca el signo en la leyenda. ¿Qué dibujo tiene al lado?',
    },
  },
  'egypt-count': {
    generate: egyptCountQuiz,
    guide: {
      title: 'El número de los palitos',
      goal: 'Leer y sumar números hechos de decenas y unidades.',
      how: 'Cada palito vale uno y cada asa vale diez. ¿Los contamos juntos?',
    },
  },
  'sign-order': {
    generate: signOrderQuiz,
    guide: {
      title: 'El mensaje en orden',
      goal: 'Leer de izquierda a derecha.',
      how: 'Pon el dedo en el primer signo y ve hacia la derecha. ¿Qué dibujo le toca a cada uno?',
    },
  },
  'missing-sign': {
    generate: missingSignQuiz,
    guide: {
      title: 'El signo borrado',
      goal: 'Descubrir la regla de una serie.',
      how: 'Di los signos en voz alta, uno detrás de otro. ¿Cuál tocaba en el hueco?',
    },
  },
  'boat-load': {
    generate: boatLoadQuiz,
    guide: {
      title: 'La carga del barco',
      goal: 'Seguir un mensaje con una cosa y una cantidad, y restar.',
      how: '¿Qué pide la piedra? ¿Y cuántas? Si unas bajan, ¿cuántas se quedan?',
    },
  },
};
