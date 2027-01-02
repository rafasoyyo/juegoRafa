/** Dibujos de las pruebas del viaje: el cohete, las luces, el robot, los astronautas, las filas y los laberintos. */

import { runProgram } from '../../../learning/challenges/arrow-robot';
import type { Dir } from '../../../learning/quiz/types';
import type { Mark, PlanetColor, Visual } from '../../../learning/quiz/worlds/mundo-11/kinds';
import { audio } from '../../audio/audio-engine';
import { bakeShared } from '../../ui/bake';
import { drawExtraVisual } from '../../ui/quiz/art';
import type { VisualDrawers } from '../view-entry';
import * as art from './art';
import { fit, hole, next, pulse, range, type Act, type At, type Box, type Img, type Part, type Play, type S } from './quiz-kit';

type Of<T extends Visual['type']> = Extract<Visual, { type: T }>;
const WAY: Readonly<Record<Dir, At>> = { up: { x: 0, y: -1 }, right: { x: 1, y: 0 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 } };
const TURN: Readonly<Record<Dir, number>> = { up: 0, right: 90, down: 180, left: 270 };

export const PLANET: Readonly<Record<PlanetColor, readonly [color: number, shade: number]>> = { rojo: [0xd9744a, 0xa84f2c], azul: [0x6fb7ea, 0x2c5fa8], violeta: [0xa98bee, 0x6e54b4], dorado: [0xe7b96a, 0xbc8440] };

/** Un dibujo de `public/assets/svg` centrado, que cabe en `w` × `h`. */
export function picture(scene: S, name: string, x: number, y: number, w: number, h: number): Img {
  const img = scene.add.image(x, y, `universo-${name}`);
  return img.setScale(Math.min(w / img.width, h / img.height));
}

/** Señal de `size` px: cada una con su figura y su color. */
export function markAt(scene: S, m: Mark, x: number, y: number, size: number): Img {
  switch (m) {
    case 'planeta':
      return art.planet(scene, 30, 0xe7b96a, 0xbc8440, 1).setPosition(x, y).setScale(size / 90);
    case 'estrella':
      return art.star(scene, 40, art.MAGENTA).setPosition(x, y).setScale(size / 84);
    case 'luna':
      return bakeShared(scene, 'universo-media-luna', { x: -40, y: -40, width: 80, height: 80 }, (g) => {
        // El disco menos otro corrido: se rellena a franjas, sin borrar nada de detrás.
        g.fillStyle(0x6f9fe0);
        for (let py = -37; py < 37; py++) {
          const half = Math.sqrt(37 * 37 - py * py);
          const dy = py + 9;
          const cut = Math.abs(dy) < 31 ? 17 - Math.sqrt(31 * 31 - dy * dy) : half;
          if (cut > -half) g.fillRect(-half, py, Math.min(cut, half) + half, 1.6);
        }
      }).setPosition(x, y).setScale(size / 84);
    case 'cohete':
      return picture(scene, 'cohete', x, y, size, size);
  }
}

// --- El cohete

const DOT = (scene: S, x: number, y: number, r = 5, color: number = art.STAR): Img => bakeShared(scene, `universo-punto-${r}-${color}`, { x: -r, y: -r, width: 2 * r, height: 2 * r }, (g) => g.fillStyle(color).fillCircle(0, 0, r)).setPosition(x, y);

