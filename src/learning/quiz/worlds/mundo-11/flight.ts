/**
 * Pruebas del viaje: direcciones, luces, programas, izquierda y derecha, las viñetas y el laberinto (`docs/MUNDO-11.md`).
 * En varias se toca dentro del dibujo.
 */

import { arrowRobotChallenge, DIRS, runProgram, sameCell, type Board } from '../../../challenges/arrow-robot';
import { shipLightsChallenge, type Light } from '../../../challenges/ship-lights';
import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Dir, GridCell, Question, Visual } from '../../types';
import { wordVisual } from '../../words';
import { choice, ints, MAX_SUM, ordered, pickOne, sumQuestion } from './choice';
import type { Mark, PlanetColor } from './kinds';

export const MARKS: readonly Mark[] = ['planeta', 'estrella', 'luna', 'cohete'];
const PLANETS: readonly PlanetColor[] = ['rojo', 'azul', 'violeta', 'dorado'];
const arrow = (dir: Dir): Visual => ({ type: 'universo-arrow', dir });
const mark = (m: Mark): Visual => ({ type: 'universo-mark', mark: m });
const spots = (n: number): Visual[] => ints(0, n - 1).map((at): Visual => ({ type: 'universo-spot', at }));

/** Hacia dónde apunta quien mira a `d` y gira `turns` cuartos de vuelta a la derecha. */
export const turned = (d: Dir, turns: number): Dir => DIRS[(DIRS.indexOf(d) + turns + 4) % 4]!;

/** La flecha que va al planeta y, para los mayores, hacia dónde queda el cohete al girar. */
export function rocketWayQuiz(band: AgeBand, rng: Rng): Question[] {
  const ways = rng.shuffle(DIRS);
  const turns = rng.shuffle<-1 | 1 | 2>([1, -1, rng.pick([1, -1, 2] as const)]);
  // De los pequeños, hacia arriba y hacia abajo al menos una vez.
  const upDown = rng.shuffle<'up' | 'down'>(['up', 'down', rng.pick(['up', 'down'] as const)]);
  return distinctQuestions((i) => {
    if (band === 'big') {
      const from = ways[i]!;
      const right = turned(from, turns[i]!);
      return pickOne('rocket-way', rng, { type: 'universo-turn', from, turns: turns[i]! }, right, DIRS.filter((d) => d !== right), arrow, 'rhythm');
    }
    const color = rng.pick(PLANETS);
    if (band === 'small') {
      const to = upDown[i]!;
      return pickOne('rocket-way', rng, { type: 'universo-route', to, color }, to, [to === 'up' ? 'down' : 'up'], arrow, 'rhythm');
    }
    if (i === 2) {
      // La cuenta atrás apaga luces de la torre.
      const a = rng.int(5, MAX_SUM.medium - 1);
      return sumQuestion('rocket-way', rng, 'medium', { op: 'sub', a, b: rng.int(1, 4) }, { type: 'universo-thing', thing: 'luz' });
    }
    const to = ways[i]!;
    return pickOne('rocket-way', rng, { type: 'universo-route', to, color }, to, DIRS.filter((d) => d !== to), arrow, 'rhythm');
  });
}

/** Las mismas luces en otro orden, sin dos iguales seguidas. */
function otherOrders(rng: Rng, lights: readonly Light[]): Light[][] {
  const seen = new Set([lights.join()]);
  const out: Light[][] = [];
  for (let t = 0; t < 40; t++) {
    const next = rng.shuffle(lights);
    if (seen.has(next.join()) || next.some((l, i) => i > 0 && l === next[i - 1])) continue;
    seen.add(next.join());
    out.push(next);
  }
  return out;
}

/** La tira con las mismas luces en el mismo orden o, para los mayores, del revés. */
export function lightSequenceQuiz(band: AgeBand, rng: Rng): Question[] {
  const back = rng.shuffle([false, true, rng.next() < 0.5]);
  const strip = (lights: Light[]): Visual => ({ type: 'universo-lights', lights });
  return distinctQuestions((i) => {
    for (;;) {
      const reversed = band === 'big' && back[i]!;
      const c = shipLightsChallenge(band, rng, band === 'medium' ? 1 : 2);
      if (c.reversed !== reversed) continue;
      const shown = [...c.shown];
      const right = reversed ? [...shown].reverse() : shown;
      // Del revés, la tentación es la tira tal como se ve.
      const others = otherOrders(rng, right).sort((a, b) => Number(b.join() === shown.join()) - Number(a.join() === shown.join()));
      const n = band === 'small' ? 1 : 2;
      if (others.length < n) continue;
      return pickOne('light-sequence', rng, { type: 'universo-panel', lights: shown, ...(reversed ? { back: true as const } : {}) }, right, others.slice(0, n), strip, 'rhythm');
    }
  });
}

