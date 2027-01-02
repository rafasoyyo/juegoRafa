/** Lo que comparten los dibujos de las pruebas de la prehistoria: la tarjeta, el palo, el cesto y las consignas. */

import type Phaser from 'phaser';
import type { Ask } from '../../../learning/quiz/worlds/mundo-4/kinds';
import { COLORS } from '../../config';
import { bakeShared } from '../../ui/bake';
import { OCHRE, WATER } from './art';

export type G = Phaser.GameObjects.Graphics;

export const WOOD = [0x8a5c3a, 0xa9713f, 0x6f4a36] as const;
export const WOOD_LIGHT = [0xb9855a, 0xd59b62, 0x9a6c50] as const;
export const FAINT = 0xc9c2cc;
export const points = (...at: number[]): Phaser.Math.Vector2[] => Array.from({ length: at.length / 2 }, (_, i) => ({ x: at[2 * i]!, y: at[2 * i + 1]! })) as Phaser.Math.Vector2[];

/** Suelo de una tarjeta de `h` de alto. */
export const floorOf = (h: number): number => h / 2 - 6;

/** Tarjeta blanca detrás del modelo, para que se vea sobre cualquier cielo. */
export function card(scene: Phaser.Scene, w: number, h: number): G {
  const g = scene.add.graphics();
  g.fillStyle(COLORS.shadow).fillRoundedRect(-w / 2, -h / 2 + 8, w, h - 8, 28);
  g.fillStyle(COLORS.white).fillRoundedRect(-w / 2, -h / 2, w, h - 8, 28);
  return g;
}

/** Palo tumbado de `x` a `x + length`, centrado en `y`. */
export function paintPole(g: G, x: number, y: number, length: number, tone: number): void {
  g.fillStyle(WOOD[tone] ?? WOOD[0]).fillRoundedRect(x, y - 13, length, 26, 9);
  g.fillStyle(WOOD_LIGHT[tone] ?? WOOD_LIGHT[0]).fillRoundedRect(x + 3, y - 11, length - 6, 10, 5);
}

const EDGE = 0x5e3d22;

/** Cesto de `w`×`h` con el pie en (`x`, `y`), lleno hasta `fill` (0-1). */
export function paintBasket(g: G, x: number, y: number, w: number, h: number, fill: number, body = 0x8f6236, grass = 0x8fa352): void {
  // De ancho, el pie es un 80 % de la boca.
  const half = (u: number): number => w * (0.4 + 0.1 * u);
  // El asa y el trenzado.
  g.lineStyle(6, EDGE).beginPath().arc(x, y - h + 4, w * 0.34, Math.PI, 0).strokePath();
  g.fillStyle(body).fillPoints(points(x - half(1), y - h, x + half(1), y - h, x + half(0), y, x - half(0), y), true);
  g.lineStyle(3, EDGE, 0.45);
  for (let u = 0.86; u > 0.1; u -= 16 / h) g.lineBetween(x - half(u), y - h * u, x + half(u), y - h * u);
  if (fill > 0) {
    const top = y - h * fill;
    const wide = half(fill) - 6;
    g.fillStyle(grass).fillPoints(points(x - wide, top, x + wide, top, x + half(0) - 6, y - 5, x - half(0) + 6, y - 5), true);
    const tufts = Math.max(3, Math.round(w / 22));
    for (let i = 0; i < tufts; i++) {
      const tx = x - wide + ((i + 0.5) * 2 * wide) / tufts;
      g.fillTriangle(tx - wide / tufts, top + 1, tx + wide / tufts, top + 1, tx + (i % 2 === 0 ? -3 : 3), top - 9);
    }
  }
  g.lineStyle(5, EDGE).strokePoints(points(x - half(1), y - h, x - half(0), y, x + half(0), y, x + half(1), y - h), false);
}

// --- Consignas ---------------------------------------------------------------------------------

/** Flecha de dos puntas de `a` a `b` sobre una línea, tumbada o de pie. */
function paintSpan(g: G, x0: number, y0: number, x1: number, y1: number): void {
  const flat = y0 === y1;
  const t = 13;
  g.lineStyle(7, COLORS.coral);
  if (flat) g.lineBetween(x0 + t, y0, x1 - t, y0);
  else g.lineBetween(x0, y0 + t, x0, y1 - t);
  g.fillStyle(COLORS.coral);
  if (flat) g.fillTriangle(x0, y0, x0 + t * 1.4, y0 - t, x0 + t * 1.4, y0 + t).fillTriangle(x1, y0, x1 - t * 1.4, y0 - t, x1 - t * 1.4, y0 + t);
  else g.fillTriangle(x0, y0, x0 - t, y0 + t * 1.4, x0 + t, y0 + t * 1.4).fillTriangle(x0, y1, x0 - t, y1 - t * 1.4, x0 + t, y1 - t * 1.4);
}

