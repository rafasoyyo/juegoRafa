/** Dibujos que comparten las mecánicas de los caballeros: la paleta, los trozos de un redondo y de un cuadrado y el bloque. */

import Phaser from 'phaser';
import { partsOf, WHOLE, type Cut, type SquareCut } from '../../../learning/challenges/fractions';
import type { Round } from '../../../learning/quiz/worlds/mundo-8/kinds';
import { BLOCK_SIZE } from '../../level-course';
import { bakeShared } from '../../ui/bake';

export const WOOD = 0x8a5f38;
export const WOOD_DARK = 0x4b2e1b;
export const WOOD_MID = 0xa8743f;
export const WOOD_LIGHT = 0xc6935a;
export const CREAM = 0xf6ead0;
export const CREAM_SHADE = 0xe2cfa6;
export const RED = 0xb8352f;
export const RED_DARK = 0x8c2723;
export const BLUE = 0x2e5f96;
export const BLUE_DARK = 0x234a75;
export const GREEN = 0x3f7a4b;
export const GOLD = 0xe3ae3c;
export const GOLD_DARK = 0xb5832a;
export const IRON = 0x8b8f99;
export const IRON_DARK = 0x5b6070;
export const IRON_LIGHT = 0xc3c8d2;
export const STONE = 0xa9a69c;
export const STONE_DARK = 0x84827b;
export const STONE_LINE = 0x95928a;
export const STONE_LIGHT = 0xc7c4ba;
export const INK = 0x3b2a20;
export const INK_TEXT = '#3b2a20';
export const LIGHT = 0xffd84a;
export const WATER = 0x3f93b0;
export const WATER_DARK = 0x2a6a86;
export const WATER_LIGHT = 0x9fd3e2;

/** Centro del contenido de un bloque: la cara clara queda un poco por encima. */
export const FACE_Y = -3;
/** Ancho de un bloque con muchas cosas. */
export const WIDE = 118;
/** Sitio para dibujar en la cara de un bloque normal y de uno ancho. */
export const FACE = { w: 68, wide: 102, h: 66 } as const;

/** Grados de un doceavo de vuelta. */
export const STEP_DEG = 360 / WHOLE;
const rad = (twelfths: number): number => (twelfths / WHOLE) * Math.PI * 2 - Math.PI / 2;

/** De qué está hecho un redondo: coronas de fuera adentro (radio, de 0 a 1, y color) y motas en cada doceavo. */
export type RoundLook = Round | 'escudo';
interface RoundPaint {
  rings: readonly (readonly [radius: number, color: number])[];
  dots?: { color: number; at: readonly (readonly [turn: number, radius: number, size: number])[] };
  edge: number;
}
const ROUNDS: Readonly<Record<RoundLook, RoundPaint>> = {
  escudo: { rings: [[1, IRON_DARK], [0.96, IRON_LIGHT], [0.86, RED_DARK], [0.84, RED], [0.58, GOLD_DARK], [0.56, GOLD], [0.46, BLUE], [0.2, IRON_LIGHT]], edge: WOOD_DARK },
  tarta: { rings: [[1, 0xb9803f], [0.94, 0xe0a95c], [0.82, 0xfff3dc], [0.56, 0xd9575a], [0.5, 0xe9787a]], edge: 0x8a5426 },
  queso: { rings: [[1, 0xc98a1e], [0.93, 0xf2c14b]], dots: { color: 0xd79f2c, at: [[0.32, 0.72, 0.09], [0.68, 0.46, 0.06]] }, edge: 0xa06c12 },
  empanada: { rings: [[1, 0xa8662c], [0.95, 0xd9964c], [0.8, 0xbf7a38], [0.76, 0xe3a960]], dots: { color: 0xa8662c, at: [[0.5, 0.88, 0.035], [0.5, 0.45, 0.05]] }, edge: 0x7c4518 },
  vidriera: { rings: [[1, 0x3d4048], [0.95, BLUE], [0.72, 0x3d4048], [0.68, GOLD], [0.44, 0x3d4048], [0.4, RED]], edge: 0x3d4048 },
  muestra: { rings: [[1, IRON_DARK], [0.94, IRON_LIGHT]], edge: IRON_DARK },
};

