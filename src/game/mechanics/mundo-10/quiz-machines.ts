/** Dibujos de las pruebas de las máquinas: el empujón, las ruedas, los circuitos, los juguetes y la palanca. */

import type { Piece } from '../../../learning/challenges/factory-belt';
import { spinOf, type Spin } from '../../../learning/challenges/gears';
import type { Side } from '../../../learning/challenges/light-bridge';
import type { Visual as AnyVisual } from '../../../learning/quiz/types';
import type { Visual } from '../../../learning/quiz/worlds/mundo-10/kinds';
import { audio } from '../../audio/audio-engine';
import { COLORS } from '../../config';
import { bakeShared } from '../../ui/bake';
import { drawObject } from '../../ui/quiz-art';
import { digits } from '../../ui/round-button';
import type { VisualDrawers } from '../view-entry';
import * as art from './art';
import { circuit, type Cell } from './light-bridge-view';
import { arrow, fit, floor, hole, objAt, pulse, range, type Act, type At, type Box, type Img, type Part, type Play, type S, type Thing } from './quiz-kit';

type Of<T extends Visual['type']> = Extract<Visual, { type: T }>;
const optionOf = (p: Play, id: number): AnyVisual => p.question.options[id]!.visual;

// --- El empujón

function push(scene: S, w: number, h: number): Box {
  const hand = objAt(scene, 'mano', -170, 0, 130, 110);
  const gap = hole(scene, 96, 0, 130, 120);
  const sign = arrow(scene, -44, 0);
  const act: Act = {
    idle: () => [pulse(scene, hand, { x: -146 })],
    async correct(p, id) {
      const v = optionOf(p, id);
      if (v.type !== 'inventos-obj') return;
      for (const g of [...gap, sign]) (g as Img).setVisible(false);
      const thing = objAt(scene, v.obj, 96, 0, 120, 110);
      hand.parentContainer.add(thing);
      await p.tween({ targets: hand, x: 0, duration: 260, ease: 'Quad.easeIn' });
      audio.sfx('inventos-encaja');
      await p.tween({ targets: thing, x: 250, angle: v.obj === 'carro' ? 0 : 300, duration: 700, ease: 'Quad.easeOut' });
    },
  };
  return fit(scene, [floor(scene, 520, 66), hand, sign, ...gap], 540, 150, w, h, 1.5, act);
}

const STEP = 128;
/** La bola y sus piezas. Las que ya se han movido están inclinadas; un hueco ancho corta el empujón. */
function chain(scene: S, v: Of<'inventos-chain'>, w: number, h: number): Box {
  const n = v.items.length;
  const wide = v.gap === undefined ? 0 : 130;
  const nw = (n + 1) * STEP + wide;
  const x = (k: number): number => -nw / 2 + STEP * (k + 1.5) + (v.gap !== undefined && k > v.gap ? wide : 0);
  const spots = range(n).map((k): At => ({ x: x(k), y: 0 }));
  const ballX = -nw / 2 + STEP * 0.42;
  const ball = objAt(scene, 'pelota', ballX, 14, 84, 72);
  const things = v.items.map((id, k) => objAt(scene, id, spots[k]!.x, 0, 104, 96).setAngle(k < v.done ? 20 : 0));
  // La señal: se busca el que va justo después o el último.
  const sign = bakeShared(scene, `inventos-senal-${v.ask}`, { x: -100, y: -18, width: 200, height: 36 }, (g) => {
    for (const k of [0, 1, 2, 3]) {
      const on = v.ask === 'next' ? k === 1 : k === 3;
      g.fillStyle(k === 0 ? art.LONG_HAND : on ? art.SIGNAL : 0xd9c9a8).fillCircle(-60 + k * 40, 0, on ? 15 : 10);
      if (on) g.fillStyle(0xffffff).fillCircle(-60 + k * 40, 0, 6);
    }
  }).setPosition(0, -104);
  const end = v.gap ?? n - 1;
  const run = async (p: Play, upTo: number, light: boolean): Promise<void> => {
    const first = v.done;
    await p.tween({ targets: ball, x: spots[0]!.x - 78, angle: 260, duration: 420, ease: 'Quad.easeIn' });
    for (let k = 0; k <= upTo; k++) {
      audio.sfx('tick', { index: k + 1 });
      if (light && k >= first) p.glow(spots[k]!.x, 0, 62, 700);
      const falls = v.items[k] === 'domino' || v.items[k] === 'vaso';
      await p.tween({ targets: things[k], angle: falls ? 34 : 14, x: spots[k]!.x + 22, duration: 200, ease: 'Quad.easeOut' });
    }
    if (v.items[upTo] === 'campana') audio.sfx('inventos-campana', { index: 2 });
  };
  const act: Act = {
    slots: spots.map((s) => ({ ...s, w: STEP - 6, h: 130 })),
    idle: () => [pulse(scene, ball, { x: ballX + 16 })],
    hint: async (p) => {
      await run(p, v.ask === 'next' ? v.done : end, true);
      await p.sleep(700);
    },
    correct: (p) => run(p, end, false),
  };
  return fit(scene, [floor(scene, nw - 10, 58), sign, ball, ...things], nw, 250, w, h, 1.5, act);
}

