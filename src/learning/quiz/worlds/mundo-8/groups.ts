/** Pruebas de los caballeros sobre grupos, sitios y telas dobladas (`docs/MUNDO-8.md`). */

import { HALF } from '../../../challenges/fractions';
import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import { toOptions, type AgeBand, type Question, type Visual } from '../../types';
import { equal, gapped, howMany, operation, pickOne, things, without } from './choice';
import type { Fold, Shape, Thing } from './kinds';

const COUNTED: readonly Thing[] = ['manzana', 'farol', 'jarra', 'yelmo'];

/** La mitad de un grupo: repartir dos, la mitad de 4, 6 u 8, y hasta 20. */
export function halfGroupQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    const thing = rng.pick(COUNTED);
    if (band === 'small') return pickOne('half-group', rng, { type: 'caballeros-deal', thing, total: 2, plates: 2 }, 1, [2], (n) => ({ type: 'caballeros-plate', thing, n }));
    if (i === 2) return operation('half-group', band, rng, 'div', 'manzana', (o) => o.b === 2);
    const half = band === 'medium' ? rng.int(2, 4) : rng.int(4, 10);
    const model: Visual = { type: 'caballeros-ratio', ratio: 'mitad', thing, n: half * 2 };
    if (band === 'medium') return pickOne('half-group', rng, model, half, rng.shuffle(without(half, 1, 5)).slice(0, 2), (n) => things(thing, n));
    return howMany('half-group', rng, model, half, [half * 2, half + rng.pick([-1, 1])]);
  });
}

/** El doble: la pareja, hasta 10 y hasta 20. */
export function doubleItQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    const [thing, other] = rng.shuffle(COUNTED) as [Thing, Thing];
    if (band === 'small') return pickOne('double-it', rng, { type: 'caballeros-pair', thing }, thing, [other], (t) => things(t, 1));
    if (i === 2) return operation('double-it', band, rng, 'mul', 'farol', (o) => (band === 'medium' ? o.a === 2 : o.b === 2));
    const n = band === 'medium' ? rng.int(2, 5) : rng.int(5, 10);
    const model: Visual = { type: 'caballeros-ratio', ratio: 'doble', thing, n };
    if (band === 'medium') return pickOne('double-it', rng, model, n * 2, [n, n * 2 + (n > 3 ? -1 : 1)], (k) => things(thing, k));
    return howMany('double-it', rng, model, n * 2, [n + 2, n * 2 + rng.pick([-2, 2])]);
  });
}

/** Cuántas anillas; el poste con la mitad rojas; y tres lanzamientos iguales. */
export function ringScoreQuiz(band: AgeBand, rng: Rng): Question[] {
  const post = (red: number, blue: number): ('roja' | 'azul')[] => rng.shuffle([...Array<'roja'>(red).fill('roja'), ...Array<'azul'>(blue).fill('azul')]);
  return distinctQuestions((i) => {
    if (band === 'small') {
      const n = rng.int(1, 3);
      const red = rng.int(0, n);
      return pickOne('ring-score', rng, { type: 'caballeros-posts', posts: [post(red, n - red)] }, n, [rng.pick(without(n, 1, 3))], (value) => ({ type: 'dots', value }));
    }
    if (i === 2) return operation('ring-score', band, rng, 'mul', 'anilla', (o) => o.a <= 5);
    if (band === 'medium') {
      const half = rng.pick([1, 2, 3]);
      const wrong = half === 1 ? [post(2, 1), post(1, 3)] : [post(half + 1, half - 1), post(half - 1, half + 1)];
      return pickOne('ring-score', rng, gapped('muestra', [HALF, HALF], [1]), post(half, half), wrong, (rings) => ({ type: 'caballeros-posts', posts: [rings] }));
    }
    const each = rng.int(2, 6);
    const rings = Array<'roja'>(each).fill('roja');
    return howMany('ring-score', rng, { type: 'caballeros-posts', posts: [rings, rings, rings] }, each * 3, [each * 3 - each, each * 3 + rng.pick([-1, 1])]);
  });
}

