/** Dibujos de las pruebas del cielo y de la estación: planetas, pistas, constelaciones, cajas y módulos. */

import { meets } from '../../../learning/challenges/shuttle';
import type { PieceColor, PieceShape, Spot, Visual } from '../../../learning/quiz/worlds/mundo-11/kinds';
import { fromFront } from '../../../learning/quiz/worlds/mundo-11/sky';
import { audio } from '../../audio/audio-engine';
import { bakeShared } from '../../ui/bake';
import { drawExtraVisual } from '../../ui/quiz/art';
import type { VisualDrawers } from '../view-entry';
import * as art from './art';
import { fit, next, pulse, range, type Act, type At, type Box, type Img, type Part, type S } from './quiz-kit';
import { markAt, picture, PLANET } from './quiz-flight';

type Of<T extends Visual['type']> = Extract<Visual, { type: T }>;
type G = Phaser.GameObjects.Graphics;
const LINE = 0xbfe6ff;

// --- Planetas

const RADIUS = [0, 15, 24, 34, 45] as const;
/** A la misma escala todos: se comparan por su tamaño. */
const planet = (scene: S, v: Of<'universo-planet'>, w: number, h: number): Box => fit(scene, [art.planet(scene, RADIUS[v.size]!, ...PLANET[v.color], v.rings)], v.rings > 0 ? 190 : 110, 110, w, h, 1.3);

function wanted(scene: S, v: Of<'universo-wanted'>, w: number, h: number): Box {
  const sizes = [18, 32, 48];
  const on = v.size === 'grande' ? 2 : 0;
  const xs = [-104, -34, 72];
  const dots = sizes.map((r, k) =>
    bakeShared(scene, `universo-tamano-${r}-${k === on}`, { x: -r - 12, y: -r - 12, width: 2 * r + 24, height: 2 * r + 24 }, (g) => {
      if (k === on) g.lineStyle(6, art.ORANGE).strokeCircle(0, 0, r + 8);
      g.fillStyle(k === on ? art.STAR : 0x6e6aa8).fillCircle(0, 0, r);
    }).setPosition(xs[k]!, 0),
  );
  const act: Act = { idle: () => [pulse(scene, dots[on]!, { scale: 1.12 })] };
  return fit(scene, dots, 300, 130, w, h, 1.5, act);
}

// --- El alienígena y sus pistas

const alien = (scene: S, v: Of<'universo-alien'>, w: number, h: number): Box => fit(scene, [art.alien(scene, v.alien, 130)], 124, 130, w, h, 1.3);

function clues(scene: S, v: Of<'universo-clues'>, w: number, h: number): Box {
  const words = v.words ?? [];
  const wordW = words.length > 1 ? 330 : 270;
  const sizes = [...words.map(() => wordW), ...v.clues.map(() => 124)];
  const nw = sizes.reduce((a, b) => a + b + 24, -24);
  let x = -nw / 2;
  const spots = sizes.map((s): At => {
    const at = { x: x + s / 2, y: 0 };
    x += s + 24;
    return at;
  });
  const parts: Part[] = [];
  words.forEach((word, k) => {
    const at = spots[k]!;
    parts.push(bakeShared(scene, `universo-ficha-${wordW}`, { x: -wordW / 2, y: -62, width: wordW, height: 124 }, (g) => g.fillStyle(art.PALE).fillRoundedRect(-wordW / 2, -62, wordW, 124, 18)).setPosition(at.x, 0));
    const text = drawExtraVisual(scene, word, wordW - 24, 112);
    if (text) parts.push(text.setPosition(at.x, 0));
  });
  v.clues.forEach((c, k) => parts.push(art.clue(scene, c, 124).setPosition(spots[words.length + k]!.x, 0)));
  const act: Act = {
    async hint(p) {
      // Cada pista con todos los que la cumplen: solo uno se ilumina con las dos.
      for (const [k, c] of v.clues.entries()) {
        audio.sfx('universo-pista', { index: k });
        p.glow(spots[words.length + k]!.x, 0, 72, 1500);
        for (const o of p.question.options) if (o.visual.type === 'universo-alien' && meets(o.visual.alien, c)) p.option(o.id, 1400);
        await p.sleep(1900);
      }
    },
    correct: async (p) => {
      audio.sfx('universo-saludo');
      await p.sleep(400);
    },
  };
  return fit(scene, parts, nw, 126, w, h, 1.5, act);
}

