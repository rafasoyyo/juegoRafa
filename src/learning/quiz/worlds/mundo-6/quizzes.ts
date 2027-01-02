/** Altas del mundo 6 (pruebas): el generador de cada tipo y su texto para el adulto. */

import type { Rng } from '../../rng';
import { reviewQuestion } from '../../skills';
import type { AgeBand, Question } from '../../types';
import type { QuizEntry } from '../entry';
import { archPatternQuiz, leftoverQuiz, mosaicCountQuiz, romanSignsQuiz, waterJarsQuiz } from './building';
import { countPairsQuiz, equalRowsQuiz, fivesQuiz, howManyGroupsQuiz, sameBoxesQuiz, tensOnesQuiz } from './grouping';
import type { QUIZ_KINDS } from './kinds';

const POOL = [equalRowsQuiz, countPairsQuiz, fivesQuiz, sameBoxesQuiz, tensOnesQuiz, howManyGroupsQuiz, archPatternQuiz, mosaicCountQuiz, leftoverQuiz, romanSignsQuiz, waterJarsQuiz] as const;

/** Una pregunta de tres pruebas anteriores, cada una con su tipo; solo la última puede ser de cuentas o de lectura. */
function romanReviewQuiz(band: AgeBand, rng: Rng): Question[] {
  return rng
    .shuffle(POOL)
    .slice(0, 3)
    .flatMap((make, i, chosen) => reviewQuestion(make(band, rng), i === chosen.length - 1));
}

export const QUIZZES: Readonly<Record<(typeof QUIZ_KINDS)[number], QuizEntry>> = {
  'equal-rows': {
    generate: equalRowsQuiz,
    guide: { title: 'Filas iguales', goal: 'Ver cuándo dos grupos tienen lo mismo y cuántos faltan.', how: 'Mira las filas de soldados. ¿Cuáles tienen los mismos?' },
  },
  'count-pairs': {
    generate: countPairsQuiz,
    guide: { title: 'De dos en dos', goal: 'Contar parejas de dos en dos.', how: 'Cada pareja son dos sandalias. ¿Las contamos de dos en dos?' },
  },
  fives: {
    generate: fivesQuiz,
    guide: { title: 'Manos de cinco', goal: 'Contar de cinco en cinco con las manos.', how: 'Una mano tiene cinco dedos. Abre la tuya y cuenta con ella.' },
  },
  'same-boxes': {
    generate: sameBoxesQuiz,
    guide: { title: 'Cajas con lo mismo', goal: 'Repartir para que todas las cajas lleven lo mismo, y leer sus primeras palabras.', how: 'Pon una cosa en cada caja, y luego otra. ¿Cuántas le tocan a cada una?' },
  },
  'tens-ones': {
    generate: tensOnesQuiz,
    guide: { title: 'Decenas y sueltos', goal: 'Contar un grupo entero de una vez y seguir con los sueltos.', how: 'El grupo ya está contado. Sigue desde ahí con los sueltos.' },
  },
  'how-many-groups': {
    generate: howManyGroupsQuiz,
    guide: { title: '¿Cuántos grupos?', goal: 'Contar grupos iguales, no cosas sueltas.', how: 'El marco enseña un grupo. Rodea con el dedo los demás y cuéntalos.' },
  },
  'arch-pattern': {
    generate: archPatternQuiz,
    guide: { title: 'Los arcos que siguen', goal: 'Descubrir cómo sigue una serie.', how: 'Mira los arcos uno a uno. ¿Qué cambia cada vez? ¿Cuál viene ahora?' },
  },
  'mosaic-count': {
    generate: mosaicCountQuiz,
    guide: { title: 'El mosaico', goal: 'Contar por filas iguales, y leer sus primeras palabras.', how: 'Cuenta las piezas de una fila. Las demás filas tienen las mismas.' },
  },
  leftover: {
    generate: leftoverQuiz,
    guide: { title: 'El que sobra', goal: 'Hacer grupos iguales y ver qué queda fuera.', how: 'Ponlos en grupos con el dedo. ¿Se queda alguno solo?' },
  },
  'roman-signs': {
    generate: romanSignsQuiz,
    guide: { title: 'I, V y X', goal: 'Leer los signos de Roma: I vale uno, V cinco y X diez.', how: 'Mira lo que hay debajo de cada signo y ve sumando.' },
  },
  'water-jars': {
    generate: waterJarsQuiz,
    guide: { title: 'Las jarras del agua', goal: 'Usar siempre la misma medida para llenar jarras iguales.', how: 'Mira cuántos cubos lleva una jarra. Las demás llevan los mismos.' },
  },
  'roman-review': {
    generate: romanReviewQuiz,
    guide: { title: 'Repaso de Roma', goal: 'Repasar tres pruebas de este mundo.', how: 'Ya conoces estas pruebas. Míralas despacio, una a una.' },
  },
};