function route(scene: S, v: Of<'universo-route'>, w: number, h: number): Box {
  const d = WAY[v.to];
  const far = { x: d.x * 190, y: d.y * 132 };
  const rocket = picture(scene, 'cohete', 0, 0, 120, 124);
  const [color, shade] = PLANET[v.color];
  const goal = art.planet(scene, 36, color, shade, v.color === 'dorado' ? 1 : 0).setPosition(far.x, far.y);
  const go = async (p: Play, upTo: number, ms: number): Promise<void> => {
    await p.tween({ targets: rocket, angle: TURN[v.to] > 180 ? -90 : TURN[v.to], duration: 320, ease: 'Sine.easeInOut' });
    audio.sfx('universo-fuuu');
    await p.tween({ targets: rocket, x: far.x * upTo, y: far.y * upTo, duration: ms, ease: 'Sine.easeInOut' });
  };
  const act: Act = {
    idle: () => [pulse(scene, goal, { scale: 1.1 })],
    async hint(p) {
      // Un dedo de luz va del cohete al planeta.
      for (const k of [0, 0.35, 0.7, 1]) {
        audio.sfx('tick', { index: 1 + k * 4 });
        p.glow(far.x * k, far.y * k, 40, 900);
        await p.sleep(320);
      }
      await p.sleep(900);
    },
    correct: (p) => go(p, 0.72, 620),
  };
  return fit(scene, [goal, rocket], 560, 356, w, h, 1.2, act);
}

function turn(scene: S, v: Of<'universo-turn'>, w: number, h: number): Box {
  const R = 112;
  const from = TURN[v.from];
  const rocket = picture(scene, 'cohete', 0, 0, 140, 150).setAngle(from);
  // Arco desde donde apunta hasta donde acaba.
  const curve = bakeShared(scene, `universo-giro-${from}-${v.turns}`, { x: -150, y: -150, width: 300, height: 300 }, (g) => {
    const dir = Math.sign(v.turns);
    const at = (deg: number, r = R): At => ({ x: Math.sin((deg * Math.PI) / 180) * r, y: -Math.cos((deg * Math.PI) / 180) * r });
    const [a, b] = [from + dir * 12, from + v.turns * 90 - dir * 14];
    g.lineStyle(13, art.ORANGE).strokePoints(range(25).map((k) => at(a + ((b - a) * k) / 24)) as Phaser.Math.Vector2[]);
    const [tip, p, q] = [at(b + dir * 17), at(b, R - 24), at(b, R + 24)];
    g.fillStyle(art.ORANGE).fillTriangle(tip.x, tip.y, p.x, p.y, q.x, q.y);
  });
  const spin = async (p: Play, ms: number): Promise<void> => {
    audio.sfx('universo-motor');
    await p.tween({ targets: rocket, angle: `+=${v.turns * 90}`, duration: ms, ease: 'Sine.easeInOut' });
  };
  const act: Act = {
    idle: () => [pulse(scene, curve, { alpha: 0.45 })],
    async hint(p) {
      await p.sleep(300);
      await spin(p, 1500);
      const end = from + v.turns * 90;
      p.glow(Math.sin((end * Math.PI) / 180) * 84, -Math.cos((end * Math.PI) / 180) * 84, 40, 1100);
      await p.sleep(1300);
    },
    async correct(p) {
      await spin(p, 600);
      audio.sfx('universo-fuuu');
      const a = ((from + v.turns * 90) * Math.PI) / 180;
      await p.tween({ targets: rocket, x: Math.sin(a) * 70, y: -Math.cos(a) * 70, duration: 380, ease: 'Quad.easeIn' });
    },
  };
  return fit(scene, [curve, rocket], 330, 300, w, h, 1.2, act);
}

// --- Las luces