// --- Las ruedas

const M = 7;
function gears(scene: S, v: Of<'inventos-gears'>, w: number, h: number): Box {
  const teeth = v.teeth.map((t) => t ?? v.hole ?? 12);
  const apart = v.apart ? 44 : 0;
  const spots = art.gearRow(teeth, M).map((s, i) => ({ ...s, x: s.x + (i === teeth.length - 1 ? apart : 0) - apart / 2 }));
  const nw = teeth.reduce((a, t) => a + t * M, 0) + apart + 60;
  const first: Spin = v.first ?? 1;
  const holeAt = v.teeth.indexOf(null);
  const wheels = teeth.map((t, i): Img | undefined => (i === holeAt ? undefined : art.gear(scene, t, M, art.ROW_COLORS[i % 4]!).setPosition(spots[i]!.x, 0).setAngle(spots[i]!.angle)));
  const parts: Part[] = [];
  const r = (i: number): number => art.gearRadius(teeth[i]!, M);
  if (holeAt >= 0) {
    const ring = r(holeAt);
    parts.push(
      bakeShared(scene, `inventos-hueco-rueda-${Math.round(ring)}`, { x: -ring - 4, y: -ring - 4, width: ring * 2 + 8, height: ring * 2 + 8 }, (g) => {
        g.fillStyle(0xfff3ee).fillCircle(0, 0, ring).lineStyle(5, COLORS.coral);
        for (let k = 0; k < 14; k++) g.beginPath().arc(0, 0, ring, (k / 14) * Math.PI * 2, ((k + 0.55) / 14) * Math.PI * 2).strokePath();
      }).setPosition(spots[holeAt]!.x, 0),
    );
  }
  for (const g of wheels) if (g) parts.push(g);
  const turn = { deg: 0 };
  const pose = (extra?: Img): void =>
    teeth.forEach((t, i) => {
      if (v.apart && i === teeth.length - 1) return;
      (wheels[i] ?? extra)?.setAngle(spots[i]!.angle + (spinOf(first, i) * turn.deg * teeth[0]!) / t);
    });
  const spin = (p: Play, deg: number, ms: number, extra?: Img): Promise<void> => {
    turn.deg = 0;
    for (let k = 0; k < 4; k++) void p.sleep((k * ms) / 4).then(() => audio.sfx('inventos-engranaje', { index: k }));
    return p.tween({ targets: turn, deg, duration: ms, ease: 'Sine.easeInOut', onUpdate: () => pose(extra) });
  };
  let lead: Img | undefined;
  if (v.first !== undefined && !v.speed) parts.push((lead = art.spinArrow(scene, r(0) + 15, first, art.SIGNAL, 9).setPosition(spots[0]!.x, 0)));
  const last = teeth.length - 1;
  if (v.first !== undefined && !v.speed) parts.push(digits(scene, spots[last]!.x, -r(last) - 34, '?', 56, '#FF6B5E'));
  if (v.speed) {
    // El caracol, la más lenta; el tren con prisa, la más rápida.
    const at = { x: 0, y: -126 };
    const icon = v.speed === 'lenta' ? scene.add.container(at.x, at.y, [drawObject(scene, 'snail', 74)]) : objAt(scene, 'tren', at.x + 16, at.y, 84, 66);
    parts.push(icon);
    if (v.speed === 'rapida') parts.push(bakeShared(scene, 'inventos-prisa', { x: -30, y: -24, width: 60, height: 48 }, (g) => [-16, 0, 16].forEach((y, k) => g.fillStyle(art.SIGNAL).fillRoundedRect(k === 1 ? -28 : -16, y - 3, k === 1 ? 50 : 36, 6, 3))).setPosition(at.x - 56, at.y));
  }
  const act: Act = {
    slots: v.speed ? spots.map((s, i) => ({ x: s.x, y: 0, w: r(i) * 2, h: r(i) * 2 })) : undefined,
    idle: () => (lead ? [pulse(scene, lead, { alpha: 0.35 })] : []),
    hint: async (p) => {
      if (holeAt >= 0) {
        // Los bordes que hay que tocar, a un lado y a otro del hueco.
        for (const side of [-1, 1]) {
          audio.sfx('tick', { index: side + 3 });
          p.glow(spots[holeAt]!.x + side * r(holeAt), 0, 24, 1500);
          await p.sleep(450);
        }
        await p.sleep(1400);
        return;
      }
      await spin(p, v.speed ? 200 : 70, v.speed ? 2600 : 1500);
      await p.sleep(600);
    },
    async correct(p, id) {
      const o = optionOf(p, id);
      let extra: Img | undefined;
      if (holeAt >= 0 && o.type === 'inventos-gear') {
        extra = art.gear(scene, o.teeth, M, art.IRON_LIGHT).setPosition(spots[holeAt]!.x, -60).setAngle(spots[holeAt]!.angle).setAlpha(0);
        const holder = (wheels.find(Boolean) as Img).parentContainer;
        holder.add(extra);
        await p.tween({ targets: extra, y: 0, alpha: 1, duration: 240, ease: 'Quad.easeIn' });
        audio.sfx('inventos-encaja');
      }
      await spin(p, 220, 1100, extra);
    },
  };
  return fit(scene, parts, nw, v.speed ? 320 : Math.max(...teeth) * M + 90, w, h, 1.5, act);
}

