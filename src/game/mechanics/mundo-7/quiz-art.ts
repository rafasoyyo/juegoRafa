/** Dibujos y zonas de las pruebas de la bandera de los árabes. Lo que llega o se va lo mueve su vista (`quiz-views.ts`). */

import type Phaser from 'phaser';
import type { QUIZ_KINDS, Square, Thing, TileLook, Visual } from '../../../learning/quiz/worlds/mundo-7/kinds';
import { COLORS } from '../../config';
import { bakeShared } from '../../ui/bake';
import type { QuizLooks, VisualDrawers } from '../view-entry';
import * as art from './art';
import { boardView, storyView, tilesView } from './quiz-views';
import { kite } from './star-goal';

type Part = Phaser.GameObjects.GameObject;
type Box = Phaser.GameObjects.Container;
type Img = Phaser.GameObjects.Image;
type S = Phaser.Scene;
interface At {
  x: number;
  y: number;
}

/** Ancho de cada cosa respecto a su alto. */
const ASPECT: Readonly<Record<Thing, number>> = {
  naranja: 1, datil: 1.5, cesta: 1.43, saco: 0.86, jarra: 0.75, farol: 0.81, camello: 1.19, noria: 1, surtidor: 1.09, palmera: 0.56, cipres: 0.3, estrella8: 1, horno: 1.05, caballo: 0.73,
};

/** Una cosa que cabe en `w` × `h`, centrada en (x, y). */
export function thingAt(scene: S, thing: Thing, x: number, y: number, w: number, h: number): Img {
  const height = Math.min(h, w / ASPECT[thing]);
  return scene.add.image(x, y, `arabes-${thing}`).setDisplaySize(height * ASPECT[thing], height);
}

/** Lo que llega o se va en un dibujo, y lo que hay que contar: lo anima la vista. En coordenadas del dibujo. */
export interface Story {
  /** Grupo que se mueve, y lo que se aparta cuando aún no ha llegado o ya se ha ido. */
  mover: Box;
  dx: number;
  dy: number;
  comes: boolean;
  counted: At[];
}
export const storyOf = (c: Box): Story | undefined => c.getData('story') as Story | undefined;

/** El modelo lleva detrás un panel; las respuestas, no: ya tienen su botón. */
const isPrompt = (h: number): boolean => h > 200;
const PROMPT_W = 1.7;

/** Ajusta a `w` × `h` un dibujo de `nw` × `nh` centrado en (0, 0), con su panel si es el modelo. */
function fit(scene: S, parts: Part[], nw: number, nh: number, w: number, h: number, max = 2, story?: Story): Box {
  const panel = isPrompt(h);
  const pad = panel ? 26 : 0;
  const k = Math.min(max, ((panel ? w * PROMPT_W : w) - pad * 2) / nw, (h - pad * 2) / nh);
  const inner = scene.add.container(0, 0, parts).setScale(k);
  const out = scene.add.container(0, 0);
  if (panel) {
    const sw = Math.max(200, nw * k + pad * 2);
    const sh = Math.max(150, nh * k + pad * 2);
    out.add(bakeShared(scene, `arabes-panel-${Math.round(sw)}-${Math.round(sh)}`, { x: -sw / 2, y: -sh / 2, width: sw, height: sh + 8 }, (g) => art.paintPanel(g, -sw / 2, -sh / 2, sw, sh)));
  }
  out.add(inner);
  if (story) out.setData('story', { ...story, counted: story.counted.map((p) => ({ x: p.x * k, y: p.y * k })) });
  return out;
}

/** Sitios de `n` cosas de `cw` × `ch` en filas de `per`, centrados en (x, y). */
const spots = (n: number, per: number, x: number, y: number, cw: number, ch: number): At[] => art.dotSpots(n, per).map((p) => ({ x: x + p.x * cw, y: y + p.y * ch }));

const arrow = (scene: S, x: number, y: number, to: 1 | -1, color: number = art.GOLD, s = 1): Img =>
  bakeShared(scene, `arabes-flecha-${color}`, { x: -34, y: -24, width: 68, height: 48 }, (g) => g.fillStyle(color).fillRoundedRect(-32, -8, 42, 16, 7).fillTriangle(2, -23, 33, 0, 2, 23))
    .setPosition(x, y)
    .setScale(to * s, s);

const plate = (scene: S, x: number, y: number, w: number): Img =>
  bakeShared(scene, `arabes-plato-${w}`, { x: -w / 2, y: -24, width: w, height: 50 }, (g) => {
    g.fillStyle(art.COBALT_DARK).fillEllipse(0, 4, w, 38);
    g.fillStyle(art.COBALT_LIGHT).fillEllipse(0, -2, w, 36);
    g.fillStyle(art.WHITE).fillEllipse(0, -4, w - 24, 25);
  }).setPosition(x, y);