const LIGHT_STEP = 92;
function panel(scene: S, v: Of<'universo-panel'>, w: number, h: number): Box {
  const n = v.lights.length;
  const x = (k: number): number => (k - (n - 1) / 2) * LIGHT_STEP;
  const lamps = v.lights.map((l, k) => art.lamp(scene, l, 36).setPosition(x(k), v.back ? -24 : 0));
  const size = lamps[0]!.scaleX;
  const parts: Part[] = [...lamps];
  // Del revés: la flecha vuelve hacia atrás.
  const sign = v.back ? next(scene, 0, 50, 1, art.ORANGE).setDisplaySize(n * LIGHT_STEP - 30, 44).setFlipX(true) : undefined;
  if (sign) parts.push(sign);
  const play = async (p: Play, ms: number): Promise<void> => {
    const order = v.back ? range(n).reverse() : range(n);
    for (const k of order) {
      audio.sfx('universo-luz', { index: art.LIGHT_NOTE[v.lights[k]!] });
      p.glow(x(k), lamps[k]!.y, 52, ms);
      await p.tween({ targets: lamps[k], scale: size * 1.22, duration: ms / 2, yoyo: true, ease: 'Sine.easeOut' });
    }
  };
  const act: Act = {
    idle: () => (sign ? [pulse(scene, sign, { x: -12 })] : []),
    async hint(p) {
      await play(p, 620);
      await p.sleep(700);
    },
    correct: (p) => play(p, 220),
  };
  return fit(scene, parts, n * LIGHT_STEP + 30, v.back ? 176 : 120, w, h, 1.5, act);
}

const lights = (scene: S, v: Of<'universo-lights'>, w: number, h: number): Box => {
  const n = v.lights.length;
  return fit(scene, v.lights.map((l, k) => art.lamp(scene, l, 30).setPosition((k - (n - 1) / 2) * 68, 0)), n * 68, 70, w, h, 1.3);
};

// --- El robot

const CELL = 62;
const strip = (scene: S, dirs: readonly Dir[], x: number, y: number, step = 52, color: number = art.INK): Img[] => dirs.map((d, k) => art.arrow(scene, d, 38, color).setPosition(x + (k - (dirs.length - 1) / 2) * step, y));

function board(scene: S, v: Of<'universo-board'>, w: number, h: number): Box {
  const { board: b } = v;
  const gw = b.cols * CELL + 20;
  const side = v.words ? 400 : v.program ? v.program.length * 52 + 30 : 0;
  const nw = gw + (side ? side + 30 : 0);
  const grid = art.grid(scene, b, CELL, -nw / 2 + gw / 2, 0);
  const parts: Part[] = [...grid.parts];
  const sx = nw / 2 - side / 2;
  for (const { at, mark } of v.marks) {
    const p = grid.at(at.row, at.col);
    parts.push(markAt(scene, mark, p.x, p.y, CELL * 0.72));
  }
  // El robot va por encima de las señales.
  parts.push(grid.robot);
  const arrows: Img[] = [];
  if (v.program) {
    parts.push(bakeShared(scene, `universo-tira-${side}`, { x: -side / 2, y: -34, width: side, height: 68 }, (g) => g.fillStyle(art.PALE).fillRoundedRect(-side / 2, -34, side, 68, 16)).setPosition(sx, 0));
    arrows.push(...strip(scene, v.program, sx, 0));
    parts.push(...arrows);
  }
  const word = v.words?.[0];
  if (word) {
    parts.push(bakeShared(scene, 'universo-escrito', { x: -200, y: -75, width: 400, height: 150 }, (g) => g.fillStyle(art.PALE).fillRoundedRect(-200, -75, 400, 150, 18)).setPosition(sx, 0));
    const text = drawExtraVisual(scene, word, 372, 136);
    if (text) parts.push(text.setPosition(sx, 0));
  }
  /** Lo que se enseña: el programa de la pregunta o, si se elige entero, el que llega. */
  const programOf = (p: Play): readonly Dir[] => {
    if (v.program) return v.program;
    if (word?.picture.type === 'universo-program') return word.picture.dirs;
    const right = p.question.answer.form === 'choice' ? p.question.options[p.question.answer.correct[0]!]?.visual : undefined;
    return right?.type === 'universo-program' ? right.dirs : [];
  };
  const walk = async (p: Play, dirs: readonly Dir[], ms: number): Promise<void> => {
    const { cells } = runProgram({ goal: { row: -1, col: -1 }, ...b }, dirs);
    for (const [k, c] of cells.slice(1).entries()) {
      const to = grid.at(c.row, c.col);
      audio.sfx('universo-paso', { index: k });
      const a = arrows[k];
      if (a) p.glow(a.x, a.y, 30, ms);
      await p.tween({ targets: grid.robot, x: to.x, y: to.y, duration: ms, ease: 'Sine.easeInOut' });
      await p.sleep(ms * 0.35);
    }
  };
  const act: Act = {
    async hint(p) {
      const dirs = programOf(p);
      const whole = v.program !== undefined;
      const goal = b.goal ? grid.at(b.goal.row, b.goal.col) : undefined;
      if (goal) {
        p.glow(goal.x, goal.y, 40, 900);
        audio.sfx('universo-pitido');
        await p.sleep(900);
      }
      // Con tiras enteras, solo el principio del camino.
      await walk(p, whole ? dirs : dirs.slice(0, -1), 520);
      await p.sleep(800);
    },
    async correct(p) {
      await walk(p, programOf(p), 230);
      audio.sfx('universo-bateria');
      const at = grid.battery ?? grid.robot;
      await p.tween({ targets: at, y: at.y - 14, duration: 150, yoyo: true, ease: 'Sine.easeOut' });
    },
  };
  return fit(scene, parts, nw, b.rows * CELL + 24, w, h, 1.35, act);
}