// --- Los circuitos

const CELL = 74;
const THICK = 18;
/** Cable por casillas con su pila y su bombilla; `run` hace correr la luz y `on` la enciende. */
function wiring(scene: S, cells: readonly Cell[], bulbAt: At, x0: number): { parts: Part[]; run(p: Play, list: readonly Cell[]): Promise<void>; on(p: Play): Promise<void>; at(c: { col: number; row: number }): At } {
  const at = (c: { col: number; row: number }): At => ({ x: x0 + c.col * CELL, y: c.row * CELL });
  const live = new Map<Cell, Img>();
  const parts: Part[] = [];
  for (const c of cells) {
    const { x, y } = at(c);
    parts.push(art.wire(scene, c, CELL, THICK).setPosition(x, y));
    live.set(c, art.wire(scene, c, CELL, THICK, true).setPosition(x, y).setAlpha(0));
  }
  parts.push(...live.values(), art.battery(scene, 78).setPosition(x0, 0));
  const glow = art.drawGlow(scene, bulbAt.x, bulbAt.y - 8, 190).setAlpha(0);
  const lit = art.bulb(scene, 84, true).setPosition(bulbAt.x, bulbAt.y - 8).setAlpha(0);
  const spark = art.drawGlow(scene, x0, 0, 66).setVisible(false);
  parts.push(glow, art.bulb(scene, 84, false).setPosition(bulbAt.x, bulbAt.y - 8), lit, spark);
  return {
    parts,
    at,
    async run(p, list) {
      spark.setVisible(true);
      for (const c of list) {
        const { x, y } = at(c);
        audio.sfx('inventos-corriente', { index: c.col });
        const t = { k: 0 };
        await p.tween({
          targets: t,
          k: 1,
          duration: 190,
          onUpdate: () => {
            const q = art.wirePoint(c.a, c.b, t.k);
            spark.setPosition(x + q.x * CELL, y + q.y * CELL);
          },
        });
        live.get(c)?.setAlpha(1);
      }
      spark.setVisible(false);
    },
    async on(p) {
      audio.sfx('inventos-luz');
      await p.tween({ targets: [glow, lit], alpha: 1, duration: 260 });
      await p.sleep(350);
    },
  };
}