// --- Constelaciones

function paintFigure(g: G, stars: readonly Spot[], at: (s: Spot) => At, line: number, color: number, r: number, skip = -1): void {
  g.lineStyle(r * 0.34, line);
  for (let k = 1; k < stars.length; k++) {
    if (k === skip || k - 1 === skip) continue;
    const [a, b] = [at(stars[k - 1]!), at(stars[k]!)];
    g.lineBetween(a.x, a.y, b.x, b.y);
  }
  stars.forEach((s, k) => k !== skip && art.paintStar(g, at(s).x, at(s).y, r, color));
}

function figure(scene: S, v: Of<'universo-figure'>, w: number, h: number): Box {
  const dark = h > 200;
  const step = 52;
  // Centrada en su propio cuadro.
  const [xs, ys] = [v.stars.map((s) => s[0]), v.stars.map((s) => s[1])];
  const [cx, cy] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
  const at = (s: Spot): At => ({ x: (s[0] - cx) * step, y: (s[1] - cy) * step });
  const half = 2.4 * step;
  const img = bakeShared(scene, `universo-figura-${v.stars.join('_')}-${dark}`, { x: -half, y: -half, width: 2 * half, height: 2 * half }, (g) => paintFigure(g, v.stars, at, dark ? LINE : 0x6e6aa8, dark ? art.STAR : art.STAR_DARK, 15));
  const tour = async (p: Parameters<NonNullable<Act['hint']>>[0], ms: number): Promise<void> => {
    for (const [k, s] of v.stars.entries()) {
      audio.sfx('universo-estrella', { index: k * 2 });
      p.glow(at(s).x, at(s).y, 28, 1500);
      await p.sleep(ms);
    }
  };
  const act: Act = {
    async hint(p) {
      await tour(p, 480);
      await p.sleep(1100);
    },
    correct: (p) => tour(p, 130),
  };
  // Las de cinco estrellas son más anchas.
  return fit(scene, [img], Math.max(...xs) > 3 ? 246 : 196, 196, w, h, 1.4, act);
}

const C = 70;
/** Cuadrícula de 4 × 4 puntos, con su primera casilla en (0, 0). */
const lattice = (scene: S): Img =>
  bakeShared(scene, 'universo-puntos', { x: -C * 0.55, y: -C * 0.55, width: C * 4.1, height: C * 4.1 }, (g) => {
    g.fillStyle(0x6e6aa8).fillRoundedRect(-C * 0.55, -C * 0.55, C * 4.1, C * 4.1, 16).fillStyle(0x1f2148).fillRoundedRect(-C * 0.55 + 4, -C * 0.55 + 4, C * 4.1 - 8, C * 4.1 - 8, 12);
    for (let k = 0; k < 16; k++) g.fillStyle(0xa9a4c2).fillCircle((k % 4) * C, Math.floor(k / 4) * C, 4);
  });
const socket = (scene: S, x: number, y: number): Img => bakeShared(scene, 'universo-sitio', { x: -24, y: -24, width: 48, height: 48 }, (g) => g.fillStyle(0x3b4080).fillCircle(0, 0, 20).lineStyle(5, art.ORANGE).strokeCircle(0, 0, 20)).setPosition(x, y);

