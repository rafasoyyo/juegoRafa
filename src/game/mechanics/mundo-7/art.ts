/** Dibujos que comparten las mecánicas de los árabes: la paleta, las estrellas, los puntos, las pesas, las monedas y el bloque. */

import type Phaser from 'phaser';
import { FONT } from '../../config';
import { BLOCK_SIZE } from '../../level-course';
import { bakeShared } from '../../ui/bake';

export const COBALT = 0x2456a8;
export const COBALT_DARK = 0x163a78;
export const COBALT_LIGHT = 0x3e74cc;
export const GREEN = 0x2f8f6b;
export const WHITE = 0xf8f5ec;
export const PLASTER = 0xf0dfc4;
export const PLASTER_SHADE = 0xd9c6a2;
export const CLAY = 0xc4714a;
export const CLAY_DARK = 0x8f4a2e;
export const SAND = 0xe9cfa0;
export const SAND_DARK = 0xc98f5e;
export const GOLD = 0xe0a63c;
export const GOLD_DARK = 0xa87322;
export const WOOD = 0x8a5e38;
export const WOOD_DARK = 0x6b4526;
export const WOOD_LIGHT = 0xb07e4e;
export const INK = 0x1b2440;
export const INK_CSS = '#1b2440';
export const LIGHT = 0xffe08a;
export const WATER = 0x4fb0c8;
export const WATER_DARK = 0x1f6e9a;
export const WATER_LIGHT = 0xdff3f7;

/** Centro del contenido de un bloque: la cara clara queda un poco por encima. */
export const FACE_Y = -4;
/** Ancho de un bloque con muchas cosas. */
export const WIDE = 118;

type G = Phaser.GameObjects.Graphics;
type Img = Phaser.GameObjects.Image;
interface Pt {
  x: number;
  y: number;
}
export const poly = (g: G, pts: readonly Pt[]): G => g.fillPoints(pts as Phaser.Math.Vector2[], true);
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

/** Estrella de ocho puntas: el motivo de los azulejos. */
export function paintStar(g: G, x: number, y: number, r: number, color: number): void {
  g.fillStyle(color);
  poly(g, range(16).map((k) => {
    const a = (k * Math.PI) / 8;
    const d = k % 2 ? r * 0.765 : r;
    return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d };
  }));
}

/** Cenefa de azulejos de `w` × `h` px. */
export function paintFrieze(g: G, x: number, y: number, w: number, h: number): void {
  const n = Math.max(1, Math.round(w / h));
  const s = w / n;
  g.fillStyle(COBALT).fillRect(x, y, w, h);
  for (let k = 0; k < n; k++) {
    const cx = x + (k + 0.5) * s;
    paintStar(g, cx, y + h / 2, h * 0.4, WHITE);
    paintStar(g, cx, y + h / 2, h * 0.2, CLAY);
    if (k > 0) g.fillStyle(GREEN).fillTriangle(x + k * s - h * 0.2, y, x + k * s + h * 0.2, y, x + k * s, y + h * 0.2).fillTriangle(x + k * s - h * 0.2, y + h, x + k * s + h * 0.2, y + h, x + k * s, y + h * 0.8);
  }
  g.fillStyle(WHITE).fillRect(x, y - 3, w, 3).fillRect(x, y + h, w, 3);
}

/** Arco de herradura relleno, con el pie en (`cx`, `base`). `ring`: grosor de las dovelas, que alternan `a` y `b`. */
export function paintArch(g: G, cx: number, base: number, w: number, h: number, fill: number, ring = 0, a = CLAY, b = WHITE): void {
  const r = w * 0.58;
  const cy = base - h + r;
  const half = w / 2;
  const yi = cy + Math.sqrt(r * r - half * half);
  const a0 = Math.atan2(yi - cy, -half);
  const a1 = 2 * Math.PI + Math.atan2(yi - cy, half);
  const at = (d: number, t: number): Pt => ({ x: cx + Math.cos(t) * d, y: cy + Math.sin(t) * d });
  if (ring > 0) {
    const n = 13;
    for (let k = 0; k < n; k++) {
      const [s, e] = [a0 + ((a1 - a0) * k) / n, a0 + ((a1 - a0) * (k + 1)) / n];
      g.fillStyle(k % 2 ? b : a);
      poly(g, [at(r - 1, s), at(r + ring, s), at(r + ring, (s + e) / 2), at(r + ring, e), at(r - 1, e), at(r - 1, (s + e) / 2)]);
    }
  }
  g.fillStyle(fill);
  poly(g, [{ x: cx - half, y: base }, ...range(29).map((k) => at(r, a0 + ((a1 - a0) * k) / 28)), { x: cx + half, y: base }]);
}