/** Chispa donde se corta el cable. */
async function fizz(p: Play, at: At): Promise<void> {
  audio.sfx('inventos-chispa');
  p.glow(at.x, at.y, 34, 900);
  await p.sleep(1100);
}

function wholeCircuit(scene: S, v: Of<'inventos-circuit'>, w: number, h: number): Box {
  const flaw = v.flaw ? ({ flaw: 'roto' } as const) : {};
  const [to, back]: [Side, Side] = v.bend < 0 ? ['u', 'd'] : ['d', 'u'];
  const cells: Cell[] =
    v.bend === 0
      ? [{ a: 'l', b: 'r', col: 1, row: 0 }, { a: 'l', b: 'r', col: 2, row: 0, ...flaw }, { a: 'l', b: 'r', col: 3, row: 0 }]
      : [{ a: 'l', b: to, col: 1, row: 0 }, { a: back, b: 'r', col: 1, row: v.bend }, { a: 'l', b: 'r', col: 2, row: v.bend, ...flaw }, { a: 'l', b: back, col: 3, row: v.bend }, { a: to, b: 'r', col: 3, row: 0 }];
  const wires = wiring(scene, cells, { x: 2 * CELL + 10, y: 0 }, -2 * CELL);
  const bad = cells.findIndex((c) => c.flaw);
  const play = async (p: Play): Promise<void> => {
    await wires.run(p, bad < 0 ? cells : cells.slice(0, bad));
    await (bad < 0 ? wires.on(p) : fizz(p, wires.at(cells[bad]!)));
  };
  // Centrado en alto: el cable que sube o baja ocupa media casilla más.
  const shift = (-v.bend * CELL) / 2;
  return fit(scene, [scene.add.container(0, shift, wires.parts)], 5 * CELL + 20, 2 * CELL + 30, w, h, 1.3, { hint: play, correct: play });
}

function board(scene: S, v: Of<'inventos-board'>, w: number, h: number): Box {
  const path = circuit({ need: v.need });
  const row = path.bulb.row;
  const x0 = -1.5 * CELL;
  const wires = wiring(scene, [...path.before, ...path.after], { x: x0 + path.bulb.col * CELL + 6, y: row * CELL }, x0);
  const gap = wires.at(path.gap);
  const [slot, ask] = hole(scene, gap.x, gap.y, CELL, CELL);
  const all = scene.add.container(0, (-row * CELL) / 2, [slot!, ask!, ...wires.parts]);
  const act: Act = {
    async hint(p) {
      await wires.run(p, path.before);
      await fizz(p, { x: gap.x - CELL / 2, y: gap.y + all.y });
      const out = art.wirePoint(v.need[1], 'l', 0);
      audio.sfx('tick', { index: 3 });
      p.glow(gap.x + out.x * CELL, gap.y + out.y * CELL + all.y, 26, 1500);
      await p.sleep(1600);
    },
    async correct(p, id) {
      const o = optionOf(p, id);
      if (o.type !== 'inventos-wire') return;
      const piece = art.wire(scene, o.wire, CELL, THICK).setPosition(gap.x, gap.y - 40).setAlpha(0);
      all.add(piece);
      (ask as Img).setVisible(false);
      await p.tween({ targets: piece, y: gap.y, alpha: 1, duration: 240, ease: 'Quad.easeIn' });
      audio.sfx('inventos-encaja');
      await wires.run(p, path.before);
      all.add(art.wire(scene, o.wire, CELL, THICK, true).setPosition(gap.x, gap.y));
      await wires.run(p, path.after);
      await wires.on(p);
    },
  };
  return fit(scene, [all], 4 * CELL + 60, 2 * CELL + 60, w, h, 1.3, act);
}

