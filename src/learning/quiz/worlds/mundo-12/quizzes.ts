/** Altas del mundo 12 (pruebas): el generador de cada tipo y su texto para el adulto. */

import type { Rng } from '../../rng';
import { reviewQuestion } from '../../skills';
import type { AgeBand, Question } from '../../types';
import type { QuizEntry } from '../entry';
import { kindChoiceQuiz, realOrPictureQuiz, robotStepsQuiz, sortBoxesQuiz, sureUnsureQuiz } from './decide';
import type { QUIZ_KINDS } from './kinds';
import { findRuleQuiz, fixLabelQuiz, goesWithQuiz, moreExamplesQuiz, oddExampleQuiz, robotGuessQuiz } from './learn';

const POOL = [goesWithQuiz, oddExampleQuiz, robotGuessQuiz, fixLabelQuiz, findRuleQuiz, moreExamplesQuiz, sureUnsureQuiz, robotStepsQuiz, sortBoxesQuiz, realOrPictureQuiz, kindChoiceQuiz] as const;
/** Las que llevan una cuenta o algo que leer en cada franja: el repaso acaba con una. */
const SKILLED: Readonly<Record<AgeBand, readonly (typeof POOL)[number][]>> = {
  small: POOL,
  medium: [goesWithQuiz, oddExampleQuiz, robotGuessQuiz, fixLabelQuiz, sortBoxesQuiz],
  big: [goesWithQuiz, oddExampleQuiz, robotGuessQuiz, fixLabelQuiz, robotStepsQuiz, kindChoiceQuiz],
};

/** Una pregunta de tres pruebas anteriores, cada una con su tipo; desde los 5 años, la última es de cuentas o de lectura. */
function robotReviewQuiz(band: AgeBand, rng: Rng): Question[] {
  const last = rng.pick(SKILLED[band]);
  const first = rng.shuffle(POOL.filter((q) => q !== last)).slice(0, 2);
  return [...first, last].flatMap((make, i) => reviewQuestion(make(band, rng), i === 2));
}

export const QUIZZES: Readonly<Record<(typeof QUIZ_KINDS)[number], QuizEntry>> = {
  'goes-with': {
    generate: goesWithQuiz,
    guide: { title: '¿Con quién va?', goal: 'Ver qué tienen en común los ejemplos y buscar otro igual en eso.', how: 'Nombrad los ejemplos en voz alta. ¿En qué se parecen todos?' },
  },
  'odd-example': {
    generate: oddExampleQuiz,
    guide: { title: 'El que no va', goal: 'Encontrar el ejemplo que no cumple lo que cumplen los demás.', how: 'Mira qué tienen casi todos. ¿Cuál no lo tiene?' },
  },
  'robot-guess': {
    generate: robotGuessQuiz,
    guide: { title: 'La respuesta del robot', goal: 'Predecir qué responderá alguien que solo ha visto unos ejemplos.', how: 'Busca el ejemplo que más se parece al nuevo. ¿Dónde lo puso el robot?' },
  },
  'fix-label': {
    generate: fixLabelQuiz,
    guide: { title: 'Corrige la etiqueta', goal: 'Comprobar si cada etiqueta dice lo que es.', how: 'Ve de una en una: ¿lo de abajo dice lo mismo que el dibujo?' },
  },
  'find-rule': {
    generate: findRuleQuiz,
    guide: { title: '¿Cuál es la regla?', goal: 'Poner nombre a lo que tienen en común varias cosas.', how: 'Pregúntale: ¿son del mismo color, de la misma forma o del mismo tamaño?' },
  },
  'more-examples': {
    generate: moreExamplesQuiz,
    guide: { title: '¿Qué ejemplo le falta?', goal: 'Elegir el ejemplo que más ayuda a distinguir dos cosas.', how: '¿En qué se confunde el robot? Busca el dibujo que se lo aclara.' },
  },
  'sure-unsure': {
    generate: sureUnsureQuiz,
    guide: { title: '¿Está seguro?', goal: 'Ver que se acierta más con lo que se parece a lo ya visto.', how: 'Compara lo nuevo con lo que ya conoce. ¿Se parece mucho o nada?' },
  },
  'robot-steps': {
    generate: robotStepsQuiz,
    guide: { title: 'Los pasos del robot', goal: 'Dar instrucciones en orden, sin que falte ni sobre ninguna.', how: 'Cuenta la historia en voz alta. ¿Qué hay que hacer antes?' },
  },
  'sort-boxes': {
    generate: sortBoxesQuiz,
    guide: { title: 'Dos cajas', goal: 'Clasificar por lo que se ve, y pensar qué va en las dos cajas a la vez.', how: 'Mira el dibujo de cada caja. ¿Cuál tiene algo de la tarjeta?' },
  },
  'real-or-picture': {
    generate: realOrPictureQuiz,
    guide: { title: 'De verdad o dibujado', goal: 'Distinguir una cosa de su foto y de su dibujo.', how: 'Pregúntale: ¿esto se puede tocar, o es una imagen?' },
  },
  'kind-choice': {
    generate: kindChoiceQuiz,
    guide: { title: '¿Lo decide el robot?', goal: 'Saber qué puede hacer una máquina y cuándo preguntar a un adulto.', how: '¿Quién lo haría mejor? Lo que es de casa, pregúntalo siempre antes.' },
  },
  'robot-review': {
    generate: robotReviewQuiz,
    guide: { title: 'Repaso del viaje', goal: 'Repasar tres pruebas de este mundo.', how: 'Ya conoces estas pruebas. Míralas despacio, una a una.' },
  },
};
