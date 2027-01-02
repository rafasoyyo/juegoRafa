/**
 * Pruebas de los niveles 7 a 11 de los árabes: los azulejos, el tablero, los faroles dobles, el cuento del zoco y
 * hacer un número (`docs/MUNDO-7.md`). En dos de ellas se toca dentro del dibujo.
 */

import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question, Visual } from '../../types';
import { readingQuestion, type Reading } from '../../words';
import { choice, digit, dots, howMany, ints, one, pickOne, sumOf } from './choice';
import type { Square, Thing, TileLook } from './kinds';

const LOOKS: readonly TileLook[] = [0, 1, 2, 3];
const tile = (look: TileLook): Visual => ({ type: 'arabes-tile', look });
const picture = (text: string, thing: Thing): Reading => ({ text, picture: one(thing) });
const GARDEN_WORDS: readonly Reading[] = [picture('noria', 'noria'), picture('fuente', 'surtidor'), picture('palma', 'palmera'), picture('horno', 'horno')];
const BIG_GARDEN_WORDS: readonly Reading[] = [...GARDEN_WORDS, picture('estrella', 'estrella8'), picture('farol', 'farol'), picture('caballo', 'caballo')];
/** Tramas de dos azulejos (0 y 1) con los que se ven y el que sigue. */
const WEAVES: readonly (readonly number[])[] = [[0, 1], [0, 0, 1], [0, 1, 1], [0, 0, 1, 1]];

/** El azulejo de otro color, el que sigue la trama y la pieza girada que cierra la estrella. */
export function missingTileQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (i === 2 && band !== 'small') return readingQuestion('missing-tile', band, rng, { letters: 'upper', list: band === 'big' ? BIG_GARDEN_WORDS : GARDEN_WORDS });
    if (band === 'small') {
      const [most, odd] = rng.shuffle(LOOKS);
      const n = 4 + i;
      const at = rng.int(0, n - 1);
      const tiles = ints(0, n - 1).map((k) => (k === at ? odd! : most!));
      return choice('missing-tile', { type: 'arabes-tiles', tiles, tap: true }, tiles.map(tile), at, 'misfit', 'scene');
    }
    if (band === 'medium') {
      const [a, b, c] = rng.shuffle(LOOKS);
      const weave = rng.pick(WEAVES);
      const row = ints(0, Math.max(6, 2 * weave.length + 1) - 1).map((k) => (weave[k % weave.length] ? b! : a!));
      const right = row[row.length - 1]!;
      return pickOne('missing-tile', rng, { type: 'arabes-tiles', tiles: row }, right, [right === a ? b! : a!, c!], tile);
    }
    const at = rng.int(0, 7);
    const color = (at % 2) as Square;
    const right = { at, color };
    // La misma pieza girada un cuarto de vuelta (media vuelta casi no se nota), y la bien girada del otro color.
    const turned = { at: (at + rng.pick([2, 6])) % 8, color };
    return pickOne('missing-tile', rng, { type: 'arabes-star-gap', at }, right, [turned, { at, color: (1 - color) as Square }], (p) => ({ type: 'arabes-piece', ...p }));
  });
}

/** Casillas de la fila del tablero. */
export const BOARD = 8;
export const landing = (start: number, moves: readonly number[]): number => start + sumOf(moves);

/** La casilla del color que toca, y dónde acaba el caballo: se toca en el tablero. */
export function chessPathQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => {
    if (band === 'small') {
      const first = rng.int(0, 1);
      const hole = rng.int(1, 4);
      const cells = ints(0, 5).map((k): Square | null => (k === hole ? null : (((k + first) % 2) as Square)));
      const right = ((hole + first) % 2) as Square;
      return pickOne('chess-path', rng, { type: 'arabes-strip', cells }, right, [(1 - right) as Square], (color) => ({ type: 'arabes-square', color }));
    }
    const [go, back] = band === 'medium' ? [rng.int(2, 3), 0] : [rng.int(3, 5), rng.int(1, 2)];
    const start = rng.int(0, BOARD - 1 - go);
    const moves = back ? [go, -back] : [go];
    const cells = ints(0, BOARD - 1).map((at): Visual => ({ type: 'arabes-cell', at }));
    return choice('chess-path', { type: 'arabes-path', start, moves, digits: band === 'big' }, cells, landing(start, moves), 'hop', 'scene');
  });
}

