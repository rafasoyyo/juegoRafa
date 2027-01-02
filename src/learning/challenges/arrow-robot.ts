/**
 * Reto «El robot de las flechas» (`docs/MUNDO-11.md`, reto A): un robot obedece flechas, casilla a casilla, hasta su
 * batería. Falta una flecha o, desde los 7 años, hay que elegir la tira entera que no pisa un cráter. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand, Dir, GridCell } from '../quiz/types';
import type { Grade } from './grade';

export const DIRS: readonly Dir[] = ['up', 'right', 'down', 'left'];
const STEP: Readonly<Record<Dir, readonly [row: number, col: number]>> = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
export const OPPOSITE: Readonly<Record<Dir, Dir>> = { up: 'down', down: 'up', left: 'right', right: 'left' };

export interface Board {
  rows: number;
  cols: number;
  start: GridCell;
  goal: GridCell;
  craters: GridCell[];
}

export interface ArrowRobotChallenge {
  board: Board;
  /** El programa; `null`, la flecha que falta. Con `options` de tiras enteras, todo falta. */
  strip: (Dir | null)[];
  /** Lo que lleva cada bloque: una flecha o la tira entera. */
  options: Dir[][];
  correct: number;
}

export const sameCell = (a: GridCell, b: GridCell): boolean => a.row === b.row && a.col === b.col;
export const stepFrom = (c: GridCell, d: Dir): GridCell => ({ row: c.row + STEP[d][0], col: c.col + STEP[d][1] });
export const inside = (b: Board, c: GridCell): boolean => c.row >= 0 && c.col >= 0 && c.row < b.rows && c.col < b.cols;

/** Lo que hace el robot: casillas que pisa, y si se para en el borde o en un cráter. */
export interface Run {
  cells: GridCell[];
  end: 'goal' | 'short' | 'edge' | 'crater';
}

/** El robot se para al salirse o al pisar un cráter; llega si acaba en la batería. */
export function runProgram(b: Board, program: readonly Dir[]): Run {
  const cells = [b.start];
  let at = b.start;
  for (const d of program) {
    const next = stepFrom(at, d);
    if (!inside(b, next)) return { cells, end: 'edge' };
    cells.push((at = next));
    if (b.craters.some((c) => sameCell(c, at))) return { cells, end: 'crater' };
  }
  return { cells, end: sameCell(at, b.goal) ? 'goal' : 'short' };
}

/** El programa completo con la opción `option` puesta. */
export const programWith = (c: Pick<ArrowRobotChallenge, 'strip'>, option: readonly Dir[]): Dir[] => (c.strip.length === 0 ? [...option] : c.strip.map((d) => d ?? option[0]!));

/** Paseo de `len` pasos sin volver sobre una casilla pisada. */
function path(rng: Rng, b: Omit<Board, 'goal' | 'craters'>, len: number): { dirs: Dir[]; cells: GridCell[] } {
  for (;;) {
    const cells = [b.start];
    const dirs: Dir[] = [];
    while (dirs.length < len) {
      const at = cells.at(-1)!;
      const ways = DIRS.filter((d) => inside(b as Board, stepFrom(at, d)) && !cells.some((c) => sameCell(c, stepFrom(at, d))));
      if (ways.length === 0) break;
      const d = rng.pick(ways);
      dirs.push(d);
      cells.push(stepFrom(at, d));
    }
    if (dirs.length === len) return { dirs, cells };
  }
}

const randomCell = (rng: Rng, rows: number, cols: number): GridCell => ({ row: rng.int(0, rows - 1), col: rng.int(0, cols - 1) });

function oneArrow(band: 'small' | 'medium', rng: Rng, grade: Grade): ArrowRobotChallenge {
  // Los pequeños, al lado. Los medianos, tiras de 2 o de 3.
  const len = band === 'small' ? 1 : grade === 1 ? 2 : grade === 3 ? 3 : rng.int(2, 3);
  const [rows, cols] = band === 'small' ? [3, 3] : [3, 4];
  const start = band === 'small' ? { row: 1, col: 1 } : randomCell(rng, rows, cols);
  const { dirs, cells } = path(rng, { rows, cols, start }, len);
  // La que falta es la última; en el grado 3 puede ser cualquiera.
  const gap = grade === 3 ? rng.int(0, len - 1) : len - 1;
  const right = dirs[gap]!;
  const wrong = rng.shuffle(DIRS.filter((d) => d !== right));
  // En el grado 1, la contraria: el robot se va justo al revés.
  if (grade === 1) wrong.sort((a, b) => Number(b === OPPOSITE[right]) - Number(a === OPPOSITE[right]));
  if (grade === 3) wrong.sort((a, b) => Number(a === OPPOSITE[right]) - Number(b === OPPOSITE[right]));
  const shown = rng.shuffle([right, ...wrong.slice(0, band === 'small' ? 1 : 2)]);
  return { board: { rows, cols, start, goal: cells.at(-1)!, craters: [] }, strip: dirs.map((d, i) => (i === gap ? null : d)), options: shown.map((d) => [d]), correct: shown.indexOf(right) };
}

