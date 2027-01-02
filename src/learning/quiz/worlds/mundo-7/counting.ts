/**
 * Pruebas de los niveles 1 a 6 de los árabes: uno más, la balanza, pagar, los camellos que se van, las cestas que se
 * juntan y los dátiles tapados (`docs/MUNDO-7.md`). Sumar y restar son siempre cosas que llegan o se van.
 */

import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question, Visual } from '../../types';
import { readingQuestion, type Reading } from '../../words';
import { coins, digit, dots, howMany, ints, one, pickOne, sumQuestion } from './choice';
import type { Thing } from './kinds';

/** Uno más; desde los 5, también uno menos, y desde los 7, diez más o diez menos. El error que se ofrece es no mover nada. */
export function oneMoreQuiz(band: AgeBand, rng: Rng): Question[] {
  // En las tres preguntas salen los dos sentidos.
  const first = rng.pick([1, -1]);
  return distinctQuestions((i) => {
    const sign = i % 2 ? -first : first;
    if (band === 'small') {
      const n = rng.int(1, 4);
      return howMany('one-more', rng, { type: 'arabes-change', n, by: 1 }, n + 1, dots, { errors: [n], max: 6, count: 2, hint: 'count-on' });
    }
    if (band === 'medium') {
      const n = sign > 0 ? rng.int(3, 9) : rng.int(4, 10);
      return howMany('one-more', rng, { type: 'arabes-change', n, by: sign }, n + sign, dots, { errors: [n, n - sign], max: 11, hint: 'count-on' });
    }
    const units = rng.int(1, 9);
    const n = (sign > 0 ? rng.int(1, 3) : rng.int(2, 4)) * 10 + units;
    return howMany('one-more', rng, { type: 'arabes-change', n, by: 10 * sign }, n + 10 * sign, digit, { errors: [n + sign, n - 10 * sign], hint: 'count-on' });
  });
}

/** La pesa igual, y la que falta. */
export function scaleEqualQuiz(band: AgeBand, rng: Rng): Question[] {
  const digits = band === 'big';
  const weight = (n: number): Visual => ({ type: 'arabes-weight', n, digits });
  return distinctQuestions(() => {
    if (band === 'small') {
      const n = rng.int(1, 4);
      return pickOne('scale-equal', rng, { type: 'arabes-balance', have: 0, full: n, digits }, n, [rng.pick(ints(1, 4, n))], weight);
    }
    const full = band === 'medium' ? rng.int(4, 10) : rng.int(11, 20);
    const have = band === 'medium' ? rng.int(1, full - 2) : rng.int(4, full - 2);
    const missing = full - have;
    // Poner en el plato lo que ya pesa el otro es el error que se ofrece.
    return howMany('scale-equal', rng, { type: 'arabes-balance', have, full, digits }, missing, weight, { errors: band === 'big' && full <= 15 ? [full] : [], max: band === 'medium' ? 10 : 20 });
  });
}

const GOODS: readonly Thing[] = ['naranja', 'jarra', 'cesta', 'farol', 'saco'];
const picture = (text: string, thing: Thing): Reading => ({ text, picture: one(thing) });
const SOUK_WORDS: readonly Reading[] = [picture('cesta', 'cesta'), picture('saco', 'saco'), picture('jarra', 'jarra'), picture('farol', 'farol')];
const BIG_SOUK_WORDS: readonly Reading[] = [...SOUK_WORDS, picture('naranja', 'naranja'), picture('camello', 'camello')];

/** Monedas que pagan `price`, de mayor a menor, partiendo `splits` veces la más grande. */
function pay(price: number, splits: number): number[] {
  const out: number[] = [];
  let left = price;
  for (const v of [5, 2, 1]) while (left >= v) {
    out.push(v);
    left -= v;
  }
  for (let k = 0; k < splits; k++) {
    const at = out.findIndex((v) => v > 1);
    if (at < 0) break;
    out.splice(at, 1, ...(out[at] === 5 ? [2, 2, 1] : [1, 1]));
  }
  return out.sort((a, b) => b - a);
}

