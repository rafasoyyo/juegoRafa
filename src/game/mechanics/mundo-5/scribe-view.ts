/** La escriba en el nivel (`scribe.ts`): cuando Rufo llega, la bolsa con la punta dorada va de su mano a la de él. */

import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { GOLD } from './art';
import type { Scribe } from './scribe';

const HEIGHT = 206;
const BAG = 62;
/** Por detrás del zorro. */
const DEPTH = 5;
/** La bolsa, desde los pies de la escriba. */
const HAND = { x: -46, y: -104 } as const;
const NEAR = 2.6 * TILE;
const GIVE_MS = 800;

export const scribeView = featureView<Scribe[]>(({ scene, fox }, data) => {
  const waiting = data.map((s) => {
    const x = s.x * TILE;
    const woman = scene.add.image(x, GROUND_TOP + 4, 'egipto-escriba').setOrigin(0.5, 1).setFlipX(true).setDepth(DEPTH);
    woman.setScale(HEIGHT / woman.height);
    const bag = scene.add.image(x + HAND.x, GROUND_TOP + HAND.y, 'egipto-bolsa').setDisplaySize(BAG, BAG).setDepth(DEPTH + 6);
    return { x, bag, given: false };
  });

  const give = (w: (typeof waiting)[number]): void => {
    w.given = true;
    audio.sfx('egipto-arpa', { index: 1 });
    const from = { x: w.bag.x, y: w.bag.y, scale: w.bag.scaleX };
    const at = { u: 0 };
    scene.tweens.add({
      targets: at,
      u: 1,
      duration: GIVE_MS,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        const arc = Math.sin(Math.PI * at.u) * 60;
        w.bag.setPosition(from.x + (fox.x - from.x) * at.u, from.y + (fox.y - 10 - from.y) * at.u - arc).setScale(from.scale * (1 - 0.45 * at.u));
      },
      onComplete: () => {
        audio.sfx('prize');
        w.bag.setVisible(false);
        for (let i = 0; i < 5; i++) {
          const spark = scene.add.image(fox.x + (i - 2) * 24, fox.y - 30, 'sparkle').setTint(GOLD).setScale(0.5).setDepth(DEPTH + 6);
          scene.tweens.add({ targets: spark, y: spark.y - 70 - (i % 2) * 24, scale: 1.2, alpha: 0, angle: 90, duration: 650, onComplete: () => spark.destroy() });
        }
      },
    });
  };

  return {
    update() {
      for (const w of waiting) if (!w.given && fox.x > w.x - NEAR) give(w);
    },
  };
});