const arc = (r: number, from: number, to: number): Phaser.Math.Vector2[] => {
  const steps = Math.max(2, Math.ceil((to - from) * 5));
  return Array.from({ length: steps + 1 }, (_, k) => {
    const a = rad(from + ((to - from) * k) / steps);
    return new Phaser.Math.Vector2(Math.cos(a) * r, Math.sin(a) * r);
  });
};

/** Trozo de `n` doceavos de un redondo de radio `r`. Su punta, en el (0, 0) de la imagen; empieza arriba y sigue el reloj. */
export function sector(scene: Phaser.Scene, look: RoundLook, n: number, r: number): Phaser.GameObjects.Image {
  const size = Math.round(r);
  return bakeShared(scene, `caballeros-${look}-${n}-${size}`, { x: -size - 2, y: -size - 2, width: size * 2 + 4, height: size * 2 + 4 }, (g) => {
    const { rings, dots, edge } = ROUNDS[look];
    const slice = (radius: number): Phaser.Math.Vector2[] => (n >= WHOLE ? arc(radius, 0, WHOLE) : [new Phaser.Math.Vector2(0, 0), ...arc(radius, 0, n)]);
    for (const [radius, color] of rings) g.fillStyle(color).fillPoints(slice(radius * size), true);
    if (dots) {
      g.fillStyle(dots.color);
      for (let k = 0; k < n; k++) for (const [turn, radius, d] of dots.at) g.fillCircle(Math.cos(rad(k + turn)) * radius * size, Math.sin(rad(k + turn)) * radius * size, d * size);
    }
    if (n >= WHOLE) return;
    // El borde del corte: dos trozos juntos se siguen viendo como dos.
    g.lineStyle(Math.max(2, size * 0.045), edge).strokePoints([arc(size * 0.99, 0, 0.001)[0]!, new Phaser.Math.Vector2(0, 0), arc(size * 0.99, n - 0.001, n).at(-1)!]);
  });
}

/** Silueta de un trozo, para los huecos y las sombras. */
export function ghostSector(scene: Phaser.Scene, n: number, r: number, color: number, alpha = 1): Phaser.GameObjects.Image {
  const size = Math.round(r);
  return bakeShared(scene, `caballeros-hueco-${n}-${size}-${color}`, { x: -size - 2, y: -size - 2, width: size * 2 + 4, height: size * 2 + 4 }, (g) => {
    g.fillStyle(color).fillPoints(n >= WHOLE ? arc(size, 0, WHOLE) : [new Phaser.Math.Vector2(0, 0), ...arc(size, 0, n)], true);
  }).setAlpha(alpha);
}

/** Un redondo cortado en `cut`, centrado en (0, 0), girado `from` doceavos y con los trozos separados `apart` px. */
export function roundCut(scene: Phaser.Scene, look: RoundLook, cut: Cut, r: number, from = 0, apart = 0): Phaser.GameObjects.Image[] {
  let at = from;
  return cut.map((n) => {
    const mid = rad(at + n / 2);
    const gap = cut.length > 1 ? apart : 0;
    const image = sector(scene, look, n, r).setPosition(Math.cos(mid) * gap, Math.sin(mid) * gap).setAngle(at * STEP_DEG);
    at += n;
    return image;
  });
}

/** Medio ancho y alto por encima y por debajo de la punta de un trozo de radio 1 puesto hacia arriba. */
export function sectorBox(n: number): { half: number; up: number; down: number } {
  const h = (Math.min(n, WHOLE) / WHOLE) * Math.PI;
  return { half: h >= Math.PI / 2 ? 1 : Math.sin(h), up: 1, down: h > Math.PI / 2 ? -Math.cos(h) : 0 };
}