/** Qué monedas pagan justo y, desde los 7, qué otras valen lo mismo. */
export function payExactQuiz(band: AgeBand, rng: Rng): Question[] {
  const things = rng.shuffle(GOODS);
  return distinctQuestions((i) => {
    if (i === 2 && band !== 'small') return readingQuestion('pay-exact', band, rng, { letters: 'upper', list: band === 'big' ? BIG_SOUK_WORDS : SOUK_WORDS });
    const thing = things[i % things.length]!;
    if (band === 'small') {
      const price = rng.int(1, 3);
      const ones = (n: number): Visual => coins(Array<number>(n).fill(1));
      return pickOne('pay-exact', rng, { type: 'arabes-price', thing, price }, price, [rng.pick(ints(1, 4, price))], ones);
    }
    const price = band === 'medium' ? rng.int(3, 10) : rng.int(6, 12);
    const shown = pay(price, 0);
    const right = band === 'medium' ? pay(price, rng.int(0, price > 5 ? 1 : 0)) : pay(price, rng.int(1, 2));
    const wrong = rng
      .shuffle(ints(Math.max(1, price - 2), price + 2, price))
      .slice(0, 2)
      .map((v) => pay(v, rng.int(0, band === 'big' ? 1 : 0)));
    const model: Visual = band === 'medium' ? { type: 'arabes-price', thing, price } : coins(shown);
    return pickOne('pay-exact', rng, model, right, wrong, coins);
  });
}

/** Cuántos camellos quedan. El error que se ofrece es contar los que se van. */
export function camelsLeftQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'small') {
      const n = rng.int(2, 4);
      return howMany('camels-left', rng, { type: 'arabes-camels', n, leave: 1 }, n - 1, dots, { errors: [n], max: 4, count: 2, hint: 'count-on' });
    }
    const n = band === 'medium' ? rng.int(5, 10) : rng.int(11, 20);
    const leave = band === 'medium' ? rng.int(2, Math.min(4, n - 2)) : rng.int(3, 9);
    if (i === 2) return sumQuestion('camels-left', rng, band, { op: 'sub', a: n, b: leave }, 'camello');
    return howMany('camels-left', rng, { type: 'arabes-camels', n, leave }, n - leave, band === 'big' ? digit : dots, { errors: [leave], max: band === 'medium' ? 10 : 20, hint: 'count-on' });
  });
}

/** Cuántas naranjas hay en dos cestas. El error que se ofrece es contar solo la más llena. */
export function joinBasketsQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'small') {
      const [a, b] = rng.pick([[1, 1], [2, 1], [1, 2]] as const);
      return howMany('join-baskets', rng, { type: 'arabes-baskets', a, b }, a + b, dots, { errors: [Math.max(a, b)], max: 4, count: 2, hint: 'count-on' });
    }
    const total = band === 'medium' ? rng.int(4, 10) : rng.int(11, 20);
    const a = band === 'medium' ? rng.int(Math.max(1, total - 6), Math.min(6, total - 1)) : rng.int(Math.max(2, total - 10), Math.min(10, total - 2));
    if (i === 2) return sumQuestion('join-baskets', rng, band, { op: 'add', a, b: total - a }, 'naranja');
    return howMany('join-baskets', rng, { type: 'arabes-baskets', a, b: total - a }, total, band === 'big' ? digit : dots, { errors: [Math.max(a, total - a)], max: band === 'medium' ? 10 : 21, hint: 'count-on' });
  });
}

/** Cuántos dátiles hay bajo la tela. El error que se ofrece es contar los que se ven. */
export function hiddenDatesQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => {
    const total = band === 'small' ? rng.int(2, 3) : band === 'medium' ? rng.int(4, 8) : rng.int(9, 15);
    const hidden = band === 'small' ? rng.int(1, total - 1) : rng.int(2, Math.min(total - 2, band === 'medium' ? 4 : 8));
    const digits = band === 'big';
    return howMany('hidden-dates', rng, { type: 'arabes-cover', total, seen: total - hidden, digits }, hidden, digits ? digit : dots, {
      errors: [total - hidden],
      max: band === 'small' ? 3 : 10,
      count: band === 'small' ? 2 : 3,
    });
  });
}