function copy(scene: S, v: Of<'universo-copy'>, w: number, h: number): Box {
  const side = C * 4.1;
  const gap = 90;
  const origin = (k: 0 | 1): At => ({ x: (k ? gap / 2 : -gap / 2 - side) + C * 0.55, y: -side / 2 + C * 0.55 });
  const at = (k: 0 | 1) => (s: Spot): At => ({ x: origin(k).x + s[0] * C, y: origin(k).y + s[1] * C });
  const draw = (k: 0 | 1, skip: number): Img =>
    bakeShared(scene, `universo-copia-${v.stars.join('_')}-${skip}`, { x: -C * 0.5, y: -C * 0.5, width: C * 4, height: C * 4 }, (g) => paintFigure(g, v.stars, (s) => ({ x: s[0] * C, y: s[1] * C }), LINE, art.STAR, 19, skip)).setPosition(origin(k).x, origin(k).y);
  const whole = draw(1, -1).setAlpha(0);
  const holes = v.holes.map((s) => socket(scene, at(1)(s).x, at(1)(s).y));
  const lost = v.stars[v.missing]!;
  const flying = art.star(scene, 19).setPosition(at(0)(lost).x, at(0)(lost).y).setAlpha(0);
  const act: Act = {
    slots: v.holes.map((s) => ({ ...at(1)(s), w: 66, h: 66 })),
    idle: () => [pulse(scene, holes, { scale: 1.14 })],
    async hint(p) {
      // Cada estrella con su pareja; al final, la que no la tiene.
      for (const [k, s] of v.stars.entries()) {
        if (k === v.missing) continue;
        audio.sfx('universo-estrella', { index: k * 2 });
        p.glow(at(0)(s).x, at(0)(s).y, 28, 700);
        p.glow(at(1)(s).x, at(1)(s).y, 28, 700);
        await p.sleep(620);
      }
      audio.sfx('universo-pista', { index: 1 });
      p.glow(at(0)(lost).x, at(0)(lost).y, 34, 1600);
      await p.sleep(1700);
    },
    async correct(p) {
      flying.setAlpha(1);
      audio.sfx('universo-fuuu');
      await p.tween({ targets: flying, x: at(1)(lost).x, y: at(1)(lost).y, angle: 360, duration: 620, ease: 'Sine.easeInOut' });
      audio.sfx('universo-bateria');
      await p.tween({ targets: whole, alpha: 1, duration: 260 });
      await p.sleep(250);
    },
  };
  return fit(scene, [lattice(scene).setPosition(origin(0).x, origin(0).y), lattice(scene).setPosition(origin(1).x, origin(1).y), draw(0, -1), draw(1, v.missing), ...holes, whole, next(scene, 0, 0, 0.8), flying], 2 * side + gap, side + 6, w, h, 1.45, act);
}

function cross(scene: S, v: Of<'universo-cross'>, w: number, h: number): Box {
  const x0 = 10;
  const y0 = -C * 1.5 + 26;
  const at = ([c, r]: Spot): At => ({ x: x0 + c * C, y: y0 + r * C });
  const heads = v.cols.map((m, c) => markAt(scene, m, x0 + c * C, y0 - C * 0.98, 50));
  const lamps = v.rows.map((l, r) => art.lamp(scene, l, 24).setPosition(x0 - C * 1.02, y0 + r * C));
  const [ac, ar] = v.at;
  // Lo que se pide: una señal y una luz.
  const ask = scene.add.container(-250, 0, [
    bakeShared(scene, 'universo-pedido', { x: -58, y: -100, width: 116, height: 200 }, (g) => {
      g.fillStyle(art.ORANGE).fillRoundedRect(-58, -100, 116, 200, 22).fillStyle(art.NIGHT).fillRoundedRect(-51, -93, 102, 186, 16);
      g.fillStyle(art.PAPER).fillRect(-11, -2, 22, 5).fillRect(-2, -11, 5, 22);
    }),
    markAt(scene, v.cols[ac]!, 0, -50, 66),
    art.lamp(scene, v.rows[ar]!, 30).setPosition(0, 52),
  ]);
  const holes = v.holes.map((s) => socket(scene, at(s).x, at(s).y));
  const star = art.star(scene, 22).setPosition(ask.x, 0).setAlpha(0);
  const act: Act = {
    slots: v.holes.map((s) => ({ ...at(s), w: 68, h: 68 })),
    idle: () => [pulse(scene, holes, { scale: 1.14 })],
    async hint(p) {
      // La columna hacia abajo y la fila hacia la derecha: se cruzan en la casilla.
      audio.sfx('universo-pista');
      p.glow(heads[ac]!.x, heads[ac]!.y, 34, 2600);
      for (const r of range(4)) {
        p.glow(at([ac, r]).x, at([ac, r]).y, 26, 1900 - r * 160);
        await p.sleep(160);
      }
      await p.sleep(500);
      audio.sfx('universo-pista', { index: 1 });
      p.glow(lamps[ar]!.x, lamps[ar]!.y, 34, 1900);
      for (const c of range(4)) {
        p.glow(at([c, ar]).x, at([c, ar]).y, 26, 1500 - c * 160);
        await p.sleep(160);
      }
      await p.sleep(1500);
    },
    async correct(p) {
      star.setAlpha(1);
      audio.sfx('universo-fuuu');
      await p.tween({ targets: star, ...at(v.at), angle: 360, duration: 620, ease: 'Sine.easeInOut' });
      audio.sfx('universo-bateria');
      await p.sleep(300);
    },
  };
  return fit(scene, [lattice(scene).setPosition(x0, y0), ...heads, ...lamps, ask, ...holes, star], 620, C * 5.1, w, h, 1.3, act);
}