const program = (scene: S, v: Of<'universo-program'>, w: number, h: number): Box => fit(scene, strip(scene, v.dirs, 0, 0, 46), v.dirs.length * 46, 60, w, h, 1.3);

// --- Encima, debajo, izquierda y derecha

function ship(scene: S, v: Of<'universo-ship'>, w: number, h: number): Box {
  const s = v.above ? -1 : 1;
  const hull = picture(scene, 'nave', 0, -s * 40, 160, 90);
  const thing = markAt(scene, v.mark, 0, s * 52, 66);
  const act: Act = {
    idle: () => [pulse(scene, thing, { y: thing.y + 8 })],
    async hint(p) {
      p.glow(0, hull.y, 62, 1700);
      await p.sleep(600);
      audio.sfx('universo-pista', { index: v.above ? 1 : 0 });
      p.glow(0, thing.y, 46, 1500);
      await p.sleep(1500);
    },
  };
  return fit(scene, [hull, thing], 190, 176, w, h, 1.5, act);
}

const ES = { left: 'izquierda', right: 'derecha' } as const;
const ASTRO_H = 176;
/** Dónde queda la mano encendida, desde el centro del dibujo. */
const HAND = { x: 50, y: -58 } as const;
function astronaut(scene: S, v: Of<'universo-astronaut'>, w: number, h: number): Box {
  const key = (front: boolean, side: 'left' | 'right'): string => `universo-astro-${front ? 'frente' : 'espalda'}-${ES[side]}`;
  const body = picture(scene, key(v.front, v.side).slice('universo-'.length), 0, 0, 200, ASTRO_H);
  const size = body.scaleX;
  const other = v.side === 'left' ? 'right' : 'left';
  /** Da media vuelta: la mano es la misma, pero sale al otro lado. */
  const about = async (p: Play, ms: number): Promise<void> => {
    await p.tween({ targets: body, scaleX: 0, duration: ms, ease: 'Sine.easeIn' });
    body.setTexture(key(!v.front, other));
    await p.tween({ targets: body, scaleX: size, duration: ms, ease: 'Sine.easeOut' });
  };
  const turns = (p: Play): boolean => p.question.options.some((o) => o.visual.type === 'universo-astronaut');
  const act: Act = {
    async hint(p) {
      const s = v.side === 'left' ? -1 : 1;
      audio.sfx('universo-pista');
      p.glow(s * HAND.x, HAND.y, 30, 900);
      await p.sleep(900);
      if (turns(p)) {
        await about(p, 380);
        audio.sfx('universo-pista', { index: 1 });
        p.glow(-s * HAND.x, HAND.y, 30, 1200);
      }
      await p.sleep(1200);
    },
    async correct(p) {
      if (turns(p)) await about(p, 200);
      audio.sfx('universo-saludo');
      await p.tween({ targets: body, y: -14, duration: 150, yoyo: true, repeat: 1, ease: 'Sine.easeOut' });
    },
  };
  return fit(scene, [body], 150, ASTRO_H, w, h, 1.3, act);
}