/** Bombillas de color, de arriba abajo. */
const BASES = [art.SIGNAL, art.LONG_HAND, art.BRASS] as const;
const LANE = 104;
const SPAN = 230;
function tangle(scene: S, v: Of<'inventos-tangle'>, w: number, h: number): Box {
  const y = (k: number): number => (k - 1) * LANE;
  const point = (i: number, t: number): At => {
    const [a, b] = [y(i), y(v.to[i]!)];
    const s = t * t * (3 - 2 * t);
    return { x: -SPAN + 2 * SPAN * t, y: a + (b - a) * s };
  };
  // Cada cable se corta en un sitio distinto, lejos de los cruces.
  const cutAt = (i: number): number => (i % 2 ? 0.2 : 0.8);
  const img = bakeShared(scene, `inventos-marana-${v.to.join('')}-${v.whole}`, { x: -SPAN - 70, y: -LANE - 20, width: 2 * SPAN + 90, height: 2 * LANE + 40 }, (g) => {
    g.fillStyle(art.WIRE_DARK).fillRect(-SPAN - 60, -7, 50, 14).fillRect(-SPAN - 16, -LANE - 8, 16, 2 * LANE + 16);
    g.fillStyle(art.WIRE).fillRect(-SPAN - 60, -4, 50, 8).fillRect(-SPAN - 12, -LANE - 4, 8, 2 * LANE + 8);
    for (const i of [0, 1, 2]) {
      for (const [width, color] of [[24, art.PAPER], [16, art.WIRE_DARK], [9, art.WIRE]] as const) {
        const halves = i === v.whole ? [[0, 1]] : [[0, cutAt(i) - 0.05], [cutAt(i) + 0.05, 1]];
        for (const [from, to] of halves) g.lineStyle(width, color).strokePoints(range(25).map((k) => point(i, from! + ((to! - from!) * k) / 24)) as Phaser.Math.Vector2[]);
      }
    }
  });
  const spark = art.drawGlow(scene, 0, 0, 62).setVisible(false);
  const lamps = [0, 1, 2].map((k) => art.bulb(scene, 78, false, BASES[k]!).setPosition(SPAN + 44, y(k) - 4));
  const run = async (p: Play, i: number, to: number): Promise<void> => {
    spark.setVisible(true);
    audio.sfx('inventos-corriente', { index: i });
    const t = { k: 0 };
    await p.tween({
      targets: t,
      k: to,
      duration: 1100 * to + 150,
      onUpdate: () => {
        const q = point(i, t.k);
        spark.setPosition(q.x, q.y);
      },
    });
    spark.setVisible(false);
  };
  const act: Act = {
    slots: [0, 1, 2].map((k) => ({ x: SPAN + 44, y: y(k), w: 130, h: LANE - 4 })),
    async hint(p) {
      for (const i of [0, 1, 2]) {
        if (i === v.whole) continue;
        await run(p, i, cutAt(i) - 0.05);
        await fizz(p, point(i, cutAt(i)));
      }
    },
    async correct(p) {
      await run(p, v.whole, 1);
      const k = v.to[v.whole]!;
      audio.sfx('inventos-luz');
      const on = art.bulb(scene, 78, true, BASES[k]!).setPosition(SPAN + 44, y(k) - 4).setAlpha(0);
      const glow = art.drawGlow(scene, SPAN + 44, y(k) - 4, 170).setAlpha(0);
      lamps[k]!.parentContainer.add([glow, on]);
      await p.tween({ targets: [glow, on], alpha: 1, duration: 260 });
      await p.sleep(350);
    },
  };
  return fit(scene, [img, art.battery(scene, 84).setPosition(-SPAN - 84, 0), ...lamps, spark], 2 * SPAN + 270, 3 * LANE + 20, w, h, 1.4, act);
}

// --- Los juguetes

