/** Altas del mundo 10 (pruebas): el generador de cada tipo y su texto para el adulto. */

import type { Rng } from '../../rng';
import { reviewQuestion } from '../../skills';
import type { AgeBand, Question } from '../../types';
import type { QuizEntry } from '../entry';
import type { QUIZ_KINDS } from './kinds';
import { assemblyQuiz, circuitQuiz, gearSizeQuiz, leversQuiz, spinWayQuiz, whatMovesQuiz } from './machines';
import { beforeAfterQuiz, causeEffectQuiz, dayNightQuiz, oclockQuiz, trainTimesQuiz } from './times';

const POOL = [whatMovesQuiz, gearSizeQuiz, dayNightQuiz, oclockQuiz, beforeAfterQuiz, circuitQuiz, spinWayQuiz, assemblyQuiz, causeEffectQuiz, trainTimesQuiz, leversQuiz] as const;
/** Las que llevan una cuenta o algo que leer en cada franja: el repaso acaba con una. */
const SKILLED: Readonly<Record<AgeBand, readonly (typeof POOL)[number][]>> = {
  small: POOL,
  medium: [dayNightQuiz, trainTimesQuiz, leversQuiz],
  big: [gearSizeQuiz, oclockQuiz, assemblyQuiz, causeEffectQuiz, trainTimesQuiz, leversQuiz],
};

/** Una pregunta de tres pruebas anteriores, cada una con su tipo; desde los 5 años, la última es de cuentas o de lectura. */
function clockReviewQuiz(band: AgeBand, rng: Rng): Question[] {
  const last = rng.pick(SKILLED[band]);
  const first = rng.shuffle(POOL.filter((q) => q !== last)).slice(0, 2);
  return [...first, last].flatMap((make, i) => reviewQuestion(make(band, rng), i === 2));
}

export const QUIZZES: Readonly<Record<(typeof QUIZ_KINDS)[number], QuizEntry>> = {
  'what-moves': {
    generate: whatMovesQuiz,
    guide: { title: '¿Qué se mueve?', goal: 'Anticipar qué se mueve con un empujón, y cómo se lo pasan unas cosas a otras.', how: 'Sigue el empujón con el dedo. ¿A quién le llega?' },
  },
  'gear-size': {
    generate: gearSizeQuiz,
    guide: { title: 'La rueda que falta', goal: 'Elegir la rueda por su tamaño y ver que la pequeña da más vueltas.', how: 'Mira el hueco. ¿Qué rueda toca a las dos vecinas sin empujarlas?' },
  },
  'day-night': {
    generate: dayNightQuiz,
    guide: { title: 'De día y de noche', goal: 'Distinguir el día de la noche y ordenar los momentos del día.', how: '¿Qué hacemos al levantarnos? Busca ese dibujo y sigue hasta la hora de dormir.' },
  },
  oclock: {
    generate: oclockQuiz,
    guide: { title: '¿Qué hora es?', goal: 'Leer el reloj: primero en punto y después las medias.', how: 'La aguja corta y roja dice la hora. Cuenta las campanadas y búscala.' },
  },
  'before-after': {
    generate: beforeAfterQuiz,
    guide: { title: 'Antes y después', goal: 'Ordenar lo que pasa primero, después y al final.', how: 'Cuenta la historia en voz alta. ¿Qué tuvo que pasar antes?' },
  },
  circuit: {
    generate: circuitQuiz,
    guide: { title: '¿Se enciende?', goal: 'Ver que la luz necesita un camino sin cortes.', how: 'Ve con el dedo desde la pila. ¿Llegas a la bombilla sin levantarlo?' },
  },
  'spin-way': {
    generate: spinWayQuiz,
    guide: { title: '¿Hacia dónde gira?', goal: 'Descubrir que dos ruedas que se tocan giran al revés.', how: 'Sigue la flecha con el dedo hasta donde se tocan. ¿Hacia dónde empuja a la otra?' },
  },
  assembly: {
    generate: assemblyQuiz,
    guide: { title: 'El juguete a medias', goal: 'Pensar los pasos para montar algo, y en qué orden van.', how: 'Mira qué tiene ya el juguete. ¿Qué pieza le falta o le sobra?' },
  },
  'cause-effect': {
    generate: causeEffectQuiz,
    guide: { title: '¿Por qué ha pasado?', goal: 'Unir lo que pasa con lo que lo ha causado.', how: 'Pregúntale: ¿y por qué ha pasado eso? Busca el dibujo que lo explica.' },
  },
  'train-times': {
    generate: trainTimesQuiz,
    guide: { title: 'El tren que sale antes', goal: 'Comparar horas y contar cuántas faltan.', how: 'Mueve con el dedo la aguja corta, de hora en hora, hasta la del tren.' },
  },
  levers: {
    generate: leversQuiz,
    guide: { title: 'La palanca', goal: 'Ver qué lado pesa más y desde dónde cuesta menos levantar.', how: 'Piensa en un balancín. ¿Dónde te sentarías para subir al otro?' },
  },
  'clock-review': {
    generate: clockReviewQuiz,
    guide: { title: 'Repaso del reloj', goal: 'Repasar tres pruebas de este mundo.', how: 'Ya conoces estas pruebas. Míralas despacio, una a una.' },
  },
};