function between(scene: S, v: Of<'universo-between'>, w: number, h: number): Box {
  const s = v.ask === 'left' ? -1 : 1;
  const body = picture(scene, `astro-espalda-${ES[v.ask]}`, 0, -4, 200, ASTRO_H);
  const sign = next(scene, s * 96, 70, 0.9, art.ORANGE).setFlipX(s < 0);
  const act: Act = {
    idle: () => [pulse(scene, sign, { x: s * 110 })],
    async hint(p) {
      for (const k of [0, 0.5, 1]) {
        audio.sfx('tick', { index: 1 + k * 4 });
        p.glow(s * 180 * k, 0, k === 1 ? 56 : 34, 1000);
        await p.sleep(360);
      }
      await p.sleep(900);
    },
  };
  return fit(scene, [markAt(scene, v.left, -180, 0, 92), markAt(scene, v.right, 180, 0, 92), body, sign], 470, 190, w, h, 1.4, act);
}

const bigArrow = (scene: S, v: Of<'universo-arrow'>, w: number, h: number): Box => {
  const d = WAY[v.dir];
  // En la pantalla oscura, clara; en los botones, oscura.
  const dark = h <= 200;
  const img = art.arrow(scene, v.dir, 96, dark ? art.INK : art.TEAL);
  const act: Act = {
    idle: () => [pulse(scene, img, { x: d.x * 12, y: d.y * 12 })],
    async hint(p) {
      for (const k of [-1, 0, 1]) {
        audio.sfx('tick', { index: k + 2 });
        p.glow(d.x * 44 * k, d.y * 44 * k, 34, 900);
        await p.sleep(300);
      }
      await p.sleep(900);
    },
  };
  return fit(scene, [img], dark ? 128 : 240, 128, w, h, 1.3, act);
};

// --- Filas que se ordenan