/** Almenas de escalera sobre la línea `y`. */
export function paintMerlons(g: G, x: number, y: number, w: number, s: number, color: number): void {
  const n = Math.max(1, Math.floor(w / (s * 1.5)));
  const st = w / n;
  g.fillStyle(color);
  for (let k = 0; k < n; k++) {
    const cx = x + (k + 0.5) * st;
    g.fillRect(cx - st * 0.35, y - s * 0.4, st * 0.7, s * 0.4 + 1).fillRect(cx - st * 0.21, y - s * 0.75, st * 0.42, s * 0.4).fillRect(cx - st * 0.07, y - s, st * 0.14, s * 0.3);
  }
}

/** Panel de yeso con su canto; (x, y) es la esquina de arriba a la izquierda. */
export function paintPanel(g: G, x: number, y: number, w: number, h: number, edge = COBALT): void {
  g.fillStyle(COBALT_DARK).fillRoundedRect(x, y + 6, w, h, 16);
  g.fillStyle(edge).fillRoundedRect(x, y, w, h, 16);
  g.fillStyle(WHITE).fillRoundedRect(x + 7, y + 7, w - 14, h - 14, 11);
}

/** Centros de `n` puntos en filas de `per`, en celdas, centrados en (0, 0). Cinco van como en un dado si `per` es 2. */
export function dotSpots(n: number, per = n === 4 ? 2 : n <= 3 ? n : n <= 6 ? 3 : n <= 8 ? 4 : 5): Pt[] {
  const rows = Math.ceil(n / per);
  return range(n).map((i) => {
    const row = Math.floor(i / per);
    return { x: (i % per) - (Math.min(per, n - row * per) - 1) / 2, y: row - (rows - 1) / 2 };
  });
}

/** Un punto suelto. */
export const dot = (scene: Phaser.Scene, r: number, color = COBALT): Img =>
  bakeShared(scene, `arabes-punto-${r}-${color}`, { x: -r, y: -r, width: 2 * r, height: 2 * r + 1 }, (g) => g.fillStyle(color).fillCircle(0, 0, r));

/** `n` puntos en una sola imagen. */
export function dots(scene: Phaser.Scene, n: number, r: number, color = COBALT, per?: number): Img {
  const cell = r * 2.45;
  const at = dotSpots(n, per);
  const w = (Math.max(...at.map((p) => p.x)) + 0.5) * cell * 2;
  const h = (Math.max(...at.map((p) => p.y)) + 0.5) * cell * 2;
  return bakeShared(scene, `arabes-puntos-${n}-${r}-${color}-${per ?? 0}`, { x: -w / 2, y: -h / 2, width: w, height: h }, (g) => {
    g.fillStyle(color);
    for (const p of at) g.fillCircle(p.x * cell, p.y * cell, r);
  });
}

export const digits = (scene: Phaser.Scene, n: number | string, size: number, color: string = INK_CSS): Phaser.GameObjects.Text =>
  scene.add.text(0, 0, String(n), { fontFamily: FONT, fontStyle: '800', fontSize: `${size}px`, color }).setOrigin(0.5);

/** Puntos de una pesa: dónde van y su radio, en la pesa de tamaño 1. */
function weightDots(n: number): { at: Pt[]; r: number; cell: number } {
  const per = n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : 5;
  const cell = per >= 5 ? 9 : per === 4 ? 11 : n <= 2 ? 14 : 12;
  return { at: dotSpots(n, per).map((p) => ({ x: p.x * cell, y: p.y * cell - 24 })), r: cell * 0.38, cell };
}

/** Pesa de latón de `s` veces 52 × 60 px, apoyada en (0, 0). `marked`: lleva sus puntos o su cifra. */
export function weight(scene: Phaser.Scene, n: number, s: number, digit: boolean): Phaser.GameObjects.Container {
  const body = bakeShared(scene, `arabes-pesa-${digit ? 0 : n}-${s}`, { x: -27 * s, y: -60 * s, width: 54 * s, height: 62 * s }, (g) => {
    const p = (...xy: number[]): Pt[] => range(xy.length / 2).map((k) => ({ x: xy[2 * k]! * s, y: xy[2 * k + 1]! * s }));
    g.fillStyle(GOLD_DARK).fillRoundedRect(-7 * s, -58 * s, 14 * s, 14 * s, 4 * s);
    g.fillStyle(0xd79a34);
    poly(g, p(-20, 0, -25, -44, -12, -47, 12, -47, 25, -44, 20, 0));
    g.fillStyle(0xf0cf86);
    poly(g, p(-17, -5, -21, -40, 0, -43, 21, -40, 17, -5));
    g.fillStyle(0x8a5b1c).fillRoundedRect(-23 * s, -3 * s, 46 * s, 4 * s, 2 * s);
    if (digit) return;
    const { at, r } = weightDots(n);
    g.fillStyle(INK);
    for (const d of at) g.fillCircle(d.x * s, d.y * s, r * s);
  });
  return scene.add.container(0, 0, digit ? [body, digits(scene, n, 30 * s).setY(-22 * s)] : [body]);
}

