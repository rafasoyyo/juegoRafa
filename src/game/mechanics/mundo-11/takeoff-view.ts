/** El despegue en el nivel (`takeoff.ts`): cuando Rufo llega, baja la estrellita, sube al cohete y el cohete despega hacia la constelación. */

import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakePiece } from '../../ui/bake';
import { glow, METAL, METAL_DARK, ORANGE, paintStar, stand } from './art';
import { FOX_LINES, FOX_STARS } from './fox-constellation';
import type { Takeoff } from './takeoff';

/** Por detrás del zorro. */
const DEPTH = 5;
const NEAR = 3.6 * TILE;
const ROCKET_H = 250;
const PAD = 26;

export const takeoffView = featureView<Takeoff[]>(({ scene, fox }, data) => {
  const waiting = data.map((d) => {
    const x = d.x * TILE;
    const g = scene.add.graphics().setDepth(DEPTH - 1);
    g.fillStyle(METAL_DARK).fillRoundedRect(x - 92, GROUND_TOP - PAD, 184, PAD + 6, 8).fillStyle(METAL).fillRoundedRect(x - 92, GROUND_TOP - PAD, 184, 12, 6);
    g.fillStyle(ORANGE).fillRect(x - 70, GROUND_TOP - 11, 140, 5);
    bakePiece(scene, g, { x: x - 94, y: GROUND_TOP - PAD, width: 188, height: PAD + 8 });
    const flame = stand(scene, 'universo-llama', x, GROUND_TOP - PAD - 16, 90).setOrigin(0.5, 0).setDepth(DEPTH).setVisible(false);
    const rocket = stand(scene, 'universo-cohete', x, GROUND_TOP - PAD + 2, ROCKET_H).setDepth(DEPTH);
    // Arriba, la figura sin estrellas de la que se ha caído.
    const c = scene.add.graphics();
    const k = 1.05;
    const at = (i: number): [number, number] => [FOX_STARS[i]![0] * k, FOX_STARS[i]![1] * k];
    c.lineStyle(3, 0xbfe6ff, 0.5);
    for (const [a, b] of FOX_LINES) c.lineBetween(...at(a), ...at(b));
    FOX_STARS.forEach((_, i) => c.fillStyle(0x3b3b7a).fillCircle(...at(i), 7).lineStyle(2, 0xbdb8d0).strokeCircle(...at(i), 7));
    paintStar(c, ...at(0), 11);
    const figure = bakePiece(scene, c, { x: -12, y: -12, width: 300, height: 180 }).setPosition(x - 60, GROUND_TOP - 530).setDepth(DEPTH - 1).setAlpha(0);
    const halo = glow(scene, 0, 0, 120);
    const little = scene.add.image(0, 0, 'universo-estrellita').setDisplaySize(84, 84);
    const fallen = scene.add.container(x + 330, GROUND_TOP - 640, [halo, little]).setDepth(DEPTH + 1);
    return { x, rocket, flame, figure, fallen, halo, done: false };
  });
  return {
    update() {
      for (const w of waiting) {
        if (w.done || fox.x < w.x - NEAR) continue;
        w.done = true;
        const later = (ms: number, run: () => void): void => void scene.time.delayedCall(ms, run);
        audio.sfx('universo-estrella', { index: 6 });
        // Cae despacio, se le apaga la luz y se mete por la ventanilla.
        scene.tweens.add({ targets: w.fallen, x: w.x + 96, y: GROUND_TOP - 96, angle: 340, duration: 1000, ease: 'Sine.easeIn' });
        later(1000, () => {
          audio.sfx('universo-apaga');
          w.fallen.setAngle(0);
          scene.tweens.add({ targets: w.halo, alpha: 0.15, duration: 300 });
          scene.tweens.add({ targets: w.fallen, y: GROUND_TOP - 120, duration: 150, yoyo: true });
        });
        later(1300, () => scene.tweens.add({ targets: w.figure, alpha: 1, duration: 500 }));
        later(1700, () => scene.tweens.add({ targets: w.fallen, x: w.x, y: GROUND_TOP - 190, scale: 0.35, duration: 480, ease: 'Sine.easeInOut', onComplete: () => w.fallen.setVisible(false) }));
        later(2250, () => {
          audio.sfx('universo-despegue');
          w.flame.setVisible(true);
          scene.tweens.add({ targets: w.flame, scaleX: w.flame.scaleX * 0.8, duration: 70, yoyo: true, repeat: 24 });
          for (let k = 0; k < 6; k++) {
            const p = scene.add.image(w.x, GROUND_TOP - 12, 'dust').setDepth(DEPTH + 1).setScale(1.6);
            scene.tweens.add({ targets: p, x: w.x + (k - 2.5) * 62, y: GROUND_TOP - 30, scale: 3.2, alpha: 0, duration: 1300, ease: 'Sine.easeOut', onComplete: () => p.destroy() });
          }
          scene.tweens.add({ targets: [w.rocket, w.flame], y: `-=${GROUND_TOP + 260}`, duration: 2100, ease: 'Quad.easeIn' });
        });
        later(4300, () => scene.tweens.add({ targets: w.figure, alpha: 0.25, duration: 700 }));
      }
    },
  };
});
