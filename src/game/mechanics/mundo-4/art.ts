/** Dibujos que comparten los retos de la prehistoria: la paleta, la mano de ocre y el bloque de piedra. */

import type Phaser from 'phaser';
import { BLOCK_SIZE } from '../../level-course';
import { bakeShared } from '../../ui/bake';

export const STONE = 0x9aa3b2;
export const STONE_DARK = 0x737d8f;
export const STONE_LIGHT = 0xb7bfcb;
export const OCHRE = 0xb5482a;
export const OCHRE_LIGHT = 0xe08a4a;
export const SNOW = 0xf7fbff;
export const SNOW_SHADE = 0xd3e1f0;
export const WATER = 0x5f93b8;
export const WATER_DARK = 0x3f6f96;
export const ICE = 0xe3f1fa;
export const ICE_SHADE = 0xa9cbe0;

/** Mano en ocre de `s` px de alto, centrada en (s / 2, s / 2). */
export function paintHand(g: Phaser.GameObjects.Graphics, s: number, color = OCHRE_LIGHT): void {
  g.fillStyle(color).fillRoundedRect(s * 0.27, s * 0.44, s * 0.48, s * 0.48, s * 0.16);
  for (const [x, top] of [
    [0.27, 0.16],
    [0.395, 0.07],
    [0.52, 0.1],
    [0.645, 0.2],
  ] as const) {
    g.fillRoundedRect(s * x, s * top, s * 0.105, s * 0.5, s * 0.05);
  }
  g.fillPoints([{ x: s * 0.28, y: s * 0.78 }, { x: s * 0.07, y: s * 0.52 }, { x: s * 0.14, y: s * 0.44 }, { x: s * 0.36, y: s * 0.6 }] as Phaser.Math.Vector2[], true);
}

/** Bloque de piedra con su banda de ocre, el que se golpea en este mundo. */
export function drawBlock(scene: Phaser.Scene): Phaser.GameObjects.Image {
  const s = BLOCK_SIZE;
  return bakeShared(scene, 'ocre', { x: -s / 2, y: -s / 2, width: s, height: s + 6 }, (g) => {
    g.fillStyle(STONE_DARK).fillRoundedRect(-s / 2, -s / 2 + 6, s, s, 18);
    g.fillStyle(STONE_LIGHT).fillRoundedRect(-s / 2, -s / 2, s, s, 18);
    g.fillStyle(STONE).fillRoundedRect(-s / 2 + 8, s / 2 - 20, s - 16, 12, 6);
    g.fillStyle(OCHRE).fillRoundedRect(-s / 2 + 12, s / 2 - 17, s - 24, 6, 3);
  });
}