/** Saco de diez: lleva una moneda con el número, que aquí ya leen. */
const sackOfTen = (scene: S, x: number, y: number): Box => scene.add.container(x, y, [thingAt(scene, 'saco', 0, 0, 74, 86), art.digits(scene, 10, 32, '#8f4a2e').setY(12)]);

/** Azulejos de la paleta: fondo, estrella y centro. */
const LOOK: Readonly<Record<TileLook, readonly [number, number, number]>> = { 0: [art.WHITE, art.COBALT, art.GOLD], 1: [art.GREEN, art.WHITE, art.GREEN], 2: [art.CLAY, art.LIGHT, art.CLAY_DARK], 3: [art.GOLD, art.COBALT_DARK, art.WHITE] };

/** Azulejo de 100 × 100. Cada uno tiene además su propio dibujo, para no depender del color. */
export function tileImage(scene: S, look: TileLook): Img {
  return bakeShared(scene, `arabes-azulejo-${look}`, { x: -50, y: -50, width: 100, height: 100 }, (g) => {
    const [bed, star, heart] = LOOK[look];
    g.fillStyle(art.INK, 0.25).fillRoundedRect(-49, -47, 98, 97, 8);
    g.fillStyle(bed).fillRoundedRect(-49, -50, 98, 96, 8);
    g.fillStyle(star);
    if (look === 0) {
      art.paintStar(g, 0, -2, 40, star);
      art.paintStar(g, 0, -2, 20, heart);
    } else if (look === 1) {
      art.poly(g, [{ x: 0, y: -44 }, { x: 42, y: -2 }, { x: 0, y: 40 }, { x: -42, y: -2 }]);
      g.fillStyle(heart).fillCircle(0, -2, 15);
    } else if (look === 2) {
      for (const [x, y] of [[-49, -50], [49, -50], [-49, 46], [49, 46]] as const) g.fillTriangle(x, y, x - Math.sign(x) * 46, y, x, y - Math.sign(y) * 44);
      g.fillStyle(heart);
      art.poly(g, [{ x: 0, y: -20 }, { x: 18, y: -2 }, { x: 0, y: 16 }, { x: -18, y: -2 }]);
    } else {
      g.fillRect(-10, -42, 20, 80).fillRect(-40, -12, 80, 20);
      g.fillStyle(heart).fillCircle(0, -2, 13);
    }
  });
}

/** Casilla por llenar, de `s` px, con «?». */
const hole = (scene: S, x: number, y: number, s: number): Part[] => [
  bakeShared(scene, `arabes-hueco-${s}`, { x: -s / 2, y: -s / 2, width: s, height: s }, (g) => {
    g.fillStyle(COLORS.white).fillRoundedRect(-s / 2 + 3, -s / 2 + 3, s - 6, s - 6, 14);
    g.lineStyle(5, COLORS.coral).strokeRoundedRect(-s / 2 + 3, -s / 2 + 3, s - 6, s - 6, 14);
  }).setPosition(x, y),
  art.digits(scene, '?', s * 0.58, '#FF6B5E').setPosition(x, y),
];

export const SQUARE: Readonly<Record<Square, number>> = { 0: 0xf3e8d0, 1: art.COBALT };
/** Tablero de una fila de `n` casillas de `s` px: el marco y las casillas que no son un hueco. */
export function board(scene: S, cells: readonly (Square | null)[], s: number): Img {
  const w = cells.length * s;
  return bakeShared(scene, `arabes-tablero-${cells.map((c) => c ?? '-').join('')}-${s}`, { x: -w / 2 - 14, y: -s / 2 - 14, width: w + 28, height: s + 36 }, (g) => {
    g.fillStyle(art.WOOD_DARK).fillRoundedRect(-w / 2 - 14, -s / 2 - 8, w + 28, s + 28, 12);
    g.fillStyle(art.WOOD).fillRoundedRect(-w / 2 - 14, -s / 2 - 14, w + 28, s + 28, 12);
    cells.forEach((c, k) => g.fillStyle(c === null ? art.WOOD_DARK : SQUARE[c]).fillRect(-w / 2 + k * s, -s / 2, s, s));
  });
}

