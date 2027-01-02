/** La ingeniera en el nivel (`engineer.ts`): cuando Rufo llega, cae la última gota de la fuente y ella abre el plano. */

import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakePiece } from '../../ui/bake';
import { paintArches } from './aqueduct-goal-view';
import { BLUE, CREAM, STONE_SHADE, WATER_LIGHT } from './art';
import type { Engineer } from './engineer';

const HEIGHT = 200;
/** Por detrás del zorro. */
const DEPTH = 5;
const NEAR = 3.4 * TILE;
const FOUNTAIN_DX = 1.8 * TILE;
const PLAN = { w: 230, h: 120 } as const;

export const engineerView = featureView<Engineer[]>(({ scene, fox }, data) => {
  const waiting = data.map((e) => {
    const x = e.x * TILE;
    const fountain = scene.add.image(x + FOUNTAIN_DX, GROUND_TOP + 4, 'roma-fuente').setOrigin(0.5, 1).setDepth(DEPTH - 1);
    fountain.setScale(190 / fountain.width);
    const woman = scene.add.image(x, GROUND_TOP + 4, 'roma-ingeniera').setOrigin(0.5, 1).setDepth(DEPTH);
    woman.setScale(HEIGHT / woman.height);
    // El plano: el acueducto entero, en azul, como lo que hay que construir.
    const g = scene.add.graphics();
    g.fillStyle(STONE_SHADE).fillRoundedRect(-PLAN.w / 2, -PLAN.h / 2 + 5, PLAN.w, PLAN.h, 10);
    g.fillStyle(CREAM).fillRoundedRect(-PLAN.w / 2, -PLAN.h / 2, PLAN.w, PLAN.h, 10);
    paintArches(g, -PLAN.w / 2 + 14, -24, PLAN.w - 28, 62, 12, BLUE, BLUE);
    const plan = bakePiece(scene, g, { x: -PLAN.w / 2, y: -PLAN.h / 2, width: PLAN.w, height: PLAN.h + 6 }).setPosition(x + 30, GROUND_TOP - 270).setDepth(DEPTH).setScale(0, 1);
    const drop = scene.add.circle(x + FOUNTAIN_DX, GROUND_TOP - 92, 6, WATER_LIGHT).setDepth(DEPTH).setVisible(false);
    return { x, plan, drop, done: false };
  });
  return {
    update() {
      for (const w of waiting) {
        if (w.done || fox.x < w.x - NEAR) continue;
        w.done = true;
        audio.sfx('roma-gota');
        w.drop.setVisible(true);
        scene.tweens.add({ targets: w.drop, y: GROUND_TOP - 44, duration: 420, ease: 'Quad.easeIn', onComplete: () => w.drop.setVisible(false) });
        scene.tweens.add({ targets: w.plan, scaleX: 1, delay: 500, duration: 420, ease: 'Back.easeOut', onStart: () => audio.sfx('roma-flauta', { index: 2 }) });
      }
    },
  };
});