const ROW_GAP = 5;
/** El radio más grande con el que caben en `w` × `h` px los trozos de todas las opciones: así se comparan de un vistazo. */
export function fitRadius(cuts: readonly Cut[], w: number, h: number): number {
  let r = h;
  for (const cut of cuts) {
    const boxes = cut.map(sectorBox);
    r = Math.min(r, (w - ROW_GAP * (cut.length - 1)) / boxes.reduce((a, b) => a + 2 * b.half, 0), ...boxes.map((b) => h / (b.up + b.down)));
  }
  return r;
}

/** Los trozos sueltos en fila, con la punta hacia abajo, centrados en (0, `cy`). */
export function sectorRow(scene: Phaser.Scene, look: RoundLook, cut: Cut, r: number, cy = 0): Phaser.GameObjects.Image[] {
  const boxes = cut.map(sectorBox);
  const width = boxes.reduce((a, b) => a + 2 * b.half * r, ROW_GAP * (cut.length - 1));
  let x = -width / 2;
  return cut.map((n, i) => {
    const b = boxes[i]!;
    const image = sector(scene, look, n, r).setAngle((-n / 2) * STEP_DEG).setPosition(x + b.half * r, cy + ((b.up - b.down) * r) / 2);
    x += 2 * b.half * r + ROW_GAP;
    return image;
  });
}

/** Tonos de las partes de un cuadrado, para que se distingan sin parecer pintadas. */
export interface SquarePaint {
  a: number;
  b: number;
  line: number;
}
export const BOARD_PAINT: SquarePaint = { a: 0xf3dfb5, b: 0xe7c98e, line: WOOD_DARK };
export const BANNER_PAINT: SquarePaint = { a: 0xd5544c, b: 0xc8413a, line: CREAM };

/** Cada parte de un cuadrado de `side` px, como imagen con su centro en su sitio. El cuadrado va centrado en (0, 0). */
export function squareParts(scene: Phaser.Scene, cut: SquareCut, side: number, paint: SquarePaint): Phaser.GameObjects.Image[] {
  return partsOf(cut).map((part, i) => {
    const pts = part.map(([x, y]) => ({ x: (x - 0.5) * side, y: (y - 0.5) * side }));
    const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
    const cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
    const local = pts.map((p) => new Phaser.Math.Vector2(p.x - cx, p.y - cy));
    const w = Math.max(...local.map((p) => Math.abs(p.x))) + 2;
    const h = Math.max(...local.map((p) => Math.abs(p.y))) + 2;
    return bakeShared(scene, `caballeros-parte-${cut}-${i}-${Math.round(side)}-${paint.a}`, { x: -w, y: -h, width: 2 * w, height: 2 * h }, (g) => {
      g.fillStyle(i % 2 ? paint.b : paint.a).fillPoints(local, true);
      g.lineStyle(Math.max(2, side * 0.045), paint.line).strokePoints(local, true, true);
    }).setPosition(cx, cy);
  });
}

/** Eslabón de cadena de `w` × `h` px, centrado en (0, 0). */
export function link(scene: Phaser.Scene, w: number, h: number, color = IRON): Phaser.GameObjects.Image {
  const [lw, lh] = [Math.round(w), Math.round(h)];
  const t = Math.max(3, lh * 0.24);
  return bakeShared(scene, `caballeros-eslabon-${lw}-${lh}-${color}`, { x: -lw / 2 - 1, y: -lh / 2 - 1, width: lw + 2, height: lh + 3 }, (g) => {
    const ring = (dy: number, tint: number): void => void g.lineStyle(t, tint).strokeRoundedRect(-lw / 2 + t / 2, -lh / 2 + t / 2 + dy, lw - t, lh - t, (lh - t) / 2);
    ring(1, INK);
    ring(0, color);
  });
}