const STAR8 = { r: 120, inner: 0.3, side: 0.66 } as const;
const angle8 = (at: number): number => -Math.PI / 2 + (at * Math.PI) / 4;
const TILE8 = (c: Square): number => (c ? art.CLAY : art.COBALT);
function paintKite8(g: Phaser.GameObjects.Graphics, at: number, r: number, color: number, cx = 0, cy = 0, alpha = 1): void {
  const pts = kite(angle8(at), r, 8, STAR8.inner, STAR8.side).map((p) => ({ x: p.x + cx, y: p.y + cy }));
  g.fillStyle(color, alpha);
  art.poly(g, pts);
  g.fillStyle(art.INK, 0.16 * alpha);
  art.poly(g, [pts[0]!, pts[2]!, pts[3]!]);
}

/** Farol de 130 × 170 con sus luces (puntos o cifra), o apagado con «?». */
function lamp(scene: S, x: number, y: number, n: number | null, digits: boolean): Part[] {
  const body = bakeShared(scene, `arabes-farol-${n === null ? 'apagado' : 'luz'}`, { x: -72, y: -92, width: 144, height: 180 }, (g) => {
    if (n !== null) for (let k = 0; k < 4; k++) g.fillStyle(0xffb84a, 0.1).fillCircle(0, 8, 72 - k * 9);
    g.fillStyle(art.GOLD_DARK).fillCircle(0, -80, 7);
    g.fillStyle(0x8a6420);
    art.poly(g, [{ x: -34, y: -46 }, { x: 0, y: -80 }, { x: 34, y: -46 }]);
    g.fillStyle(art.GOLD_DARK);
    art.poly(g, [{ x: -54, y: -40 }, { x: -40, y: -50 }, { x: 40, y: -50 }, { x: 54, y: -40 }, { x: 44, y: 62 }, { x: -44, y: 62 }]);
    g.fillStyle(n === null ? 0x7f8db4 : 0xffefc4);
    art.poly(g, [{ x: -45, y: -35 }, { x: 45, y: -35 }, { x: 36, y: 54 }, { x: -36, y: 54 }]);
    g.fillStyle(0x8a6420).fillRoundedRect(-50, 60, 100, 12, 4);
  }).setPosition(x, y);
  if (n === null) return [body, art.digits(scene, '?', 60, '#ffffff').setPosition(x, y + 8)];
  return [body, (digits ? art.digits(scene, n, 54) : art.dots(scene, n, n > 4 ? 8 : 9.5, art.CLAY, n <= 2 ? n : n === 4 ? 2 : 3)).setPosition(x, y + 8)];
}

/** Puesto con su toldo y la flecha de lo que viene (hacia él) o se va. */
function tent(scene: S, dir: 'come' | 'go'): Part[] {
  return [scene.add.image(48, 0, 'arabes-puesto').setDisplaySize(130, 100), arrow(scene, -66, 6, dir === 'come' ? 1 : -1, dir === 'come' ? art.GREEN : art.CLAY, 1.1)];
}

/** `a` naranjas a la izquierda y `b` que llegan o se van, a la derecha. */
function oranges(scene: S, a: number, b: number, dir: 'come' | 'go', w: number, h: number): Box {
  const s = 52;
  const colsA = a <= 3 ? a : a <= 4 ? 2 : 3;
  const colsB = b <= 2 ? 1 : 2;
  const wa = colsA * s;
  const wb = colsB * s;
  const nw = wa + wb + 108;
  const rows = Math.max(Math.ceil(a / colsA), Math.ceil(b / colsB));
  const nh = Math.max(110, rows * s);
  const stay = spots(a, colsA, -nw / 2 + wa / 2, 0, s, s);
  const move = spots(b, colsB, nw / 2 - wb / 2, 0, s, s);
  const draw = (p: At): Img => thingAt(scene, 'naranja', p.x, p.y, s - 5, s - 5);
  const mover = scene.add.container(0, 0, move.map(draw));
  const comes = dir === 'come';
  return fit(scene, [...stay.map(draw), arrow(scene, nw / 2 - wb - 54, 0, comes ? -1 : 1, comes ? art.GREEN : art.CLAY), mover], nw, nh, w, h, 2, { mover, dx: comes ? 46 : 30, dy: 0, comes, counted: comes ? [...stay, ...move] : stay });
}

/** Cesta con `n` naranjas que asoman; (x, y) es el pie. */
function basket(scene: S, n: number, x: number, y: number): { parts: Part[]; at: At[] } {
  const per = n <= 2 ? n : n <= 6 ? 3 : 4;
  const s = n <= 6 ? 46 : 38;
  const at = art.range(n).map((i) => {
    const row = Math.floor(i / per);
    const inRow = Math.min(per, n - row * per);
    return { x: x + ((i % per) - (inRow - 1) / 2) * s, y: y - 84 - s * 0.36 - row * s * 0.92 };
  });
  // Las de arriba, detrás: se ven todas enteras menos lo que tapa el borde.
  return { parts: [...[...at].reverse().map((p) => thingAt(scene, 'naranja', p.x, p.y, s, s)), thingAt(scene, 'cesta', x, y - 46, 176, 92)], at };
}

