/**
 * La gravedad baja en el nivel (`gravity.ts`): al despegar suena un «fuuu» largo y al caer se levanta polvo de luna. La
 * primera vez, Lalo hace un salto muy largo para enseñar cómo se salta aquí.
 */

import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP } from '../../levels/types';
import { AMBIENTS } from '../../levels/ambients';
import type { Gravity } from './gravity';

const MOTES = 8;
const PUFF_MS = 620;
/** Salto de Lalo: salida respecto a Rufo, largo y alto, en px. */
const DEMO = { from: 120, long: 420, high: 260, steps: 5 } as const;

export const gravityView = featureView<Gravity[]>(({ scene, fox, world, lalo }, data) => {
  const color = AMBIENTS[world.ambient].grass;
  const motes = Array.from({ length: MOTES }, () => scene.add.image(0, 0, 'dust').setTint(color).setDepth(9).setVisible(false));
  let puffAt = -PUFF_MS;
  let [px, py] = [0, 0];
  let fell = 0;
  let up = false;
  if (data[0]?.demo === 1) {
    scene.time.delayedCall(900, () => {
      const [x, y] = [fox.x + DEMO.from, GROUND_TOP - 60];
      // Un arco a pasos cortos: de un vuelo a otro no se para.
      const hop = (k: number): void => {
        if (k > DEMO.steps) {
          audio.sfx('universo-polvo');
          scene.time.delayedCall(350, () => lalo.home());
          return;
        }
        const t = k / DEMO.steps;
        if (k === 1) audio.sfx('universo-fuuu');
        lalo.flyTo(x + DEMO.long * t, y - DEMO.high * 4 * t * (1 - t), () => hop(k + 1));
      };
      hop(0);
    });
  }
  return {
    update(time) {
      const { body } = fox;
      const grounded = body.blocked.down || body.touching.down;
      if (!grounded) {
        if (!up && body.velocity.y < -500) audio.sfx('universo-fuuu');
        up = up || body.velocity.y < -500;
        fell = Math.max(fell, body.velocity.y);
      } else {
        if (fell > 380) {
          puffAt = time;
          [px, py] = [body.center.x, body.bottom];
          audio.sfx('universo-polvo');
        }
        fell = 0;
        up = false;
      }
      // El polvo sube despacio y tarda en caer, como en la luna.
      const t = (time - puffAt) / PUFF_MS;
      const shown = t >= 0 && t < 1;
      for (let k = 0; k < MOTES; k++) {
        const m = motes[k]!;
        m.setVisible(shown);
        if (!shown) continue;
        const side = (k - (MOTES - 1) / 2) / (MOTES / 2);
        m.setPosition(px + side * (26 + 74 * t), py - 6 - Math.sin(Math.PI * Math.min(1, t * 1.15)) * (46 - 26 * Math.abs(side))).setScale(0.9 + 0.5 * t).setAlpha(0.9 * (1 - t));
      }
    },
  };
});
