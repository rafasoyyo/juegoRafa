/** Dibujo de la pirámide de 12 bloques (`pyramid-goal.ts`) en el mapa: su tamaño es el alto. */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import type { GoalDrawer } from '../../map/goal';
import { bakePiece } from '../../ui/bake';
import { GOLD, LIMESTONE_SHADE, SAND, SAND_LIGHT, TEAL_DARK } from './art';
import { BLOCK, crowned, PYRAMID_BLOCKS, pyramidBlock, TIP, TIP_Y } from './pyramid-goal';

type G = Phaser.GameObjects.Graphics;

const GAP = 2;
const GOLD_SHADE = 0xd18f1c;
const REVEAL_MS = 560;
/** La punta aparece cuando el final del mundo ya ha empezado: allí la pone Rufo. */
const TIP_DELAY_MS = 2600;

/** Bloque de caliza centrado en (x, y). */
function paintBlock(g: G, x: number, y: number, w: number, h: number): void {
  const [left, top] = [x - w / 2 + GAP / 2, y - h / 2 + GAP / 2];
  g.fillStyle(LIMESTONE_SHADE).fillRoundedRect(left, top, w - GAP, h - GAP, 6);
  g.fillStyle(SAND).fillRoundedRect(left, top, w - GAP, h - GAP - 7, 6);
  g.fillStyle(SAND_LIGHT).fillRoundedRect(left, top, w - GAP, 8, 4);
}

/** Sitio de un bloque que falta. */
function paintSlot(g: G, x: number, y: number, w: number, h: number): void {
  g.fillStyle(TEAL_DARK, 0.42).fillRoundedRect(x - w / 2 + GAP / 2, y - h / 2 + GAP / 2, w - GAP, h - GAP, 6);
}

/** Pirámide de bloques; los que faltan, como huecos, y la punta, solo al final. */
export const pyramidBlocks: GoalDrawer = (scene, { x, y, size, count, painted }) => {
  // El centro de la meta es el de la pirámide; los bloques se miden desde su pie.
  const foot = y + size / 2;
  const [w, h] = [BLOCK.w * size, BLOCK.h * size];
  const bed = scene.add.graphics().setPosition(x, foot);
  PYRAMID_BLOCKS.forEach((b, i) => (painted.includes(i + 1) ? paintBlock : paintSlot)(bed, b.x * size, b.y * size, w, h));
  const [tw, th, ty] = [TIP.w * size, TIP.h * size, TIP_Y * size];
  const paintTip = (g: G): void => {
    g.fillStyle(GOLD_SHADE).fillTriangle(-tw / 2, ty - 2, tw / 2, ty - 2, 0, ty - th);
    g.fillStyle(GOLD).fillTriangle(-tw * 0.14, ty - 2, tw / 2, ty - 2, 0, ty - th);
  };
  if (crowned(painted, count)) paintTip(bed);
  else bed.fillStyle(TEAL_DARK, 0.42).fillTriangle(-tw / 2, ty - 2, tw / 2, ty - 2, 0, ty - th);
  bakePiece(scene, bed, { x: -size * 0.85, y: -size, width: size * 1.7, height: size + 4 });
  return {
    point: () => ({ x, y }),
    // El bloque baja a su sitio, con un golpe de piedra y destellos.
    reveal(level, stage) {
      const at = pyramidBlock(level);
      if (!at) return 0;
      const [bx, by] = [x + at.x * size, foot + at.y * size];
      const g = scene.add.graphics();
      paintBlock(g, 0, 0, w, h);
      const block = bakePiece(scene, g, { x: -w / 2, y: -h / 2, width: w, height: h }).setPosition(bx, by - 90).setAlpha(0);
      scene.tweens.add({ targets: block, alpha: 1, duration: 160 });
      scene.tweens.add({ targets: block, y: by, duration: REVEAL_MS, ease: 'Bounce.easeOut' });
      stage.later(REVEAL_MS * 0.36, () => {
        audio.sfx('egipto-tope');
        stage.sparkle(bx, by, GOLD);
      });
      if (level === count) {
        const gold = scene.add.graphics().setPosition(x, foot);
        paintTip(gold);
        const tip = bakePiece(scene, gold, { x: -tw / 2, y: ty - th, width: tw, height: th }).setAlpha(0);
        scene.tweens.add({ targets: tip, alpha: 1, duration: 400, delay: TIP_DELAY_MS });
      }
      return REVEAL_MS;
    },
  };
};
