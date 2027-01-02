/** El pintor en el nivel 1 (`painter.ts`): abre la puerta, entra el viento y las doce páginas salen volando. */

import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakePiece, bakeShared } from '../../ui/bake';
import * as art from './art';
import type { Painter } from './painter';

/** Por detrás del zorro. */
const DEPTH = 4.4;
const HEIGHT = 196;
const NEAR = 4.2 * TILE;
const DOOR = { w: 104, h: 190 } as const;
const PAGES = 12;

export const painterView = featureView<Painter[]>(({ scene, fox }, data) => {
  const scenes = data.map((p) => {
    const x = p.x * TILE;
    const person = (key: string, px: number, flip: boolean): void => {
      const image = scene.add.image(px, GROUND_TOP + 4, `renacimiento-${key}`).setOrigin(0.5, 1).setDepth(DEPTH + 0.2).setFlipX(flip);
      image.setScale(HEIGHT / image.height);
    };
    // La fachada con el hueco de la puerta; dentro, el taller a oscuras.
    const g = scene.add.graphics().setPosition(x, GROUND_TOP).setDepth(DEPTH);
    g.fillStyle(art.OCHRE).fillRect(-150, -300, 300, 304);
    g.fillStyle(art.OCHRE_DARK).fillRect(118, -300, 32, 304);
    g.fillStyle(art.TILE_DARK).fillRect(-168, -312, 336, 14);
    g.fillStyle(art.TILE_RED).fillRect(-168, -346, 336, 36);
    for (let k = 0; k < 14; k++) g.fillStyle(0xcf7350).fillRoundedRect(-162 + k * 24, -346, 7, 36, 3);
    g.fillStyle(art.STONE_LIGHT).fillRoundedRect(-DOOR.w / 2 - 12, -DOOR.h - 14, DOOR.w + 24, DOOR.h + 18, { tl: 30, tr: 30, bl: 0, br: 0 });
    g.fillStyle(art.WOOD_DEEP).fillRoundedRect(-DOOR.w / 2, -DOOR.h, DOOR.w, DOOR.h + 4, { tl: 24, tr: 24, bl: 0, br: 0 });
    for (const wx of [-128, 84]) {
      g.fillStyle(art.SAGE).fillRect(wx - 9, -272, 9, 50).fillRect(wx + 34, -272, 9, 50);
      g.fillStyle(art.WOOD_DEEP).fillRoundedRect(wx, -274, 34, 54, { tl: 17, tr: 17, bl: 0, br: 0 });
    }
    bakePiece(scene, g, { x: -170, y: -348, width: 340, height: 354 });
    const leaf = bakeShared(scene, 'renacimiento-hoja-puerta', { x: 0, y: -DOOR.h, width: DOOR.w, height: DOOR.h + 4 }, (d) => {
      d.fillStyle(art.WOOD).fillRoundedRect(0, -DOOR.h, DOOR.w, DOOR.h + 4, { tl: 24, tr: 24, bl: 0, br: 0 });
      d.fillStyle(art.WOOD_DARK);
      for (let k = 1; k < 4; k++) d.fillRect((k * DOOR.w) / 4 - 2, -DOOR.h + 6, 4, DOOR.h - 4);
      d.fillStyle(art.BRASS).fillRect(6, -150, DOOR.w - 30, 8).fillRect(6, -50, DOOR.w - 30, 8).fillCircle(DOOR.w - 16, -90, 7);
    }).setPosition(x - DOOR.w / 2, GROUND_TOP).setDepth(DEPTH + 0.1);
    person('pintor', x - 112, false);
    const ix = x + 226;
    person('inventora', ix, true);
    // El cuaderno, abierto sobre un atril delante de ella.
    const desk = scene.add.graphics().setPosition(ix - 70, GROUND_TOP).setDepth(DEPTH + 0.3);
    art.paintLegs(desk, -30, -92, 60, 4);
    desk.fillStyle(art.TILE_DARK).fillRoundedRect(-42, -112, 84, 22, 4);
    desk.fillStyle(art.PAPER).fillEllipse(-19, -110, 42, 15).fillEllipse(19, -110, 42, 15);
    bakePiece(scene, desk, { x: -56, y: -120, width: 112, height: 126 });
    const pages = Array.from({ length: PAGES }, (_, k) => art.cell(scene, k % 3 === 0 ? `dibujo-${k + 1}` : 'pagina', 40, ix - 70, GROUND_TOP - 118).setDepth(DEPTH + 0.4).setVisible(false));
    return { x, leaf, pages, done: false };
  });
  return {
    update() {
      for (const s of scenes) {
        if (s.done || fox.x < s.x - NEAR) continue;
        s.done = true;
        audio.sfx('renacimiento-madera');
        scene.tweens.add({ targets: s.leaf, scaleX: 0.14, delay: 200, duration: 420, ease: 'Quad.easeIn', onComplete: () => audio.sfx('renacimiento-lona') });
        s.pages.forEach((p, k) => {
          const { scaleX, scaleY } = p;
          scene.time.delayedCall(700 + k * 90, () => {
            if (k % 3 === 0) audio.sfx('renacimiento-papel');
            p.setVisible(true).setScale(scaleX * 0.5, scaleY * 0.5);
            // Giran en la ráfaga y se van por encima de los tejados.
            scene.tweens.add({ targets: p, scaleX, scaleY, angle: 180 + k * 35, duration: 1500 });
            scene.tweens.add({ targets: p, x: p.x + 260 + ((k * 97) % 520), duration: 1900, ease: 'Sine.easeIn' });
            scene.tweens.add({ targets: p, y: { from: p.y, to: -70 }, duration: 1900, ease: 'Back.easeIn', onComplete: () => p.destroy() });
          });
        });
      }
    },
  };
});
