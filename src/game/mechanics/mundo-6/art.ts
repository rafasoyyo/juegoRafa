/** Dibujos que comparten las mecánicas de Roma: la paleta, los grupos con su marco, los signos y el bloque. */

import type Phaser from 'phaser';
import type { RomanSign } from '../../../learning/challenges/road-slabs';
import { BLOCK_SIZE } from '../../level-course';
import { bakeShared } from '../../ui/bake';

export const STONE = 0xdcc8a4;
export const STONE_SHADE = 0xb99f78;
export const STONE_LIGHT = 0xf1e3c6;
export const STONE_LINE = 0xc9b28a;
export const CREAM = 0xfff5e0;
export const TERRACOTTA = 0xb5432e;
export const TERRACOTTA_DARK = 0x7f2c20;
export const TERRACOTTA_LIGHT = 0xd0664a;
export const OLIVE = 0x7f8b4a;
export const BLUE = 0x3f8096;
export const WOOD = 0x8a5c38;
export const WOOD_DARK = 0x6e4b34;
export const WOOD_LIGHT = 0xb98a5a;
export const GOLD = 0xd9a441;
export const INK = 0x3b2a20;
export const LIGHT = 0xffd84a;
export const WATER = 0x3f9fb8;
export const WATER_DARK = 0x2a7288;
export const WATER_LIGHT = 0x9fdcea;

/** Centro del contenido de un bloque: la cara clara queda un poco por encima. */
export const FACE_Y = -3;
/** Ancho de un bloque con muchas cosas. */
export const WIDE = 118;

/** El mismo tamaño de grupo lleva siempre el mismo marco. Los demás, piedra. */
const FRAMES: Readonly<Record<number, number>> = { 2: 0x6e7f3a, 3: 0xc4872b, 5: 0xb5432e, 10: 0x2f6d86 };
export const frameColor = (size: number): number => FRAMES[size] ?? 0x8f7a5c;

/** Sitio de cada una de las `n` cosas de un grupo, en celdas, centrado en (0, 0), y las celdas que ocupa. */
export function spots(n: number): { at: { x: number; y: number }[]; cols: number; rows: number } {
  if (n === 5) return { at: [{ x: -0.9, y: -0.55 }, { x: 0.9, y: -0.55 }, { x: 0, y: 0 }, { x: -0.9, y: 0.55 }, { x: 0.9, y: 0.55 }], cols: 2.8, rows: 2.1 };
  const perRow = n <= 3 ? n : n === 4 ? 2 : n === 6 || n === 9 ? 3 : n <= 8 ? 4 : 5;
  const rows = Math.ceil(n / perRow);
  return {
    at: Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / perRow);
      return { x: (i % perRow) - (Math.min(perRow, n - row * perRow) - 1) / 2, y: row - (rows - 1) / 2 };
    }),
    cols: perRow,
    rows,
  };
}

/** Marco de un grupo de `size` cosas, de `w` × `h` px y centrado en (0, 0). */
export function frame(scene: Phaser.Scene, w: number, h: number, size: number, fill = CREAM): Phaser.GameObjects.Image {
  const line = Math.max(3, Math.min(6, h * 0.08));
  return bakeShared(scene, `roma-marco-${size}-${Math.round(w)}-${Math.round(h)}-${fill}`, { x: -w / 2, y: -h / 2, width: w, height: h }, (g) => {
    g.fillStyle(frameColor(size)).fillRoundedRect(-w / 2, -h / 2, w, h, Math.min(12, h / 4));
    g.fillStyle(fill).fillRoundedRect(-w / 2 + line, -h / 2 + line, w - line * 2, h - line * 2, Math.min(8, h / 5));
  });
}

/** Sillar de `w` × `h` px, centrado en (0, 0). */
export function stone(scene: Phaser.Scene, w: number, h: number): Phaser.GameObjects.Image {
  return bakeShared(scene, `roma-sillar-${Math.round(w)}-${Math.round(h)}`, { x: -w / 2, y: -h / 2, width: w, height: h }, (g) => {
    g.fillStyle(STONE_SHADE).fillRoundedRect(-w / 2, -h / 2, w, h, Math.min(5, h / 4));
    g.fillStyle(STONE).fillRoundedRect(-w / 2, -h / 2, w - Math.max(1.5, w * 0.1), h - Math.max(1.5, h * 0.16), Math.min(5, h / 4));
    g.fillStyle(STONE_LIGHT).fillRoundedRect(-w / 2 + 1, -h / 2 + 1, w - Math.max(3, w * 0.16), Math.max(2, h * 0.18), 1.5);
  });
}

/** Granada de `side` px de alto. */
export const fruit = (scene: Phaser.Scene, side: number): Phaser.GameObjects.Image => scene.add.image(0, 0, 'roma-granada').setDisplaySize(side * 0.91, side);

/** Grupo con su marco: `size` cosas de `cell` px, dibujadas con `thing`. */
export function group(scene: Phaser.Scene, size: number, cell: number, thing: () => Phaser.GameObjects.Image): { container: Phaser.GameObjects.Container; width: number; height: number; things: Phaser.GameObjects.Image[] } {
  const { at, cols, rows } = spots(size);
  const pad = Math.max(8, cell * 0.5);
  const width = cols * cell + pad;
  const height = rows * cell + pad;
  const things = at.map((p) => thing().setPosition(p.x * cell, p.y * cell));
  return { container: scene.add.container(0, 0, [frame(scene, width, height, size), ...things]), width, height, things };
}