/** Fila de monedas, las que valen más delante; dos filas si son muchas. */
function coinParts(scene: S, list: readonly number[]): { parts: Part[]; w: number; h: number } {
  const per = list.length <= 3 ? list.length : Math.ceil(list.length / 2);
  const r = 40;
  const cell = r * 2 + 8;
  const at = spots(list.length, per, 0, 0, cell, cell);
  return { parts: list.map((v, i) => art.coin(scene, v, r).setPosition(at[i]!.x, at[i]!.y)), w: per * cell, h: Math.ceil(list.length / per) * cell };
}

const GROUP_COLORS = [art.COBALT, art.CLAY, art.GREEN] as const;
const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

const CLOTH = { w: 190, h: 112 } as const;
const cloth = (scene: S, x: number, y: number): Img =>
  bakeShared(scene, 'arabes-tela', { x: -CLOTH.w / 2 - 8, y: -CLOTH.h / 2, width: CLOTH.w + 16, height: CLOTH.h }, (g) => {
    const { w, h } = CLOTH;
    g.fillStyle(art.CLAY);
    art.poly(g, [{ x: -w / 2 + 14, y: -h / 2 + 18 }, { x: -w / 4, y: -h / 2 + 5 }, { x: w / 6, y: -h / 2 }, { x: w / 2 - 16, y: -h / 2 + 16 }, { x: w / 2 + 4, y: h / 2 - 8 }, { x: -w / 2 - 4, y: h / 2 - 8 }]);
    for (let k = 0; k < 6; k++) g.fillCircle(-w / 2 + 14 + (k * (w - 28)) / 5, h / 2 - 14, 14);
    g.fillStyle(art.CLAY_DARK, 0.5).fillTriangle(w / 2 - 16, -h / 2 + 16, w / 2 + 4, h / 2 - 8, w / 4, h / 2 - 8);
    for (const x0 of [-54, 0, 54]) art.paintStar(g, x0, 6, 15, art.GOLD);
  }).setPosition(x, y);

