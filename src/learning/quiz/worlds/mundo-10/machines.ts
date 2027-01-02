/**
 * Pruebas de las máquinas: qué se mueve, las ruedas, el circuito, los juguetes y la palanca (`docs/MUNDO-10.md`).
 * En varias se toca dentro del dibujo.
 */

import { TOYS, type Piece, type Toy } from '../../../challenges/factory-belt';
import { MAX_TEETH, MIN_TEETH, spinOf, type Spin } from '../../../challenges/gears';
import { closes, type Flaw, type Side, type Wire } from '../../../challenges/light-bridge';
import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import type { AgeBand, Question, Visual } from '../../types';
import { choice, ints, MAX_SUM, obj, pickOne, sumQuestion } from './choice';
import type { Obj } from './kinds';

/** Lo que rueda al empujarlo y lo que se queda donde está. */
export const ROLLS: readonly Obj[] = ['pelota', 'carro', 'rueda'];
export const STAYS: readonly Obj[] = ['casa', 'arbolito', 'piedra'];
/** Piezas que se pasan el empujón. */
const LINKS: readonly Obj[] = ['domino', 'carro', 'campana', 'rueda', 'vaso'];

/** Qué se mueve al empujar, cuál se mueve después y cuál es la última en moverse. */
export function whatMovesQuiz(band: AgeBand, rng: Rng): Question[] {
  const movers = rng.shuffle(ROLLS);
  const gaps = rng.shuffle([false, true, rng.next() < 0.5]);
  return distinctQuestions((i) => {
    if (band === 'small') return pickOne('what-moves', rng, { type: 'inventos-push' }, movers[i]!, rng.shuffle(STAYS).slice(0, 2), obj);
    const items = rng.shuffle(LINKS).slice(0, band === 'medium' ? 4 : 5);
    const draw = items.map(obj);
    if (band === 'medium') {
      const done = i === 0 ? 0 : rng.int(1, 2);
      return choice('what-moves', { type: 'inventos-chain', items, done, ask: 'next' }, draw, done, 'rhythm', 'scene');
    }
    // A veces hay demasiado sitio entre dos piezas: el empujón no pasa de ahí.
    const gap = gaps[i] ? rng.int(1, 3) : undefined;
    return choice('what-moves', { type: 'inventos-chain', items, done: 0, ...(gap === undefined ? {} : { gap }), ask: 'last' }, draw, gap ?? items.length - 1, 'rhythm', 'scene');
  });
}

const gear = (teeth: number): Visual => ({ type: 'inventos-gear', teeth });
const EVEN = ints(MIN_TEETH / 2, MAX_TEETH / 2).map((n) => n * 2);

/** La rueda que cabe en el hueco y la que gira más o menos deprisa. */
export function gearSizeQuiz(band: AgeBand, rng: Rng): Question[] {
  const holes = rng.shuffle(band === 'small' ? [8, 14, 20] : [8, 10, 12, 14, 16, 18]);
  const slow = rng.int(0, 1);
  return distinctQuestions((i) => {
    if (band === 'big') {
      if (i === 2) {
        // Los dientes de la grande entre los de la pequeña: las vueltas que da esta.
        const [a, b] = rng.pick([[30, 10], [20, 10], [20, 5], [15, 5], [30, 5], [25, 5]] as const);
        return sumQuestion('gear-size', rng, 'big', { op: 'div', a, b }, obj('rueda'));
      }
      const teeth = rng.shuffle(rng.pick([[8, 14, 20], [8, 12, 18], [10, 14, 20], [10, 16, 20]]));
      const speed = i === slow ? 'lenta' : 'rapida';
      const right = teeth.indexOf(speed === 'lenta' ? Math.max(...teeth) : Math.min(...teeth));
      return choice('gear-size', { type: 'inventos-gears', teeth, first: rng.pick([1, -1] as const), speed }, teeth.map(gear), right, 'rhythm', 'scene');
    }
    const hole = holes[i]!;
    const far = band === 'small' ? 6 : 4;
    const side = (): number => rng.pick([12, 14, 16]);
    const wrong = rng.shuffle(EVEN.filter((t) => Math.abs(t - hole) >= far)).slice(0, band === 'small' ? 1 : 2);
    return pickOne('gear-size', rng, { type: 'inventos-gears', teeth: [side(), null, side()], hole }, hole, wrong, gear, 'rhythm');
  });
}

const wire = (w: Wire): Visual => ({ type: 'inventos-wire', wire: w });

/** El cable entero, el trozo que falta y la bombilla del único cable entero. */
export function circuitQuiz(band: AgeBand, rng: Rng): Question[] {
  const bends = rng.shuffle([-1, 0, 1] as const);
  const ways = rng.shuffle<Side>(['r', 'u', 'd']);
  const lit = rng.next() < 0.5;
  return distinctQuestions((i) => {
    if (band === 'small') {
      // Dos veces se busca el circuito que enciende la bombilla; otra, si este la enciende.
      if (i < 2) return pickOne('circuit', rng, obj('encendida'), false, [true], (flaw) => ({ type: 'inventos-circuit', bend: bends[i]!, flaw }), 'rhythm');
      return pickOne('circuit', rng, { type: 'inventos-circuit', bend: bends[2]!, flaw: !lit }, lit, [!lit], (on) => obj(on ? 'encendida' : 'apagada'), 'rhythm');
    }
    if (band === 'medium') {
      const need: [Side, Side] = ['l', ways[i]!];
      const all: Wire[] = [{ a: 'l', b: 'r' }, { a: 'l', b: 'u' }, { a: 'l', b: 'd' }];
      const right = all.find((w) => closes(need, w))!;
      const other = rng.pick(all.filter((w) => w !== right));
      const flaw = rng.pick<Flaw>(['roto', 'corto', 'punta']);
      return pickOne('circuit', rng, { type: 'inventos-board', need }, right, [other, { ...right, flaw }], wire, 'rhythm');
    }
    let to = rng.shuffle([0, 1, 2]);
    while (to.every((t, k) => t === k)) to = rng.shuffle(to);
    const whole = rng.int(0, 2);
    return choice('circuit', { type: 'inventos-tangle', to, whole }, ints(0, 2).map((at): Visual => ({ type: 'inventos-spot', at })), to[whole]!, 'rhythm', 'scene');
  });
}

