/** Dibujo de la mesa redonda (`table.ts`): en el mapa, en el pergamino del escudero y en el final. */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import type { GoalDrawer } from '../../map/goal';
import { bakePiece } from '../../ui/bake';
import { GOLD, WOOD, WOOD_DARK, WOOD_LIGHT, WOOD_MID } from './art';
import { fullTable, seatAt, SEATS, TABLE } from './table';

type G = Phaser.GameObjects.Graphics;
const REVEAL_MS = 620;

/** La mesa vista desde arriba, de radio `r` y centrada en (0, 0), con sus 12 partes iguales. */
export function paintTable(g: G, r: number): void {
  g.fillStyle(0x000000, 0.16).fillCircle(0, r * 0.05, r * 1.02);
  g.fillStyle(WOOD_DARK).fillCircle(0, 0, r);
  g.fillStyle(WOOD_LIGHT).fillCircle(0, 0, r * 0.95);
  g.fillStyle(WOOD_MID).fillCircle(0, 0, r * 0.58);
  g.fillStyle(WOOD_LIGHT).fillCircle(0, 0, r * 0.55);
  g.lineStyle(Math.max(1.5, r * 0.018), WOOD);
  for (let k = 0; k < SEATS; k++) {
    const a = (k / SEATS) * Math.PI * 2 - Math.PI / 2;
    g.lineBetween(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16, Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95);
  }
  g.fillStyle(GOLD).fillCircle(0, 0, r * 0.16);
  g.fillStyle(WOOD_DARK).fillCircle(0, 0, r * 0.07);
}

export function bakeTable(scene: Phaser.Scene, r: number): Phaser.GameObjects.Image {
  const g = scene.add.graphics();
  paintTable(g, r);
  return bakePiece(scene, g, { x: -r * 1.05, y: -r * 1.05, width: r * 2.1, height: r * 2.15 });
}

/** Estandarte del nivel `level`, de `h` px de alto. */
export const banner = (scene: Phaser.Scene, level: number, h: number): Phaser.GameObjects.Image => scene.add.image(0, 0, `caballeros-estandarte-${level}`).setDisplaySize(h * 0.95, h);

/** Cada nivel terminado deja su estandarte en su sitio; los que faltan, en sombra. */
export const tableGoal: GoalDrawer = (scene, { x, y, size, count, painted }) => {
  bakeTable(scene, size * TABLE.r).setPosition(x, y);
  const h = size * TABLE.banner;
  const place = (level: number): Phaser.GameObjects.Image | undefined => {
    const at = seatAt(level);
    return at && banner(scene, level, h).setPosition(x + at.x * size, y + at.y * size);
  };
  for (let level = 1; level <= count; level++) if (painted.includes(level)) place(level);
  if (fullTable(painted, count)) scene.add.image(x, y, 'sparkle').setTint(GOLD).setDisplaySize(h * 0.8, h * 0.8);
  return {
    point: () => ({ x, y }),
    // El estandarte baja ondeando hasta su sitio, con una nota de trompeta y destellos.
    reveal(level, stage) {
      const flag = place(level);
      if (!flag) return 0;
      const { x: fx, y: fy, scaleX, scaleY } = flag;
      flag.setPosition(fx, fy - 90).setScale(scaleX * 2.1, scaleY * 2.1).setAlpha(0);
      scene.tweens.add({ targets: flag, alpha: 1, duration: 140 });
      scene.tweens.add({ targets: flag, y: fy, scaleX, scaleY, duration: REVEAL_MS, ease: 'Bounce.easeOut' });
      audio.sfx('caballeros-tela');
      stage.later(REVEAL_MS * 0.4, () => {
        audio.sfx('caballeros-laud', { index: level });
        stage.sparkle(fx, fy, GOLD);
      });
      return REVEAL_MS;
    },
  };
};