export const QUIZ_VISUALS: VisualDrawers<Visual> = {
  'arabes-change': (scene, v, w, h) => {
    const comes = v.by > 0;
    const after = v.n + v.by;
    const ten = Math.abs(v.by) === 10;
    const before = comes ? v.n : after;
    if (ten) {
      const [tens, units] = [Math.floor(before / 10), before % 10];
      const sacks = art.range(tens).map((k) => ({ x: -250 + k * 78, y: 0 }));
      const dates = spots(units, units > 4 ? 3 : 2, -250 + tens * 78 + 34, 6, 46, 34);
      const mover = scene.add.container(0, 0, [sackOfTen(scene, 250, 0)]);
      const shelf = bakeShared(scene, 'arabes-estante', { x: -300, y: 0, width: 600, height: 14 }, (g) => g.fillStyle(art.WOOD).fillRoundedRect(-300, 0, 600, 12, 6)).setPosition(0, 50);
      return fit(scene, [shelf, ...sacks.map((p) => sackOfTen(scene, p.x, p.y)), ...dates.map((p) => thingAt(scene, 'datil', p.x, p.y, 42, 28)), arrow(scene, 168, 0, comes ? -1 : 1, comes ? art.GREEN : art.CLAY), mover], 620, 150, w, h, 2, { mover, dx: 50, dy: 0, comes, counted: [] });
    }
    const per = before > 4 ? 5 : Math.max(1, before);
    const at = spots(before, per, -90, -24, 58, 42);
    const guest = { x: 196, y: -18 };
    const mover = scene.add.container(0, 0, [thingAt(scene, 'datil', guest.x, guest.y, 54, 36)]);
    return fit(scene, [plate(scene, -90, 34, 330), ...at.map((p) => thingAt(scene, 'datil', p.x, p.y, 54, 36)), arrow(scene, 118, -18, comes ? -1 : 1, comes ? art.GREEN : art.CLAY), mover], 540, 150, w, h, 2, {
      mover,
      dx: 54,
      dy: -8,
      comes,
      counted: comes ? [...at, guest] : at,
    });
  },
  'arabes-weight': (scene, v, w, h) => fit(scene, [art.weight(scene, v.n, 2, v.digits).setY(60)], 108, 124, w, h),
  'arabes-balance': (scene, v, w, h) => {
    // Inclinada hacia el plato lleno: todavía falta una pesa.
    const tilt = 12;
    const px = 170;
    const pan = (x: number, y: number): Img =>
      bakeShared(scene, 'arabes-platillo', { x: -110, y: -4, width: 220, height: 64 }, (g) => {
        g.fillStyle(art.GOLD_DARK).fillRect(-4, 0, 8, 60);
        art.poly(g, [{ x: -106, y: 4 }, { x: 106, y: 4 }, { x: 78, y: 20 }, { x: -78, y: 20 }]);
        g.fillStyle(art.GOLD).fillRoundedRect(-108, -4, 216, 9, 4);
      }).setPosition(x, y);
    const post = bakeShared(scene, 'arabes-balanza', { x: -110, y: -14, width: 220, height: 90 }, (g) => {
      g.fillStyle(art.WOOD_DARK).fillRect(-9, 0, 18, 66).fillRoundedRect(-70, 58, 140, 14, 6);
      g.fillStyle(art.GOLD).fillCircle(0, 0, 13);
    }).setPosition(0, 50);
    // Inclinada ya en el dibujo: girar la imagen la recorta.
    const beam = bakeShared(scene, 'arabes-brazo', { x: -200, y: -30, width: 400, height: 60 }, (g) => {
      g.fillStyle(art.WOOD);
      art.poly(g, [{ x: -190, y: -7 - 190 * (tilt / px) }, { x: 190, y: -7 + 190 * (tilt / px) }, { x: 190, y: 7 + 190 * (tilt / px) }, { x: -190, y: 7 - 190 * (tilt / px) }]);
    }).setPosition(0, 50);
    const s = 1.55;
    const left = v.have ? [art.weight(scene, v.have, s, v.digits).setPosition(-px - 48, -26 - tilt), art.ghostWeight(scene, s).setPosition(-px + 48, -26 - tilt)] : [art.ghostWeight(scene, s).setPosition(-px, -26 - tilt)];
    const ask = art.digits(scene, '?', 44, '#FF6B5E').setPosition(v.have ? -px + 48 : -px, -62 - tilt);
    return fit(scene, [pan(-px, -20 - tilt), pan(px, -20 + tilt), beam, post, ...left, ask, art.weight(scene, v.full, s * 1.14, v.digits).setPosition(px, -26 + tilt)], 590, 250, w, h, 1.3);
  },
  'arabes-coins': (scene, v, w, h) => {
    const { parts, w: nw, h: nh } = coinParts(scene, v.coins);
    return fit(scene, parts, nw, nh, w, h, isPrompt(h) ? 1.5 : 1);
  },
  'arabes-price': (scene, v, w, h) => {
    const tag = bakeShared(scene, 'arabes-precio', { x: -96, y: -66, width: 192, height: 140 }, (g) => {
      g.fillStyle(art.CLAY_DARK).fillRoundedRect(-92, -56, 184, 122, 16);
      g.fillStyle(art.SAND).fillRoundedRect(-92, -62, 184, 122, 16);
      g.fillStyle(art.WHITE).fillRoundedRect(-82, -52, 164, 102, 11);
    }).setPosition(110, 0);
    return fit(scene, [thingAt(scene, v.thing, -100, 0, 170, 150), tag, art.dots(scene, v.price, v.price > 8 ? 11 : 12.5, art.CLAY).setPosition(110, -1)], 420, 160, w, h, 1.4);
  },
  'arabes-camels': (scene, v, w, h) => {
    const rest = v.n - v.leave;
    const per = rest <= 3 ? rest : rest <= 8 ? 4 : 6;
    const s = rest <= 3 ? 112 : rest <= 8 ? 84 : 64;
    const perOut = v.leave <= 2 ? 1 : v.leave <= 4 ? 2 : 3;
    const so = v.leave <= 1 ? 108 : v.leave <= 4 ? 80 : 60;
    const wa = per * s;
    const wb = perOut * so;
    const nw = wa + wb + 116;
    const stay = spots(rest, per, -nw / 2 + wa / 2, 0, s, s * 0.84);
    const gone = spots(v.leave, perOut, nw / 2 - wb / 2, 0, so, so * 0.84);
    const mover = scene.add.container(0, 0, gone.map((p) => thingAt(scene, 'camello', p.x, p.y, so * 0.95, so * 0.8)));
    const nh = Math.max(Math.ceil(rest / per) * s, Math.ceil(v.leave / perOut) * so) * 0.84;
    return fit(scene, [...stay.map((p) => thingAt(scene, 'camello', p.x, p.y, s * 0.95, s * 0.8)), arrow(scene, nw / 2 - wb - 58, 0, 1, art.CLAY), mover], nw, Math.max(130, nh), w, h, 1.8, { mover, dx: 30, dy: 0, comes: false, counted: stay });
  },
  'arabes-baskets': (scene, v, w, h) => {
    const y = 112;
    const a = basket(scene, v.a, -130, y);
    const b = basket(scene, v.b, 130, y);
    const mover = scene.add.container(0, 0, b.parts);
    return fit(scene, [...a.parts, mover, arrow(scene, -14, -66, 1, art.GOLD, 0.62), arrow(scene, 34, -66, -1, art.GOLD, 0.62)], 470, 228, w, h, 1.4, { mover, dx: 40, dy: 0, comes: true, counted: [...a.at, ...b.at] });
  },
  'arabes-cover': (scene, v, w, h) => {
    const card = bakeShared(scene, 'arabes-cartel', { x: -84, y: -66, width: 168, height: 138 }, (g) => art.paintPanel(g, -82, -64, 164, 128, art.CLAY)).setPosition(-220, 0);
    const had = v.digits ? [art.digits(scene, v.total, 76)] : spots(v.total, v.total <= 3 ? v.total : 3, 0, 0, 46, 33).map((p) => thingAt(scene, 'datil', p.x, p.y, 42, 28));
    const per = v.seen <= 3 ? v.seen : v.seen <= 6 ? 3 : 4;
    const seen = spots(v.seen, per, -20, 6, 50, 38);
    const table = bakeShared(scene, 'arabes-mesa', { x: -230, y: 0, width: 460, height: 16 }, (g) => g.fillStyle(art.WOOD).fillRoundedRect(-228, 0, 456, 14, 6)).setPosition(92, 64);
    return fit(
      scene,
      [card, ...had.map((o) => o.setPosition(o.x - 220, o.y)), table, ...seen.map((p) => thingAt(scene, 'datil', p.x, p.y, 47, 31)), cloth(scene, 200, 10), art.digits(scene, '?', 62, '#ffffff').setPosition(200, 6)],
      620,
      160,
      w,
      h,
      1.4,
    );
  },
  'arabes-tile': (scene, v, w, h) => fit(scene, [tileImage(scene, v.look)], 100, 100, w, h, 1.5),
  'arabes-tiles': (scene, v, w, h) => {
    const n = v.tiles.length;
    const s = 104;
    return fit(scene, v.tiles.flatMap((t, i): Part[] => {
      const x = (i - (n - 1) / 2) * s;
      return i === n - 1 ? hole(scene, x, 0, 100) : [tileImage(scene, t).setPosition(x, 0)];
    }), n * s, 110, w, h, 1.3);
  },
  'arabes-star-gap': (scene, v, w, h) => {
    const { r } = STAR8;
    const img = bakeShared(scene, `arabes-estrella-hueco-${v.at}`, { x: -r - 6, y: -r - 6, width: 2 * r + 12, height: 2 * r + 12 }, (g) => {
      for (let k = 0; k < 8; k++) if (k !== v.at) paintKite8(g, k, r, TILE8((k % 2) as Square));
      const pts = kite(angle8(v.at), r, 8, STAR8.inner, STAR8.side);
      g.fillStyle(COLORS.coral, 0.14);
      art.poly(g, pts);
      g.lineStyle(4, COLORS.coral).strokePoints(pts as unknown as Phaser.Math.Vector2[], true, true);
      art.paintStar(g, 0, 0, r * 0.26, art.GOLD);
    });
    return fit(scene, [img], 2 * r, 2 * r, w, h, 1);
  },
  'arabes-piece': (scene, v, w, h) => {
    const r = 150;
    const a = angle8(v.at);
    // Girada como va en su sitio, y centrada en la respuesta.
    const img = bakeShared(scene, `arabes-pieza-${v.at}-${v.color}`, { x: -64, y: -64, width: 128, height: 128 }, (g) => paintKite8(g, v.at, r, TILE8(v.color), -Math.cos(a) * r * 0.65, -Math.sin(a) * r * 0.65));
    return fit(scene, [img], 128, 128, w, h, 1.3);
  },
  'arabes-strip': (scene, v, w, h) => {
    const s = 104;
    const at = v.cells.indexOf(null);
    return fit(scene, [board(scene, v.cells, s), ...hole(scene, (at - (v.cells.length - 1) / 2) * s, 0, s)], v.cells.length * s + 28, s + 36, w, h, 1.2);
  },
  'arabes-square': (scene, v, w, h) =>
    fit(scene, [bakeShared(scene, `arabes-casilla-${v.color}`, { x: -52, y: -52, width: 104, height: 104 }, (g) => g.fillStyle(art.WOOD).fillRoundedRect(-52, -52, 104, 104, 10).fillStyle(SQUARE[v.color]).fillRect(-43, -43, 86, 86))], 104, 104, w, h, 1.4),
  // El tablero de tocar lo dibuja su vista; esto es lo que se ve si algo lo pide suelto.
  'arabes-path': (scene, v, w, h) => fit(scene, pathCards(scene, v.moves, v.digits), v.moves.length * 236, 110, w, h, 1.2),
  'arabes-cell': (scene) => scene.add.container(0, 0),
  'arabes-lamps': (scene, v, w, h) => {
    const gap = v.split ? 54 : 24;
    const step = 140;
    const nw = v.lamps.length * step + (v.lamps.length > 1 ? gap : 0);
    const parts = v.lamps.flatMap((n, i) => lamp(scene, -nw / 2 + step / 2 + i * step + (i > 0 ? gap : 0), 8, n, v.digits));
    if (v.split) parts.push(arrow(scene, -nw / 2 + step + gap / 2, 8, 1, art.GOLD, 0.8));
    return fit(scene, parts, nw, 176, w, h, 1.3);
  },
  'arabes-market': (scene, v, w, h) => {
    const comes = v.dir === 'come';
    const at = [-10, 130, 262].map((x) => ({ x: x - 40, y: 24 }));
    // Los que llegan miran al puesto; los que se van, hacia fuera.
    const mover = scene.add.container(0, 0, at.map((p) => thingAt(scene, 'camello', p.x, p.y, 120, 101).setFlipX(comes)));
    const ground = bakeShared(scene, 'arabes-suelo', { x: -320, y: 0, width: 640, height: 14 }, (g) => g.fillStyle(art.SAND_DARK).fillRoundedRect(-320, 0, 640, 12, 6)).setPosition(0, 74);
    return fit(scene, [ground, scene.add.image(-206, -12, 'arabes-puesto').setDisplaySize(220, 169), mover], 650, 190, w, h, 1.2, { mover, dx: 60, dy: 0, comes, counted: [] });
  },
  'arabes-tent': (scene, v, w, h) => fit(scene, tent(scene, v.dir), 230, 120, w, h, 1.2),
  'arabes-join': (scene, v, w, h) => {
    const card = (x: number, n: number, color: number): Part[] => [
      bakeShared(scene, 'arabes-ficha', { x: -76, y: -66, width: 152, height: 134 }, (g) => g.fillStyle(art.INK, 0.12).fillRoundedRect(-74, -60, 148, 124, 18).fillStyle(0xe6ecf6).fillRoundedRect(-74, -64, 148, 124, 18)).setPosition(x, 0),
      art.dots(scene, n, 15, color, n <= 2 ? n : 2).setPosition(x, -2),
    ];
    return fit(scene, [...card(-140, v.a, art.COBALT), ...card(140, v.b, art.CLAY), arrow(scene, -28, 0, 1, art.GOLD, 0.7), arrow(scene, 28, 0, -1, art.GOLD, 0.7)], 440, 140, w, h, 1.4);
  },
  'arabes-oranges': (scene, v, w, h) => oranges(scene, v.a, v.b, v.dir, w, h),
  'arabes-signs': (scene, v, w, h) => fit(scene, [art.digits(scene, `${v.a} ${v.op === 'add' ? '+' : '−'} ${v.b}`, 74)], 190, 90, w, h, 1.3),
  'arabes-make': (scene, v, w, h) => fit(scene, [v.digits ? art.digits(scene, v.n, 150) : art.dots(scene, v.n, 22, art.INK, v.n <= 3 ? 3 : undefined)], 290, 130, w, h, 1.2),
  'arabes-groups': (scene, v, w, h) => {
    const n = v.parts.length;
    const cw = 92;
    const img = bakeShared(scene, `arabes-partido-${n}`, { x: (-n * cw) / 2 - 6, y: -56, width: n * cw + 12, height: 112 }, (g) => {
      g.fillStyle(art.GOLD_DARK).fillRoundedRect((-n * cw) / 2 - 6, -52, n * cw + 12, 108, 12);
      g.fillStyle(art.GOLD).fillRoundedRect((-n * cw) / 2 - 6, -56, n * cw + 12, 108, 12);
      for (let k = 0; k < n; k++) g.fillStyle(0xfdf9ee).fillRoundedRect((-n * cw) / 2 + k * cw + 3, -49, cw - 6, 94, 7);
    });
    return fit(scene, [img, ...v.parts.map((p, k) => {
      const color = GROUP_COLORS[k % 3]!;
      return (v.digits ? art.digits(scene, p, 58, css(color)) : art.dots(scene, p, p > 6 ? 8 : 10.5, color, p <= 2 ? p : p <= 4 ? 2 : 3)).setPosition((k - (n - 1) / 2) * cw, -2);
    })], n * cw + 12, 114, w, h, 1.3);
  },
  'arabes-thing': (scene, v, w, h) => fit(scene, [thingAt(scene, v.thing, 0, 0, 200, 170)], isPrompt(h) ? 240 : 170, 170, w, h, 1.4),
};