export const pieceImage = (scene: S, piece: Piece, x: number, y: number, w: number): Img => {
  const img = scene.add.image(x, y, `inventos-pieza-${piece}`);
  return img.setScale(w / img.width);
};
const TOY = { w: 200, h: 209 } as const;
function toy(scene: S, v: Of<'inventos-toy'>, w: number, h: number): Box {
  const put = (p: Piece): Img => scene.add.image(0, 0, `inventos-puesta-${p}`).setDisplaySize(TOY.w, TOY.h);
  const body = scene.add.container(0, 0, v.pieces.map(put));
  const ghost = v.missing ? put(v.missing).setTint(0x3a2a20).setAlpha(0.13) : undefined;
  const act: Act = {
    idle: () => (ghost ? [pulse(scene, ghost, { alpha: 0.3 })] : []),
    async correct(p) {
      if (ghost && v.missing) {
        ghost.setVisible(false);
        const piece = put(v.missing).setY(-90).setAlpha(0);
        body.add(piece);
        await p.tween({ targets: piece, y: 0, alpha: 1, duration: 320, ease: 'Bounce.easeOut' });
      }
      audio.sfx('inventos-encaja');
      await p.tween({ targets: body, y: -16, duration: 150, yoyo: true, repeat: 1, ease: 'Sine.easeOut' });
    },
  };
  return fit(scene, [...(ghost ? [ghost] : []), body], TOY.w, TOY.h, w, h, 1.3, act);
}

// --- La palanca

const HALF = 220;
const PLANK_Y = -6;
/** Tabla sobre su apoyo; lo que lleva encima gira con ella. */
function plank(scene: S, loads: Part[]): { all: Part[]; board: Box } {
  const wood = bakeShared(scene, 'inventos-tabla', { x: -HALF - 20, y: -4, width: 2 * HALF + 40, height: 24 }, (g) => {
    g.fillStyle(0x553826).fillRoundedRect(-HALF - 18, 3, 2 * HALF + 36, 15, 7).fillStyle(art.WOOD).fillRoundedRect(-HALF - 18, -2, 2 * HALF + 36, 15, 7);
  });
  const board = scene.add.container(0, PLANK_Y, [wood, ...loads]);
  const base = bakeShared(scene, 'inventos-apoyo', { x: -60, y: 0, width: 120, height: 84 }, (g) => {
    g.fillStyle(art.COPPER_DARK).fillTriangle(0, 4, 48, 78, -48, 78).fillStyle(art.COPPER).fillTriangle(0, 4, 30, 78, -48, 78);
    g.fillStyle(art.STEEL_DARK).fillRoundedRect(-58, 74, 116, 9, 4);
  }).setPosition(0, PLANK_Y + 10);
  return { all: [base, board], board };
}
const sack = (scene: S, size: number, x: number): Img => {
  const img = scene.add.image(x, 2, 'inventos-obj-saco').setOrigin(0.5, 0.94);
  return img.setScale((58 + size * 42) / img.width);
};
/** Inclinación, en grados, con la que la punta casi toca el suelo. */
const TILT = 14;

function seesaw(scene: S, v: Of<'inventos-seesaw'>, w: number, h: number): Box {
  const { all, board } = plank(scene, [sack(scene, v.left, -HALF + 56), sack(scene, v.right, HALF - 56)]);
  const down = v.left > v.right ? -TILT : TILT;
  const tip = async (p: Play): Promise<void> => {
    audio.sfx('inventos-engranaje', { index: 0 });
    await p.tween({ targets: board, angle: down, duration: 700, ease: 'Bounce.easeOut' });
  };
  const ask = [-1, 1].map((s) => arrow(scene, s * (HALF - 56), 104, 0.8, art.SIGNAL).setAngle(90));
  const act: Act = {
    slots: [-1, 1].map((s) => ({ x: s * (HALF - 56), y: -10, w: 200, h: 220 })),
    idle: () => [pulse(scene, ask, { y: 116 })],
    hint: async (p) => {
      // Primero se comparan los sacos; luego se ve bajar.
      for (const s of [-1, 1]) {
        p.glow(s * (HALF - 56), -50, 40 + (s < 0 ? v.left : v.right) * 16, 1000);
        audio.sfx('tick', { index: s < 0 ? v.left : v.right });
        await p.sleep(700);
      }
      await tip(p);
      await p.sleep(700);
    },
    correct: tip,
  };
  return fit(scene, [...all, ...ask], 2 * HALF + 60, 290, w, h, 1.5, act);
}