/** El sitio vacío, el de enfrente y los de cuatro que se sientan a la misma distancia. */
export function roundSeatsQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => {
    const seats = band === 'small' ? 6 : band === 'medium' ? rng.pick([6, 8]) : rng.pick([8, 12]);
    const fox = rng.int(0, seats - 1);
    const at = (d: number): number => (fox + d) % seats;
    const right = band === 'small' ? [rng.pick(without(fox, 0, seats - 1))] : band === 'medium' ? [at(seats / 2)] : [1, 2, 3].map((k) => at((k * seats) / 4));
    const all = Array.from({ length: seats }, (_, n) => n).filter((n) => n !== fox);
    const options = toOptions(all.map((n): Visual => ({ type: 'caballeros-seat', n }))).map((o) => ({ ...o, place: 'scene' as const }));
    const ids = right.map((n) => all.indexOf(n));
    return {
      kind: 'round-seats',
      prompt: {
        layout: 'round-seats',
        items: [],
        scene: { kind: 'round-seats', seats, fox, taken: band === 'small' ? all.filter((n) => n !== right[0]) : [], ...(band !== 'small' && { gap: band === 'medium' ? seats / 2 : seats / 4 }) },
      },
      options,
      answer: band === 'big' ? { form: 'multi', targets: ids, ordered: false } : { form: 'choice', correct: ids },
      // La vista cruza la mesa desde el sitio de Rufo.
      hint: band === 'small' ? 'dim-wrong' : 'count-up',
    };
  });
}

/** Telas que doblan bien, o no, por su línea. */
export const SYMMETRIC: readonly (readonly [Shape, Fold, boolean])[] = [
  ['gallardete', 'vertical', true], ['corazon', 'vertical', true], ['cruz', 'vertical', true], ['redondo', 'vertical', true], ['cuadrado', 'diagonal', true], ['pico', 'vertical', true],
  ['bota', 'vertical', false], ['banderin', 'vertical', false], ['torcido', 'vertical', false], ['corazon', 'horizontal', false], ['pico', 'horizontal', false],
];
/** Cómo queda cada tela al doblarla una o dos veces. */
export const FOLDED: readonly (readonly [Shape, Fold, Shape])[] = [
  ['cuadrado', 'vertical', 'tira'], ['cuadrado', 'diagonal', 'triangulo'], ['apaisado', 'vertical', 'cuadrado-pequeno'], ['redondo', 'vertical', 'medio-redondo'], ['pico', 'vertical', 'medio-pico'],
];
export const FOLDED_TWICE: readonly (readonly [Shape, Fold, Shape])[] = [
  ['cuadrado', 'cruz', 'cuadrado-pequeno'], ['redondo', 'cruz', 'cuarto-redondo'], ['apaisado', 'cruz', 'apaisado-pequeno'],
];
/** Lo que se ofrece al doblar dos veces: lo que sale si solo se dobla una, y otra tela pequeña. */
const ONCE: Partial<Record<Shape, readonly Shape[]>> = { cuadrado: ['tira', 'triangulo-pequeno'], redondo: ['medio-redondo', 'cuadrado-pequeno'], apaisado: ['cuadrado-pequeno', 'triangulo-pequeno'] };

/** Si las dos partes coinciden al doblar, y qué forma queda. */
export function foldItQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => {
    const draw = (shape: Shape): Visual => ({ type: 'caballeros-fold', shape });
    if (band === 'small') {
      const same = rng.next() < 0.5;
      const [shape, fold] = rng.pick(SYMMETRIC.filter(([, , ok]) => ok === same));
      return pickOne('fold-it', rng, { type: 'caballeros-fold', shape, fold }, same, [!same], equal);
    }
    const [shape, fold, right] = rng.pick(band === 'medium' ? FOLDED : FOLDED_TWICE);
    const wrong = band === 'big' ? ONCE[shape]! : rng.shuffle(FOLDED.map(([, , s]) => s).filter((s) => s !== right)).slice(0, 2);
    return pickOne('fold-it', rng, { type: 'caballeros-fold', shape, fold }, right, wrong, draw);
  });
}