const FRAME = { w: 150, h: 132 } as const;
const GAP = 42;
function row(scene: S, v: Of<'universo-row'>, w: number, h: number): Box {
  const n = v.items.length;
  const step = FRAME.w + GAP;
  // Las casillas que crecen dicen qué va en cada una: de pequeño a grande.
  const size = (i: number): number => (v.grows ? 0.7 + (0.3 * i) / (n - 1) : 1);
  const spots = v.items.map((_, i): At => ({ x: (i - (n - 1) / 2) * step, y: 0 }));
  const empty = v.items.filter((x) => !x).length;
  const holders = v.items.map((item, i) => {
    const k = size(i);
    const bed = item
      ? [bakeShared(scene, 'universo-casilla', { x: -FRAME.w / 2, y: -FRAME.h / 2, width: FRAME.w, height: FRAME.h }, (g) => g.fillStyle(art.METAL).fillRoundedRect(-FRAME.w / 2, -FRAME.h / 2, FRAME.w, FRAME.h, 16).fillStyle(art.PALE).fillRoundedRect(-FRAME.w / 2 + 5, -FRAME.h / 2 + 5, FRAME.w - 10, FRAME.h - 10, 12))]
      : hole(scene, 0, 0, FRAME.w, FRAME.h, empty === 1);
    const body = item ? drawExtraVisual(scene, item, FRAME.w - 20, FRAME.h - 20) : null;
    return scene.add.container(spots[i]!.x, 0, [...bed, ...(body ? [body] : [])]).setScale(k);
  });
  const frames = spots.flatMap((s, i) => (v.items[i] ? [] : [{ ...s, w: FRAME.w - 20, h: FRAME.h - 20 }]));
  const act: Act = {
    ...(v.tap ? { slots: spots.map((s) => ({ ...s, w: FRAME.w, h: FRAME.h })) } : {}),
    frames,
    async hint(p) {
      // Se iluminan, en su orden, los que están bien; el que estorba se queda apagado.
      const good = v.tap && p.question.answer.form === 'choice' ? p.question.answer.correct[0] : -1;
      let k = 0;
      for (const [i, s] of spots.entries()) {
        if (i === good) continue;
        audio.sfx('tick', { index: ++k });
        p.glow(s.x, 0, 80, 2200 - k * 400);
        await p.sleep(430);
      }
      await p.sleep(1500);
    },
    async correct(p, id) {
      if (v.tap) {
        audio.sfx('universo-bateria');
        await p.tween({ targets: holders[id], y: -34, angle: 5, duration: 220, yoyo: true, ease: 'Sine.easeOut' });
        return;
      }
      const at = frames[0];
      if (frames.length !== 1 || !at) return;
      const answer = drawExtraVisual(scene, p.question.options[id]!.visual, at.w, at.h);
      if (!answer) return;
      const scale = answer.scale;
      // El «?» deja su sitio a la respuesta.
      for (const mark of holders[v.items.indexOf(null)]!.list.slice(1)) (mark as Img).setVisible(false);
      answer.setPosition(at.x, at.y).setScale(scale * 1.5).setAlpha(0);
      holders[0]!.parentContainer.add(answer);
      await p.tween({ targets: answer, scale, alpha: 1, duration: 320, ease: 'Back.easeIn' });
      audio.sfx('universo-bateria');
      await p.sleep(400);
    },
  };
  return fit(scene, [...range(n - 1).map((i) => next(scene, spots[i]!.x + step / 2, 0, 0.45)), ...holders], n * step - GAP + 6, FRAME.h + 8, w, h, 1.4, act);
}

const vignette = (scene: S, v: Of<'universo-vignette'>, w: number, h: number): Box => fit(scene, [picture(scene, `vineta-${v.n}`, 0, 0, 120, 130)], 120, 130, w, h, 1.3);

const countdown = (scene: S, v: Of<'universo-countdown'>, w: number, h: number): Box =>
  fit(
    scene,
    [
      bakeShared(scene, `universo-cuenta-${v.left}`, { x: -44, y: -66, width: 88, height: 132 }, (g) => {
        g.fillStyle(art.METAL_DARK).fillRect(-5, 40, 10, 24).fillRoundedRect(-30, 56, 60, 9, 4).fillStyle(art.NIGHT).fillRoundedRect(-22, -64, 44, 110, 14);
        for (let k = 0; k < 4; k++) g.fillStyle(k >= 4 - v.left ? art.STAR : 0x4a4a78).fillCircle(0, -48 + k * 26, 10);
      }),
    ],
    88,
    132,
    w,
    h,
    1.3,
  );

// --- Los laberintos

const LANE = 104;
const SPAN = 250;
/** Cohete que sale por un camino, de lado. */
const startRocket = (scene: S, y: number, color: number): Box =>
  scene.add.container(-SPAN - 40, y, [
    bakeShared(scene, `universo-salida-${color}`, { x: -44, y: -44, width: 88, height: 88 }, (g) => g.fillStyle(color).fillCircle(0, 0, 43).fillStyle(art.PAPER).fillCircle(0, 0, 36)),
    picture(scene, 'cohete', 0, 0, 62, 64).setAngle(90),
  ]);
