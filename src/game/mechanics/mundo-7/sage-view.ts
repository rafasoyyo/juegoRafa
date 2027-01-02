/** La sabia en el nivel (`sage.ts`): cuando Rufo llega, abre el dibujo de la cúpula y se ve el hueco de la estrella, punta a punta. */

import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakePiece } from '../../ui/bake';
import { COBALT, COBALT_DARK, GOLD, PLASTER, PLASTER_SHADE, range, WHITE } from './art';
import type { Sage } from './sage';
import { paintGap, paintHeart } from './star-goal-view';
import { POINTS } from './star-goal';

const HEIGHT = 196;
const DEPTH = 5;
const NEAR = 3.6 * TILE;
const R = 62;
const CARD = { w: 210, h: 190 } as const;

export const sageView = featureView<Sage[]>(({ scene, fox }, data) => {
  const waiting = data.map((s) => {
    const x = s.x * TILE;
    const woman = scene.add.image(x, GROUND_TOP + 4, 'arabes-sabia').setOrigin(0.5, 1).setDepth(DEPTH);
    woman.setScale(HEIGHT / woman.height);
    // La cúpula, dibujada en un pliego: en el centro, doce huecos.
    const g = scene.add.graphics();
    g.fillStyle(PLASTER_SHADE).fillRoundedRect(-CARD.w / 2, -CARD.h / 2 + 6, CARD.w, CARD.h, 12);
    g.fillStyle(PLASTER).fillRoundedRect(-CARD.w / 2, -CARD.h / 2, CARD.w, CARD.h, 12);
    g.fillStyle(COBALT_DARK).slice(0, 62, 88, Math.PI, 2 * Math.PI).fillPath();
    g.fillStyle(COBALT).slice(0, 62, 82, Math.PI, 2 * Math.PI).fillPath();
    g.fillStyle(GOLD).fillRect(-3, -40, 6, 16).fillCircle(0, -42, 6);
    g.fillStyle(WHITE).fillRect(-90, 62, 180, 16);
    g.fillStyle(WHITE).fillCircle(0, 8, R + 6);
    paintHeart(g, R, 0, 8);
    const card = bakePiece(scene, g, { x: -CARD.w / 2, y: -CARD.h / 2, width: CARD.w, height: CARD.h + 8 }).setPosition(x + 150, GROUND_TOP - 268).setDepth(DEPTH).setScale(0, 1);
    const gaps = range(POINTS).map((k) => {
      const p = scene.add.graphics();
      paintGap(p, k + 1, R, 0, 0, COBALT, 0.55);
      return bakePiece(scene, p, { x: -R, y: -R, width: 2 * R, height: 2 * R }).setPosition(x + 150, GROUND_TOP - 260).setDepth(DEPTH).setAlpha(0);
    });
    return { x, card, gaps, done: false };
  });
  return {
    update() {
      for (const w of waiting) {
        if (w.done || fox.x < w.x - NEAR) continue;
        w.done = true;
        audio.sfx('rustle');
        scene.tweens.add({ targets: w.card, scaleX: 1, duration: 420, ease: 'Back.easeOut' });
        w.gaps.forEach((gap, k) => scene.tweens.add({ targets: gap, alpha: 1, delay: 500 + k * 110, duration: 140, onStart: () => audio.sfx('arabes-laud', { index: k }) }));
      }
    },
  };
});
