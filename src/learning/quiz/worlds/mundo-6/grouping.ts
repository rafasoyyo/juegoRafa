/**
 * Pruebas de los niveles 1 a 6 de Roma: filas iguales, parejas, manos, cajas, decenas y cuántos grupos
 * (`docs/MUNDO-6.md`). Cada una enseña lo del reto de su nivel; la tercera pregunta puede ser una cuenta o una palabra.
 */

import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question, Visual } from '../../types';
import { readingQuestion, type Reading } from '../../words';
import { choice, dots, howMany, one, pickOne, sum, sumChoice } from './choice';
import type { Thing } from './kinds';

const without = (n: number, from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((v) => v !== n);
const ranks = (...rows: number[]): Visual => ({ type: 'roma-ranks', rows });

/** La fila que tiene lo mismo, cuántos faltan en la fila y qué grupo iguala las tres filas. */
export function equalRowsQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'small') {
      const n = rng.int(1, 4);
      return pickOne('equal-rows', rng, ranks(n), n, [rng.pick(without(n, 1, 4))], (k) => ranks(k));
    }
    if (band === 'medium') {
      const missing = rng.int(1, 3);
      const full = rng.int(missing + 1, 6);
      return pickOne('equal-rows', rng, { type: 'roma-ranks', rows: [full, full - missing], gaps: true }, missing, without(missing, 1, 3), (k) => ranks(k));
    }
    if (i === 2) {
      const full = rng.int(6, 12);
      return sumChoice('equal-rows', rng, sum({ op: 'sub', a: full, b: full - rng.int(2, 5) }, band, 'soldado'));
    }
    const full = rng.int(4, 6);
    const [a, b] = rng.pick([[0, 2], [1, 1], [1, 2], [2, 1], [1, 3], [2, 2]] as const);
    const missing = a + b;
    const wrong = rng.shuffle(without(missing, 1, 5)).sort((x, y) => Math.abs(x - missing) - Math.abs(y - missing)).slice(0, 2);
    return pickOne('equal-rows', rng, ranks(full, full - a, full - b), missing, wrong, (k) => ranks(k));
  });
}

/** Cuántas sandalias hay en unas parejas. El error que se ofrece es contar parejas. */
export function countPairsQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'small') {
      const n = rng.int(2, 4);
      return pickOne('count-pairs', rng, { type: 'roma-groups', thing: 'sandalia', groups: Math.floor(n / 2), size: 2, loose: n % 2 }, n, [rng.pick(without(n, 1, 5))], dots);
    }
    if (band === 'medium' && i === 2) {
      // Dos, tres o cuatro parejas: 2 + 2, 2 + 2 + 2…
      const pairs = rng.int(2, 4);
      const o = sum({ op: 'add', a: (pairs - 1) * 2, b: 2 }, band, 'sandalia');
      return sumChoice('count-pairs', rng, o, { type: 'roma-sum', look: 'twos', sum: o });
    }
    const pairs = band === 'medium' ? rng.int(2, 5) : rng.int(5, 10);
    return howMany('count-pairs', rng, { type: 'roma-groups', thing: 'sandalia', groups: pairs, size: 2, loose: 0 }, pairs * 2, [pairs, pairs * 2 + rng.pick([-2, 2])]);
  });
}

/** Cada mano vale cinco. */
export function fivesQuiz(band: AgeBand, rng: Rng): Question[] {
  const hands = (n: number, loose = 0): Visual => ({ type: 'roma-hands', hands: n, loose });
  return distinctQuestions((i) => {
    if (band === 'small') {
      // Una mano, con puntos o con granadas.
      const draw = (k: number): Visual => (i === 1 ? { type: 'roma-things', thing: 'granada', n: k } : dots(k));
      return pickOne('fives', rng, hands(1), 5, [rng.int(1, 3)], draw);
    }
    if (band === 'medium') {
      if (i === 2) {
        const o = sum({ op: 'add', a: 5, b: rng.int(1, 5) }, band, 'mano');
        return sumChoice('fives', rng, o, { type: 'roma-sum', look: 'hand', sum: o });
      }
      // Dos manos son diez, y diez son dos manos.
      return i === 0 ? howMany('fives', rng, hands(2), 10, [rng.pick([2, 5]), rng.pick([9, 11, 12])]) : pickOne('fives', rng, { type: 'digit', value: 10 }, 2, [1, 3], (k) => hands(k));
    }
    const n = rng.int(3, 6);
    return howMany('fives', rng, hands(n), n * 5, [n * 5 - 5, n * 5 + 5, n]);
  });
}

