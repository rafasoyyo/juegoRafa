/** Los relojes del camino en el nivel (`street-clock.ts`): el poste, la esfera con sus luces y la campana. */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakePiece, bakeShared } from '../../ui/bake';
import { BRASS, BRASS_DARK, clock, drawGlow, hourAngle, IRON, IRON_DARK, LIGHT, minuteAngle, NIGHT } from './art';
import { BELL_HALF, BELL_UP, STOPPED, type StreetClock } from './street-clock';

/** Por detrás de Rufo. */
const DEPTH = 4;
const R = 52;
const TURN_MS = 1100;
/** Entre campanada y campanada. */
const STRIKE_MS = 340;

const bell = (scene: Phaser.Scene): Phaser.GameObjects.Image =>
  bakeShared(scene, 'inventos-campana-calle', { x: -30, y: -4, width: 60, height: 62 }, (g) => {
    g.fillStyle(IRON_DARK).fillCircle(0, 2, 5);
    g.fillStyle(NIGHT).fillCircle(0, 48, 7);
    g.fillStyle(BRASS).fillRoundedRect(-17, 4, 34, 36, { tl: 17, tr: 17, bl: 2, br: 2 }).fillRoundedRect(-27, 36, 54, 11, 5);
    g.fillStyle(BRASS_DARK).fillRect(-22, 33, 44, 4).fillRoundedRect(7, 10, 6, 22, 3);
  });

export const streetClocksView = featureView<StreetClock[]>(({ scene, fox }, data) => {
  const views = data.map((c) => {
    const x = c.x * TILE;
    const cy = GROUND_TOP - BELL_UP - 62 - R - 18;
    const g = scene.add.graphics().setDepth(DEPTH - 1);
    g.fillStyle(IRON_DARK).fillRoundedRect(x - 26, GROUND_TOP - 16, 52, 20, 5).fillRect(x - 6, cy, 12, GROUND_TOP - cy - 8);
    g.fillStyle(IRON).fillRect(x - 6, cy, 5, GROUND_TOP - cy - 8).fillRect(x - 13, GROUND_TOP - 96, 26, 9).fillRoundedRect(x - 20, cy + R + 2, 40, 12, 4);
    g.fillStyle(IRON).fillTriangle(x - 20, cy - R + 2, x + 20, cy - R + 2, x, cy - R - 24);
    bakePiece(scene, g, { x: x - 28, y: cy - R - 26, width: 56, height: GROUND_TOP - cy + R + 32 });
    const glow = drawGlow(scene, x, cy, R * 3.6).setDepth(DEPTH - 1).setAlpha(0);
    const face = clock(scene, R, STOPPED).setPosition(x, cy).setDepth(DEPTH);
    const ring = bell(scene).setPosition(x, GROUND_TOP - BELL_UP - 54).setDepth(DEPTH);
    // Una luz por campanada, en la marca de su hora.
    const lights = Array.from({ length: c.hora }, (_, k) => {
      const a = ((k + 1) * 30 - 90) * (Math.PI / 180);
      return scene.add.circle(x + Math.cos(a) * (R + 9), cy + Math.sin(a) * (R + 9), 6, LIGHT).setDepth(DEPTH).setScale(0);
    });
    return { c, x, glow, face, ring, lights, ringing: false };
  });
  const strike = (v: (typeof views)[number]): void => {
    v.ringing = true;
    const { c, face, glow, ring, lights } = v;
    scene.tweens.add({ targets: ring, angle: { from: -16, to: 16 }, duration: 150, yoyo: true, repeat: 2, ease: 'Sine.easeInOut', onComplete: () => ring.setAngle(0) });
    for (const l of lights) l.setScale(0);
    const t = { h: c.hora, m: 0 };
    // Siempre hacia delante, aunque ya esté en hora: una vuelta más de la larga.
    const ahead = (from: number, to: number, turns = 0): number => from + ((((to - from) % 360) + 360) % 360) + turns * 360;
    audio.sfx('inventos-tictac');
    scene.tweens.add({ targets: face.hour, angle: ahead(face.hour.angle, hourAngle(t)), duration: TURN_MS, ease: 'Sine.easeInOut' });
    scene.tweens.add({ targets: face.minute, angle: ahead(face.minute.angle, minuteAngle(t), 1), duration: TURN_MS, ease: 'Sine.easeInOut' });
    lights.forEach((l, k) =>
      scene.time.delayedCall(TURN_MS + 120 + k * STRIKE_MS, () => {
        audio.sfx('inventos-campana', { index: 0 });
        scene.tweens.add({ targets: l, scale: 1, duration: 160, ease: 'Back.easeOut' });
        glow.setAlpha(0.9);
        scene.tweens.add({ targets: glow, alpha: 0.35, duration: STRIKE_MS * 0.9 });
      }),
    );
    scene.time.delayedCall(TURN_MS + 300 + lights.length * STRIKE_MS, () => (v.ringing = false));
  };
  return {
    update() {
      const { body } = fox;
      for (const v of views) if (!v.ringing && Math.abs(body.center.x - v.x) < BELL_HALF && GROUND_TOP - body.top > BELL_UP) strike(v);
    },
  };
});
