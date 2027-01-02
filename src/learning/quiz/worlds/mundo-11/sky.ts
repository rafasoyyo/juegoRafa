/**
 * Pruebas del cielo y de la estación: los planetas en fila, los alienígenas, las constelaciones, las cajas y las cosas
 * vistas desde arriba (`docs/MUNDO-11.md`).
 */

import { LIGHTS } from '../../../challenges/ship-lights';
import { alienLineup, cluesFor, type Clue } from '../../../challenges/shuttle';
import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question, Visual } from '../../types';
import { wordVisual, type Reading } from '../../words';
import { choice, ints, ordered, pickOne, sumQuestion } from './choice';
import { MARKS } from './flight';
import type { Obj, PieceColor, PieceShape, PlanetColor, Spot } from './kinds';

const spots = (n: number): Visual[] => ints(0, n - 1).map((at): Visual => ({ type: 'universo-spot', at }));
const COLORS: readonly PlanetColor[] = ['rojo', 'azul', 'violeta', 'dorado'];
interface Planet {
  size: number;
  color: PlanetColor;
  rings: number;
}
const planet = (p: Planet): Visual => ({ type: 'universo-planet', ...p });

/** El más grande, tres en orden y el que falta en una fila que crece y gana anillos. */
export function planetRowQuiz(band: AgeBand, rng: Rng): Question[] {
  const smallest = rng.int(0, 2);
  const gaps = rng.shuffle([1, 2, 3]);
  return distinctQuestions((i) => {
    const colors = rng.shuffle(COLORS);
    if (band === 'small') {
      const sizes = rng.pick([[1, 2, 4], [1, 3, 4], [1, 2, 3]] as const);
      const size = i === smallest ? 'pequeno' : 'grande';
      const all = sizes.map((s, k): Planet => ({ size: s, color: colors[k]!, rings: 0 }));
      const right = size === 'grande' ? all[2]! : all[0]!;
      return pickOne('planet-row', rng, { type: 'universo-wanted', size }, right, all.filter((p) => p !== right), planet);
    }
    if (band === 'medium') {
      if (i === 2) {
        const total = rng.int(4, 9);
        const a = rng.int(1, total - 1);
        return sumQuestion('planet-row', rng, 'medium', { op: 'add', a, b: total - a }, { type: 'universo-thing', thing: 'luna' });
      }
      const sizes = rng.pick([[1, 2, 3], [1, 2, 4], [1, 3, 4], [2, 3, 4]] as const);
      // El último, con anillo a veces: lo que cuenta es el tamaño.
      const trio = sizes.map((s, k) => planet({ size: s, color: colors[k]!, rings: i === 1 && k === 0 ? 1 : 0 }));
      return ordered('planet-row', rng, { type: 'universo-row', items: [null, null, null], grows: true }, trio);
    }
    if (i === 2) {
      const [a, b] = rng.pick([[3, 4], [4, 3], [2, 5], [5, 3], [3, 3], [4, 4], [2, 4], [4, 5]] as const);
      return sumQuestion('planet-row', rng, 'big', { op: 'mul', a, b }, { type: 'universo-thing', thing: 'luna' });
    }
    const color = colors[0]!;
    // La segunda fila mengua.
    const at = (k: number): Planet => (i === 0 ? { size: k + 1, color, rings: k + 1 } : { size: 4 - k, color, rings: k });
    const gap = gaps[i]!;
    const right = at(gap);
    const wrong: Planet[] = [{ ...right, rings: right.rings + (right.rings > 1 ? -1 : 1) }, { ...right, size: right.size > 2 ? right.size - 2 : right.size + 2 }];
    return pickOne('planet-row', rng, { type: 'universo-row', items: ints(0, 3).map((k) => (k === gap ? null : planet(at(k)))) }, right, wrong, planet);
  });
}

const EYES = { 1: 'un ojo', 2: 'dos ojos', 3: 'tres ojos' } as const;
/** La pista en una frase de cinco palabras como mucho. */
export function sayClue(c: Clue): string {
  const no = c.not ? 'no ' : '';
  if (c.trait === 'color') return `${no}es ${c.value}`;
  if (c.trait === 'eyes') return `${no}tiene ${EYES[c.value]}`;
  return `${no}tiene ${c.trait === 'antennae' ? 'antenas' : c.value}`;
}
const reading = (text: string, clue: Clue): Reading => ({ text, picture: { type: 'universo-clue', clue } });
/** La pista en una palabra: un color, la piel o las antenas. */
export const clueWord = (c: Clue): string => (c.trait === 'antennae' ? 'antenas' : String(c.value));