const BOX_WORDS: readonly Reading[] = (['cubo', 'mano', 'pino', 'barco', 'oca'] as const).map((w) => ({ text: w, picture: one(w) }));
const BIG_BOX_WORDS: readonly Reading[] = (['granada', 'sandalia', 'cubo', 'soldado', 'columna'] as const).map((w) => ({ text: w, picture: one(w) }));
const DEAL: readonly Thing[] = ['granada', 'anfora', 'sandalia'];

/** La caja igual, y repartir a partes iguales. */
export function sameBoxesQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    const thing = rng.pick(DEAL);
    if (band === 'small') {
      const n = rng.int(1, 4);
      return pickOne('same-boxes', rng, { type: 'roma-crates', thing, counts: [n] }, n, [rng.pick(without(n, 1, 4))], (k) => ({ type: 'roma-crates', thing, counts: [k] }));
    }
    if (i === 2) return readingQuestion('same-boxes', band, rng, { letters: 'upper', list: band === 'big' ? BIG_BOX_WORDS : BOX_WORDS });
    if (band === 'medium') {
      const wrong = rng.shuffle([[4, 2], [5, 1], [2, 4], [1, 5]]).slice(0, 2);
      return pickOne('same-boxes', rng, { type: 'roma-deal', thing, total: 6, boxes: 2 }, [3, 3], wrong, (counts) => ({ type: 'roma-crates', thing, counts }));
    }
    const boxes = rng.pick([3, 4]);
    return howMany('same-boxes', rng, { type: 'roma-deal', thing, total: 12, boxes }, 12 / boxes, [boxes, rng.pick([2, 5, 6])]);
  });
}

/** Un grupo y sueltas; desde los 5 años, decenas. Los errores: contar la caja como una, o leer al revés. */
export function tensOnesQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'small') {
      const size = rng.int(2, 4);
      return pickOne('tens-ones', rng, { type: 'roma-groups', thing: 'granada', groups: 1, size, loose: 1 }, size + 1, [rng.pick([size, size - 1])], dots);
    }
    if (band === 'medium') {
      const loose = rng.int(1, 5);
      return howMany('tens-ones', rng, { type: 'roma-groups', thing: 'granada', groups: 1, size: 10, loose }, 10 + loose, [1 + loose, 10 + loose + rng.pick(loose === 1 ? [1] : [-1, 1])]);
    }
    if (i === 2) return sumChoice('tens-ones', rng, sum({ op: 'add', a: 10, b: rng.int(1, 9) }, band, 'granada'));
    const tens = rng.int(2, 5);
    const loose = rng.pick(without(tens, 1, 9));
    return howMany('tens-ones', rng, { type: 'roma-groups', thing: 'granada', groups: tens, size: 10, loose }, tens * 10 + loose, [loose * 10 + tens, rng.pick([tens + loose, tens * 10 + loose + 10])]);
  });
}

/** Cuántas cestas, y cuántos grupos caben. */
export function howManyGroupsQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'small') {
      const n = rng.int(2, 3);
      return pickOne('how-many-groups', rng, { type: 'roma-baskets', n, each: rng.int(1, 3) }, n, [5 - n], dots);
    }
    if (i === 2) {
      const a = band === 'medium' ? rng.int(4, 9) : rng.int(8, 20);
      const o = { op: 'sub', a, b: rng.int(2, band === 'medium' ? 3 : 5) } as const;
      return sumChoice('how-many-groups', rng, sum(o, band, band === 'medium' ? 'granada' : 'anfora'));
    }
    const size = band === 'medium' ? 3 : rng.int(2, 5);
    const groups = band === 'medium' ? rng.int(2, 3) : rng.int(3, Math.min(6, Math.floor(20 / size)));
    return howMany('how-many-groups', rng, { type: 'roma-ring', thing: band === 'medium' ? 'granada' : 'anfora', n: groups * size, size }, groups, band === 'medium' ? [groups - 1, groups + 1] : [groups - 1, groups + 1, size]);
  });
}