// --- Cada cosa en su caja

const PIECE: Readonly<Record<PieceColor, number>> = { roja: 0xe5674a, azul: 0x4f8fe0, verde: 0x2fa892 };
function paintShape(g: G, shape: PieceShape, x: number, y: number, r: number, color: number, alpha = 1): void {
  g.fillStyle(color, alpha);
  if (shape === 'redonda') g.fillCircle(x, y, r);
  else if (shape === 'cuadrada') g.fillRoundedRect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8, r * 0.16);
  else g.fillTriangle(x, y - r * 1.1, x + r * 1.15, y + r * 0.85, x - r * 1.15, y + r * 0.85);
}
const pieceAt = (scene: S, p: { shape: PieceShape; color: PieceColor }, x: number, y: number, r: number): Img =>
  bakeShared(scene, `universo-pieza-${p.shape}-${p.color}`, { x: -62, y: -62, width: 124, height: 124 }, (g) => {
    paintShape(g, p.shape, 0, 0, 50, PIECE[p.color]);
    paintShape(g, p.shape, 0, 0, 27, 0xffffff, 0.4);
    g.fillStyle(art.NIGHT).fillCircle(0, p.shape === 'triangular' ? 4 : 0, 9);
  })
    .setPosition(x, y)
    .setScale(r / 50);

const piece = (scene: S, v: Of<'universo-piece'>, w: number, h: number): Box => {
  const img = pieceAt(scene, v, 0, 0, 62);
  const act: Act = {
    idle: () => [pulse(scene, img, { y: -8 }, 900)],
    async correct(p) {
      audio.sfx('universo-bateria');
      await p.tween({ targets: img, y: 46, scale: img.scaleX * 0.5, alpha: 0, duration: 420, ease: 'Quad.easeIn' });
    },
  };
  return fit(scene, [img], 260, 150, w, h, 1.3, act);
};

const box = (scene: S, v: Of<'universo-box'>, w: number, h: number): Box => {
  const color = 'color' in v ? PIECE[v.color] : art.MOON;
  const name = 'color' in v ? v.color : v.shape;
  return fit(
    scene,
    [
      bakeShared(scene, `universo-cajon-${name}`, { x: -82, y: -60, width: 164, height: 124 }, (g) => {
        g.fillStyle(color).fillPoints([{ x: -72, y: -36 }, { x: 72, y: -36 }, { x: 61, y: 62 }, { x: -61, y: 62 }] as Phaser.Math.Vector2[], true).fillRect(-80, -58, 160, 26);
        g.fillStyle(0xffffff, 0.35).fillRect(-80, -58, 160, 12);
        g.fillStyle(art.PAPER).fillCircle(0, 14, 33);
        if ('color' in v) g.fillStyle(color).fillCircle(0, 20, 15).fillTriangle(-12.5, 12, 12.5, 12, 0, -10);
        else paintShape(g, v.shape, 0, 14, 20, art.INK);
      }),
    ],
    164,
    124,
    w,
    h,
    1.3,
  );
};