export const DIR_WORDS: Readonly<Record<Dir, string>> = { up: 'arriba', right: 'derecha', down: 'abajo', left: 'izquierda' };
const program = (dirs: Dir[]): Visual => ({ type: 'universo-program', dirs });

/** Cuadrícula con tres señales: una donde acaba el programa y otras donde acabaría con una flecha cambiada. */
function landing(rng: Rng, len: number): { board: Omit<Board, 'goal'>; dirs: Dir[]; cells: GridCell[] } {
  const [rows, cols] = [3, len === 1 ? 3 : 4];
  for (;;) {
    const start = len === 1 ? { row: 1, col: 1 } : { row: rng.int(0, rows - 1), col: rng.int(0, cols - 1) };
    const board: Board = { rows, cols, start, goal: start, craters: [] };
    const dirs = ints(1, len).map(() => rng.pick(DIRS));
    const run = runProgram(board, dirs);
    const visited = new Set(run.cells.map((c) => `${c.row}${c.col}`));
    if (run.end === 'edge' || visited.size < run.cells.length || (len > 2 && new Set(dirs).size < 2)) continue;
    const end = run.cells.at(-1)!;
    // Una señal por el camino o donde llevaría otra flecha: hay que seguirlo entero.
    const ends = dirs.flatMap((_, k) => DIRS.map((d) => runProgram(board, dirs.map((x, j) => (j === k ? d : x)))).filter((r) => r.end !== 'edge').map((r) => r.cells.at(-1)!));
    const near = [...run.cells.slice(1, -1), ...rng.shuffle(ends)].filter((c, k, all) => !sameCell(c, end) && !sameCell(c, start) && all.findIndex((o) => sameCell(o, c)) === k);
    if (near.length < 2) continue;
    return { board: { rows, cols, start, craters: [] }, dirs, cells: [end, ...near.slice(0, 2)] };
  }
}

/** A qué casilla llega el robot y, para los mayores, el programa que no pisa un cráter. */
export function robotProgramQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'big' && i < 2) {
      const c = arrowRobotChallenge('big', rng, i === 0 ? 1 : 2);
      return choice('robot-program', { type: 'universo-board', board: c.board, marks: [] }, c.options.map(program), c.correct, 'rhythm');
    }
    const { board, dirs, cells } = landing(rng, band === 'small' ? 1 : band === 'big' || i > 0 ? 3 : 2);
    const names = rng.shuffle(MARKS.slice(0, 3));
    const marks = cells.map((at, k) => ({ at, mark: names[k]! }));
    if (band === 'big') {
      // El programa va escrito: las flechas salen con la pista.
      const words = [wordVisual({ text: dirs.map((d) => DIR_WORDS[d]).join(', '), picture: program(dirs) }, 'lower')];
      return pickOne('robot-program', rng, { type: 'universo-board', board, marks, words }, names[0]!, names.slice(1), mark, 'reveal');
    }
    return pickOne('robot-program', rng, { type: 'universo-board', board, marks, program: dirs }, names[0]!, names.slice(1), mark, 'rhythm');
  });
}

type Side = 'left' | 'right';
const other = (s: Side): Side => (s === 'left' ? 'right' : 'left');
const SIDES: readonly Side[] = ['left', 'right'];

/** Encima y debajo; la izquierda y la derecha de quien está de espaldas, y las de quien mira de frente. */
export function astronautSidesQuiz(band: AgeBand, rng: Rng): Question[] {
  const forms = rng.shuffle([0, 1, 2]);
  const first = rng.int(0, 1);
  return distinctQuestions((i) => {
    if (band === 'small') {
      const above = (i + first) % 2 === 0;
      const m = rng.pick(['planeta', 'estrella', 'luna'] as const);
      return pickOne('astronaut-sides', rng, { type: 'universo-ship', mark: m, above }, above, [!above], (a) => ({ type: 'universo-ship', mark: m, above: a }), 'rhythm');
    }
    const side = rng.pick(SIDES);
    const astronaut = (front: boolean) => (s: Side): Visual => ({ type: 'universo-astronaut', front, side: s });
    if (band === 'medium') {
      if (forms[i] === 0) return pickOne('astronaut-sides', rng, astronaut(false)(side), side, [other(side)], arrow, 'rhythm');
      if (forms[i] === 1) return pickOne('astronaut-sides', rng, arrow(side), side, [other(side)], astronaut(false), 'rhythm');
      const [l, r] = rng.shuffle(MARKS);
      return pickOne('astronaut-sides', rng, { type: 'universo-between', left: l!, right: r!, ask: side }, side === 'left' ? l! : r!, [side === 'left' ? r! : l!], mark, 'rhythm');
    }
    // De frente, su mano sale al otro lado de la pantalla.
    const front = (i + first) % 2 === 0;
    return pickOne('astronaut-sides', rng, astronaut(front)(side), other(side), [side], astronaut(!front), 'rhythm');
  });
}

