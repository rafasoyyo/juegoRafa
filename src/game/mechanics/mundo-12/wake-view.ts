/** El robot del principio en el nivel (`wake.ts`): abre los ojos, Lalo le enseña el arcoíris y se enciende una luz pequeña. */

import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { drawGlow, picture, Robot, sparks, stand } from './art';
import type { Waking } from './wake';

/** Por detrás del zorro. */
const DEPTH = 5;
const NEAR = 3.2 * TILE;

export const wakeView = featureView<Waking[]>(({ scene, fox, lalo }, data) => {
  const sleepers = data.map((d) => {
    const x = d.x * TILE;
    stand(scene, 'ia-telescopio', x + 1.7 * TILE, GROUND_TOP + 4, 190).setDepth(DEPTH - 1);
    const glow = drawGlow(scene, x, GROUND_TOP - 120, 300).setDepth(DEPTH - 1).setAlpha(0);
    const robot = new Robot(scene, x, GROUND_TOP + 3, 190, 'down', 'off');
    robot.root.setDepth(DEPTH).setAngle(4);
    return { x, robot, glow, done: false };
  });
  return {
    update() {
      for (const s of sleepers) {
        if (s.done || fox.x < s.x - NEAR) continue;
        s.done = true;
        const { robot, glow, x } = s;
        audio.sfx('ia-pitido', { index: 0 });
        scene.tweens.add({ targets: robot.root, angle: 0, duration: 300 });
        scene.time.delayedCall(300, () => robot.face('doubt'));
        lalo.flyTo(x + 96, GROUND_TOP - 270, () => {
          // El primer recuerdo.
          audio.sfx('ia-recuerdo', { index: 0 });
          robot.project(picture(scene, 'ia-recuerdo-1', 84), 104, 74);
          scene.time.delayedCall(800, () => {
            robot.face('thanks').pose('up').hop();
            audio.sfx('ia-gracias');
            sparks(scene, x, GROUND_TOP - 260, DEPTH + 2);
            scene.tweens.add({ targets: glow, alpha: 0.8, duration: 500 });
          });
          scene.time.delayedCall(1700, () => lalo.home());
        });
      }
    },
  };
});
