/** Altas del mundo 9 (pruebas): el generador de cada tipo y su texto para el adulto. */

import type { Rng } from '../../rng';
import { reviewQuestion } from '../../skills';
import type { AgeBand, Question } from '../../types';
import type { QuizEntry } from '../entry';
import { lightDarkQuiz, mixColorsQuiz, patternTilesQuiz, shadowArtistQuiz } from './colors';
import type { QUIZ_KINDS } from './kinds';
import { artMirrorQuiz, blueprintQuiz, halfFaceQuiz, nearFarQuiz, spotDifferenceQuiz, topViewQuiz, whoSeesQuiz } from './looking';

const POOL = [mixColorsQuiz, lightDarkQuiz, artMirrorQuiz, nearFarQuiz, topViewQuiz, shadowArtistQuiz, halfFaceQuiz, patternTilesQuiz, blueprintQuiz, whoSeesQuiz, spotDifferenceQuiz] as const;
/** Las que llevan una cuenta o algo que leer en cada franja: el repaso acaba con una. */
const SKILLED = {
  small: POOL,
  medium: [mixColorsQuiz, artMirrorQuiz, halfFaceQuiz, blueprintQuiz],
  big: [mixColorsQuiz, artMirrorQuiz, nearFarQuiz, topViewQuiz, halfFaceQuiz, patternTilesQuiz, blueprintQuiz, whoSeesQuiz, spotDifferenceQuiz],
} as const;

/** Una pregunta de tres pruebas anteriores, cada una con su tipo; desde los 5 años, la última es de cuentas o de lectura. */
function workshopReviewQuiz(band: AgeBand, rng: Rng): Question[] {
  const last = rng.pick<(typeof POOL)[number]>(SKILLED[band]);
  const first = rng.shuffle(POOL.filter((q) => q !== last)).slice(0, 2);
  return [...first, last].flatMap((make, i) => reviewQuestion(make(band, rng), i === 2));
}

export const QUIZZES: Readonly<Record<(typeof QUIZ_KINDS)[number], QuizEntry>> = {
  'mix-colors': {
    generate: mixColorsQuiz,
    guide: { title: 'Mezcla los colores', goal: 'Saber qué color sale al mezclar dos pinturas.', how: 'Recuerda los botes del taller. ¿Qué pasaba al juntar esos colores?' },
  },
  'light-dark': {
    generate: lightDarkQuiz,
    guide: { title: 'Claro y oscuro', goal: 'Distinguir y ordenar tonos de un mismo color.', how: 'Mira el dibujo de arriba: dice si empieza la tela clara o la oscura.' },
  },
  'art-mirror': {
    generate: artMirrorQuiz,
    guide: { title: 'El reflejo', goal: 'Encontrar la mitad que falta, como en un espejo.', how: 'Lo que está junto al espejo sigue junto al espejo. ¿Cuál es su reflejo?' },
  },
  'near-far': {
    generate: nearFarQuiz,
    guide: { title: 'Cerca y lejos', goal: 'Ver que lo cercano se dibuja grande y lo lejano, pequeño.', how: 'Son igual de grandes, pero unos están más lejos. ¿A cuál llegarías antes?' },
  },
  'top-view': {
    generate: topViewQuiz,
    guide: { title: 'Desde la torre', goal: 'Imaginar cómo se ve una cosa desde arriba.', how: 'Mira un vaso desde arriba: se ve un círculo. ¿Y esto?' },
  },
  'shadow-artist': {
    generate: shadowArtistQuiz,
    guide: { title: 'La sombra del modelo', goal: 'Saber que la sombra cae al otro lado de la luz.', how: 'Busca la luz. La sombra siempre se aleja de ella.' },
  },
  'half-face': {
    generate: halfFaceQuiz,
    guide: { title: 'El retrato', goal: 'Fijarse en las partes y los gestos de una cara.', how: 'Mira despacio: la gorra, la barba, la boca. ¿Cuál encaja?' },
  },
  'pattern-tiles': {
    generate: patternTilesQuiz,
    guide: { title: 'La trama', goal: 'Seguir un dibujo que se repite o que gira.', how: 'Di en voz alta los azulejos, uno a uno. ¿Cuál toca ahora?' },
  },
  blueprint: {
    generate: blueprintQuiz,
    guide: { title: 'El plano', goal: 'Reconocer una pieza o una máquina en su plano.', how: 'El plano es un dibujo de la cosa. Compara una parte cada vez.' },
  },
  'who-sees': {
    generate: whoSeesQuiz,
    guide: { title: '¿Quién lo ve así?', goal: 'Ponerse en el lugar de otro para imaginar qué ve.', how: 'Ponte donde está el que mira. ¿Qué lado tiene delante?' },
  },
  'spot-difference': {
    generate: spotDifferenceQuiz,
    guide: { title: 'Encuentra el cambio', goal: 'Comparar dos cuadros y ver qué ha cambiado.', how: 'Mira una cosa en el primer cuadro y búscala en el segundo.' },
  },
  'workshop-review': {
    generate: workshopReviewQuiz,
    guide: { title: 'Repaso del taller', goal: 'Repasar tres pruebas de este mundo.', how: 'Ya conoces estas pruebas. Míralas despacio, una a una.' },
  },
};