/** Fichas con lo que avanza (flecha a la derecha) y retrocede el caballo. */
export function pathCards(scene: S, moves: readonly number[], digits: boolean): Box[] {
  return moves.map((m, i) => {
    const n = Math.abs(m);
    const color = m > 0 ? art.GREEN : art.CLAY;
    const bed = bakeShared(scene, 'arabes-ficha-paso', { x: -108, y: -52, width: 216, height: 112 }, (g) => art.paintPanel(g, -106, -50, 212, 100));
    return scene.add.container((i - (moves.length - 1) / 2) * 236, 0, [bed, arrow(scene, -50, 0, m > 0 ? 1 : -1, color, 1.15), (digits ? art.digits(scene, n, 64) : art.dots(scene, n, 13, art.INK, n)).setPosition(46, 0)]);
  });
}

/** Zonas de un modelo apaisado y tres respuestas. */
const area = (cell: [number, number]): { prompt: { top: number; bottom: number }; options: { top: number; bottom: number }; cell: [number, number] } => ({ prompt: { top: 140, bottom: 410 }, options: { top: 440, bottom: 700 }, cell });
const things = (...list: readonly (readonly [Thing, number, number, number])[]) => (scene: S, size: number): Part[] => list.map(([t, x, y, k]) => thingAt(scene, t, x * size, y * size, k * size, k * size));
const scaled = (size: number, k: number, scene: S, parts: Part[]): Part[] => [scene.add.container(0, 0, parts).setScale(size * k)];

