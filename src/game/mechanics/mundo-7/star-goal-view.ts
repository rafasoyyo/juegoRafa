/** Dibujo de la estrella de 12 puntas (`star-goal.ts`) en el mapa; también la pinta la sabia y el final del mundo. */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import type { GoalDrawer } from '../../map/goal';
import { bakePiece } from '../../ui/bake';
import { CLAY, COBALT, GOLD, GREEN, INK, paintStar, poly, WHITE } from './art';
import { kite, KITE, pointAngle, POINTS, whole } from './star-goal';

type G = Phaser.GameObjects.Graphics;

const TILES = [COBALT, GREEN, CLAY] as const;
const REVEAL_MS = 620;

/** La punta del nivel `level`, con una mitad en sombra. */
export function paintPoint(g: G, level: number, r: number, x = 0, y = 0): void {
  const a = pointAngle(level);
  if (a === undefined) return;
  const pts = kite(a, r).map((p) => ({ x: p.x + x, y: p.y + y }));
  g.fillStyle(TILES[(level - 1) % TILES.length]!);
  poly(g, pts);
  g.fillStyle(INK, 0.16);
  poly(g, [pts[0]!, pts[2]!, pts[3]!]);
}

/** El hueco de una punta: la misma forma, algo más pequeña y apagada. */
export function paintGap(g: G, level: number, r: number, x = 0, y = 0, color: number = INK, alpha = 0.2): void {
  const a = pointAngle(level)!;
  const c = { x: Math.cos(a) * r * KITE.side, y: Math.sin(a) * r * KITE.side };
  g.fillStyle(color, alpha);
  poly(g, kite(a, r).map((p) => ({ x: x + c.x + (p.x - c.x) * 0.84, y: y + c.y + (p.y - c.y) * 0.84 })));
}

export function paintHeart(g: G, r: number, x = 0, y = 0): void {
  paintStar(g, x, y, r * 0.27, GOLD);
  paintStar(g, x, y, r * 0.15, WHITE);
}

export const starGoal: GoalDrawer = (scene, { x, y, size, count, painted }) => {
  const r = size * 0.6;
  const bed = scene.add.graphics().setPosition(x, y);
  // Sobre yeso claro, para que los huecos se vean con cualquier cielo.
  bed.fillStyle(COBALT).fillCircle(0, 0, r * 1.16);
  bed.fillStyle(WHITE).fillCircle(0, 0, r * 1.1);
  for (let level = 1; level <= POINTS; level++) {
    if (painted.includes(level)) paintPoint(bed, level, r);
    else paintGap(bed, level, r);
  }
  paintHeart(bed, r);
  bakePiece(scene, bed, { x: -r * 1.2, y: -r * 1.2, width: r * 2.4, height: r * 2.4 });
  return {
    point: () => ({ x, y }),
    // La punta baja girando a su sitio.
    reveal(level, stage) {
      const a = pointAngle(level);
      if (a === undefined) return 0;
      const g = scene.add.graphics();
      paintPoint(g, level, r);
      const piece = bakePiece(scene, g, { x: -r, y: -r, width: 2 * r, height: 2 * r }).setPosition(x + Math.cos(a) * 70, y + Math.sin(a) * 70).setAlpha(0).setAngle(50);
      scene.tweens.add({ targets: piece, alpha: 1, duration: 140 });
      scene.tweens.add({ targets: piece, x, y, angle: 0, duration: REVEAL_MS, ease: 'Back.easeIn' });
      stage.later(REVEAL_MS, () => {
        audio.sfx('stone');
        audio.sfx('arabes-laud', { index: level - 1 });
        stage.sparkle(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, GOLD);
      });
      // Entera, brilla: una vuelta de destellos en lo que tarda en empezar el final.
      if (whole([...painted, level], count)) {
        for (let k = 0; k < 6; k++) {
          const b = (k * Math.PI) / 3;
          stage.later(REVEAL_MS + 120 + k * 60, () => stage.sparkle(x + Math.cos(b) * r, y + Math.sin(b) * r, TILES[k % 3]!));
        }
      }
      return REVEAL_MS + 60;
    },
  };
};