const spin = (s: Spin): Visual => ({ type: 'inventos-spin', spin: s });

/** Si la vecina gira y hacia dónde gira la última de la fila. */
export function spinWayQuiz(band: AgeBand, rng: Rng): Question[] {
  const start = rng.int(0, 1);
  const moves = rng.shuffle([true, false, rng.next() < 0.5]);
  const size = (): number => rng.pick([10, 12, 14, 16]);
  return distinctQuestions((i) => {
    const first: Spin = i % 2 === start ? 1 : -1;
    if (band === 'small') {
      const yes = moves[i]!;
      return pickOne('spin-way', rng, { type: 'inventos-gears', teeth: [size(), size()], first, ...(yes ? {} : { apart: true }) }, yes, [!yes], (y) => ({ type: 'inventos-turns', yes: y }), 'rhythm');
    }
    const n = band === 'medium' ? 2 : i === 2 ? 4 : 3;
    const teeth = Array.from({ length: n }, size);
    const right = spinOf(first, n - 1);
    return pickOne('spin-way', rng, { type: 'inventos-gears', teeth, first }, right, [-right as Spin], spin, 'rhythm');
  });
}

const TOY_IDS = Object.keys(TOYS) as Toy[];
const piece = (p: Piece): Visual => ({ type: 'inventos-piece', piece: p });
const toy = (id: Toy, count: number): Visual => ({ type: 'inventos-toy', toy: id, pieces: TOYS[id].slice(0, count) });

/** La pieza que falta, lo que va antes y la pieza que sobra. */
export function assemblyQuiz(band: AgeBand, rng: Rng): Question[] {
  const turn = rng.int(0, 1);
  return distinctQuestions((i) => {
    const id = TOY_IDS[(i + turn) % TOY_IDS.length]!;
    const all: readonly Piece[] = TOYS[id];
    const strangers: readonly Piece[] = TOYS[TOY_IDS.find((t) => t !== id)!];
    if (band === 'small') {
      const missing = rng.pick(all.slice(0, 3));
      return pickOne('assembly', rng, { type: 'inventos-toy', toy: id, pieces: all.filter((p) => p !== missing), missing }, missing, rng.shuffle(strangers).slice(0, 2), piece);
    }
    if (band === 'medium') {
      // De 1 a 4 piezas: falta el paso de en medio.
      const at = rng.int(2, 3);
      const row: Visual = { type: 'inventos-row', items: [toy(id, at - 1), null, toy(id, at + 1)] };
      return pickOne('assembly', rng, row, at, ints(1, 4, at - 1, at, at + 1).concat(at + 1).slice(0, 2), (n) => toy(id, n));
    }
    if (i === 2) {
      const [a, b] = rng.pick([[3, 4], [2, 4], [5, 4], [4, 4], [3, 2], [6, 2], [6, 4]] as const);
      return sumQuestion('assembly', rng, 'big', { op: 'mul', a, b }, obj('rueda'));
    }
    return pickOne('assembly', rng, toy(id, 4), rng.pick(strangers), all, piece);
  });
}

const spots = (n: number): Visual[] => ints(0, n - 1).map((at): Visual => ({ type: 'inventos-spot', at }));

/** Qué lado baja, dónde empujar para levantar la roca y qué contrapeso lo iguala. */
export function leversQuiz(band: AgeBand, rng: Rng): Question[] {
  const turn = rng.int(0, 1);
  return distinctQuestions((i) => {
    const side = (i + turn) % 2;
    if (band === 'small') {
      const [big, little] = rng.pick([[3, 1], [3, 2], [2, 1]] as const);
      return choice('levers', { type: 'inventos-seesaw', left: side ? little : big, right: side ? big : little }, spots(2), side, 'heft', 'scene');
    }
    if (band === 'medium') {
      if (i === 2) {
        const total = rng.int(3, MAX_SUM.medium - 1);
        const a = rng.int(1, total - 1);
        return sumQuestion('levers', rng, 'medium', { op: 'add', a, b: total - a }, { type: 'inventos-weight', n: 1 });
      }
      // De izquierda a derecha: sobre la roca, junto al apoyo y en la punta; con la roca a la derecha, al revés.
      return choice('levers', { type: 'inventos-lift', rock: side ? 'right' : 'left' }, spots(3), side ? 0 : 2, 'heft', 'scene');
    }
    if (i === 2) {
      const [a, b] = rng.pick([[3, 2], [2, 4], [3, 3], [4, 3], [2, 5], [3, 5], [4, 5]] as const);
      return sumQuestion('levers', rng, 'big', { op: 'mul', a, b }, { type: 'inventos-weight', n: 1 });
    }
    const a = rng.int(2, 5);
    const b = rng.int(1, 4);
    const right = a + b;
    const wrong = rng.shuffle([...new Set([right - 1, right + 1, a])].filter((n) => n !== right && n > 0)).slice(0, 2);
    return pickOne('levers', rng, { type: 'inventos-balance', weights: [a, b], side: side ? 'right' : 'left' }, right, wrong, (n) => ({ type: 'inventos-weight', n }), 'heft');
  });
}