const VENN = { w: 300, h: 186, off: 100, y: 62 } as const;
function venn(scene: S, v: Of<'universo-venn'>, w: number, h: number): Box {
  const { off, y } = VENN;
  const zones = bakeShared(scene, `universo-cajas-${v.color}-${v.shape}`, { x: -off - VENN.w / 2 - 4, y: -VENN.h / 2 - 4, width: 2 * off + VENN.w + 8, height: VENN.h + 8 }, (g) => {
    for (const [s, color] of [[-1, PIECE[v.color]], [1, art.PANEL]] as const) {
      const x = s * off - VENN.w / 2;
      g.fillStyle(color, 0.4).fillRoundedRect(x, -VENN.h / 2, VENN.w, VENN.h, 30).lineStyle(7, color).strokeRoundedRect(x, -VENN.h / 2, VENN.w, VENN.h, 30);
    }
    const lx = off + VENN.w / 2 - 48;
    g.fillStyle(art.PAPER).fillCircle(-lx, 0, 38).fillCircle(lx, 0, 38);
    g.fillStyle(PIECE[v.color]).fillCircle(-lx, 7, 17).fillTriangle(-lx - 14, -2, -lx + 14, -2, -lx, -27);
    paintShape(g, v.shape, lx, 0, 22, art.INK);
  }).setPosition(0, y);
  const xs = [-off - 4, 0, off + 4];
  const places = xs.map((x) => socket(scene, x, y));
  const thing = pieceAt(scene, v.piece, 0, -92, 46);
  const labels = [-1, 1].map((s) => s * (off + VENN.w / 2 - 48));
  const fits = [v.piece.color === v.color, v.piece.shape === v.shape];
  const act: Act = {
    slots: xs.map((x) => ({ x, y, w: 96, h: VENN.h })),
    idle: () => [pulse(scene, thing, { y: -84 }, 900), pulse(scene, places, { scale: 1.14 })],
    async hint(p) {
      // ¿Es de este color? ¿Tiene esta forma? Un sí suena a batería, y un no, apagado.
      for (const k of [0, 1]) {
        p.glow(labels[k]!, y, 46, 1500);
        p.glow(0, -88, 54, 1500);
        await p.sleep(500);
        audio.sfx(fits[k] ? 'universo-bateria' : 'universo-apaga');
        if (fits[k]) await p.tween({ targets: thing, scale: thing.scaleX * 1.2, duration: 170, yoyo: true, repeat: 1 });
        else await p.tween({ targets: thing, x: 12, duration: 80, yoyo: true, repeat: 3 });
        await p.sleep(900);
      }
    },
    async correct(p, id) {
      places[id]!.setVisible(false);
      await p.tween({ targets: thing, x: xs[id], y, duration: 420, ease: 'Quad.easeIn' });
      audio.sfx('universo-bateria');
      await p.sleep(300);
    },
  };
  return fit(scene, [zones, ...places, thing], 2 * off + VENN.w + 20, 310, w, h, 1.4, act);
}

// --- Desde arriba

/** Un ojo con una flecha: desde dónde se mira. */
const eye = (scene: S, x: number, y: number): Img =>
  bakeShared(scene, 'universo-ojo', { x: -34, y: -24, width: 68, height: 48 }, (g) => {
    const lid = (s: number): At[] => range(13).map((k) => ({ x: -32 + (64 * k) / 12, y: s * 21 * Math.sin((Math.PI * k) / 12) }));
    g.fillStyle(art.PAPER).fillPoints([...lid(-1), ...lid(1).reverse()] as Phaser.Math.Vector2[], true).fillStyle(art.BLUE_DARK).fillCircle(0, 0, 13).fillStyle(art.INK).fillCircle(0, 0, 7);
  }).setPosition(x, y);
