/** Pruebas de los caballeros sobre partes de un redondo o de una tela (`docs/MUNDO-8.md`). */

import { fair, fairParts, HALF, QUARTER, SQUARE_CUTS, sum, THIRD, WHOLE, type SquareCut } from '../../../challenges/fractions';
import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import { toOptions, type AgeBand, type Question, type Visual } from '../../types';
import { readingQuestion, type Reading } from '../../words';
import { equal, gapped, operation, pickOne, pieces, round } from './choice';
import type { Cloth, Round } from './kinds';

const FOOD: readonly Round[] = ['tarta', 'queso', 'empanada'];
const whole = (look: Round): Visual => round(look, [WHOLE]);

const PART_WORDS: readonly Reading[] = [
  { text: 'mitad', picture: pieces('tarta', [HALF]) },
  { text: 'entero', picture: whole('queso') },
  { text: 'cuarto', picture: pieces('tarta', [QUARTER]) },
];
const PART_SENTENCES: readonly Reading[] = [
  { text: 'la mitad de la tarta', picture: pieces('tarta', [HALF]) },
  { text: 'un tercio de la tarta', picture: pieces('tarta', [THIRD]) },
  { text: 'un cuarto de la tarta', picture: pieces('tarta', [QUARTER]) },
  { text: 'la tarta entera', picture: whole('tarta') },
];

/** Entero o partido; la mitad; y qué trozo falta: mitad, tercio o cuarto. */
export function halfOrWholeQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    const [a, b] = rng.shuffle(FOOD) as [Round, Round];
    if (band === 'small') {
      const cut = rng.next() < 0.5;
      const draw = (look: Round, isCut: boolean): Visual => (isCut ? { type: 'caballeros-round', look, cut: [HALF, HALF], from: 0, apart: true } : whole(look));
      return pickOne('half-or-whole', rng, draw(a, cut), cut, [!cut], (x) => draw(b, x));
    }
    if (band === 'medium') {
      if (i === 2) return readingQuestion('half-or-whole', band, rng, { letters: 'lower', list: PART_WORDS, target: rng.pick(PART_WORDS.slice(0, 2)) });
      return pickOne('half-or-whole', rng, gapped('muestra', [HALF, HALF], [1], rng.pick([0, 3, 6, 9])), HALF, [WHOLE, QUARTER], (n) => (n === WHOLE ? whole(a) : pieces(a, [n])));
    }
    if (i === 2) return readingQuestion('half-or-whole', band, rng, { letters: 'lower', list: PART_SENTENCES });
    const n = rng.pick([HALF, THIRD, QUARTER]);
    return pickOne('half-or-whole', rng, gapped(a, fair(WHOLE / n), [0], rng.pick([0, 3, 6])), n, [HALF, THIRD, QUARTER].filter((k) => k !== n), (k) => pieces(a, [k]));
  });
}

/** Cortes de `n` trozos que no son iguales. */
const UNEVEN: Readonly<Record<2 | 3 | 4, readonly (readonly number[])[]>> = { 2: [[9, 3], [10, 2], [8, 4]], 3: [[6, 3, 3], [8, 2, 2], [6, 4, 2]], 4: [[6, 2, 2, 2], [4, 2, 4, 2], [5, 3, 2, 2]] };

/** ¿Son iguales los trozos?; la bien partida; y el corte para 3 o para 4. */
export function fairShareQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    const look = rng.pick(FOOD);
    if (band === 'small') {
      const same = rng.next() < 0.5;
      return pickOne('fair-share', rng, round(look, same ? fair(2) : rng.pick(UNEVEN[2]), rng.pick([0, 3])), same, [!same], equal);
    }
    if (i === 2) return operation('fair-share', band, rng, 'div', 'manzana', (o) => o.b > 2 && o.b < 5);
    const guests: Visual = { type: 'caballeros-guests', n: band === 'medium' ? rng.pick([2, 3]) : rng.pick([3, 4]) };
    const { n } = guests as { n: 2 | 3 | 4 };
    const wrong = band === 'medium' ? [rng.pick(UNEVEN[n]), fair(n === 2 ? 3 : 2)] : [rng.pick(UNEVEN[n]), fair(7 - n)];
    return pickOne('fair-share', rng, guests, fair(n), wrong, (cut) => round(look, cut));
  });
}

/** El trozo que completa la vidriera: la mitad, un cuarto o dos trozos juntos. */
export function otherHalfQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => {
    const from = rng.pick([0, 3, 6, 9]);
    const hole = band === 'small' ? HALF : band === 'medium' ? QUARTER : rng.pick([6, 7, 9]);
    const window: Visual = gapped('vidriera', [hole, WHOLE - hole], [0], from);
    const draw = (sizes: readonly number[]): Visual => pieces('vidriera', sizes, from);
    if (band === 'small') return pickOne('other-half', rng, window, [HALF], [rng.pick([[2], [QUARTER]])], draw);
    if (band === 'medium') return pickOne('other-half', rng, window, [QUARTER], [[HALF], rng.pick([[1], [5]])], draw);
    const pairs = [[HALF, QUARTER], [THIRD, QUARTER], [THIRD, 2], [HALF, 1], [HALF, THIRD], [QUARTER, 2], [5, 1]];
    const right = rng.pick(pairs.filter((p) => sum(p) === hole));
    return pickOne('other-half', rng, window, right, rng.shuffle(pairs.filter((p) => sum(p) !== hole)).slice(0, 2), draw);
  });
}