/** Centro de cada punto de una pesa de tamaño `s`, desde su base. */
export const weightSpots = (n: number, s: number): Pt[] => weightDots(n).at.map((p) => ({ x: p.x * s, y: p.y * s }));

/** Silueta a trazos de la pesa que falta. */
export function ghostWeight(scene: Phaser.Scene, s: number): Img {
  return bakeShared(scene, `arabes-pesa-hueco-${s}`, { x: -28 * s, y: -60 * s, width: 56 * s, height: 62 * s }, (g) => {
    g.fillStyle(WHITE, 0.45);
    poly(g, [{ x: -20 * s, y: 0 }, { x: -25 * s, y: -45 * s }, { x: 25 * s, y: -45 * s }, { x: 20 * s, y: 0 }]);
    g.fillStyle(WHITE);
    const side = (x0: number, y0: number, x1: number, y1: number): void => range(6).forEach((k) => g.fillCircle((x0 + ((x1 - x0) * k) / 5) * s, (y0 + ((y1 - y0) * k) / 5) * s, 2.2 * s));
    side(-20, -2, -25, -45);
    side(-25, -45, 25, -45);
    side(25, -45, 20, -2);
  });
}

/** Colores de cada moneda: cara, canto y brillo. */
const COIN: Readonly<Record<number, readonly [number, number, number]>> = { 1: [0xc27b4c, 0x8f4a2e, 0xdda07a], 2: [0xaab4c3, 0x76829a, 0xe6ebf1], 5: [GOLD, GOLD_DARK, 0xf4d084] };
const PIPS: Readonly<Record<number, readonly Pt[]>> = {
  1: [{ x: 0, y: 0 }],
  2: [{ x: -0.4, y: -0.25 }, { x: 0.4, y: 0.25 }],
  5: [{ x: -0.42, y: -0.42 }, { x: 0.42, y: -0.42 }, { x: 0, y: 0 }, { x: -0.42, y: 0.42 }, { x: 0.42, y: 0.42 }],
};

/** Moneda inventada con tantos puntos como vale. */
export function coin(scene: Phaser.Scene, value: number, r: number): Img {
  const [face, edge, light] = COIN[value] ?? COIN[1]!;
  return bakeShared(scene, `arabes-moneda-${value}-${r}`, { x: -r, y: -r, width: 2 * r, height: 2 * r + 4 }, (g) => {
    g.fillStyle(edge).fillCircle(0, 3, r);
    g.fillStyle(face).fillCircle(0, 0, r);
    g.fillStyle(light).fillCircle(0, 0, r * 0.82);
    g.fillStyle(INK);
    for (const p of PIPS[value] ?? []) g.fillCircle(p.x * r, p.y * r, r * 0.14);
  });
}

/** Bloque de azulejo con la cara clara, el que se golpea en este mundo. */
export function drawBlock(scene: Phaser.Scene, width = BLOCK_SIZE): Img {
  const s = BLOCK_SIZE;
  const w = width;
  return bakeShared(scene, `arabes-bloque-${w}`, { x: -w / 2, y: -s / 2, width: w, height: s + 6 }, (g) => {
    g.fillStyle(COBALT_DARK).fillRoundedRect(-w / 2, -s / 2 + 6, w, s, 14);
    g.fillStyle(COBALT_LIGHT).fillRoundedRect(-w / 2, -s / 2, w, s, 14);
    g.fillStyle(WHITE).fillRoundedRect(-w / 2 + 6, -s / 2 + 6, w - 12, s - 15, 9);
    g.fillStyle(GOLD);
    const [l, t, b] = [-w / 2 + 6, -s / 2 + 6, s / 2 - 9];
    for (const [x, y, dx, dy] of [[l, t, 1, 1], [-l, t, -1, 1], [l, b, 1, -1], [-l, b, -1, -1]] as const) g.fillTriangle(x + dx * 3, y + dy * 3, x + dx * 15, y + dy * 3, x + dx * 3, y + dy * 15);
  });
}

/** Luz dorada de `side` px de lado y bordes suaves. */
export function drawGlow(scene: Phaser.Scene, x: number, y: number, side: number): Img {
  const r = 64;
  return bakeShared(scene, 'arabes-luz', { x: -r, y: -r, width: 2 * r, height: 2 * r }, (g) => {
    for (let k = 0; k < 8; k++) g.fillStyle(LIGHT, 0.22).fillCircle(0, 0, r - k * 5);
  })
    .setPosition(x, y)
    .setDisplaySize(side, side);
}

/** Imagen `key` de `h` px de alto con el pie en (x, y). */
export function stand(scene: Phaser.Scene, key: string, x: number, y: number, h: number): Img {
  const img = scene.add.image(x, y, key).setOrigin(0.5, 1);
  return img.setScale(h / img.height);
}