const down = (scene: S, x: number, y: number): Img => next(scene, x, y, 0.62, art.ORANGE).setAngle(90);

function thingObj(scene: S, v: Of<'universo-obj'>, w: number, h: number): Box {
  const img = picture(scene, `obj-${v.obj}`, 0, v.from ? 34 : 0, 210, v.from ? 138 : 190);
  if (!v.from) return fit(scene, [img], 250, 190, w, h, 1.3, { idle: () => [pulse(scene, img, { y: -6 }, 1000)] });
  const look = [eye(scene, 0, -104), down(scene, 0, -58)];
  const act: Act = {
    idle: () => [pulse(scene, look[1]!, { y: -50 })],
    async correct(p) {
      // Se tumba hacia quien mira hasta verse desde arriba.
      audio.sfx('universo-motor');
      await p.tween({ targets: img, scaleY: img.scaleY * 0.06, duration: 420, ease: 'Sine.easeIn' });
      const top = picture(scene, `arriba-${v.obj}`, 0, 34, 138, 138);
      const size = top.scaleY;
      img.setVisible(false).parentContainer.add(top);
      top.scaleY = 0;
      await p.tween({ targets: top, scaleY: size, duration: 320, ease: 'Back.easeOut' });
      await p.sleep(350);
    },
  };
  return fit(scene, [img, ...look], 300, 250, w, h, 1.2, act);
}

/** Cara de arriba, la de delante y la de un lado de los módulos: los mismos colores en las dos vistas. */
const FACE = { top: 0xf1eef6, front: 0x8fa6d8, side: 0x5c74b4 } as const;
const VIEW = 46;
function plan(scene: S, v: Of<'universo-plan'>, w: number, h: number): Box {
  const plate = (x: number, color: number, cells: readonly At[]): Img =>
    bakeShared(scene, `universo-vista-${color}-${cells.map((c) => `${c.x}${c.y}`).join('_')}`, { x: -88, y: -64, width: 176, height: 128 }, (g) => {
      g.fillStyle(0x3b4080).fillRoundedRect(-88, -64, 176, 128, 16);
      for (const c of cells) g.fillStyle(0x34366a).fillRect((c.x - 1.5) * VIEW, (c.y - 1) * VIEW, VIEW, VIEW).fillStyle(color).fillRect((c.x - 1.5) * VIEW + 2, (c.y - 1) * VIEW + 2, VIEW - 4, VIEW - 4);
    }).setPosition(x, 46);
  const above = v.cubes.flatMap((r, y) => r.flatMap((n, x) => (n > 0 ? [{ x, y }] : [])));
  const front = fromFront(v.cubes).flatMap((n, x) => range(n).map((k) => ({ x, y: 1 - k })));
  const marks: Part[] = [];
  // Cada vista lleva un cubo con la cara que se mira iluminada.
  for (const [x, lit] of [[-110, 'top'], [110, 'front']] as const) marks.push(eye(scene, x - 30, -66), cubeIcon(scene, x + 34, -62, lit));
  const act: Act = {
    async hint(p) {
      for (const [k, x] of [-110, 110].entries()) {
        audio.sfx('universo-pista', { index: k });
        p.glow(x + 34, -62, 34, 1400);
        p.glow(x, 46, 92, 1400);
        await p.sleep(1700);
      }
    },
  };
  return fit(scene, [plate(-110, FACE.top, above), plate(110, FACE.front, front), ...marks], 410, 230, w, h, 1.4, act);
}

