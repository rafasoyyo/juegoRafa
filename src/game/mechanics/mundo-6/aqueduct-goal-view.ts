/** Dibujo del acueducto de 12 arcos (`aqueduct-goal.ts`) en el mapa. */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import type { GoalDrawer } from '../../map/goal';
import { bakePiece } from '../../ui/bake';
import { ARCH, ARCHES, archX, flowing } from './aqueduct-goal';
import { GOLD, INK, STONE, STONE_LIGHT, STONE_SHADE, WATER, WATER_LIGHT } from './art';

type G = Phaser.GameObjects.Graphics;

const REVEAL_MS = 560;
/** El agua aparece cuando el final del mundo ya ha empezado: allí se ve llegar. */
const WATER_DELAY_MS = 2200;

/** `n` arcos seguidos de `w` × `h` px en total; (x, y) es la esquina de arriba a la izquierda. */
export function paintArches(g: G, x: number, y: number, w: number, h: number, n: number, color: number, shade: number, alpha = 1): void {
  const aw = w / n;
  const pier = aw * 0.24;
  const deck = h * 0.16;
  const hole = aw - pier;
  const r = hole / 2;
  const top = y + deck;
  const steps = 10;
  g.fillStyle(color, alpha).fillRect(x, y, w, deck);
  for (let k = 0; k < n; k++) {
    const x0 = x + k * aw + pier / 2;
    g.fillStyle(color, alpha);
    g.fillRect(x + k * aw, top, pier / 2, h - deck).fillRect(x0 + hole, top, pier / 2, h - deck);
    for (let s = 0; s < steps; s++) {
      const [a, b] = [s / steps, (s + 1) / steps];
      const at = (u: number): number => top + r * 0.25 + r * (1 - Math.sqrt(1 - (2 * u - 1) ** 2));
      g.fillPoints([{ x: x0 + a * hole, y: top }, { x: x0 + b * hole, y: top }, { x: x0 + b * hole, y: at(b) }, { x: x0 + a * hole, y: at(a) }] as Phaser.Math.Vector2[], true);
    }
    if (shade !== color) g.fillStyle(shade, alpha).fillRect(x0 + hole + pier * 0.2, top + r, pier * 0.3, h - deck - r);
  }
  if (shade !== color) g.fillStyle(shade, alpha).fillRect(x, top - 2, w, 2);
}

/** Los arcos que faltan se ven como huecos; el agua, solo al final. */
export const aqueductGoal: GoalDrawer = (scene, { x, y, size, count, painted }) => {
  const [w, h] = [ARCH.w * size, ARCH.h * size];
  const arch = (g: G, cx: number): void => {
    paintArches(g, cx - w / 2, -h / 2, w, h, 1, STONE, STONE_SHADE);
    g.fillStyle(STONE_LIGHT).fillRect(cx - w / 2, -h / 2, w, 4);
  };
  const bed = scene.add.graphics().setPosition(x, y);
  for (let level = 1; level <= ARCHES; level++) {
    const cx = archX(level)! * size;
    if (painted.includes(level)) arch(bed, cx);
    else paintArches(bed, cx - w / 2 + 1, -h / 2, w - 2, h, 1, INK, INK, 0.3);
  }
  const wide = w * ARCHES;
  const stream = (g: G): void => {
    g.fillStyle(WATER).fillRoundedRect(-wide / 2, -h / 2 - 9, wide, 12, 5);
    g.fillStyle(WATER_LIGHT).fillRoundedRect(-wide / 2, -h / 2 - 9, wide, 4, 2);
  };
  if (flowing(painted, count)) stream(bed);
  bakePiece(scene, bed, { x: -wide / 2 - 4, y: -h / 2 - 12, width: wide + 8, height: h + 16 });
  return {
    point: () => ({ x, y }),
    // El arco baja a su sitio, con un golpe de piedra y destellos.
    reveal(level, stage) {
      const at = archX(level);
      if (at === undefined) return 0;
      const ax = x + at * size;
      const g = scene.add.graphics();
      arch(g, 0);
      const piece = bakePiece(scene, g, { x: -w / 2, y: -h / 2, width: w, height: h }).setPosition(ax, y - 80).setAlpha(0);
      scene.tweens.add({ targets: piece, alpha: 1, duration: 160 });
      scene.tweens.add({ targets: piece, y, duration: REVEAL_MS, ease: 'Bounce.easeOut' });
      stage.later(REVEAL_MS * 0.36, () => {
        audio.sfx('stone');
        stage.sparkle(ax, y - h / 2, GOLD);
      });
      if (level === count) {
        const wet = scene.add.graphics().setPosition(x, y);
        stream(wet);
        const flow = bakePiece(scene, wet, { x: -wide / 2, y: -h / 2 - 10, width: wide, height: 14 }).setAlpha(0);
        scene.tweens.add({ targets: flow, alpha: 1, duration: 500, delay: WATER_DELAY_MS });
      }
      return REVEAL_MS;
    },
  };
};