export const QUIZ_LOOKS: QuizLooks<(typeof QUIZ_KINDS)[number]> = {
  'one-more': { area: area([200, 184]), pictogram: things(['datil', -0.16, -0.12, 0.3], ['datil', 0.16, -0.12, 0.3], ['datil', 0, 0.14, 0.3]), view: storyView },
  'scale-equal': { area: area([190, 190]), pictogram: (scene, size) => scaled(size, 0.0062, scene, [art.weight(scene, 2, 1.5, false).setPosition(-44, 42), art.weight(scene, 2, 1.5, false).setPosition(44, 42)]) },
  'pay-exact': { area: area([256, 190]), pictogram: (scene, size) => scaled(size, 0.0062, scene, [art.coin(scene, 5, 40).setPosition(-22, -14), art.coin(scene, 2, 30).setPosition(36, 30)]) },
  'camels-left': { area: area([200, 184]), pictogram: things(['camello', 0, 0, 0.64]), view: storyView },
  'join-baskets': { area: area([200, 184]), pictogram: things(['naranja', -0.13, -0.16, 0.24], ['naranja', 0.13, -0.16, 0.24], ['cesta', 0, 0.12, 0.56]), view: storyView },
  'hidden-dates': { area: area([200, 184]), pictogram: (scene, size) => scaled(size, 0.0036, scene, [cloth(scene, 0, 0)]) },
  'missing-tile': { area: area([190, 190]), pictogram: things(['estrella8', 0, 0, 0.62]), view: tilesView },
  'chess-path': { area: area([190, 190]), pictogram: things(['caballo', 0, 0, 0.66]), view: boardView },
  'double-lamp': { area: area([190, 190]), pictogram: things(['farol', -0.17, 0, 0.5], ['farol', 0.17, 0, 0.5]) },
  'market-story': { area: area([300, 184]), pictogram: (scene, size) => [scene.add.image(0, 0, 'arabes-puesto').setDisplaySize(size * 0.68, size * 0.52)], view: storyView },
  'make-number': { area: area([290, 176]), pictogram: (scene, size) => scaled(size, 0.0036, scene, [art.dots(scene, 2, 20, art.COBALT, 1).setX(-44), art.dots(scene, 1, 20, art.CLAY).setX(34)]) },
  'garden-review': { area: area([200, 184]), pictogram: things(['surtidor', 0, 0, 0.66]) },
};
