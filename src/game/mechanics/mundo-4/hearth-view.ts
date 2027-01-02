/** Dibujo del hogar de 12 piedras (`hearth.ts`) en el mapa: su tamaño es el alto. */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import type { GoalDrawer } from '../../map/goal';
import { bakePiece } from '../../ui/bake';
import { fitImage } from '../../ui/round-button';
import { STONE, STONE_DARK, STONE_LIGHT } from './art';
import { burns, HEARTH_STONES, hearthStone, STONE_R } from './hearth';

type G = Phaser.GameObjects.Graphics;

export const EMBER = 0xff9a4a;
const EMBER_LIGHT = 0xffc98a;
const EMBER_DARK = 0xc8562a;
const HOLE = 0x4a3f45;
const ASH = 0x6a5c60;
const LOG = 0x7a4e34;
const LOG_LIGHT = 0x9c6a48;
const REVEAL_MS = 560;

/** Piedra de `rx` × `ry` con luz y sombra planas; encendida, del color de la brasa. */
export function paintStone(g: G, x: number, y: number, rx: number, ry: number, lit: boolean): void {
  if (lit) g.fillStyle(EMBER, 0.28).fillEllipse(x, y, rx * 2.9, ry * 3);
  g.fillStyle(lit ? EMBER_DARK : STONE_DARK).fillEllipse(x, y + ry * 0.18, rx * 2, ry * 2);
  g.fillStyle(lit ? EMBER : STONE).fillEllipse(x, y - ry * 0.05, rx * 1.92, ry * 1.8);
  g.fillStyle(lit ? EMBER_LIGHT : STONE_LIGHT).fillEllipse(x - rx * 0.25, y - ry * 0.38, rx * 0.95, ry * 0.62);
}

/** Leña cruzada, con el pie en `y`. */
export function paintLogs(g: G, x: number, y: number, w: number): void {
  const t = w * 0.17;
  for (const [dir, color] of [[1, LOG], [-1, LOG_LIGHT]] as const) {
    const a = { x: x - (dir * w) / 2, y: y - w * 0.3 };
    const b = { x: x + (dir * w) / 2, y: y - t / 2 };
    g.lineStyle(t, color).lineBetween(a.x, a.y, b.x, b.y);
    g.fillStyle(color).fillCircle(a.x, a.y, t / 2).fillCircle(b.x, b.y, t / 2);
  }
}

/** Hogar de 12 piedras. La leña del centro espera apagada hasta que están todas. */
export const hearthStones: GoalDrawer = (scene, { x, y, size, count, painted }) => {
  const [rx, ry] = [STONE_R.x * size, STONE_R.y * size];
  const area = { x: -size, y: -size * 0.62, width: size * 2, height: size * 1.24 };
  const bed = scene.add.graphics().setPosition(x, y);
  bed.fillStyle(HOLE, 0.92).fillEllipse(0, 0, size * 1.72, size * 1.06);
  bed.fillStyle(ASH).fillEllipse(0, 0, size * 0.92, size * 0.44);
  HEARTH_STONES.forEach((s, i) => paintStone(bed, s.x * size, s.y * size, rx, ry, painted.includes(i + 1)));
  paintLogs(bed, 0, size * 0.12, size * 0.5);
  bakePiece(scene, bed, area);
  if (burns(painted, count)) fitImage(scene.add.image(x, y - size * 0.1, 'icon-campfire'), size * 0.6);
  return {
    point: () => ({ x, y }),
    // La piedra se enciende creciendo, con el soplo de la llama y destellos.
    reveal(level, stage) {
      const stone = hearthStone(level);
      if (!stone) return 0;
      const [sx, sy] = [x + stone.x * size, y + stone.y * size];
      const g = scene.add.graphics();
      paintStone(g, 0, 0, rx, ry, true);
      const lit = bakePiece(scene, g, { x: -rx * 1.6, y: -ry * 1.7, width: rx * 3.2, height: ry * 3.4 }).setPosition(sx, sy).setScale(0).setAlpha(0.6);
      audio.sfx('prehistoria-llama');
      scene.tweens.add({ targets: lit, scale: 1, alpha: 1, duration: REVEAL_MS, ease: 'Back.easeOut' });
      stage.sparkle(sx, sy, EMBER);
      return REVEAL_MS;
    },
  };
};