/** El farol igual, el doble y la mitad. El error que se ofrece es contar un solo farol. */
export function doubleLampQuiz(band: AgeBand, rng: Rng): Question[] {
  const half = rng.int(0, 1);
  return distinctQuestions((i) => {
    if (band === 'small') {
      const n = rng.int(1, 4);
      const lamp = (k: number): Visual => ({ type: 'arabes-lamps', lamps: [k], digits: false });
      return pickOne('double-lamp', rng, { type: 'arabes-lamps', lamps: [n, null], digits: false }, n, [rng.pick(ints(1, 4, n))], lamp);
    }
    if (band === 'medium') {
      const n = rng.int(2, 5);
      return howMany('double-lamp', rng, { type: 'arabes-lamps', lamps: [n, n], digits: false }, n * 2, dots, { errors: [n], max: 11 });
    }
    const n = rng.int(4, 10);
    // Dos de las tres son del mismo sentido, y siempre salen los dos.
    if (i % 2 === half) return howMany('double-lamp', rng, { type: 'arabes-lamps', lamps: [n, n], digits: true }, n * 2, digit, { errors: [n, n * 2 - 2] });
    return howMany('double-lamp', rng, { type: 'arabes-lamps', lamps: [n * 2, null, null], digits: true, split: true }, n, digit, { errors: [n * 2, n + 2] });
  });
}

type Dir = 'come' | 'go';

/** ¿Vienen o se van? El dibujo que cuenta la suma y la operación que cuenta el dibujo. */
export function marketStoryQuiz(band: AgeBand, rng: Rng): Question[] {
  const first = rng.int(0, 1);
  return distinctQuestions((i) => {
    const comes = i % 2 === first;
    const [dir, other]: [Dir, Dir] = comes ? ['come', 'go'] : ['go', 'come'];
    if (band === 'small') {
      // Con dos respuestas, la tercera pregunta cambia de dibujo: naranjas en vez de camellos.
      const n = rng.int(2, 3);
      const model: Visual = i === 2 ? { type: 'arabes-oranges', a: n, b: 1, dir } : { type: 'arabes-market', dir };
      return pickOne('market-story', rng, model, dir, [other], (d) => ({ type: 'arabes-tent', dir: d }));
    }
    if (band === 'medium') {
      const a = rng.int(2, 5);
      const b = rng.pick(ints(1, 3, a));
      type Story = readonly [number, number, Dir];
      const near: Story = rng.int(0, 1) ? [a + 1, b, 'come'] : [a, b + 1, 'come'];
      return pickOne<Story>('market-story', rng, { type: 'arabes-join', a, b }, [a, b, 'come'], [[a, b, 'go'], near], ([x, y, d]) => ({ type: 'arabes-oranges', a: x, b: y, dir: d }));
    }
    const a = rng.int(5, 9);
    const b = rng.int(2, 4);
    type Signs = readonly ['add' | 'sub', number];
    const [op, opposite]: ['add' | 'sub', 'add' | 'sub'] = comes ? ['add', 'sub'] : ['sub', 'add'];
    return pickOne<Signs>('market-story', rng, { type: 'arabes-oranges', a, b, dir }, [op, a], [[opposite, a], [op, a + rng.pick([-1, 1])]], ([o, x]) => ({ type: 'arabes-signs', op: o, a: x, b }));
  });
}

/** `total` en `n` grupos de tamaño parecido, sin ceros. */
function split(rng: Rng, total: number, n: number, max = 9): number[] {
  for (;;) {
    const parts = Array.from({ length: n - 1 }, () => rng.int(1, Math.min(max, total - n + 1)));
    const last = total - sumOf(parts);
    if (last >= 1 && last <= max) return [...parts, last].sort((a, b) => b - a);
  }
}

/** Qué grupos forman el número: dos o, desde los 7, tres. */
export function makeNumberQuiz(band: AgeBand, rng: Rng): Question[] {
  const digits = band === 'big';
  const groups = (parts: number[]): Visual => ({ type: 'arabes-groups', parts, digits });
  return distinctQuestions((i) => {
    if (band === 'small') {
      // Tres de dos maneras: dos y uno, o uno, uno y uno.
      const right = i === 1 ? [1, 1, 1] : [2, 1];
      const wrong = i === 0 ? [1, 1] : i === 2 ? [2, 2] : rng.pick([[1, 1], [2, 2]]);
      return pickOne('make-number', rng, { type: 'arabes-make', n: 3, digits }, right, [wrong], groups);
    }
    const n = band === 'medium' ? rng.int(5, 10) : rng.int(10, 20);
    const many = band === 'medium' ? 2 : 3;
    const off = rng.shuffle([-1, 1]);
    return pickOne('make-number', rng, { type: 'arabes-make', n, digits }, split(rng, n, many), off.map((d) => split(rng, n + d, many)), groups);
  });
}
