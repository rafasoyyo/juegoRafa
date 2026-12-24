import type Phaser from 'phaser';
import { audio } from '../audio/audio-engine';
import { COLORS } from '../config';
import { WORLD_GOALS } from '../mechanics/views';
import { drawIslandEgg, drawSpot, SPOT_HEX } from '../ui/island-egg';
import { eggSpot } from './egg-spots';
import type { GoalDrawer } from './goal';
import type { GoalKind } from './goal-kinds';
import { bandAngles } from './rainbow-arc';

/** Las 6 bandas del arcoíris, de fuera adentro (las mismas que `decor-rainbow`). */
const BAND_COLORS = [0xff9b93, 0xffc27a, 0xffe58a, 0x9fdc8f, 0x8fc7f2, 0xb9a6ee];
/** Grosor de cada banda respecto al radio del arco. */
const BAND_RATIO = 13 / 300;
const BAND_MS = 150;
const SPOT_MS = 520;

/** Arcoíris de gajos (`rainbow-arc.ts`): su tamaño es el radio de fuera. Los que faltan, como una silueta clara; dos nubes al pie. */
const rainbow: GoalDrawer = (scene, { x, y, size: radius, count, painted }) => {
  const band = radius * BAND_RATIO;
  const thick = band * BAND_COLORS.length;
  /** Banda `k` (0 la de fuera) de un gajo. */
  const stroke = (g: Phaser.GameObjects.Graphics, k: number, start: number, end: number): void => {
    g.lineStyle(band + 0.5, BAND_COLORS[k]!).beginPath();
    g.arc(x, y, radius - band * (k + 0.5), start, end, false);
    g.strokePath();
  };
  const g = scene.add.graphics();
  for (let level = 1; level <= count; level++) {
    const { start, end } = bandAngles(level, count);
    if (painted.includes(level)) {
      for (let k = 0; k < BAND_COLORS.length; k++) stroke(g, k, start, end);
    } else {
      g.lineStyle(thick, COLORS.white, 0.5).beginPath();
      g.arc(x, y, radius - thick / 2, start, end, false);
      g.strokePath();
    }
  }
  for (const dir of [-1, 1]) {
    const cloud = scene.add.image(x + dir * (radius - thick / 2), y + band, 'cloud');
    cloud.setScale((thick * 2.1) / cloud.width);
  }
  let fresh: Phaser.GameObjects.Graphics | undefined;
  return {
    point: () => ({ x, y }),
    // El gajo se colorea banda a banda, de fuera adentro, con una nota y destellos.
    reveal(level, stage) {
      const paint = (fresh ??= scene.add.graphics());
      const { start, end } = bandAngles(level, count);
      const a = (start + end) / 2;
      BAND_COLORS.forEach((color, k) =>
        stage.later(k * BAND_MS, () => {
          stroke(paint, k, start, end);
          audio.sfx('band', { index: k });
          const r = radius - band * (k + 0.5);
          stage.sparkle(x + Math.cos(a) * r, y + Math.sin(a) * r, color);
        }),
      );
      return BAND_COLORS.length * BAND_MS;
    },
  };
};

/** Huevo de 12 manchas (`egg-spots.ts`): su tamaño es el alto. */
const egg: GoalDrawer = (scene, { x, y, size, painted }) => {
  const g = drawIslandEgg(scene, size, painted).setPosition(x, y);
  return {
    point: () => ({ x, y }),
    // El huevo se mueve un poco y la mancha aparece creciendo, con una nota y destellos de su color.
    reveal(level, stage) {
      const spot = eggSpot(level);
      if (!spot) return 0;
      scene.tweens.add({ targets: g, angle: { from: -4, to: 4 }, duration: 90, yoyo: true, repeat: 1, onComplete: () => g.setAngle(0) });
      const sx = x + spot.x * size;
      const sy = y + spot.y * size;
      const color = SPOT_HEX[spot.color];
      const grow = scene.add.circle(sx, sy, spot.r * size, color).setScale(0);
      audio.sfx('glyph', { index: (level - 1) % 5 });
      scene.tweens.add({
        targets: grow,
        scale: 1,
        duration: SPOT_MS,
        ease: 'Back.easeOut',
        onComplete: () => {
          drawSpot(g, level, size, true);
          grow.destroy();
        },
      });
      stage.sparkle(sx, sy, color);
      return SPOT_MS;
    },
  };
};

export const GOALS: Readonly<Record<GoalKind, GoalDrawer>> = { rainbow, egg, ...WORLD_GOALS };
