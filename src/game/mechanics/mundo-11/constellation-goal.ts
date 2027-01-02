/**
 * Dibujo de la constelación de Rufo (`fox-constellation.ts`): en el mapa, con una estrella por nivel, y en el final.
 * Cada nivel terminado enciende la suya y la une con la anterior; con las doce, la figura se cierra y guiña el ojo.
 */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import type { GoalDrawer } from '../../map/goal';
import { bakeShared } from '../../ui/bake';
import * as art from './art';
import { FOX_EYE, FOX_LINES, FOX_SIZE, FOX_STARS } from './fox-constellation';

const LINE = 0xbfe6ff;
const REVEAL_MS = 620;

export interface FoxFigure {
  root: Phaser.GameObjects.Container;
  /** Estrella del nivel `level`; `undefined` fuera de rango. */
  star(level: number): Phaser.GameObjects.Container | undefined;
  /** Enciende el nivel `level` con sus líneas. */
  light(level: number): void;
  lit: ReadonlySet<number>;
  eye: { x: number; y: number };
}

/** La figura, de `w` px de ancho y centrada en (`x`, `y`). Apagada, se adivina: una raya tenue y un hueco por estrella. */
export function foxFigure(scene: Phaser.Scene, x: number, y: number, w: number, levels: readonly number[] = []): FoxFigure {
  const k = w / FOX_SIZE.w;
  const at = ([px, py]: readonly [number, number]): { x: number; y: number } => ({ x: (px - FOX_SIZE.w / 2) * k, y: (py - FOX_SIZE.h / 2) * k });
  const [hw, hh] = [(FOX_SIZE.w / 2 + 12) * k, (FOX_SIZE.h / 2 + 12) * k];
  const r = 7.5 * k;
  const faint = bakeShared(scene, `universo-zorro-${Math.round(w)}`, { x: -hw, y: -hh, width: 2 * hw, height: 2 * hh }, (g) => {
    g.fillStyle(LINE, 0.55);
    for (const [a, b] of FOX_LINES) {
      const [p, q] = [at(FOX_STARS[a]!), at(FOX_STARS[b]!)];
      const n = Math.round(Math.hypot(q.x - p.x, q.y - p.y) / (9 * k));
      for (let i = 1; i < n; i++) g.fillCircle(p.x + ((q.x - p.x) * i) / n, p.y + ((q.y - p.y) * i) / n, 1.5 * k);
    }
    for (const s of FOX_STARS) g.fillStyle(0x3b3b7a).fillCircle(at(s).x, at(s).y, 5.5 * k).lineStyle(2 * k, 0xbdb8d0).strokeCircle(at(s).x, at(s).y, 5.5 * k);
    g.lineStyle(2 * k, art.STAR).strokeCircle(at(FOX_EYE).x, at(FOX_EYE).y, 7 * k);
  });
  const root = scene.add.container(x, y, [faint]);
  const lit = new Set<number>();
  const stars = new Map<number, Phaser.GameObjects.Container>();
  const join = (i: number): void => {
    const [a, b] = FOX_LINES[i]!;
    if (!lit.has(a + 1) || !lit.has(b + 1)) return;
    const [p, q] = [at(FOX_STARS[a]!), at(FOX_STARS[b]!)];
    root.addAt(scene.add.line(0, 0, p.x, p.y, q.x, q.y, LINE).setOrigin(0, 0).setLineWidth(1.6 * k), 1);
  };
  const figure: FoxFigure = {
    root,
    lit,
    eye: at(FOX_EYE),
    star: (level) => stars.get(level),
    light(level) {
      const spot = FOX_STARS[level - 1];
      if (!spot || lit.has(level)) return;
      lit.add(level);
      const p = at(spot);
      const c = scene.add.container(p.x, p.y, [art.glow(scene, 0, 0, r * 5), art.star(scene, Math.round(r * 1.25))]);
      stars.set(level, c);
      root.add(c);
      const n = FOX_LINES.length;
      join(level - 1);
      join((level - 2 + n) % n);
    },
  };
  for (const level of levels) figure.light(level);
  return figure;
}

export const constellationGoal: GoalDrawer = (scene, { x, y, size, count, painted }) => {
  const figure = foxFigure(scene, x, y, size, painted.filter((l) => l <= count));
  // Entera, el ojo late despacio.
  if (figure.lit.size >= count) {
    const eye = scene.add.image(figure.eye.x, figure.eye.y, 'universo-estrellita').setDisplaySize(size * 0.16, size * 0.16);
    figure.root.add(eye);
    scene.tweens.add({ targets: eye, scale: eye.scaleX * 1.15, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  return {
    point: () => ({ x, y }),
    // La estrella baja del cielo, se enciende en su sitio y se une con la anterior.
    reveal(level, stage) {
      figure.light(level);
      const s = figure.star(level);
      if (!s) return 0;
      const to = { x: s.x, y: s.y };
      s.setPosition(to.x + 60, to.y - 90).setScale(2).setAlpha(0);
      scene.tweens.add({ targets: s, alpha: 1, duration: 140 });
      scene.tweens.add({ targets: s, x: to.x, y: to.y, scale: 1, duration: REVEAL_MS, ease: 'Sine.easeIn' });
      stage.later(REVEAL_MS, () => {
        audio.sfx('universo-estrella', { index: level - 1 });
        stage.sparkle(x + to.x, y + to.y, art.STAR);
      });
      return REVEAL_MS;
    },
  };
};
