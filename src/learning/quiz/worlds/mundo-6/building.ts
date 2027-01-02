/**
 * Pruebas de los niveles 7 a 11 de Roma: arcos, mosaico, el que sobra, los signos I, V y X, y las jarras
 * (`docs/MUNDO-6.md`).
 */

import { ROMAN_VALUE, type RomanSign } from '../../../challenges/road-slabs';
import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import { toOptions, type AgeBand, type Question, type Visual } from '../../types';
import { readingQuestion, wordVisual, type Reading } from '../../words';
import { choice, howMany, one, pickOne, sum, sumChoice } from './choice';
import type { Thing, Tile } from './kinds';

const words = (...list: Thing[]): readonly Reading[] => list.map((w) => ({ text: w === 'jabali' ? 'jabalí' : w, picture: one(w) }));

/** Una serie de arcos con el último por poner: alto y bajo, de 2 en 2 piedras o de 5 en 5. */
export function archPatternQuiz(band: AgeBand, rng: Rng): Question[] {
  const stones = band === 'big' ? 5 : 2;
  const label = band === 'big' || undefined;
  const arch = (courses: number): Visual => ({ type: 'roma-arch', courses, stones, ...(label && { label }) });
  const row = (shown: number[], options: Visual[], answer: number): Question => ({
    kind: 'arch-pattern',
    prompt: { layout: 'row', items: shown.map(arch), holeIndex: shown.length - 1 },
    options: toOptions(options),
    answer: { form: 'choice', correct: [answer] },
    hint: 'dim-wrong',
  });
  return distinctQuestions(() => {
    if (band === 'small') {
      const [a, b] = rng.pick([[3, 1], [1, 3], [4, 1], [1, 4], [4, 2], [2, 4]] as const);
      const shown = rng.shuffle([a, b]);
      // El hueco, al final de una fila de cinco o de cuatro.
      const serie = [a, b, a, b, a].slice(0, rng.pick([4, 5]));
      return row(serie, shown.map(arch), shown.indexOf(serie.at(-1)!));
    }
    const first = rng.int(1, 3);
    const right = first + 3;
    const shown = rng.shuffle([right, right - 1, right < 6 || band === 'big' ? right + 1 : right - 2]);
    const serie = [first, first + 1, first + 2, right];
    return row(serie, shown.map((k): Visual => (band === 'big' ? { type: 'digit', value: k * 5 } : arch(k))), shown.indexOf(right));
  });
}

const MOSAIC_WORDS = words('oca', 'casa', 'pino', 'perro', 'mano');
const BIG_MOSAIC_WORDS = words('jabali', 'soldado', 'sandalia', 'columna', 'perro');

/** Cuántas piezas: las azules, las de dos filas iguales o las de un rectángulo. */
export function mosaicCountQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'small') {
      const n = rng.int(1, 3);
      const cells = new Set(rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, n));
      const rows = [0, 1, 2].map((r) => [0, 1, 2].map((c): Tile => (cells.has(r * 3 + c) ? 'azul' : 'ocre')));
      return pickOne('mosaic-count', rng, { type: 'roma-mosaic', rows }, n, [rng.pick([1, 2, 3].filter((k) => k !== n))], (k) => ({ type: 'roma-mosaic', rows: [Array<Tile>(k).fill('azul')] }));
    }
    if (i === 2) return readingQuestion('mosaic-count', band, rng, { letters: 'upper', list: band === 'big' ? BIG_MOSAIC_WORDS : MOSAIC_WORDS });
    const r = band === 'medium' ? 2 : rng.int(3, 5);
    const c = band === 'medium' ? rng.int(2, 5) : rng.int(4, 6);
    const colors: readonly Tile[] = ['rojo', 'azul', 'ocre'];
    const rows = Array.from({ length: r }, (_, k) => Array<Tile>(c).fill(colors[k % 3]!));
    return howMany('mosaic-count', rng, { type: 'roma-mosaic', rows }, r * c, band === 'medium' ? [c, r * c + rng.pick([-1, 1])] : [r * c - c, r * c + c, r + c]);
  });
}

const ANIMALS: readonly Thing[] = ['oca', 'buey', 'jabali', 'perro'];

