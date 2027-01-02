/** La maquinista en el nivel (`driver.ts`): cuando Rufo llega, el vapor del tren dibuja el gran reloj sin horas y se enciende la una. */

import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakePiece } from '../../ui/bake';
import { BRASS, clockNumber, IRON, NIGHT, PAPER, puff, stand, STEAM } from './art';
import type { Driver } from './driver';

/** Por detrás del zorro. */
const DEPTH = 5;
const NEAR = 3.4 * TILE;
const R = 96;
const HOUR_MS = 110;

export const driverView = featureView<Driver[]>(({ scene, fox }, data) => {
  const waiting = data.map((d) => {
    const x = d.x * TILE;
    const train = stand(scene, 'inventos-locomotora', x + 2.5 * TILE, GROUND_TOP + 4, 168).setDepth(DEPTH - 1);
    stand(scene, 'inventos-maquinista', x, GROUND_TOP + 4, 200).setDepth(DEPTH);
    const at = { x: x + 100, y: GROUND_TOP - 356 };
    const g = scene.add.graphics();
    g.fillStyle(STEAM, 0.9);
    for (let k = 0; k < 12; k++) g.fillCircle(Math.cos((k * Math.PI) / 6) * (R + 2), Math.sin((k * Math.PI) / 6) * (R + 2), 27);
    g.fillStyle(IRON).fillCircle(0, 0, R).fillStyle(BRASS).fillCircle(0, 0, R * 0.94).fillStyle(PAPER).fillCircle(0, 0, R * 0.86);
    g.fillStyle(NIGHT).fillCircle(0, 0, 6);
    const face = bakePiece(scene, g, { x: -R - 32, y: -R - 32, width: 2 * R + 64, height: 2 * R + 64 }).setPosition(at.x, at.y).setDepth(DEPTH);
    const size = face.scaleX;
    face.setScale(0);
    // Los doce sitios parpadean vacíos; en el primero queda la una.
    const spots = Array.from({ length: 12 }, (_, k) => {
      const a = ((k + 1) * 30 - 90) * (Math.PI / 180);
      return scene.add.circle(at.x + Math.cos(a) * R * 0.69, at.y + Math.sin(a) * R * 0.69, 8, BRASS).setDepth(DEPTH).setScale(0);
    });
    const one = clockNumber(scene, R, 1).setDepth(DEPTH).setVisible(false);
    one.setPosition(at.x + one.x, at.y + one.y);
    return { x, train, face, size, spots, one, done: false };
  });
  return {
    update() {
      for (const w of waiting) {
        if (w.done || fox.x < w.x - NEAR) continue;
        w.done = true;
        audio.sfx('inventos-silbato');
        for (let k = 0; k < 4; k++) scene.time.delayedCall(k * 130, () => puff(scene, w.train.x + 92 - k * 24, GROUND_TOP - 176 - k * 26, DEPTH, 1));
        scene.tweens.add({ targets: w.face, scale: w.size, delay: 350, duration: 480, ease: 'Back.easeOut' });
        w.spots.forEach((s, k) => scene.tweens.add({ targets: s, scale: 1, delay: 950 + k * HOUR_MS, duration: HOUR_MS * 1.5, yoyo: true, onStart: () => audio.sfx('inventos-tictac', { index: k }) }));
        scene.time.delayedCall(1100 + 12 * HOUR_MS, () => {
          audio.sfx('inventos-campana', { index: 0 });
          w.one.setVisible(true).setScale(2.6);
          scene.tweens.add({ targets: w.one, scale: 1.5, duration: 380, ease: 'Back.easeIn' });
        });
      }
    },
  };
});