/** El alienígena que cumple las pistas, dibujadas o escritas. */
export function whoIsAlienQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    const reads = i === 2 && band !== 'small';
    let clues = cluesFor(band, rng);
    // La palabra suelta no puede ser un número de ojos.
    while (reads && band === 'medium' && clues[0]!.trait === 'eyes') clues = cluesFor(band, rng);
    const { options, correct } = alienLineup(rng, clues, 2);
    const aliens = options.map((alien): Visual => ({ type: 'universo-alien', alien }));
    if (!reads) return choice('who-is-alien', { type: 'universo-clues', clues }, aliens, correct, 'rhythm');
    const words = band === 'big' ? clues.map((c) => wordVisual(reading(sayClue(c), c), 'lower')) : [wordVisual(reading(clueWord(clues[0]!), clues[0]!), 'lower')];
    return choice('who-is-alien', { type: 'universo-clues', clues: band === 'big' ? [] : clues.slice(1), words }, aliens, correct, 'reveal');
  });
}

const FIGURES: readonly (readonly Spot[])[] = [
  [[0, 2], [1, 0], [2, 1], [3, 3]],
  [[0, 0], [1, 2], [2, 1], [3, 2]],
  [[0, 3], [0, 1], [2, 0], [3, 2]],
  [[0, 1], [1, 3], [3, 3], [2, 1]],
  [[1, 0], [0, 2], [2, 3], [3, 1]],
  [[0, 3], [1, 1], [3, 0], [3, 2]],
];
const sameSpot = (a: Spot, b: Spot): boolean => a[0] === b[0] && a[1] === b[1];

/** La constelación igual, la estrella que falta en la copia y la casilla de una fila y una columna. */
export function copyConstellationQuiz(band: AgeBand, rng: Rng): Question[] {
  const figures = rng.shuffle(FIGURES);
  return distinctQuestions((i) => {
    if (band === 'small') {
      const draw = (k: number): Visual => ({ type: 'universo-figure', stars: [...figures[k]!] });
      return pickOne('copy-constellation', rng, draw(i), i, [(i + 3) % 6, (i + 4) % 6], draw, 'rhythm');
    }
    if (band === 'medium') {
      const stars = [...figures[i]!];
      const missing = rng.int(0, 3);
      const right = stars[missing]!;
      // Huecos cercanos al bueno, para que haya que mirar bien, pero no pegados: se tocan con el dedo.
      const near = rng.shuffle(allSpots()).filter((s) => !stars.some((o) => sameSpot(o, s)) && dist(s, right) > 1).sort((a, b) => dist(a, right) - dist(b, right));
      const first = near[0]!;
      const holes = rng.shuffle([right, first, near.find((s) => dist(s, first) > 1)!]);
      return choice('copy-constellation', { type: 'universo-copy', stars, missing, holes }, spots(3), holes.findIndex((h) => sameSpot(h, right)), 'rhythm', 'scene');
    }
    const at: Spot = [rng.int(0, 3), rng.int(0, 3)];
    // Otra fila y otra columna, a dos pasos o más.
    const away = (n: number): number => rng.pick(ints(0, 3).filter((k) => Math.abs(k - n) > 1));
    const [col, line] = [away(at[0]), away(at[1])];
    const holes = rng.shuffle<Spot>([at, [col, at[1]], [at[0], line], [col, line]]);
    return choice('copy-constellation', { type: 'universo-cross', cols: rng.shuffle(MARKS), rows: rng.shuffle(LIGHTS), at, holes }, spots(4), holes.indexOf(at), 'rhythm', 'scene');
  });
}
const allSpots = (): Spot[] => ints(0, 15).map((k): Spot => [k % 4, Math.floor(k / 4)]);
const dist = (a: Spot, b: Spot): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

export const PIECE_COLORS: readonly PieceColor[] = ['roja', 'azul', 'verde'];
export const PIECE_SHAPES: readonly PieceShape[] = ['redonda', 'cuadrada', 'triangular'];