/** Dos palos, uno largo y otro corto: el que se pide, en color y con su flecha. */
function paintLengths(g: G, long: boolean): void {
  const pole = (y: number, length: number, on: boolean): void => {
    if (on) paintPole(g, -100, y, length, 0);
    else g.fillStyle(FAINT).fillRoundedRect(-100, y - 13, length, 26, 9);
  };
  pole(-22, 200, long);
  pole(34, 90, !long);
  if (long) paintSpan(g, -100, -52, 100, -52);
  else paintSpan(g, -100, 64, -10, 64);
}

/** Muñecos de menor a mayor: el último, en color y medido de pies a cabeza. */
function paintTallest(g: G): void {
  [66, 88, 116].forEach((h, i) => {
    const x = -70 + i * 58;
    g.fillStyle(i === 2 ? OCHRE : FAINT).fillCircle(x, 60 - h + 14, 14).fillRoundedRect(x - 15, 60 - h + 31, 30, h - 31, 11);
  });
  paintSpan(g, 82, -58, 82, 62);
}

/** Piedras de menor a mayor con la última en color. */
function paintBiggest(g: G): void {
  [26, 44, 68].forEach((d, i) => g.fillStyle(i === 2 ? OCHRE : FAINT).fillEllipse([-68, -22, 48][i]!, 34 - d / 2, d, d));
  paintSpan(g, -2, 58, 98, 58);
}

/** Barras que crecen con una que no toca, en color. */
function paintMisplaced(g: G): void {
  [30, 52, 100, 76, 98].forEach((h, i) => g.fillStyle(i === 2 ? OCHRE : FAINT).fillRoundedRect(-92 + i * 38, 58 - (i === 2 ? 22 : h), 28, i === 2 ? 22 : h, 7));
}

/** Cestos de menos a más llenos: el último, en color. */
function paintFullest(g: G): void {
  [0.2, 0.5, 0.94].forEach((fill, i) => {
    const on = i === 2;
    paintBasket(g, -72 + i * 72, 60, 60, 78, fill, on ? 0x8f6236 : FAINT, on ? 0x8fa352 : 0xe6e1e8);
  });
}

/** Dos balsas en el agua: la que se hunde, en color. */
function paintHeaviest(g: G): void {
  g.fillStyle(FAINT).fillRoundedRect(-98, -14, 80, 16, 6).fillEllipse(-58, -24, 26, 20);
  g.fillStyle(OCHRE).fillRoundedRect(18, 26, 80, 16, 6).fillEllipse(58, 4, 62, 48);
  g.fillStyle(WATER, 0.6).fillRoundedRect(-108, 0, 216, 62, 12);
  g.fillStyle(COLORS.coral).fillRoundedRect(53, -72, 10, 28, 5).fillTriangle(42, -48, 74, -48, 58, -26);
}

/** Un reloj de arena y dos ratos: el más largo, en color. */
function paintLasts(g: G): void {
  g.fillStyle(0x8a5c3a).fillRoundedRect(-100, -62, 60, 10, 5).fillRoundedRect(-100, 52, 60, 10, 5);
  g.fillStyle(0xe6eef4).fillTriangle(-94, -52, -46, -52, -70, 2).fillTriangle(-94, 52, -46, 52, -70, -2);
  g.fillStyle(0xe0a94a).fillTriangle(-84, -30, -56, -30, -70, 0).fillTriangle(-90, 52, -50, 52, -70, 22);
  g.fillStyle(FAINT).fillRoundedRect(-20, -36, 34, 24, 10);
  g.fillStyle(OCHRE).fillRoundedRect(-20, 12, 122, 24, 10);
}

/** Dos caminos entre los mismos puntos: el más corto, en color. */
function paintQuickest(g: G): void {
  const long = points(-80, 10, -80, -52, -26, -52, -26, -8, 26, -8, 26, -52, 80, -52, 80, 10);
  g.lineStyle(13, FAINT).strokePoints(long, false);
  g.fillStyle(FAINT);
  for (const p of long) g.fillCircle(p.x, p.y, 6.5);
  g.lineStyle(13, COLORS.coral).lineBetween(-80, 30, 80, 30);
  g.fillStyle(OCHRE).fillCircle(-80, 24, 17).fillCircle(80, 24, 17);
}

const PAINT_ASK: Readonly<Record<Ask, (g: G) => void>> = {
  longest: (g) => paintLengths(g, true),
  shortest: (g) => paintLengths(g, false),
  biggest: paintBiggest,
  misplaced: paintMisplaced,
  tallest: paintTallest,
  fullest: paintFullest,
  heaviest: paintHeaviest,
  lasts: paintLasts,
  quickest: paintQuickest,
};
/** Caja de las consignas, antes de ajustarlas. */
const ASK_W = 220;
const ASK_H = 150;

/** Consigna dibujada, ajustada a w×h. */
export function drawAsk(scene: Phaser.Scene, ask: Ask, w: number, h: number): Phaser.GameObjects.Image {
  return bakeShared(scene, `prehistoria-pide-${ask}`, { x: -ASK_W / 2, y: -ASK_H / 2, width: ASK_W, height: ASK_H }, PAINT_ASK[ask]).setScale(Math.min(1, w / ASK_W, h / ASK_H));
}

