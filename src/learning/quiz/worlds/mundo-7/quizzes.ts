/** Altas del mundo 7 (pruebas): el generador de cada tipo y su texto para el adulto. */

import type { Rng } from '../../rng';
import { reviewQuestion } from '../../skills';
import type { AgeBand, Question } from '../../types';
import type { QuizEntry } from '../entry';
import { camelsLeftQuiz, hiddenDatesQuiz, joinBasketsQuiz, oneMoreQuiz, payExactQuiz, scaleEqualQuiz } from './counting';
import type { QUIZ_KINDS } from './kinds';
import { chessPathQuiz, doubleLampQuiz, makeNumberQuiz, marketStoryQuiz, missingTileQuiz } from './making';

const POOL = [oneMoreQuiz, scaleEqualQuiz, payExactQuiz, camelsLeftQuiz, joinBasketsQuiz, hiddenDatesQuiz, missingTileQuiz, chessPathQuiz, doubleLampQuiz, marketStoryQuiz, makeNumberQuiz] as const;

/** Una pregunta de tres pruebas anteriores, cada una con su tipo; solo la última puede ser de cuentas o de lectura. */
function gardenReviewQuiz(band: AgeBand, rng: Rng): Question[] {
  return rng
    .shuffle(POOL)
    .slice(0, 3)
    .flatMap((make, i, chosen) => reviewQuestion(make(band, rng), i === chosen.length - 1));
}

export const QUIZZES: Readonly<Record<(typeof QUIZ_KINDS)[number], QuizEntry>> = {
  'one-more': {
    generate: oneMoreQuiz,
    guide: { title: 'Uno más', goal: 'Ver que uno más es el número que sigue.', how: 'Cuenta los del plato. Ahora llega otro, o se va uno. ¿Cuántos hay?' },
  },
  'scale-equal': {
    generate: scaleEqualQuiz,
    guide: { title: 'Pesa lo mismo', goal: 'Entender que igual es lo mismo en los dos lados.', how: 'Mira los dos platos. ¿Qué pesa pones para que queden iguales?' },
  },
  'pay-exact': {
    generate: payExactQuiz,
    guide: { title: 'Paga justo', goal: 'Juntar monedas hasta un precio, y leer sus primeras palabras.', how: 'Cada moneda vale los puntos que lleva. Cuéntalos todos juntos.' },
  },
  'camels-left': {
    generate: camelsLeftQuiz,
    guide: { title: 'Los que se van', goal: 'Restar es ver cuántos quedan cuando algunos se van.', how: 'Mira qué camellos se marchan. Cuenta solo los que se quedan.' },
  },
  'join-baskets': {
    generate: joinBasketsQuiz,
    guide: { title: 'Se juntan las cestas', goal: 'Sumar es contar juntas las cosas de dos grupos.', how: 'Cuenta una cesta y sigue contando con la otra.' },
  },
  'hidden-dates': {
    generate: hiddenDatesQuiz,
    guide: { title: '¿Cuántos hay debajo?', goal: 'Averiguar la parte que no se ve.', how: 'El cartel dice cuántos había. Cuenta los que ves. ¿Cuántos faltan?' },
  },
  'missing-tile': {
    generate: missingTileQuiz,
    guide: { title: 'La estrella que falta', goal: 'Seguir una trama de azulejos y girar piezas, y leer sus primeras palabras.', how: 'Mira los azulejos uno a uno. ¿Cuál es distinto o cuál falta?' },
  },
  'chess-path': {
    generate: chessPathQuiz,
    guide: { title: 'El tablero', goal: 'Avanzar y retroceder contando casillas.', how: 'Mueve el dedo casilla a casilla. La de salida no se cuenta.' },
  },
  'double-lamp': {
    generate: doubleLampQuiz,
    guide: { title: 'Faroles dobles', goal: 'Descubrir el doble y la mitad.', how: 'Los dos faroles tienen las mismas luces. ¿Cuántas hay en total, o en cada uno?' },
  },
  'market-story': {
    generate: marketStoryQuiz,
    guide: { title: 'El cuento del zoco', goal: 'Distinguir cuándo llegan cosas y cuándo se van.', how: 'Mira la flecha. ¿Ahora hay más o hay menos que antes?' },
  },
  'make-number': {
    generate: makeNumberQuiz,
    guide: { title: 'Haz el número', goal: 'Ver que un número se hace de varias maneras.', how: 'Cuenta juntos todos los grupos de cada azulejo. ¿Cuál llega justo?' },
  },
  'garden-review': {
    generate: gardenReviewQuiz,
    guide: { title: 'Repaso del jardín', goal: 'Repasar tres pruebas de este mundo.', how: 'Ya conoces estas pruebas. Míralas despacio, una a una.' },
  },
};