/** Eslabón al final de un cable: cuando hay pocos y el tramo es largo, sigue viéndose como uno. */
export function cableLink(scene: Phaser.Scene, length: number, color: number): Phaser.GameObjects.Image {
  const w = Math.round(length);
  return bakeShared(scene, `caballeros-cable-${w}-${color}`, { x: -w / 2, y: -19, width: w, height: 40 }, (g) => {
    g.fillStyle(INK).fillRoundedRect(-w / 2, -3, w, 8, 4).fillStyle(IRON).fillRoundedRect(-w / 2, -4, w, 7, 3);
    for (const [dy, tint] of [[2, INK], [0, color]] as const) g.lineStyle(9, tint).strokeRoundedRect(-37, -13 + dy, 74, 26, 13);
  });
}

/** Panel de madera con la cara clara; (x, y) es la esquina de arriba a la izquierda. */
export function paintPanel(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number): void {
  g.fillStyle(WOOD_DARK).fillRoundedRect(x, y + 6, w, h, 14);
  g.fillStyle(WOOD_MID).fillRoundedRect(x, y, w, h, 14);
  g.fillStyle(CREAM).fillRoundedRect(x + 9, y + 9, w - 18, h - 18, 8);
}

/** Muro de piedra de `w` × `h` px con las juntas alternadas. */
export function paintWall(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number): void {
  g.fillStyle(STONE).fillRect(x, y, w, h);
  g.fillStyle(STONE_LINE);
  for (let k = 0, py = y; py < y + h; py += 42, k++) {
    g.fillRect(x, py, w, 3);
    for (let px = x + (k % 2 ? 30 : 62); px < x + w - 4; px += 62) g.fillRect(px, py, 3, Math.min(42, y + h - py));
  }
}

/** Foso de agua, de `ground` al borde de abajo. */
export function paintMoat(g: Phaser.GameObjects.Graphics, x: number, width: number, ground: number): void {
  g.fillStyle(WATER_DARK).fillRect(x, ground + 40, width, 680 - ground + 40);
  g.fillStyle(WATER).fillRect(x, ground + 40, width, 30);
  g.fillStyle(WATER_LIGHT).fillRect(x, ground + 40, width, 5);
  g.fillStyle(WATER_LIGHT, 0.7);
  for (let k = 0, px = x + 22; px < x + width - 50; px += 88, k++) g.fillRoundedRect(px, ground + 54 + (k % 3) * 13, 34, 4, 2);
}

/** Bloque de tablas con la cara clara, el que se golpea en este mundo. */
export function drawBlock(scene: Phaser.Scene, width: number = BLOCK_SIZE): Phaser.GameObjects.Image {
  const s = BLOCK_SIZE;
  const w = width;
  return bakeShared(scene, `caballeros-bloque-${w}`, { x: -w / 2, y: -s / 2, width: w, height: s + 6 }, (g) => {
    g.fillStyle(WOOD_DARK).fillRoundedRect(-w / 2, -s / 2 + 6, w, s, 13);
    g.fillStyle(WOOD_LIGHT).fillRoundedRect(-w / 2, -s / 2, w, s, 13);
    g.fillStyle(WOOD_MID).fillRoundedRect(-w / 2, -s / 2 + 5, w, s - 5, 12);
    g.fillStyle(CREAM).fillRoundedRect(-w / 2 + 7, -s / 2 + 7, w - 14, s - 16, 8);
    g.fillStyle(CREAM_SHADE).fillRoundedRect(-w / 2 + 7, s / 2 - 16, w - 14, 7, 3);
    // Herrajes en las esquinas.
    for (const [cx, cy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) g.fillStyle(IRON_DARK).fillCircle(cx * (w / 2 - 8), cy * (s / 2 - 8), 4);
  });
}

/** Luz dorada de `side` px de lado y bordes suaves. */
export function drawGlow(scene: Phaser.Scene, x: number, y: number, side: number): Phaser.GameObjects.Image {
  const r = 64;
  const image = bakeShared(scene, 'caballeros-luz', { x: -r, y: -r, width: 2 * r, height: 2 * r }, (g) => {
    for (let k = 0; k < 8; k++) g.fillStyle(LIGHT, 0.22).fillCircle(0, 0, r - k * 5);
  });
  return image.setPosition(x, y).setDisplaySize(side, side);
}