const LANES = [art.BLUE, art.ORANGE, art.MAGENTA] as const;
/** Un camino: borde oscuro, para que se vea cuál pasa por encima. */
function paintWay(g: Phaser.GameObjects.Graphics, points: readonly At[]): void {
  for (const [width, color] of [[24, art.NIGHT], [13, art.PANEL]] as const) {
    g.lineStyle(width, color).strokePoints(points as Phaser.Math.Vector2[]);
    for (const q of points) g.fillStyle(color).fillCircle(q.x, q.y, width / 2);
  }
}
/** Lleva una luz por el camino `point`, de `a` a `b`. */
async function follow(scene: S, p: Play, into: Box, point: (t: number) => At, a: number, b: number, ms: number): Promise<void> {
  const spark = DOT(scene, 0, 0, 13);
  into.add(spark);
  const t = { k: a };
  await p.tween({
    targets: t,
    k: b,
    duration: ms,
    ease: 'Sine.easeInOut',
    onUpdate: () => {
      const q = point(t.k);
      spark.setPosition(q.x, q.y);
    },
  });
  spark.destroy();
}

function maze(scene: S, v: Of<'universo-maze'>, w: number, h: number): Box {
  const n = v.to.length;
  const y = (k: number): number => (k - (n - 1) / 2) * LANE * (n === 2 ? 1.3 : 1);
  const point = (i: number) => (t: number): At => {
    const s = t * t * (3 - 2 * t);
    return { x: -SPAN + 2 * SPAN * t, y: y(i) + (y(v.to[i]!) - y(i)) * s };
  };
  const top = y(0) - 20;
  const ways = bakeShared(scene, `universo-caminos-${v.to.join('')}`, { x: -SPAN - 14, y: top, width: 2 * SPAN + 28, height: -2 * top }, (g) => {
    for (let i = 0; i < n; i++) paintWay(g, range(41).map((k) => point(i)(k / 40)));
  });
  const ends = range(n).map((k) => (k === v.comet ? picture(scene, 'cometa', SPAN + 56, y(k), 120, 96) : picture(scene, 'asteroide', SPAN + 48, y(k), 78, 74)));
  const rockets = range(n).map((i) => startRocket(scene, y(i), LANES[i]!));
  const good = v.to.indexOf(v.comet);
  const act: Act = {
    slots: range(n).map((i) => ({ x: -SPAN - 40, y: y(i), w: 124, h: LANE - 4 })),
    idle: () => [pulse(scene, ends[v.comet]!, { scale: ends[v.comet]!.scaleX * 1.1 })],
    async hint(p) {
      // Se vuelve desde el cometa, hasta pasar el cruce.
      audio.sfx('universo-motor');
      await follow(scene, p, rockets[0]!.parentContainer, point(good), 1, 0.22, 1800);
      await p.sleep(500);
    },
    async correct(p) {
      audio.sfx('universo-fuuu');
      const t = { k: 0 };
      await p.tween({
        targets: t,
        k: 1,
        duration: 1000,
        ease: 'Sine.easeInOut',
        onUpdate: () => {
          const q = point(good)(t.k);
          rockets[good]!.setPosition(q.x, q.y);
        },
      });
      audio.sfx('universo-estrella', { index: 8 });
    },
  };
  return fit(scene, [ways, ...ends, ...rockets], 2 * SPAN + 240, n * LANE * (n === 2 ? 1.3 : 1) + 10, w, h, 1.4, act);
}