/** El que se queda sin pareja, si sobra uno y cuántos sobran. */
export function leftoverQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'small') {
      const [a, b, alone] = rng.shuffle(ANIMALS) as [Thing, Thing, Thing];
      return pickOne('leftover', rng, { type: 'roma-parade', things: rng.shuffle([a, a, b, b, alone]) }, alone, [rng.pick([a, b])], one);
    }
    if (i === 2) {
      // Los que van en grupos iguales se marchan; sobran menos de un grupo.
      const size = band === 'medium' ? rng.int(2, 3) : rng.int(3, 5);
      const gone = size * rng.int(1, Math.floor(((band === 'medium' ? 10 : 20) - size + 1) / size));
      const o = { op: 'sub', a: gone + rng.int(1, size - 1), b: gone } as const;
      return sumChoice('leftover', rng, sum(o, band, band === 'medium' ? 'soldado' : 'anfora'));
    }
    if (band === 'medium') {
      const n = rng.int(4, 9);
      const shown = rng.shuffle([0, 1]);
      return choice('leftover', { type: 'roma-ranks', rows: [n] }, shown.map((loose) => ({ type: 'roma-groups', thing: 'soldado', groups: Math.floor(n / 2), size: 2, loose })), shown.indexOf(n % 2));
    }
    const n = rng.int(7, 14);
    return howMany('leftover', rng, { type: 'roma-ring', thing: 'anfora', n, size: 3 }, n % 3, [0, 1, 2]);
  });
}

/** `n` con los signos de mayor a menor, sin restar (4 es IIII). */
export function signsOf(n: number): RomanSign[] {
  const out: RomanSign[] = [];
  for (const s of ['X', 'V', 'I'] as const) for (; n >= ROMAN_VALUE[s]; n -= ROMAN_VALUE[s]) out.push(s);
  return out;
}

/** Una o muchas, un grupo de cinco y sueltas, y leer I, V y X con su cantidad debajo. */
export function romanSignsQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'small') {
      const [a, b] = rng.shuffle<Thing>(['anfora', 'granada', 'sandalia', 'cubo']) as [Thing, Thing];
      const many = rng.int(5, 6);
      const n = rng.pick([1, many]);
      return pickOne('roman-signs', rng, { type: 'roma-things', thing: a, n }, n === 1 ? 1 : 5, [n === 1 ? 5 : 1], (k) => ({ type: 'roma-things', thing: b, n: k }));
    }
    if (band === 'medium') {
      const loose = rng.int(0, 2);
      return pickOne('roman-signs', rng, { type: 'roma-groups', thing: 'granada', groups: 1, size: 5, loose }, loose, [0, 1, 2].filter((k) => k !== loose), (k) => ({ type: 'roma-hands', hands: 1, loose: k }));
    }
    if (i === 2) {
      const [a, b] = rng.pick([[10, 5], [5, 1], [10, 1], [5, 5], [10, 2], [5, 2], [10, 10], [10, 6]] as const);
      const o = sum({ op: 'add', a, b }, band, 'granada');
      return sumChoice('roman-signs', rng, o, { type: 'roma-sum', look: 'signs', sum: o });
    }
    const n = rng.pick([6, 7, 8, 11, 12, 13, 15, 16, 17, 20]);
    const signs = signsOf(n);
    return howMany('roman-signs', rng, { type: 'roma-signs', signs }, n, [signs.length, n + rng.pick([-5, 5])]);
  });
}

const JAR_WORDS: readonly Reading[] = [{ text: 'jarra', picture: { type: 'roma-jar', level: 4 } }, ...words('cubo', 'barco', 'templo', 'casa')];
const LEVEL = { LLENA: 4, VACÍA: 0 } as const;

/** Jarras iguales, cuántas se llenan y cuántos cubos hacen falta. */
export function waterJarsQuiz(band: AgeBand, rng: Rng): Question[] {
  const jar = (level: number): Visual => ({ type: 'roma-jar', level });
  return distinctQuestions((i) => {
    if (band === 'small') {
      const level = rng.int(1, 4);
      // La otra, con una diferencia que se ve de lejos.
      return pickOne('water-jars', rng, { type: 'roma-jar-pair', level }, level, [rng.pick([1, 2, 3, 4].filter((k) => Math.abs(k - level) >= 2))], jar);
    }
    if (band === 'medium') {
      if (i === 2) return readingQuestion('water-jars', band, rng, { letters: 'upper', list: JAR_WORDS });
      const jars = rng.int(2, 4);
      return howMany('water-jars', rng, { type: 'roma-pour', per: 2, buckets: jars * 2 }, jars, [jars * 2, jars + rng.pick([-1, 1])]);
    }
    if (i === 2) {
      const text = rng.pick(['LLENA', 'VACÍA'] as const);
      const shown = rng.shuffle([0, 2, 4]);
      return choice('water-jars', wordVisual({ text, picture: jar(LEVEL[text]) }, 'upper'), shown.map(jar), shown.indexOf(LEVEL[text]), 'reveal');
    }
    const per = rng.int(2, 5);
    return howMany('water-jars', rng, { type: 'roma-pour', per, jars: 4 }, per * 4, [per + 4, per * 4 + rng.pick([-per, per])]);
  });
}
