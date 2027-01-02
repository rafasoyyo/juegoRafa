/** Dibujo de los recuerdos del robot (`memories-goal.ts`): en el mapa y en el final. */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import type { GoalDrawer } from '../../map/goal';
import { drawGlow, MINT, picture } from './art';
import { allMemories, HEAD, HEAD_K, memoryAt } from './memories-goal';

const REVEAL_MS = 700;

/** Cabeza del robot de `w` px de ancho: (0, 0) es el centro de su pantalla. Devuelve también la caja de la pantalla. */
export function bigHead(scene: Phaser.Scene, w: number): { image: Phaser.GameObjects.Image; sw: number; sh: number } {
  const image = scene.add.image(0, 0, 'ia-robot-cabeza').setOrigin(HEAD.cx / HEAD.w, HEAD.cy / HEAD.h);
  image.setScale(w / image.width);
  const k = w / HEAD.w;
  return { image, sw: HEAD.screenW * k * 0.92, sh: HEAD.screenH * k * 0.9 };
}

/** El recuerdo `level` en una pantalla de `sw` × `sh` px. */
export function memory(scene: Phaser.Scene, level: number, sw: number, sh: number): Phaser.GameObjects.Image | undefined {
  const at = memoryAt(level);
  return at && picture(scene, `ia-recuerdo-${level}`, (sw / 4) * 0.84, (sh / 3) * 0.88).setPosition(at.x * sw, at.y * sh);
}

/** Cada nivel terminado enciende un recuerdo; los que faltan se ven en penumbra. */
export const memoriesGoal: GoalDrawer = (scene, { x, y, size, count, painted }) => {
  const { image, sw, sh } = bigHead(scene, size * HEAD_K);
  const root = scene.add.container(x, y, [drawGlow(scene, 0, 0, size * 1.7, MINT).setAlpha(0.35), image]);
  const icons = new Map<number, Phaser.GameObjects.Image>();
  for (let level = 1; level <= count; level++) {
    const icon = memory(scene, level, sw, sh);
    if (!icon) continue;
    icons.set(level, icon);
    root.add(icon);
    if (!painted.includes(level)) icon.setTint(0x6a7fb8).setAlpha(0.22);
  }
  if (allMemories(painted, count)) {
    const light = drawGlow(scene, 0, 0, size * 1.1).setAlpha(0.2);
    root.addAt(light, 2);
    scene.tweens.add({ targets: light, alpha: 0.5, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  return {
    point: () => ({ x, y }),
    // El recuerdo llega grande, encoge hasta su sitio y se queda con su color.
    reveal(level, stage) {
      const icon = icons.get(level);
      if (!icon) return 0;
      const to = { x: icon.x, y: icon.y, scale: icon.scaleX };
      root.bringToTop(icon);
      icon.clearTint().setAlpha(0).setPosition(0, 0).setScale(to.scale * 2.8);
      scene.tweens.add({ targets: icon, alpha: 1, duration: 200 });
      scene.tweens.add({ targets: icon, ...to, delay: 220, duration: REVEAL_MS - 220, ease: 'Back.easeIn' });
      audio.sfx('ia-recuerdo', { index: level });
      stage.later(REVEAL_MS, () => {
        audio.sfx('ia-luz', { index: level % 8 });
        stage.sparkle(x + to.x, y + to.y, MINT);
      });
      return REVEAL_MS;
    },
  };
};
