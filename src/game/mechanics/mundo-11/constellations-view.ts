/** Las constelaciones del camino en el nivel (`constellations.ts`): las estrellas apagadas, sus notas y la figura que forman. */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakePiece } from '../../ui/bake';
import { burst, glow, star, STAR } from './art';
import { heightOf, SHAPES, SHAPE_W, TOUCH, xOf, type PathStars } from './constellations';

/** Por detrás de Rufo. */
const DEPTH = 4;
const LINE = 0xbfe6ff;

export const constellationsView = featureView<PathStars[]>(({ scene, fox }, data) => {
  const views = data.map((c) => {
    const shape = SHAPES[c.forma - 1]!;
    const stars = shape.stars.map(([dx, up]) => {
      const [x, y] = [xOf(c, dx), GROUND_TOP - heightOf(up)];
      const halo = glow(scene, x, y, 84).setDepth(DEPTH).setAlpha(0);
      const dim = star(scene, 15, 0x6e6aa8).setPosition(x, y).setDepth(DEPTH);
      const lit = star(scene, 19).setPosition(x, y).setDepth(DEPTH).setVisible(false);
      return { x, y, halo, dim, lit };
    });
    const line = (color: number, alpha: number, width: number): Phaser.GameObjects.Image => {
      const g = scene.add.graphics().setDepth(DEPTH - 1);
      g.lineStyle(width, color, alpha);
      for (const [a, b] of shape.edges) g.lineBetween(stars[a]!.x, stars[a]!.y, stars[b]!.x, stars[b]!.y);
      return bakePiece(scene, g, { x: c.x * TILE - 4, y: GROUND_TOP - 260, width: SHAPE_W * TILE + 8, height: 150 });
    };
    // La figura se adivina; entera, brilla.
    line(0x8f8bc0, 0.28, 3);
    const drawn = line(LINE, 1, 4).setAlpha(0);
    return { x: (c.x + SHAPE_W / 2) * TILE, stars, drawn, left: stars.length };
  });
  return {
    update() {
      const { body } = fox;
      const [fx, fy] = [body.center.x, body.center.y];
      for (const v of views) {
        if (v.left === 0 || Math.abs(fx - v.x) > 3.4 * TILE) continue;
        for (const s of v.stars) {
          if (s.lit.visible || Math.abs(fx - s.x) > TOUCH || Math.abs(fy - s.y) > TOUCH + body.height / 2) continue;
          s.dim.setVisible(false);
          s.lit.setVisible(true);
          const size = s.lit.scaleX;
          scene.tweens.add({ targets: s.lit, scale: { from: size * 1.9, to: size }, duration: 260, ease: 'Back.easeOut' });
          s.halo.setAlpha(0.8);
          audio.sfx('universo-estrella', { index: v.stars.length - v.left });
          if (--v.left > 0) continue;
          scene.time.delayedCall(260, () => {
            audio.sfx('universo-bateria');
            scene.tweens.add({ targets: v.drawn, alpha: 1, duration: 320 });
            for (const o of v.stars) {
              burst(scene, o.x, o.y, DEPTH, STAR, 5, 40);
              scene.tweens.add({ targets: o.halo, alpha: 0.35, duration: 380, yoyo: true, repeat: 2 });
            }
          });
        }
      }
    },
  };
});
