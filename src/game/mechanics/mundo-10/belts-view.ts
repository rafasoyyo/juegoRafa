/** Cintas en el nivel (`belts.ts`): la banda a ras de suelo, sus flechas que corren y el arrastre de Rufo. */

import type Phaser from 'phaser';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakePiece, bakeShared } from '../../ui/bake';
import { BRASS, IRON, IRON_DARK, NIGHT, STEEL, STEEL_LIGHT } from './art';
import { BELT_SPEED, beltShift, type Belt } from './belts';

/** Por encima del suelo y por debajo de la bandera y los personajes. */
const DEPTH = 3;
const THICK = 30;
const SPACING = 58;

const arrow = (scene: Phaser.Scene): Phaser.GameObjects.Image =>
  bakeShared(scene, 'inventos-flecha-cinta', { x: -14, y: -10, width: 30, height: 20 }, (g) => {
    g.lineStyle(6, BRASS).strokePoints([{ x: -6, y: -7 }, { x: 5, y: 0 }, { x: -6, y: 7 }] as Phaser.Math.Vector2[]);
  });

const roller = (scene: Phaser.Scene): Phaser.GameObjects.Image =>
  bakeShared(scene, 'inventos-rodillo', { x: -19, y: -19, width: 38, height: 38 }, (g) => {
    g.fillStyle(IRON_DARK).fillCircle(0, 0, 18).fillStyle(STEEL).fillCircle(0, 0, 13).fillStyle(IRON_DARK);
    for (let k = 0; k < 4; k++) g.fillCircle(Math.cos((k * Math.PI) / 2) * 8, Math.sin((k * Math.PI) / 2) * 8, 2.6);
  });

export const beltsView = featureView<Belt[]>((host, data) => {
  const { scene, fox } = host;
  const views = data.map((b) => {
    const x = b.x * TILE;
    const w = b.width * TILE;
    const g = scene.add.graphics().setDepth(DEPTH);
    g.fillStyle(IRON).fillRect(x - 6, GROUND_TOP + 26, w + 12, 22).fillStyle(IRON_DARK).fillRect(x - 6, GROUND_TOP + 42, w + 12, 6);
    g.fillStyle(NIGHT).fillRoundedRect(x - 16, GROUND_TOP - 2, w + 32, THICK + 4, 17);
    g.fillStyle(STEEL_LIGHT, 0.5).fillRect(x, GROUND_TOP - 1, w, 3);
    bakePiece(scene, g, { x: x - 18, y: GROUND_TOP - 3, width: w + 36, height: 54 });
    const ends = [x, x + w].map((px) => roller(scene).setPosition(px, GROUND_TOP + THICK / 2).setScale(0.78).setDepth(DEPTH));
    const arrows = Array.from({ length: Math.floor((w - 20) / SPACING) }, () => arrow(scene).setDepth(DEPTH).setFlipX(b.dir < 0));
    return { b, x, w, ends, arrows };
  });
  return {
    update(time, delta) {
      const cam = scene.cameras.main;
      const run = (time / 1000) * BELT_SPEED;
      for (const { b, x, w, ends, arrows } of views) {
        if (x > cam.scrollX + cam.width + TILE || x + w < cam.scrollX - TILE) continue;
        for (const e of ends) e.rotation = (b.dir * run) / 18;
        const span = arrows.length * SPACING;
        const inset = (w - span) / 2;
        arrows.forEach((a, k) => {
          const at = (((run + k * SPACING) % span) + span) % span;
          // Aparecen y se apagan en los extremos.
          a.setPosition(x + inset + (b.dir > 0 ? at : span - at), GROUND_TOP + THICK / 2 + 1).setAlpha(Math.min(1, at / 40, (span - at) / 40));
        });
      }
      const { body } = fox;
      if (!host.grounded || Math.abs(body.bottom - GROUND_TOP) > 3) return;
      const dx = beltShift(data, body.center.x, delta);
      if (dx !== 0) host.carry(dx, 0);
    },
  };
});
