/** Altas del mundo 5 (pruebas): el generador de cada tipo y su texto para el adulto. */

import type { QuizEntry } from '../entry';
import { boatLoadQuiz } from './boat-load';
import { egyptCountQuiz } from './egypt-count';
import { egyptReviewQuiz } from './egypt-review';
import type { QUIZ_KINDS } from './kinds';
import { missingSignQuiz } from './missing-sign';
import { pyramidRowsQuiz } from './pyramid-rows';
import { secretCodeQuiz } from './secret-code';
import { signHuntQuiz } from './sign-hunt';
import { signLegendQuiz } from './sign-legend';
import { signOrderQuiz } from './sign-order';
import { signPairsQuiz } from './sign-pairs';
import { twoForOneQuiz } from './two-for-one';
import { writeMessageQuiz } from './write-message';

export const QUIZZES: Readonly<Record<(typeof QUIZ_KINDS)[number], QuizEntry>> = {
  'sign-pairs': {
    generate: signPairsQuiz,
    guide: {
      title: 'El mismo signo',
      goal: 'Fijarse en los detalles para encontrar dos dibujos iguales.',
      how: 'Mira bien el signo de la piedra. ¿Cuál es exactamente igual?',
    },
  },
  'sign-legend': {
    generate: signLegendQuiz,
    guide: {
      title: '¿Qué significa?',
      goal: 'Entender que un signo representa una cosa, y leer su palabra.',
      how: 'Mira lo que hay grabado en la piedra. ¿Qué quiere decir?',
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
      how: 'Mira lo que pide la piedra. ¿Qué hay que cargar en la barca?',
    },
  },
  'two-for-one': {
    generate: twoForOneQuiz,
    guide: {
      title: 'Dos signos, una cosa',
      goal: 'Entender que dos ideas juntas forman otra.',
      how: 'Mira las dos piezas juntas. ¿Qué falta para que salga bien?',
    },
  },
  'sign-hunt': {
    generate: signHuntQuiz,
    guide: {
      title: 'Busca en el muro',
      goal: 'Buscar con orden, fila a fila, sin saltarse ninguno.',
      how: 'Mira el signo suelto y recorre el muro fila a fila. ¿Dónde está?',
    },
  },
  'write-message': {
    generate: writeMessageQuiz,
    guide: {
      title: 'Escribe el mensaje',
      goal: 'Pasar de las cosas a sus signos, y juntar sílabas.',
      how: 'Mira lo que hay arriba, de izquierda a derecha. ¿Qué va en cada hueco?',
    },
  },
  'secret-code': {
    generate: secretCodeQuiz,
    guide: {
      title: 'El código secreto',
      goal: 'Usar una regla nueva aunque contradiga a la de siempre, y leer por sílabas.',
      how: 'Aquí las cosas cambian de nombre. Busca cada una en la leyenda. ¿En qué se convierte?',
    },
  },
  'pyramid-rows': {
    generate: pyramidRowsQuiz,
    guide: {
      title: 'La pirámide de bloques',
      goal: 'Descubrir la regla de una fila o de una pirámide, y sumar.',
      how: 'Mira los bloques que ya están puestos. ¿Cuál falta en el hueco?',
    },
  },
  'egypt-review': {
    generate: egyptReviewQuiz,
    guide: {
      title: 'Repaso de Egipto',
      goal: 'Recordar lo aprendido: tres preguntas de pruebas anteriores.',
      how: '¿Te acuerdas de esta? ¿Cómo lo hicimos?',
    },
  },
};