/** La caja del color, la de la forma y el sitio de dos cajas que se cruzan. */
export function sortOneBoxQuiz(band: AgeBand, rng: Rng): Question[] {
  const colors = rng.shuffle(PIECE_COLORS);
  const shapes = rng.shuffle(PIECE_SHAPES);
  const places = rng.shuffle([0, 1, 2]);
  return distinctQuestions((i) => {
    const piece = { shape: shapes[i]!, color: colors[i]! };
    const model: Visual = { type: 'universo-piece', ...piece };
    if (band === 'small') return pickOne('sort-one-box', rng, model, piece.color, [colors[(i + 1) % 3]!], (color) => ({ type: 'universo-box', color }));
    if (band === 'medium') return pickOne('sort-one-box', rng, model, piece.shape, PIECE_SHAPES.filter((s) => s !== piece.shape), (shape) => ({ type: 'universo-box', shape }));
    if (i === 2) {
      const [a, b] = rng.pick([[12, 3], [12, 4], [10, 2], [15, 3], [20, 4], [16, 4], [15, 5], [20, 5], [8, 2]] as const);
      return sumQuestion('sort-one-box', rng, 'big', { op: 'div', a, b }, { type: 'universo-thing', thing: 'pieza' });
    }
    // Solo por el color, en las dos o solo por la forma.
    const place = i === 0 ? 1 : places[1] === 1 ? places[0]! : places[1]!;
    const color = place === 2 ? colors[(i + 1) % 3]! : piece.color;
    const shape = place === 0 ? shapes[(i + 1) % 3]! : piece.shape;
    return choice('sort-one-box', { type: 'universo-venn', color, shape, piece }, spots(3), place, 'rhythm', 'scene');
  });
}

export const SHADOWS: readonly Obj[] = ['cohete', 'satelite', 'modulo', 'telescopio', 'radar', 'patrulla', 'nave'];
export const TOPS: readonly Obj[] = ['deposito', 'caja', 'satelite', 'cohete', 'lanzadera'];

/** Lo que se ve desde arriba (qué columnas hay en cada fila) y desde delante (la altura de cada columna). */
export const fromAbove = (c: readonly (readonly number[])[]): string => c.map((r) => r.map((h) => (h > 0 ? 1 : 0)).join('')).join(';');
export const fromFront = (c: readonly (readonly number[])[]): number[] => c[0]!.map((_, x) => Math.max(...c.map((r) => r[x]!)));

/** Montón de módulos de dos filas por tres columnas, sin huecos entre columnas. */
function pile(rng: Rng): number[][] {
  for (;;) {
    const cubes = [0, 1].map(() => [0, 1, 2].map(() => rng.pick([0, 1, 1, 2])));
    const sum = cubes.flat().reduce((a, b) => a + b, 0);
    if (fromFront(cubes).every((h) => h > 0) && sum >= 4 && sum <= 7 && cubes[1]!.some((h) => h > 0)) return cubes;
  }
}

/** La sombra, cómo se ve desde arriba y qué módulos son, vistos desde arriba y desde delante. */
export function shipFromAboveQuiz(band: AgeBand, rng: Rng): Question[] {
  const list = rng.shuffle(band === 'small' ? SHADOWS : TOPS);
  return distinctQuestions((i) => {
    if (band !== 'big') {
      const right = list[i]!;
      const wrong = rng.shuffle(list.filter((o) => o !== right)).slice(0, 2);
      if (band === 'small') return pickOne('ship-from-above', rng, { type: 'universo-obj', obj: right }, right, wrong, (obj) => ({ type: 'universo-shadow', obj }));
      return pickOne('ship-from-above', rng, { type: 'universo-obj', obj: right, from: 'arriba' }, right, wrong, (obj) => ({ type: 'universo-top', obj }));
    }
    for (;;) {
      const right = pile(rng);
      const others = ints(1, 200).map(() => pile(rng));
      const top = (c: number[][]): boolean => fromAbove(c) === fromAbove(right);
      const front = (c: number[][]): boolean => fromFront(c).join() === fromFront(right).join();
      // Uno se confunde desde arriba y otro, desde delante.
      const a = others.find((c) => top(c) && !front(c));
      const b = others.find((c) => front(c) && !top(c));
      if (!a || !b) continue;
      return pickOne('ship-from-above', rng, { type: 'universo-plan', cubes: right }, right, [a, b], (cubes) => ({ type: 'universo-cubes', cubes }), 'rhythm');
    }
  });
}
