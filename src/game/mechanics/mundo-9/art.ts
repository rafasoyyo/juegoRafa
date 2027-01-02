/** Dibujos que comparten las mecánicas del Renacimiento: la paleta, las casillas de las hojas, el bloque y el agua. */

import type Phaser from 'phaser';
import type { Half } from '../../../learning/challenges/mirror-bridge';
import { BLOCK_SIZE } from '../../level-course';
import { bakeShared } from '../../ui/bake';
import { SHEETS } from './sheets';

export const WOOD = 0x8f6440;
export const WOOD_DARK = 0x6e4a2d;
export const WOOD_DEEP = 0x4a3226;
export const WOOD_LIGHT = 0xc98e5c;
export const PAPER = 0xf6eacb;
export const PAPER_SHADE = 0xe0cb9a;
export const CREAM = 0xf5e8c8;
export const OCHRE = 0xe3b878;
export const OCHRE_DARK = 0xc4935a;
export const TILE_RED = 0xb4583c;
export const TILE_DARK = 0x8e3a2c;
export const SAGE = 0x7e9a78;
export const SAGE_DARK = 0x5f7f6a;
export const BRASS = 0xc9a04e;
export const BRASS_DARK = 0x94702a;
export const STONE = 0xddbf8a;
export const STONE_DARK = 0xb08e58;
export const STONE_LIGHT = 0xf5e8c8;
export const CLOTH = 0x5e97b0;
export const CLOTH_DARK = 0x3f6f86;
export const INK = 0x6b4226;
export const INK_TEXT = '#4a3226';
export const LIGHT = 0xffd84a;
export const WATER = 0x5fa7b8;
export const WATER_DARK = 0x3a7c92;
export const WATER_LIGHT = 0xb7dfe2;

/** Centro del contenido de un bloque: la cara clara queda un poco por encima. */
export const FACE_Y = -3;
/** Ancho de un bloque con un dibujo apaisado. */
export const WIDE = 118;

/** En qué hoja y en qué casilla está cada dibujo. */
const PLACE = new Map(Object.entries(SHEETS).flatMap(([sheet, def]) => def.names.map((name, i) => [`${sheet === 'paginas' && name === 'hoja' ? 'pagina' : name}`, { sheet, col: i % def.cols, row: Math.floor(i / def.cols) }] as const)));

/** ¿Hay una casilla con este nombre? Lo comprueban las pruebas de la bandera. */
export const hasArt = (name: string): boolean => PLACE.has(name);

/** Ancho entre alto de la casilla de `name`. */
export function artRatio(name: string): number {
  const def = SHEETS[PLACE.get(name)!.sheet]!;
  return def.w / def.h;
}

/** Textura y recorte de la casilla `name`; el recorte se da de alta la primera vez. */
function frameOf(scene: Phaser.Scene, name: string): { key: string; frame: string } {
  const at = PLACE.get(name);
  if (!at) throw new Error(`No hay ningún dibujo «${name}» en las hojas del Renacimiento`);
  const { w, h } = SHEETS[at.sheet]!;
  const key = `renacimiento-${at.sheet}`;
  const texture = scene.textures.get(key);
  if (!texture.has(name)) texture.add(name, 0, at.col * w, at.row * h, w, h);
  return { key, frame: name };
}

/** Dibujo `name` de las hojas, centrado en (`x`, `y`) y con la casilla de `width` px de ancho. */
export function cell(scene: Phaser.Scene, name: string, width: number, x = 0, y = 0): Phaser.GameObjects.Image {
  const { key, frame } = frameOf(scene, name);
  const image = scene.add.image(x, y, key, frame);
  return image.setScale(width / image.width);
}

/** Cambia el dibujo de una casilla por otro, sin tocar su escala. */
export function swapCell(image: Phaser.GameObjects.Image, name: string): void {
  const { key, frame } = frameOf(image.scene, name);
  image.setTexture(key, frame);
}

/** Sitio de cada detalle sobre media pasarela, desde la orilla (px a tamaño natural). */
export const SLOT_X = [28, 84, 140] as const;
/** Media pasarela a tamaño natural: ancho, y alto por encima y por debajo de la calzada. */
export const HALF = { w: 170, up: 96, down: 74 } as const;

/** Media pasarela a escala `k`, vuelta como diga `half` y con su centro en el (0, 0). */
export function bridgeHalf(scene: Phaser.Scene, half: Half, k: number): Phaser.GameObjects.Container {
  const { w, up, down } = HALF;
  const cy = (down - up) / 2;
  const put = (key: string, x: number, y: number, width: number, height: number): Phaser.GameObjects.Image => scene.add.image(x, y, `renacimiento-${key}`).setDisplaySize(width, height);
  const parts = [put(`puente-${half.shape}`, 0, 27 - cy, w, 94)];
  half.slots.forEach((d, i) => {
    if (d) parts.push(put(`detalle-${d}`, SLOT_X[i]! - w / 2, -57 - cy, 64, 78));
  });
  const inner = scene.add.container(0, 0, parts).setScale(half.flipX ? -k : k, half.flipY ? -k : k);
  return scene.add.container(0, 0, [inner]);
}

/** Centro del detalle `slot` respecto al centro de la media pasarela `half` a escala `k`. */
export function slotAt(half: Pick<Half, 'flipX' | 'flipY'>, slot: number, k: number): { x: number; y: number } {
  const x = (SLOT_X[slot]! - HALF.w / 2) * k;
  const y = (-50 - (HALF.down - HALF.up) / 2) * k;
  return { x: half.flipX ? -x : x, y: half.flipY ? -y : y };
}