/** Cuántas flechas cambian de una tira a otra de su mismo largo. */
export const differences = (a: readonly Dir[], b: readonly Dir[]): number => a.filter((d, i) => d !== b[i]).length;

function wholeStrip(rng: Rng, grade: Grade): ArrowRobotChallenge {
  const [rows, cols] = [3, 4];
  for (;;) {
    const len = grade === 1 ? 3 : grade === 3 ? 4 : rng.int(3, 4);
    const start = randomCell(rng, rows, cols);
    const { dirs, cells } = path(rng, { rows, cols, start }, len);
    const goal = cells.at(-1)!;
    // Sin rodeos: que se vea de un vistazo por dónde se puede ir.
    if (Math.abs(goal.row - start.row) + Math.abs(goal.col - start.col) < 2 || dirs.every((d) => d === dirs[0])) continue;
    const swapped = detour(rng, dirs);
    if (!swapped) continue;
    const board: Board = { rows, cols, start, goal, craters: [] };
    // La trampa: llega a la batería, pero por encima de un cráter.
    const over = runProgram(board, swapped).cells.slice(1, -1).filter((c) => !cells.some((x) => sameCell(x, c)));
    if (over.length === 0 || runProgram(board, swapped).end !== 'goal') continue;
    board.craters.push(rng.pick(over));
    const free = Array.from({ length: rows * cols }, (_, i): GridCell => ({ row: Math.floor(i / cols), col: i % cols })).filter((c) => ![...cells, ...board.craters].some((x) => sameCell(x, c)));
    if (grade > 1 && free.length > 0) board.craters.push(rng.pick(free));
    const near = (p: readonly Dir[]): boolean => (grade === 3 ? differences(p, dirs) === 1 : grade === 1 ? differences(p, dirs) >= 2 : true);
    const lost = mutations(dirs).filter((p) => near(p) && p.join() !== swapped.join() && runProgram(board, p).end !== 'goal' && runProgram(board, p).end !== 'edge');
    if (lost.length === 0) continue;
    const shown = rng.shuffle([dirs, swapped, rng.pick(lost)]);
    return { board, strip: [], options: shown, correct: shown.indexOf(dirs) };
  }
}

/** Las mismas flechas en otro orden. */
function detour(rng: Rng, dirs: readonly Dir[]): Dir[] | undefined {
  const pairs: Dir[][] = [];
  for (let i = 0; i < dirs.length; i++) {
    for (let j = i + 1; j < dirs.length; j++) {
      if (dirs[i] === dirs[j] || dirs[i] === OPPOSITE[dirs[j]!]) continue;
      const p = [...dirs];
      [p[i], p[j]] = [p[j]!, p[i]!];
      pairs.push(p);
    }
  }
  return pairs.length > 0 ? rng.pick(pairs) : undefined;
}

/** Tiras con una o dos flechas cambiadas, sin dar un paso atrás. */
function mutations(dirs: readonly Dir[]): Dir[][] {
  const one = dirs.flatMap((_, i) => DIRS.filter((d) => d !== dirs[i]).map((d) => dirs.map((x, k) => (k === i ? d : x))));
  const two = one.flatMap((p) => dirs.flatMap((_, i) => DIRS.filter((d) => d !== p[i]).map((d) => p.map((x, k) => (k === i ? d : x)))));
  return [...one, ...two].filter((p) => p.every((d, i) => i === 0 || d !== OPPOSITE[p[i - 1]!]));
}

export function arrowRobotChallenge(band: AgeBand, rng: Rng, grade: Grade = 2): ArrowRobotChallenge {
  return band === 'big' ? wholeStrip(rng, grade) : oneArrow(band, rng, grade);
}

/** Robots de un nivel: dos seguidos no piden lo mismo. */
export function arrowRobots(band: AgeBand, rng: Rng): (grade?: Grade) => ArrowRobotChallenge {
  let last = '';
  return (grade) => {
    let next = arrowRobotChallenge(band, rng, grade);
    while (next.options[next.correct]!.join() === last) next = arrowRobotChallenge(band, rng, grade);
    last = next.options[next.correct]!.join();
    return next;
  };
}
