/** Altas del mundo 8 (pruebas): el generador de cada tipo y su texto para el adulto. */

import type { Rng } from '../../rng';
import { reviewQuestion } from '../../skills';
import type { AgeBand, Question } from '../../types';
import type { QuizEntry } from '../entry';
import { doubleItQuiz, foldItQuiz, halfGroupQuiz, ringScoreQuiz, roundSeatsQuiz } from './groups';
import type { QUIZ_KINDS } from './kinds';
import { bannerMatchQuiz, biggerPieceQuiz, buildWholeQuiz, fairShareQuiz, halfOrWholeQuiz, otherHalfQuiz } from './parts';

const POOL = [halfOrWholeQuiz, fairShareQuiz, otherHalfQuiz, halfGroupQuiz, bannerMatchQuiz, doubleItQuiz, biggerPieceQuiz, roundSeatsQuiz, foldItQuiz, ringScoreQuiz, buildWholeQuiz] as const;
/** Las que llevan una cuenta o algo que leer desde los 5 años: el repaso acaba con una. */
const SKILLED = [halfOrWholeQuiz, fairShareQuiz, halfGroupQuiz, bannerMatchQuiz, doubleItQuiz, ringScoreQuiz] as const;

/** Una pregunta de tres pruebas anteriores, cada una con su tipo; desde los 5 años, la última es de cuentas o de lectura. */
function knightsReviewQuiz(band: AgeBand, rng: Rng): Question[] {
  const last = rng.pick(band === 'small' ? POOL : SKILLED);
  const first = rng.shuffle(POOL.filter((q) => q !== last)).slice(0, 2);
  return [...first, last].flatMap((make, i) => reviewQuestion(make(band, rng), i === 2));
}

export const QUIZZES: Readonly<Record<(typeof QUIZ_KINDS)[number], QuizEntry>> = {
  'half-or-whole': {
    generate: halfOrWholeQuiz,
    guide: { title: 'Entero o partido', goal: 'Distinguir lo entero de lo partido, y reconocer la mitad, el tercio y el cuarto.', how: 'Mira bien el dibujo de arriba. ¿Está entero o le falta un trozo?' },
  },
  'fair-share': {
    generate: fairShareQuiz,
    guide: { title: 'Partes iguales', goal: 'Ver cuándo todos los trozos son iguales.', how: 'Imagina que te toca un trozo. ¿Todos reciben lo mismo?' },
  },
  'other-half': {
    generate: otherHalfQuiz,
    guide: { title: 'La mitad que falta', goal: 'Completar un redondo con el trozo justo.', how: 'Mira el hueco de la vidriera. ¿Qué trozo lo llena del todo?' },
  },
  'half-group': {
    generate: halfGroupQuiz,
    guide: { title: 'La mitad del grupo', goal: 'Hacer dos grupos iguales con varias cosas.', how: 'Reparte una para ti y otra para mí, hasta que no queden.' },
  },
  'banner-match': {
    generate: bannerMatchQuiz,
    guide: { title: 'El estandarte igual', goal: 'Reconocer un dibujo aunque esté girado o partido de otra forma.', how: 'Fíjate en el dibujo y en los colores. ¿Cuál es el mismo?' },
  },
  'double-it': {
    generate: doubleItQuiz,
    guide: { title: 'El doble', goal: 'Añadir otros tantos: el doble de un grupo.', how: 'Cuenta las que hay y ponle a cada una su pareja.' },
  },
  'bigger-piece': {
    generate: biggerPieceQuiz,
    guide: { title: '¿Qué trozo es mayor?', goal: 'Comparar la mitad, el tercio y el cuarto.', how: 'Si cortas más trozos, cada uno es más pequeño. ¿Cuál es el que pide la barra roja?' },
  },
  'round-seats': {
    generate: roundSeatsQuiz,
    guide: { title: 'Los sitios de la mesa', goal: 'Encontrar sitios alrededor de un círculo.', how: 'Busca a Rufo en la mesa y cruza con el dedo hasta el otro lado.' },
  },
  'fold-it': {
    generate: foldItQuiz,
    guide: { title: 'Dobla la tela', goal: 'Imaginar cómo queda una tela al doblarla por la línea.', how: 'Prueba con un papel: dóblalo por la línea y mira qué queda.' },
  },
  'ring-score': {
    generate: ringScoreQuiz,
    guide: { title: 'Las anillas', goal: 'Contar anillas y ver cuándo la mitad son rojas.', how: 'Cuenta las anillas del poste de abajo arriba.' },
  },
  'build-whole': {
    generate: buildWholeQuiz,
    guide: { title: 'Haz un entero', goal: 'Juntar trozos hasta tener uno entero.', how: 'Junta los trozos con la imaginación. ¿Cierran el redondo?' },
  },
  'knights-review': {
    generate: knightsReviewQuiz,
    guide: { title: 'Repaso del torneo', goal: 'Repasar tres pruebas de este mundo.', how: 'Ya conoces estas pruebas. Míralas despacio, una a una.' },
  },
};
