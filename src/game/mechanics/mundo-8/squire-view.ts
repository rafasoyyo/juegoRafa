/** El escudero en el nivel (`squire.ts`): cuando Rufo llega, abre el pergamino de la mesa y el primer estandarte ocupa su sitio. */

import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakePiece } from '../../ui/bake';
import { CREAM, CREAM_SHADE, WOOD_DARK } from './art';
import type { Squire } from './squire';
import { SEATS, seatAt, TABLE } from './table';
import { banner, paintTable } from './table-view';

const HEIGHT = 200;
/** Por detrás del zorro. */
const DEPTH = 5;
const NEAR = 3.4 * TILE;
const SHEET = { w: 226, h: 210, r: 84 } as const;
const SEAT_MS = 110;

export const squireView = featureView<Squire[]>(({ scene, fox }, data) => {
  const waiting = data.map((e) => {
    const x = e.x * TILE;
    const horse = scene.add.image(x + 1.9 * TILE, GROUND_TOP + 4, 'caballeros-caballo').setOrigin(0.5, 1).setDepth(DEPTH - 1);
    horse.setScale(196 / horse.width);
    const man = scene.add.image(x, GROUND_TOP + 4, 'caballeros-escudero').setOrigin(0.5, 1).setDepth(DEPTH);
    man.setScale(HEIGHT / man.height);
    const g = scene.add.graphics();
    g.fillStyle(CREAM_SHADE).fillRoundedRect(-SHEET.w / 2, -SHEET.h / 2 + 5, SHEET.w, SHEET.h, 10);
    g.fillStyle(CREAM).fillRoundedRect(-SHEET.w / 2, -SHEET.h / 2, SHEET.w, SHEET.h, 10);
    for (const y of [-SHEET.h / 2 - 5, SHEET.h / 2 - 7]) g.fillStyle(WOOD_DARK).fillRoundedRect(-SHEET.w / 2 - 8, y, SHEET.w + 16, 12, 6);
    paintTable(g, SHEET.r);
    const y = GROUND_TOP - 330;
    const sheet = bakePiece(scene, g, { x: -SHEET.w / 2 - 8, y: -SHEET.h / 2 - 6, width: SHEET.w + 16, height: SHEET.h + 14 }).setPosition(x + 50, y).setDepth(DEPTH).setScale(1, 0);
    // Los doce sitios se encienden uno a uno; en el primero queda el estandarte.
    const seats = Array.from({ length: SEATS }, (_, k) => {
      const at = seatAt(k + 1, (TABLE.seat / TABLE.r) * SHEET.r)!;
      return scene.add.circle(x + 50 + at.x, y + at.y, 9, 0xffd84a).setDepth(DEPTH).setScale(0);
    });
    const flag = banner(scene, 1, 34).setPosition(seats[0]!.x, seats[0]!.y).setDepth(DEPTH).setVisible(false);
    return { x, sheet, seats, flag, done: false };
  });
  return {
    update() {
      for (const w of waiting) {
        if (w.done || fox.x < w.x - NEAR) continue;
        w.done = true;
        audio.sfx('caballeros-relincho');
        scene.tweens.add({ targets: w.sheet, scaleY: 1, delay: 250, duration: 420, ease: 'Back.easeOut', onStart: () => audio.sfx('caballeros-tela') });
        w.seats.forEach((s, k) => scene.tweens.add({ targets: s, scale: 1, delay: 800 + k * SEAT_MS, duration: SEAT_MS * 1.5, yoyo: true, onStart: () => audio.sfx('caballeros-laud', { index: k }) }));
        scene.time.delayedCall(900 + SEATS * SEAT_MS, () => {
          const { scaleX, scaleY } = w.flag;
          audio.sfx('caballeros-trompeta');
          w.flag.setVisible(true).setScale(scaleX * 2.4, scaleY * 2.4);
          scene.tweens.add({ targets: w.flag, scaleX, scaleY, duration: 380, ease: 'Back.easeIn' });
        });
      }
    },
  };
});