const COLORS: readonly Cloth[] = ['rojo', 'azul', 'verde', 'amarillo'];
const square = (cut: SquareCut, painted: number, color: Cloth): Visual => ({ type: 'caballeros-square', cut, painted, color });
const COLOR_WORDS: readonly Reading[] = COLORS.map((color) => ({ text: color, picture: { type: 'caballeros-cloth', color } }));
const PAINT_SENTENCES: readonly Reading[] = [
  { text: 'la mitad es azul', picture: square('mitad-diagonal', 1, 'azul') },
  { text: 'la mitad es roja', picture: square('mitad-diagonal', 1, 'rojo') },
  { text: 'un cuarto es azul', picture: square('cuarto-cruz', 1, 'azul') },
  { text: 'un cuarto es rojo', picture: square('cuarto-cruz', 1, 'rojo') },
  { text: 'toda es azul', picture: square('entero', 1, 'azul') },
];
/** Estandartes de la mesa redonda. */
export const BANNERS = 12;

/** El mismo estandarte; el mismo, girado; y el que tiene la misma parte pintada. */
export function bannerMatchQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'big') {
      if (i === 2) return readingQuestion('banner-match', band, rng, { letters: 'lower', list: PAINT_SENTENCES });
      const color = rng.pick(COLORS);
      const ways = (n: number): SquareCut[] => SQUARE_CUTS.filter((c) => fairParts(c) === n);
      const parts = rng.pick([2, 3, 4]);
      const [model, same] = rng.shuffle(ways(parts)) as [SquareCut, SquareCut];
      const wrong = [2, 3, 4].filter((n) => n !== parts).map((n) => rng.pick(ways(n)));
      return pickOne('banner-match', rng, square(model, 1, color), same, wrong, (c) => square(c, 1, color));
    }
    if (band === 'medium' && i === 2) return readingQuestion('banner-match', band, rng, { letters: 'lower', list: COLOR_WORDS });
    const [right, x, y] = rng.shuffle(Array.from({ length: BANNERS }, (_, n) => n)) as [number, number, number];
    const angle = band === 'medium' ? rng.pick([90, 180, 270]) : 0;
    const draw = (n: number, a = angle): Visual => ({ type: 'caballeros-banner', n, angle: a });
    return pickOne('banner-match', rng, draw(right, 0), right, band === 'small' ? [x] : [x, y], (n) => draw(n));
  });
}

/** El trozo grande o el pequeño; la mitad o el cuarto; y ponerlos en orden. */
export function biggerPieceQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => {
    const look = rng.pick(FOOD);
    if (band === 'big') {
      const down = rng.next() < 0.5;
      const shown = rng.shuffle([HALF, THIRD, QUARTER]);
      const order = [...shown].sort((a, b) => (down ? b - a : a - b));
      return {
        kind: 'bigger-piece',
        prompt: { layout: 'picture', items: [{ type: 'caballeros-stairs', order: down ? 'baja' : 'sube' }] },
        options: toOptions(shown.map((n) => pieces(look, [n]))),
        answer: { form: 'multi', targets: order.map((n) => shown.indexOf(n)), ordered: true },
        // La vista pone unos trozos sobre otros.
        hint: 'count-up',
      };
    }
    const most = rng.next() < 0.5;
    const [big, little] = band === 'small' ? rng.pick([[9, 2], [8, 2], [9, 3]] as const) : ([HALF, QUARTER] as const);
    return pickOne('bigger-piece', rng, { type: 'caballeros-bars', ask: most ? 'mayor' : 'menor' }, most ? big : little, [most ? little : big], (n) => pieces(look, [n]));
  });
}

/** Los trozos que hacen un entero: dos mitades, cuatro cuartos o una mitad y dos cuartos. */
export function buildWholeQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => {
    const look = rng.pick<Round>([...FOOD, 'vidriera']);
    const empty = gapped(look, [WHOLE], [0]);
    const draw = (sizes: readonly number[]): Visual => ({ type: 'caballeros-pieces', look, sizes: [...sizes], from: 0, loose: true });
    const quarters = (n: number): number[] => Array<number>(n).fill(QUARTER);
    if (band === 'small') return pickOne('build-whole', rng, empty, [HALF, HALF], [rng.pick([[HALF], [HALF, QUARTER], [QUARTER, QUARTER]])], draw);
    if (band === 'medium') return pickOne('build-whole', rng, empty, quarters(4), [quarters(2), quarters(3)], draw);
    const wrong = rng.shuffle([[HALF, QUARTER], [HALF, HALF, QUARTER], [HALF, THIRD], quarters(3)]).slice(0, 2);
    return pickOne('build-whole', rng, empty, [HALF, QUARTER, QUARTER], wrong, draw);
  });
}

