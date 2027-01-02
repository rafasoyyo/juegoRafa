/** Dibujo del cuaderno (`notebook.ts`): en el mapa y en el final. */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import type { GoalDrawer } from '../../map/goal';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { BOOK, drawingAt, fullBook, PAGES } from './notebook';

type G = Phaser.GameObjects.Graphics;
const REVEAL_MS = 900;

/** El cuaderno abierto, de `w` × `h` px y centrado en (0, 0), con las hojas cosidas en medio. */
export function paintBook(g: G, w: number, h: number): void {
  const r = h * 0.05;
  g.fillStyle(0x000000, 0.16).fillRoundedRect(-w / 2 - 6, -h / 2 + 10, w + 12, h + 6, r);
  g.fillStyle(art.TILE_DARK).fillRoundedRect(-w / 2 - 7, -h / 2 - 5, w + 14, h + 13, r);
  g.fillStyle(art.TILE_RED).fillRoundedRect(-w / 2 - 7, -h / 2 - 5, w + 14, h + 7, r);
  // Cantos de las hojas y las dos páginas.
  g.fillStyle(art.PAPER_SHADE).fillRoundedRect(-w / 2, -h / 2, w, h, r);
  for (const s of [-1, 1]) {
    g.fillStyle(art.PAPER).fillRoundedRect(s < 0 ? -w / 2 + 3 : 1, -h / 2, w / 2 - 4, h - 5, r);
    g.fillStyle(art.PAPER_SHADE, 0.55).fillRect(s < 0 ? -w * 0.03 : 0, -h / 2 + 2, w * 0.03, h - 9);
  }
  g.fillStyle(art.INK);
  for (let k = 0; k < 4; k++) g.fillRect(-1.5, -h * 0.36 + k * h * 0.22, 3, h * 0.07);
}

export function bakeBook(scene: Phaser.Scene, w: number, h: number): Phaser.GameObjects.Image {
  const g = scene.add.graphics();
  paintBook(g, w, h);
  return bakePiece(scene, g, { x: -w / 2 - 10, y: -h / 2 - 8, width: w + 20, height: h + 26 });
}

/** Cada nivel terminado devuelve su dibujo al cuaderno; los que faltan dejan el sitio a trazos. */
export const notebookGoal: GoalDrawer = (scene, { x, y, size, count, painted }) => {
  const [w, h] = [size * BOOK.w, size * BOOK.h];
  const side = size * BOOK.drawing;
  const g = scene.add.graphics();
  paintBook(g, w, h);
  g.lineStyle(2, art.PAPER_SHADE);
  for (let level = 1; level <= Math.min(count, PAGES); level++) {
    const at = drawingAt(level)!;
    const [cx, cy, r] = [at.x * size, at.y * size, side * 0.4];
    for (const s of [-1, 1]) {
      art.dashes(g, cx - r, cy + s * r, cx + r, cy + s * r, 6);
      art.dashes(g, cx + s * r, cy - r, cx + s * r, cy + r, 6);
    }
  }
  bakePiece(scene, g, { x: -w / 2 - 10, y: -h / 2 - 8, width: w + 20, height: h + 26 }).setPosition(x, y);
  const place = (level: number): Phaser.GameObjects.Image | undefined => {
    const at = drawingAt(level);
    return at && art.cell(scene, `dibujo-${level}`, side, x + at.x * size, y + at.y * size);
  };
  for (let level = 1; level <= count; level++) if (painted.includes(level)) place(level);
  if (fullBook(painted, count)) scene.add.image(x, y - h / 2, 'sparkle').setTint(art.BRASS).setDisplaySize(side * 0.6, side * 0.6);
  return {
    point: () => ({ x, y }),
    // La página llega volando, da una vuelta en el aire y se posa con una campanada.
    reveal(level, stage) {
      const drawing = place(level);
      if (!drawing) return 0;
      const { x: dx, y: dy, scale } = drawing;
      const page = art.cell(scene, 'pagina', side * 1.15, dx + 170, dy - 150).setAngle(200);
      drawing.setPosition(dx + 170, dy - 150).setScale(scale * 1.15).setAngle(200);
      scene.children.moveBelow(page, drawing);
      audio.sfx('renacimiento-papel');
      for (const target of [page, drawing]) {
        scene.tweens.add({ targets: target, x: dx, duration: REVEAL_MS, ease: 'Sine.easeOut' });
        scene.tweens.add({ targets: target, y: dy, angle: 0, duration: REVEAL_MS, ease: 'Sine.easeInOut' });
      }
      scene.tweens.add({ targets: drawing, scale, delay: REVEAL_MS * 0.6, duration: REVEAL_MS * 0.4 });
      scene.tweens.add({ targets: page, alpha: 0, delay: REVEAL_MS, duration: 260, onComplete: () => page.destroy() });
      stage.later(REVEAL_MS, () => {
        audio.sfx('renacimiento-campana', { index: Math.round((level * 9) / PAGES) });
        stage.sparkle(dx, dy, art.BRASS);
      });
      return REVEAL_MS + 120;
    },
  };
};
