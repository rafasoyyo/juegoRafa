/** Dibujo del gran reloj (`clock-goal.ts`): en el mapa, con la maquinista y en el final. */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import type { GoalDrawer } from '../../map/goal';
import { bakeShared } from '../../ui/bake';
import * as art from './art';
import { allHours, CLOCK_R, hourAt } from './clock-goal';

const REVEAL_MS = 620;
/** Anillo de las horas, en fracciones del radio. */
const RING = 0.69;

/** Esfera sin horas, con su aro de cobre remachado y un hueco tenue por cada hora que falta. */
export const emptyFace = (scene: Phaser.Scene, r: number): Phaser.GameObjects.Image =>
  bakeShared(scene, `inventos-gran-esfera-${Math.round(r)}`, { x: -r * 1.06, y: -r * 1.06, width: r * 2.12, height: r * 2.16 }, (g) => {
    g.fillStyle(0x000000, 0.16).fillCircle(0, r * 0.06, r);
    g.fillStyle(art.COPPER_DARK).fillCircle(0, 0, r).fillStyle(art.COPPER).fillCircle(0, 0, r * 0.97);
    g.fillStyle(art.PAPER_SHADE).fillCircle(0, 0, r * 0.87).fillStyle(art.PAPER).fillCircle(0, 0, r * 0.84);
    for (let level = 1; level <= 12; level++) {
      const rivet = hourAt(level, r * 0.92)!;
      const slot = hourAt(level, r * RING)!;
      g.fillStyle(art.COPPER_LIGHT).fillCircle(rivet.x, rivet.y, r * 0.03);
      g.fillStyle(art.PAPER_SHADE).fillCircle(slot.x, slot.y, r * 0.045);
    }
  });

/** Una hora que ha vuelto, sobre su chapa. */
export function hourPlate(scene: Phaser.Scene, r: number, level: number): Phaser.GameObjects.Container {
  const at = hourAt(level, r * RING)!;
  const plate = bakeShared(scene, `inventos-chapa-${Math.round(r)}`, { x: -r * 0.18, y: -r * 0.18, width: r * 0.36, height: r * 0.36 }, (g) => g.fillStyle(art.BRASS_DARK).fillCircle(0, r * 0.012, r * 0.16).fillStyle(art.LIGHT).fillCircle(0, 0, r * 0.15));
  return scene.add.container(at.x, at.y, [plate, art.clockNumber(scene, r, level).setPosition(0, 0)]);
}

/** Cada nivel terminado devuelve su hora; con las doce, el reloj anda. */
export const clockGoal: GoalDrawer = (scene, { x, y, size, count, painted }) => {
  const r = size * CLOCK_R;
  const root = scene.add.container(x, y, [emptyFace(scene, r)]);
  const hours = new Map<number, Phaser.GameObjects.Container>();
  const place = (level: number): Phaser.GameObjects.Container | undefined => {
    if (!hourAt(level, r)) return undefined;
    const plate = hourPlate(scene, r, level);
    hours.set(level, plate);
    root.add(plate);
    return plate;
  };
  for (let level = 1; level <= count; level++) if (painted.includes(level)) place(level);
  const hands = art.clockHands(scene, r);
  root.add(hands.parts);
  // Parado, señala la última hora que ha vuelto.
  const last = Math.max(0, ...painted.filter((l) => l <= count));
  hands.set({ h: last, m: 0 });
  if (allHours(painted, count)) {
    hands.set({ h: 12, m: 0 });
    scene.tweens.add({ targets: hands.minute, angle: 360, duration: 60000, repeat: -1 });
    scene.tweens.add({ targets: hands.hour, angle: 360, duration: 720000, repeat: -1 });
  }
  return {
    point: () => ({ x, y }),
    // La hora cae en su sitio, las agujas van hasta ella y suena su campana.
    reveal(level, stage) {
      const plate = hours.get(level) ?? place(level);
      if (!plate) return 0;
      root.bringToTop(plate);
      for (const p of hands.parts) root.bringToTop(p);
      const to = { x: plate.x, y: plate.y };
      plate.setPosition(to.x, to.y - r * 0.8).setScale(2.2).setAlpha(0);
      scene.tweens.add({ targets: plate, alpha: 1, duration: 140 });
      scene.tweens.add({ targets: plate, y: to.y, scale: 1, duration: REVEAL_MS, ease: 'Bounce.easeOut' });
      hands.set({ h: level - 1, m: 0 });
      scene.tweens.add({ targets: hands.hour, angle: `+=30`, duration: REVEAL_MS, ease: 'Sine.easeInOut' });
      scene.tweens.add({ targets: hands.minute, angle: `+=360`, duration: REVEAL_MS, ease: 'Sine.easeInOut' });
      audio.sfx('inventos-engranaje', { index: level });
      stage.later(REVEAL_MS * 0.4, () => {
        audio.sfx('inventos-campana', { index: level - 1 });
        stage.sparkle(x + to.x, y + to.y, art.BRASS);
      });
      return REVEAL_MS;
    },
  };
};
