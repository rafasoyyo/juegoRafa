/** Altas del mundo 11 (pruebas): el generador de cada tipo y su texto para el adulto. */

import type { Rng } from '../../rng';
import { reviewQuestion } from '../../skills';
import type { AgeBand, Question } from '../../types';
import type { QuizEntry } from '../entry';
import { astronautSidesQuiz, cometMazeQuiz, launchStripQuiz, lightSequenceQuiz, robotProgramQuiz, rocketWayQuiz } from './flight';
import type { QUIZ_KINDS } from './kinds';
import { copyConstellationQuiz, planetRowQuiz, shipFromAboveQuiz, sortOneBoxQuiz, whoIsAlienQuiz } from './sky';

const POOL = [rocketWayQuiz, lightSequenceQuiz, robotProgramQuiz, astronautSidesQuiz, planetRowQuiz, whoIsAlienQuiz, copyConstellationQuiz, launchStripQuiz, sortOneBoxQuiz, shipFromAboveQuiz, cometMazeQuiz] as const;
/** Las que llevan una cuenta o algo que leer en cada franja: el repaso acaba con una. */
const SKILLED: Readonly<Record<AgeBand, readonly (typeof POOL)[number][]>> = {
  small: POOL,
  medium: [rocketWayQuiz, planetRowQuiz, whoIsAlienQuiz],
  big: [robotProgramQuiz, planetRowQuiz, whoIsAlienQuiz, launchStripQuiz, sortOneBoxQuiz],
};

/** Una pregunta de tres pruebas anteriores, cada una con su tipo; desde los 5 años, la última es de cuentas o de lectura. */
function spaceReviewQuiz(band: AgeBand, rng: Rng): Question[] {
  const last = rng.pick(SKILLED[band]);
  const first = rng.shuffle(POOL.filter((q) => q !== last)).slice(0, 2);
  return [...first, last].flatMap((make, i) => reviewQuestion(make(band, rng), i === 2));
}

export const QUIZZES: Readonly<Record<(typeof QUIZ_KINDS)[number], QuizEntry>> = {
  'rocket-way': {
    generate: rocketWayQuiz,
    guide: { title: '¿Hacia dónde va el cohete?', goal: 'Reconocer las direcciones y los giros.', how: 'Pon el dedo en el cohete y llévalo hasta el planeta. ¿Hacia dónde se mueve?' },
  },
  'light-sequence': {
    generate: lightSequenceQuiz,
    guide: { title: 'Las luces de la nave', goal: 'Seguir el orden de una serie, también del revés.', how: 'Di en voz alta los colores, de uno en uno. ¿Qué tira los dice igual?' },
  },
  'robot-program': {
    generate: robotProgramQuiz,
    guide: { title: 'El camino del robot', goal: 'Cumplir órdenes de una en una y en su orden.', how: 'Haz tú de robot: mueve el dedo una casilla por cada flecha.' },
  },
  'astronaut-sides': {
    generate: astronautSidesQuiz,
    guide: { title: 'Izquierda y derecha', goal: 'Distinguir encima y debajo, y la izquierda y la derecha de otra persona.', how: 'Si te mira de frente, ponte como está y levanta la misma mano.' },
  },
  'planet-row': {
    generate: planetRowQuiz,
    guide: { title: 'Los planetas en fila', goal: 'Comparar tamaños, ordenar y ver qué cambia en una fila.', how: 'Mira cada planeta y el siguiente. ¿En qué cambian?' },
  },
  'who-is-alien': {
    generate: whoIsAlienQuiz,
    guide: { title: '¿Quién es el alienígena?', goal: 'Descartar con pistas hasta que solo quede uno.', how: 'Mira una sola pista. ¿Quiénes la cumplen? Ahora, la otra.' },
  },
  'copy-constellation': {
    generate: copyConstellationQuiz,
    guide: { title: 'La constelación', goal: 'Copiar una figura y encontrar un sitio por su fila y su columna.', how: 'Cuenta con el dedo cuántos pasos hay de una estrella a la siguiente.' },
  },
  'launch-strip': {
    generate: launchStripQuiz,
    guide: { title: 'Las viñetas del despegue', goal: 'Ordenar lo que pasa antes y después.', how: 'Cuenta la historia en voz alta. ¿Qué tuvo que pasar primero?' },
  },
  'sort-one-box': {
    generate: sortOneBoxQuiz,
    guide: { title: 'Cada cosa en su caja', goal: 'Clasificar por un rasgo y por dos a la vez.', how: 'Pregúntale de qué color es y qué forma tiene. ¿Cabe en las dos cajas?' },
  },
  'ship-from-above': {
    generate: shipFromAboveQuiz,
    guide: { title: 'La nave desde arriba', goal: 'Imaginar cómo se ve una cosa desde otro sitio.', how: 'Mirad juntos un vaso desde arriba. ¿Qué forma tiene?' },
  },
  'comet-maze': {
    generate: cometMazeQuiz,
    guide: { title: 'El laberinto del cometa', goal: 'Seguir un camino con la vista y cumplir una regla.', how: 'Empieza por el cometa y vuelve con el dedo hasta el cohete.' },
  },
  'space-review': {
    generate: spaceReviewQuiz,
    guide: { title: 'Repaso del espacio', goal: 'Repasar tres pruebas de este mundo.', how: 'Ya conoces estas pruebas. Míralas despacio, una a una.' },
  },
};