function paintCubes(g: G, cubes: readonly (readonly number[])[], s: number, color: (face: keyof typeof FACE) => number): void {
  const e = s * 0.87;
  // De atrás adelante y de abajo arriba.
  cubes.forEach((line, y) =>
    line.forEach((n, x) => {
      for (let z = 0; z < n; z++) {
        const a = (x - y) * e;
        const b = (x + y) * s * 0.5 - z * s;
        const face = (f: keyof typeof FACE, pts: [number, number][]): void => {
          const v = pts.map(([px, py]) => ({ x: px, y: py })) as Phaser.Math.Vector2[];
          g.fillStyle(color(f)).fillPoints(v, true).lineStyle(2, 0x34366a).strokePoints(v, true, true);
        };
        face('top', [[a, b - s], [a + e, b - s / 2], [a, b], [a - e, b - s / 2]]);
        face('front', [[a - e, b - s / 2], [a, b], [a, b + s], [a - e, b + s / 2]]);
        face('side', [[a + e, b - s / 2], [a, b], [a, b + s], [a + e, b + s / 2]]);
      }
    }),
  );
}
const cubeIcon = (scene: S, x: number, y: number, lit: 'top' | 'front'): Img =>
  bakeShared(scene, `universo-cubo-${lit}`, { x: -28, y: -28, width: 56, height: 62 }, (g) => paintCubes(g, [[1]], 26, (f) => (f === lit ? FACE[f] : 0x54558c))).setPosition(x, y);

const cubes = (scene: S, v: Of<'universo-cubes'>, w: number, h: number): Box =>
  fit(scene, [bakeShared(scene, `universo-modulos-${v.cubes.join('_')}`, { x: -80, y: -76, width: 190, height: 190 }, (g) => paintCubes(g, v.cubes, 36, (f) => FACE[f])).setPosition(-15, -19)], 176, 176, w, h, 1.2);

// --- Cosas que se cuentan

const things = (scene: S, v: Of<'universo-thing'>, w: number, h: number): Box => {
  if (v.thing === 'pieza') return fit(scene, [pieceAt(scene, { shape: 'redonda', color: 'azul' }, 0, 0, 50)], 104, 104, w, h, 1.3);
  const img = bakeShared(scene, `universo-cosa-${v.thing}`, { x: -50, y: -50, width: 100, height: 100 }, (g) => {
    if (v.thing === 'luz') g.fillStyle(art.NIGHT).fillCircle(0, 0, 48).fillStyle(art.STAR).fillCircle(0, 0, 36).fillStyle(0xffffff, 0.55).fillCircle(-12, -13, 8);
    else g.fillStyle(art.MOON_DARK).fillCircle(0, 0, 46).fillStyle(art.DUST).fillCircle(-4, -4, 41).fillStyle(art.MOON).fillCircle(-16, -12, 10).fillCircle(14, 8, 13).fillCircle(-12, 20, 6);
  });
  return fit(scene, [img], 104, 104, w, h, 1.3);
};

type Sky = 'universo-wanted' | 'universo-planet' | 'universo-alien' | 'universo-clues' | 'universo-clue' | 'universo-figure' | 'universo-copy' | 'universo-cross' | 'universo-piece' | 'universo-box' | 'universo-venn' | 'universo-obj' | 'universo-shadow' | 'universo-top' | 'universo-plan' | 'universo-cubes' | 'universo-thing';

export const SKY_VISUALS: Pick<VisualDrawers<Visual>, Sky> = {
  'universo-wanted': wanted,
  'universo-planet': planet,
  'universo-alien': alien,
  'universo-clues': clues,
  'universo-clue': (scene, v, w, h) => fit(scene, [art.clue(scene, v.clue, 100)], 104, 104, w, h, 1.3),
  'universo-figure': figure,
  'universo-copy': copy,
  'universo-cross': cross,
  'universo-piece': piece,
  'universo-box': box,
  'universo-venn': venn,
  'universo-obj': thingObj,
  'universo-shadow': (scene, v, w, h) => fit(scene, [picture(scene, `sombra-${v.obj}`, 0, 0, 170, 150)], 170, 150, w, h, 1.2),
  'universo-top': (scene, v, w, h) => fit(scene, [picture(scene, `arriba-${v.obj}`, 0, 0, 140, 140)], 140, 140, w, h, 1.2),
  'universo-plan': plan,
  'universo-cubes': cubes,
  'universo-thing': things,
};
