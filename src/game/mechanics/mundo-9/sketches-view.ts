/** Los bocetos en el nivel (`sketches.ts`): se pintan al pasar Rufo y, con todos, vuelan hacia el cuaderno. */

import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakeShared } from '../../ui/bake';
import * as art from './art';
import { SKETCHES, type Sketch } from './sketches';

/** Por detrás de lo que se juega. */
const DEPTH = 2.6;
const SHEET = { w: 116, h: 104, up: 128 } as const;
const PAINT_MS = 420;

export const sketchesView = featureView<Sketch[]>(({ scene, fox }, data) => {
  const sheets = data.map((s) => {
    const x = s.x * TILE;
    bakeShared(scene, 'renacimiento-atril', { x: -50, y: -190, width: 100, height: 196 }, (g) => {
      art.paintLegs(g, -42, -128, 84, 4);
      g.fillStyle(art.WOOD).fillRoundedRect(-46, -76, 92, 9, 3);
      g.fillStyle(art.WOOD_DARK).fillRect(-4, -190, 8, 70);
    }).setPosition(x, GROUND_TOP).setDepth(DEPTH);
    const paper = bakeShared(scene, 'renacimiento-lamina', { x: -SHEET.w / 2, y: -SHEET.h / 2, width: SHEET.w, height: SHEET.h + 3 }, (g) => {
      g.fillStyle(art.PAPER_SHADE).fillRoundedRect(-SHEET.w / 2, -SHEET.h / 2 + 3, SHEET.w, SHEET.h, 5);
      g.fillStyle(art.PAPER).fillRoundedRect(-SHEET.w / 2, -SHEET.h / 2, SHEET.w, SHEET.h, 5);
    });
    const [ink, color] = SKETCHES[s.dibujo - 1]!;
    const width = 92 * Math.max(1, art.artRatio(ink));
    const paint = art.cell(scene, color, width).setAlpha(0);
    return { x, paint, done: false, sheet: scene.add.container(x, GROUND_TOP - SHEET.up, [paper, art.cell(scene, ink, width), paint]).setDepth(DEPTH) };
  });
  let painted = 0;

  const flyAway = (): void => {
    audio.sfx('renacimiento-papel');
    // La última fiesta es donde está Rufo; las demás láminas, si no se ven, no hace falta moverlas.
    for (const s of sheets) {
      if (Math.abs(s.x - fox.x) > 1100) continue;
      scene.tweens.add({ targets: s.sheet, y: s.sheet.y - 90, angle: 8, duration: 420, yoyo: true, ease: 'Sine.easeInOut' });
      const glow = art.drawGlow(scene, s.x, GROUND_TOP - SHEET.up, 250).setDepth(DEPTH - 0.1);
      scene.tweens.add({ targets: glow, alpha: 0, duration: 1100, onComplete: () => glow.destroy() });
    }
    for (let k = 0; k < 4; k++) scene.time.delayedCall(k * 120, () => audio.sfx('renacimiento-campana', { index: 4 + k }));
  };

  return {
    update() {
      for (const s of sheets) {
        if (s.done || Math.abs(fox.x - s.x) > 46) continue;
        s.done = true;
        audio.sfx('renacimiento-pincel');
        audio.sfx('renacimiento-campana', { index: painted++ });
        scene.tweens.add({ targets: s.paint, alpha: 1, duration: PAINT_MS });
        scene.tweens.add({ targets: s.sheet, angle: -5, duration: 130, yoyo: true, repeat: 1, ease: 'Sine.easeInOut' });
        if (painted === sheets.length) scene.time.delayedCall(PAINT_MS + 200, flyAway);
      }
    },
  };
});