/** Caja de madera abierta por delante, de `w` × `h` px por dentro y centrada en (0, 0). `color`: el del grupo que lleva. */
export function crate(scene: Phaser.Scene, w: number, h: number, color: number): Phaser.GameObjects.Image {
  return bakeShared(scene, `roma-caja-${Math.round(w)}-${Math.round(h)}-${color}`, { x: -w / 2 - 8, y: -h / 2 - 8, width: w + 16, height: h + 16 }, (g) => {
    g.fillStyle(WOOD_DARK).fillRoundedRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 7);
    g.fillStyle(WOOD_LIGHT).fillRoundedRect(-w / 2 - 6, -h / 2 - 8, w + 12, h + 12, 6);
    g.fillStyle(0xf3dfb8).fillRoundedRect(-w / 2, -h / 2 - 2, w, h, 4);
    g.fillStyle(color).fillRoundedRect(-w / 2 - 6, h / 2 - 3, w + 12, 8, 3);
  });
}

/** Panel de piedra con su canto y su sombra; (x, y) es la esquina de arriba a la izquierda. */
export function paintSlab(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number): void {
  g.fillStyle(STONE_SHADE).fillRoundedRect(x, y + 6, w, h, 14);
  g.fillStyle(STONE_LIGHT).fillRoundedRect(x, y, w, h, 14);
  g.fillStyle(CREAM).fillRoundedRect(x + 8, y + 8, w - 16, h - 16, 9);
}

/** Muro de sillares de `w` × `h` px con las juntas alternadas. */
export function paintWall(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number): void {
  g.fillStyle(STONE).fillRect(x, y, w, h);
  g.fillStyle(STONE_LINE);
  for (let k = 0, py = y; py < y + h; py += 44, k++) {
    g.fillRect(x, py, w, 3);
    for (let px = x + (k % 2 ? 34 : 68); px < x + w - 4; px += 68) g.fillRect(px, py, 3, Math.min(44, y + h - py));
  }
}

/** Bloque de ladrillo con la cara clara, el que se golpea en este mundo. */
export function drawBlock(scene: Phaser.Scene, width = BLOCK_SIZE): Phaser.GameObjects.Image {
  const s = BLOCK_SIZE;
  const w = width;
  return bakeShared(scene, `roma-bloque-${w}`, { x: -w / 2, y: -s / 2, width: w, height: s + 6 }, (g) => {
    g.fillStyle(0x6b2419).fillRoundedRect(-w / 2, -s / 2 + 6, w, s, 14);
    g.fillStyle(TERRACOTTA_LIGHT).fillRoundedRect(-w / 2, -s / 2, w, s, 14);
    g.fillStyle(TERRACOTTA).fillRoundedRect(-w / 2, -s / 2 + 6, w, s - 6, 13);
    g.fillStyle(CREAM).fillRoundedRect(-w / 2 + 6, -s / 2 + 7, w - 12, s - 16, 9);
    g.fillStyle(0xe8d3a8).fillRoundedRect(-w / 2 + 6, s / 2 - 16, w - 12, 7, 3);
  });
}

/** Luz dorada de `side` px de lado y bordes suaves. */
export function drawGlow(scene: Phaser.Scene, x: number, y: number, side: number): Phaser.GameObjects.Image {
  const r = 64;
  const image = bakeShared(scene, 'roma-luz', { x: -r, y: -r, width: 2 * r, height: 2 * r }, (g) => {
    for (let k = 0; k < 8; k++) g.fillStyle(LIGHT, 0.22).fillCircle(0, 0, r - k * 5);
  });
  return image.setPosition(x, y).setDisplaySize(side, side);
}

/** Color de cada signo: el del marco de su grupo. */
export const SIGN_COLOR: Readonly<Record<RomanSign, number>> = { I: INK, V: frameColor(5), X: frameColor(10) };
/** Ancho de cada signo respecto a su alto. */
const SIGN_W: Readonly<Record<RomanSign, number>> = { I: 0.3, V: 0.66, X: 0.66 };
const SIGN_GAP = 0.08;

export const signsWidth = (signs: readonly RomanSign[], h: number): number => signs.reduce((w, s) => w + (SIGN_W[s] + SIGN_GAP) * h, -SIGN_GAP * h);

/** Los signos grabados, de `h` px de alto y centrados en (0, 0). */
export function signImages(scene: Phaser.Scene, signs: readonly RomanSign[], h: number): Phaser.GameObjects.Image[] {
  let x = -signsWidth(signs, h) / 2;
  return signs.map((s) => {
    const w = SIGN_W[s] * h;
    const image = bakeShared(scene, `roma-signo-${s}-${Math.round(h)}`, { x: -w / 2, y: -h / 2, width: w, height: h }, (g) => {
      const t = h * 0.14;
      const bar = (x0: number, x1: number): void => {
        g.fillPoints([{ x: x0 - t / 2, y: -h / 2 }, { x: x0 + t / 2, y: -h / 2 }, { x: x1 + t / 2, y: h / 2 }, { x: x1 - t / 2, y: h / 2 }] as Phaser.Math.Vector2[], true);
      };
      g.fillStyle(SIGN_COLOR[s]);
      if (s === 'I') {
        bar(0, 0);
        g.fillRect(-w / 2, -h / 2, w, t * 0.7).fillRect(-w / 2, h / 2 - t * 0.7, w, t * 0.7);
        return;
      }
      const e = w / 2 - t / 2;
      if (s === 'V') {
        bar(-e, 0);
        bar(e, 0);
      } else {
        bar(-e, e);
        bar(e, -e);
      }
    }).setPosition(x + w / 2, 0);
    x += w + SIGN_GAP * h;
    return image;
  });
}