function lift(scene: S, v: Of<'inventos-lift'>, w: number, h: number): Box {
  const s = v.rock === 'left' ? -1 : 1;
  const rock = scene.add.image(s * (HALF - 46), 4, 'inventos-obj-piedra').setOrigin(0.5, 0.92);
  rock.setScale(136 / rock.width);
  const { all, board } = plank(scene, [rock]);
  board.setAngle(s * TILT);
  // De izquierda a derecha: sobre la roca, junto al apoyo y en la punta (al revés con la roca a la derecha).
  const xs = [s * (HALF - 46), -s * 62, -s * (HALF - 26)].sort((a, b) => a - b);
  const at = (x: number, deg = s * TILT): At => ({ x, y: PLANK_Y + x * Math.tan((deg * Math.PI) / 180) });
  const marks = xs.map((x) => arrow(scene, x, at(x).y - (Math.sign(x) === s ? 138 : 50), 0.95, art.SIGNAL).setAngle(90));
  const press = async (p: Play, x: number, to: number): Promise<void> => {
    audio.sfx('inventos-engranaje', { index: 1 });
    await p.tween({ targets: board, angle: to, duration: 620, ease: 'Sine.easeInOut' });
    await p.sleep(250);
  };
  const act: Act = {
    slots: xs.map((x) => ({ x, y: at(x).y - 50, w: 116, h: 180 })),
    idle: () => marks.map((m) => pulse(scene, m, { y: m.y + 14 })),
    async hint(p) {
      // Junto al apoyo apenas se mueve; cuanto más lejos, más sube.
      const near = xs.find((x) => Math.abs(x) < 100)!;
      p.glow(near, at(near).y, 40, 900);
      await press(p, near, s * (TILT - 4));
      await press(p, near, s * TILT);
      const sweep = { k: 0 };
      const far = -s * (HALF - 26);
      const dot = art.drawGlow(scene, near, at(near).y, 90);
      board.parentContainer.add(dot);
      await p.tween({ targets: sweep, k: 1, duration: 1000, onUpdate: () => dot.setPosition(near + (far - near) * sweep.k, at(near + (far - near) * sweep.k).y) });
      await p.sleep(700);
    },
    correct(p) {
      for (const m of marks) m.setVisible(false);
      return press(p, 0, -s * TILT);
    },
  };
  return fit(scene, [...all, ...marks], 2 * HALF + 60, 360, w, h, 1.5, act);
}

const weightH = (n: number): number => 62 + n * 4;
export function weight(scene: S, n: number, x = 0, y = 0): Box {
  const h = weightH(n);
  const half = 30 + n * 2.6;
  const img = bakeShared(scene, `inventos-pesa-${n}`, { x: -half - 8, y: -h - 16, width: half * 2 + 16, height: h + 20 }, (g) => {
    g.fillStyle(art.STEEL_DARK).fillRoundedRect(-13, -h - 14, 26, 20, 8);
    g.fillStyle(art.IRON_DARK).fillPoints([{ x: -half + 8, y: -h }, { x: half - 8, y: -h }, { x: half + 6, y: 2 }, { x: -half - 6, y: 2 }] as Phaser.Math.Vector2[], true);
    g.fillStyle(art.IRON).fillPoints([{ x: -half + 8, y: -h }, { x: half - 8, y: -h }, { x: half + 4, y: -5 }, { x: -half - 4, y: -5 }] as Phaser.Math.Vector2[], true);
  });
  return scene.add.container(x, y, [img, digits(scene, 0, -h * 0.47, String(n), h * 0.62, '#ffffff')]);
}

