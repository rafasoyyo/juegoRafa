/** Dibujos que comparten los retos de los egipcios: la paleta, los signos, la losa de caliza y el bloque. */

import type Phaser from 'phaser';
import { SIGNS, type Sign } from '../../../learning/challenges/egypt-signs';
import { BLOCK_SIZE } from '../../level-course';
import { bakeShared } from '../../ui/bake';

export const SAND = 0xf1d8a2;
export const SAND_LIGHT = 0xfae9c2;
export const CREAM = 0xfff7e2;
export const LIMESTONE = 0xe3bc7c;
export const LIMESTONE_SHADE = 0xb98848;
export const LIMESTONE_LINE = 0xc4934f;
export const CORNICE = 0xf6dda6;
export const WOOD = 0x8a5c2a;
/** Fondo del nicho: ni tan claro como la losa ni tan oscuro que se pierda un dibujo negro. */
export const NICHE = 0xcfa466;
export const DAYLIGHT = 0xffefc4;
export const TEAL = 0x1f8c92;
export const TEAL_LIGHT = 0x54bdbb;
export const TEAL_DARK = 0x0e4a50;
export const OCHRE = 0xb23f26;
/** Azul de los signos pintados. */
export const INK_BLUE = 0x1d5c9e;
export const GOLD = 0xf0be4a;
export const LIGHT = 0xffd84a;

/** Lámina con los 12 signos (dos filas) y, debajo, los 12 dibujos de lo que significan. */
export const SIGN_SHEET = 'egipto-signos';
const COLS = 6;
const ROWS = 4;

/** Imagen de `side` px con el signo grabado (`sign`) o con el dibujo de lo que significa (`thing`). */
export function signImage(scene: Phaser.Scene, sign: Sign, what: 'sign' | 'thing', x: number, y: number, side: number): Phaser.GameObjects.Image {
  const texture = scene.textures.get(SIGN_SHEET);
  const frame = `${what}-${sign}`;
  if (!texture.has(frame)) {
    const { width, height } = texture.getSourceImage();
    const w = width / COLS;
    const h = height / ROWS;
    const i = SIGNS.indexOf(sign) + (what === 'thing' ? SIGNS.length : 0);
    texture.add(frame, 0, (i % COLS) * w, Math.floor(i / COLS) * h, w, h);
  }
  return scene.add.image(x, y, SIGN_SHEET, frame).setDisplaySize(side, side);
}

/** Losa de caliza con su canto y su sombra; (x, y) es la esquina de arriba a la izquierda. */
export function paintSlab(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number): void {
  g.fillStyle(LIMESTONE_SHADE).fillRoundedRect(x, y + 6, w, h, 16);
  g.fillStyle(SAND_LIGHT).fillRoundedRect(x, y, w, h, 16);
  g.fillStyle(SAND).fillRoundedRect(x + 8, y + 8, w - 16, h - 16, 11);
}

/** Bloque de loza turquesa con la cara clara, el que se golpea en este mundo. `width`: el de una tira es más ancho. */
export function drawBlock(scene: Phaser.Scene, width = BLOCK_SIZE): Phaser.GameObjects.Image {
  const s = BLOCK_SIZE;
  const w = width;
  return bakeShared(scene, `loza-${w}`, { x: -w / 2, y: -s / 2, width: w, height: s + 6 }, (g) => {
    g.fillStyle(TEAL_DARK).fillRoundedRect(-w / 2, -s / 2 + 6, w, s, 14);
    g.fillStyle(TEAL_LIGHT).fillRoundedRect(-w / 2, -s / 2, w, s, 14);
    g.fillStyle(TEAL).fillRoundedRect(-w / 2, -s / 2 + 6, w, s - 6, 13);
    g.fillStyle(CREAM).fillRoundedRect(-w / 2 + 6, -s / 2 + 7, w - 12, s - 16, 9);
    g.fillStyle(0xe9d3a0).fillRoundedRect(-w / 2 + 6, s / 2 - 16, w - 12, 7, 3);
  });
}

/** Luz dorada de un signo encendido, de `side` px de lado y bordes suaves. */
export function drawGlow(scene: Phaser.Scene, x: number, y: number, side: number): Phaser.GameObjects.Image {
  const r = 64;
  const image = bakeShared(scene, 'luz-signo', { x: -r, y: -r, width: 2 * r, height: 2 * r }, (g) => {
    for (let k = 0; k < 8; k++) g.fillStyle(LIGHT, 0.22).fillCircle(0, 0, r - k * 5);
  });
  return image.setPosition(x, y).setDisplaySize(side, side);
}