/** Las cuatro viñetas del despegue, en frases. */
export const SENTENCES: readonly string[] = ['el cohete espera', 'se encienden los motores', 'el cohete sube', 'llega al espacio'];
const vignette = (n: number): Visual => ({ type: 'universo-vignette', n });
/** Un robot que avanza de casilla en casilla hasta su batería. */
const walk = (col: number): Visual => ({ type: 'universo-board', board: { rows: 1, cols: 4, start: { row: 0, col }, craters: [], goal: { row: 0, col: 3 } }, marks: [] });
const W: readonly (readonly [number, number])[] = [[0, 1], [1, 0], [2, 1], [3, 0], [4, 1]];

/** Historias de cuatro pasos: cada dibujo viene después del anterior. */
export const STORIES: readonly (readonly Visual[])[] = [
  ints(1, 4).map(vignette),
  ints(2, 5).map((n): Visual => ({ type: 'universo-figure', stars: W.slice(0, n) })),
  ints(0, 2).map(walk).concat({ type: 'universo-board', board: { rows: 1, cols: 4, start: { row: 0, col: 3 }, craters: [] }, marks: [] }),
  ints(1, 4).map((n): Visual => ({ type: 'universo-countdown', left: 5 - n })),
];
const row = (items: (Visual | null)[], tap = false): Visual => ({ type: 'universo-row', items, ...(tap ? { tap: true as const } : {}) });

/** Lo que pasa justo antes, la historia en orden, la viñeta fuera de sitio y tres frases en su orden. */
export function launchStripQuiz(band: AgeBand, rng: Rng): Question[] {
  // El despegue sale siempre; las otras historias se turnan.
  const stories = [STORIES[0]!, ...rng.shuffle(STORIES.slice(1))];
  return distinctQuestions((i) => {
    const story = stories[i]!;
    if (band === 'small') {
      const k = rng.int(1, 2);
      return pickOne('launch-strip', rng, row([null, story[k]!]), story[k - 1]!, [story[k + 1]!], (v) => v);
    }
    if (band === 'medium') {
      const skip = rng.int(0, 3);
      const trio = story.filter((_, k) => k !== skip);
      return ordered('launch-strip', rng, row(trio.map(() => null)), trio);
    }
    if (i === 2) {
      const skip = rng.int(0, 3);
      const trio = ints(0, 3).filter((k) => k !== skip);
      return { ...ordered('launch-strip', rng, row(trio.map(() => null)), trio.map((k) => wordVisual({ text: SENTENCES[k]!, picture: vignette(k + 1) }, 'lower'))), hint: 'reveal' };
    }
    if (i === 1) return ordered('launch-strip', rng, row(story.map(() => null)), story);
    const { order, at } = misplace(rng);
    const items = order.map((k) => story[k]!);
    return choice('launch-strip', row(items, true), items, at, 'misfit', 'scene');
  });
}

/** Saca un dibujo de su sitio y lo lleva al menos dos más allá: solo él estorba. */
export function misplace(rng: Rng): { order: number[]; at: number } {
  const [from, to] = rng.pick([[0, 2], [1, 3], [2, 0], [3, 1], [0, 3], [3, 0]] as const);
  const order = ints(0, 3).filter((k) => k !== from);
  order.splice(to, 0, from);
  return { order, at: to };
}

/** El camino que llega al cometa o, para los mayores, el que cumple la regla. Se toca el cohete que sale por él. */
export function cometMazeQuiz(band: AgeBand, rng: Rng): Question[] {
  const n = band === 'small' ? 2 : 3;
  const comets = rng.shuffle([0, 1, 2]);
  return distinctQuestions((i) => {
    if (band === 'big') {
      const [rule, a, b] = rng.shuffle(MARKS.slice(0, 3)) as [Mark, Mark, Mark];
      const good = comets[i]!;
      const lanes = ints(0, 2).map((k) => {
        const lane = ints(0, 2).map(() => rule);
        if (k !== good) lane[rng.int(0, 2)] = rng.pick([a, b]);
        return lane;
      });
      return choice('comet-maze', { type: 'universo-rule', lanes, rule }, spots(3), good, 'rhythm', 'scene');
    }
    const comet = band === 'small' ? i % 2 : comets[i]!;
    // Con tres, alguno se cruza siempre.
    let to = rng.shuffle(ints(0, n - 1));
    while (n === 3 && to.every((t, k) => t === k)) to = rng.shuffle(to);
    return choice('comet-maze', { type: 'universo-maze', to, comet }, spots(n), to.indexOf(comet), 'rhythm', 'scene');
  });
}