function balance(scene: S, v: Of<'inventos-balance'>, w: number, h: number): Box {
  const s = v.side === 'left' ? -1 : 1;
  const xs = [s * (HALF - 34), s * (HALF - 136)];
  const loads = v.weights.map((n, i) => weight(scene, n, xs[i]!, 0));
  const spot = -s * (HALF - 66);
  const gap = hole(scene, spot, -54, 96, 96);
  const { all, board } = plank(scene, [...loads, ...gap]);
  board.setAngle(s * 7);
  const act: Act = {
    async hint(p) {
      // Se cuentan, una a una, las pesas de cada bloque.
      let k = 0;
      for (const [i, n] of v.weights.entries()) {
        for (let j = 0; j < n; j++) {
          audio.sfx('tick', { index: ++k });
          p.glow(xs[i]! , -46 + PLANK_Y + s * 20, 30 + j * 4, 260);
          await p.sleep(330);
        }
        await p.sleep(300);
      }
      await p.sleep(500);
    },
    async correct(p, id) {
      const o = optionOf(p, id);
      if (o.type !== 'inventos-weight') return;
      for (const g of gap) (g as Img).setVisible(false);
      const mate = weight(scene, o.n, spot, -80).setAlpha(0);
      board.add(mate);
      await p.tween({ targets: mate, y: 0, alpha: 1, duration: 320, ease: 'Quad.easeIn' });
      audio.sfx('inventos-encaja');
      await p.tween({ targets: board, angle: 0, duration: 700, ease: 'Back.easeOut' });
    },
  };
  return fit(scene, all, 2 * HALF + 70, 290, w, h, 1.3, act);
}

type Machine = 'inventos-push' | 'inventos-chain' | 'inventos-gears' | 'inventos-gear' | 'inventos-spin' | 'inventos-turns' | 'inventos-circuit' | 'inventos-board' | 'inventos-wire' | 'inventos-tangle' | 'inventos-toy' | 'inventos-piece' | 'inventos-seesaw' | 'inventos-lift' | 'inventos-balance' | 'inventos-weight';

export const MACHINE_VISUALS: Pick<VisualDrawers<Visual>, Machine> = {
  'inventos-push': (scene, _v, w, h) => push(scene, w, h),
  'inventos-chain': chain,
  'inventos-gears': gears,
  // A la misma escala todas: se comparan por su tamaño.
  'inventos-gear': (scene, v, w, h) => fit(scene, [art.gear(scene, v.teeth, M, art.IRON_LIGHT)], 20 * M + 14, 20 * M + 14, w, h, 1.3),
  'inventos-spin': (scene, v, w, h) => fit(scene, [art.spinArrow(scene, 50, v.spin, art.SIGNAL, 15).setY(10)], 150, 136, w, h, 1.3),
  'inventos-turns': (scene, v, w, h) => {
    const wheel: Thing = art.gear(scene, 12, 6, v.yes ? art.COPPER : art.STEEL);
    const sign = v.yes
      ? art.spinArrow(scene, 54, 1, art.SIGNAL, 11)
      : bakeShared(scene, 'inventos-quieta', { x: -60, y: -60, width: 120, height: 120 }, (g) => g.lineStyle(13, art.SIGNAL).lineBetween(-38, -38, 38, 38).lineBetween(-38, 38, 38, -38));
    return fit(scene, [wheel, sign], 150, 140, w, h, 1.3);
  },
  'inventos-circuit': wholeCircuit,
  'inventos-board': board,
  'inventos-wire': (scene, v, w, h) => fit(scene, [art.wire(scene, v.wire, 110, 27)], 140, 140, w, h, 1.2),
  'inventos-tangle': tangle,
  'inventos-toy': toy,
  'inventos-piece': (scene, v, w, h) => fit(scene, [pieceImage(scene, v.piece, 0, 0, 150)], 150, 135, w, h, 1.2),
  'inventos-seesaw': seesaw,
  'inventos-lift': lift,
  'inventos-balance': balance,
  'inventos-weight': (scene, v, w, h) => fit(scene, [weight(scene, v.n, 0, 54)], 126, 128, w, h, 1.3),
};