function rule(scene: S, v: Of<'universo-rule'>, w: number, h: number): Box {
  const n = v.lanes.length;
  const y = (k: number): number => (k - (n - 1) / 2) * LANE;
  // Van rectos por sus señales y se juntan en el cometa.
  const point = (i: number) => (t: number): At => {
    const s = Math.max(0, (t - 0.68) / 0.32);
    return { x: -SPAN + 2 * SPAN * t, y: y(i) * (1 - s * s * (3 - 2 * s)) };
  };
  const markT = (k: number): number => 0.17 + k * 0.2;
  const ways = bakeShared(scene, 'universo-caminos-regla', { x: -SPAN - 14, y: y(0) - 20, width: 2 * SPAN + 28, height: 2 * LANE + 40 }, (g) => {
    for (const i of [0, 2, 1]) paintWay(g, range(41).map((k) => point(i)(k / 40)));
  });
  const marks = v.lanes.map((lane, i) => lane.map((m, k) => markAt(scene, m, point(i)(markT(k)).x, y(i), 58)));
  const beds = v.lanes.flatMap((lane, i) => lane.map((_, k) => DOT(scene, point(i)(markT(k)).x, y(i), 38, art.NIGHT)));
  const rockets = range(n).map((i) => startRocket(scene, y(i), art.PANEL));
  // La regla: solo por esta señal.
  const sign = scene.add.container(SPAN + 46, y(0) - 4, [
    bakeShared(scene, 'universo-regla', { x: -46, y: -46, width: 92, height: 92 }, (g) => g.fillStyle(art.ORANGE).fillRoundedRect(-45, -45, 90, 90, 20).fillStyle(art.PAPER).fillRoundedRect(-37, -37, 74, 74, 14)),
    markAt(scene, v.rule, 0, 0, 62),
  ]);
  const good = v.lanes.findIndex((l) => l.every((m) => m === v.rule));
  const act: Act = {
    slots: range(n).map((i) => ({ x: -SPAN - 40, y: y(i), w: 124, h: LANE - 4 })),
    idle: () => [pulse(scene, sign, { scale: 1.08 })],
    async hint(p) {
      p.glow(sign.x, sign.y, 56, 1200);
      await p.sleep(700);
      // En cada camino se para en la señal que no es.
      for (const i of range(n)) {
        const bad = v.lanes[i]!.findIndex((m) => m !== v.rule);
        if (bad < 0) continue;
        const at = markT(bad);
        await follow(scene, p, sign.parentContainer, point(i), 0, at, 300 + at * 900);
        audio.sfx('universo-apaga');
        await p.tween({ targets: marks[i]![bad], angle: 14, duration: 90, yoyo: true, repeat: 3 });
      }
      await p.sleep(700);
    },
    async correct(p) {
      audio.sfx('universo-fuuu');
      const t = { k: 0 };
      let heard = 0;
      await p.tween({
        targets: t,
        k: 1,
        duration: 1200,
        onUpdate: () => {
          const q = point(good)(t.k);
          rockets[good]!.setPosition(q.x, q.y);
          if (heard < 3 && t.k > markT(heard)) audio.sfx('universo-estrella', { index: 2 * heard++ });
        },
      });
    },
  };
  return fit(scene, [ways, ...beds, ...marks.flat(), picture(scene, 'cometa', SPAN + 50, 0, 120, 96), sign, ...rockets], 2 * SPAN + 240, 3 * LANE + 16, w, h, 1.4, act);
}

type Flight = 'universo-route' | 'universo-turn' | 'universo-arrow' | 'universo-panel' | 'universo-lights' | 'universo-board' | 'universo-program' | 'universo-mark' | 'universo-ship' | 'universo-astronaut' | 'universo-between' | 'universo-row' | 'universo-vignette' | 'universo-countdown' | 'universo-maze' | 'universo-rule' | 'universo-spot';

export const FLIGHT_VISUALS: Pick<VisualDrawers<Visual>, Flight> = {
  'universo-route': route,
  'universo-turn': turn,
  'universo-arrow': bigArrow,
  'universo-panel': panel,
  'universo-lights': lights,
  'universo-board': board,
  'universo-program': program,
  'universo-mark': (scene, v, w, h) => fit(scene, [markAt(scene, v.mark, 0, 0, 100)], 110, 110, w, h, 1.3),
  'universo-ship': ship,
  'universo-astronaut': astronaut,
  'universo-between': between,
  'universo-row': row,
  'universo-vignette': vignette,
  'universo-countdown': countdown,
  'universo-maze': maze,
  'universo-rule': rule,
  'universo-spot': (scene) => scene.add.container(0, 0),
};