/** Caballete o atril de madera con la hoja clara; (x, y) es la esquina de arriba a la izquierda. */
export function paintPanel(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number): void {
  g.fillStyle(WOOD_DEEP).fillRoundedRect(x, y + 6, w, h, 10);
  g.fillStyle(BRASS_DARK).fillRoundedRect(x, y, w, h, 10);
  g.fillStyle(BRASS).fillRoundedRect(x + 4, y + 4, w - 8, h - 8, 7);
  g.fillStyle(PAPER).fillRect(x + 12, y + 12, w - 24, h - 24);
}

/** Patas del caballete, de la hoja al suelo. */
export function paintLegs(g: Phaser.GameObjects.Graphics, x: number, top: number, w: number, ground: number): void {
  g.fillStyle(WOOD_DARK);
  const h = ground - top;
  const d = Math.min(20, h / 6);
  for (const [x0, s] of [[x + 24, -1], [x + w - 24, 1]] as const) g.fillPoints([{ x: x0 - 7, y: top }, { x: x0 + 7, y: top }, { x: x0 + 7 + s * d, y: ground }, { x: x0 - 7 + s * d, y: ground }] as Phaser.Math.Vector2[], true);
  g.fillRect(x + w / 2 - 6, top, 12, h * 0.8);
}

/** Raya de trazos de (x, y) a (x2, y2). */
export function dashes(g: Phaser.GameObjects.Graphics, x: number, y: number, x2: number, y2: number, dash = 9): void {
  const n = Math.max(1, Math.round(Math.hypot(x2 - x, y2 - y) / (dash * 1.8)));
  for (let k = 0; k < n; k++) {
    const [a, b] = [k / n, (k + 0.55) / n];
    g.lineBetween(x + (x2 - x) * a, y + (y2 - y) * a, x + (x2 - x) * b, y + (y2 - y) * b);
  }
}

/** Pretiles de piedra y el agua de un canal, de `ground` al borde de abajo. */
export function paintCanal(g: Phaser.GameObjects.Graphics, x: number, width: number, ground: number, level = 40): void {
  const top = ground + level;
  const h = 720 - ground;
  g.fillStyle(0xcfe0d8).fillRect(x, ground, width, level);
  g.fillStyle(WATER_DARK).fillRect(x, top, width, h - level);
  g.fillStyle(WATER).fillRect(x, top, width, 32);
  g.fillStyle(WATER_LIGHT).fillRect(x, top, width, 5);
  g.fillStyle(WATER_LIGHT, 0.7);
  for (let k = 0, px = x + 24; px < x + width - 50; px += 90, k++) g.fillRoundedRect(px, top + 16 + (k % 3) * 13, 36, 4, 2);
}

/** Muro de sillares dorados de `w` × `h` px con las juntas alternadas. */
export function paintMasonry(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number): void {
  g.fillStyle(STONE).fillRect(x, y, w, h);
  g.fillStyle(STONE_DARK, 0.55);
  for (let k = 0, py = y; py < y + h; py += 34, k++) {
    g.fillRect(x, py, w, 3);
    for (let px = x + (k % 2 ? 26 : 54); px < x + w - 4; px += 54) g.fillRect(px, py, 3, Math.min(34, y + h - py));
  }
}

/** Bloque del taller: marco de barro, tachuelas de latón y hoja de papel. Es el que se golpea en este mundo. */
export function drawBlock(scene: Phaser.Scene, width: number = BLOCK_SIZE): Phaser.GameObjects.Image {
  const s = BLOCK_SIZE;
  const w = width;
  return bakeShared(scene, `renacimiento-bloque-${w}`, { x: -w / 2, y: -s / 2, width: w, height: s + 6 }, (g) => {
    g.fillStyle(WOOD_DEEP).fillRoundedRect(-w / 2, -s / 2 + 6, w, s, 13);
    g.fillStyle(0xd88a63).fillRoundedRect(-w / 2, -s / 2, w, s, 13);
    g.fillStyle(TILE_RED).fillRoundedRect(-w / 2, -s / 2 + 5, w, s - 5, 12);
    g.fillStyle(PAPER).fillRoundedRect(-w / 2 + 7, -s / 2 + 7, w - 14, s - 16, 6);
    g.fillStyle(PAPER_SHADE).fillTriangle(w / 2 - 7, s / 2 - 23, w / 2 - 7, s / 2 - 9, w / 2 - 21, s / 2 - 9);
    for (const [cx, cy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) g.fillStyle(BRASS).fillCircle(cx * (w / 2 - 7), cy * (s / 2 - 7), 4);
  });
}

/** Luz dorada de `side` px de lado y bordes suaves. */
export function drawGlow(scene: Phaser.Scene, x: number, y: number, side: number): Phaser.GameObjects.Image {
  const r = 64;
  const image = bakeShared(scene, 'renacimiento-luz', { x: -r, y: -r, width: 2 * r, height: 2 * r }, (g) => {
    for (let k = 0; k < 8; k++) g.fillStyle(LIGHT, 0.22).fillCircle(0, 0, r - k * 5);
  });
  return image.setPosition(x, y).setDisplaySize(side, side);
}

/** Aro de luz de `side` px: señala una parte sin taparla. */
export function drawRing(scene: Phaser.Scene, x: number, y: number, side: number): Phaser.GameObjects.Image {
  const image = bakeShared(scene, 'renacimiento-aro', { x: -50, y: -50, width: 100, height: 100 }, (g) => {
    g.lineStyle(13, WOOD_DEEP, 0.35).strokeCircle(0, 2, 41).lineStyle(9, LIGHT).strokeCircle(0, 0, 41);
  });
  return image.setPosition(x, y).setDisplaySize(side, side);
}
