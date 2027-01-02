/** Surtidores en el nivel (`jets.ts`): el pilón de azulejos, el chorro que crece y el agua que lleva a Rufo. */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GRAVITY } from '../../level-course';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakeShared } from '../../ui/bake';
import { COBALT, COBALT_DARK, paintFrieze, WATER, WATER_DARK, WATER_LIGHT, WHITE } from './art';
import { JET_W, jetState, liftSpeed, type Jet, type JetState } from './jets';

const W = JET_W * TILE;
/** Detrás de Rufo el agua; por delante, el pilón. */
const BACK = 8;
const FRONT = 11;
const BASIN = { w: 2.1 * TILE, h: 30 } as const;
/** Alto de la textura del chorro, que se estira. */
const COLUMN = 240;
const DROPS = 4;

interface View {
  jet: Jet;
  state: JetState;
  phase: JetState['phase'];
  column: Phaser.GameObjects.Image;
  crest: Phaser.GameObjects.Image;
  drops: Phaser.GameObjects.Image[];
}

const column = (scene: Phaser.Scene): Phaser.GameObjects.Image =>
  bakeShared(scene, 'arabes-chorro', { x: -W / 2, y: -COLUMN, width: W, height: COLUMN }, (g) => {
    g.fillStyle(WATER, 0.55).fillRoundedRect(-W / 2 + 4, -COLUMN, W - 8, COLUMN, 20);
    g.fillStyle(WATER, 0.75).fillRect(-W * 0.3, -COLUMN + 10, W * 0.6, COLUMN - 10);
    for (const x of [-0.3, -0.06, 0.2]) g.fillStyle(WATER_LIGHT, 0.75).fillRect(x * W, -COLUMN + 14, 6, COLUMN - 14);
  });

const crest = (scene: Phaser.Scene): Phaser.GameObjects.Image =>
  bakeShared(scene, 'arabes-cresta', { x: -W * 0.75, y: -26, width: W * 1.5, height: 52 }, (g) => {
    g.fillStyle(WATER_LIGHT);
    for (const [x, y, r] of [[-0.55, 8, 13], [-0.3, -4, 18], [0, -8, 18], [0.3, -4, 18], [0.55, 8, 13]] as const) g.fillCircle(x * W, y, r);
    g.fillStyle(WHITE, 0.9).fillEllipse(0, -4, W * 0.7, 16);
  });

const basin = (scene: Phaser.Scene): Phaser.GameObjects.Image =>
  bakeShared(scene, 'arabes-pilon', { x: -BASIN.w / 2 - 8, y: -BASIN.h - 10, width: BASIN.w + 16, height: BASIN.h + 16 }, (g) => {
    const { w, h } = BASIN;
    g.fillStyle(WATER_DARK).fillEllipse(0, -h, w - 10, 14);
    g.fillStyle(COBALT_DARK).fillRoundedRect(-w / 2, -h + 2, w, h + 2, 8);
    g.fillStyle(COBALT).fillRect(-w / 2, -h + 6, w, h - 6);
    paintFrieze(g, -w / 2 + 2, -h + 9, w - 4, h - 12);
    g.fillStyle(WHITE).fillRoundedRect(-w / 2 - 6, -h - 3, w + 12, 9, 4);
  });

export const jetsView = featureView<Jet[]>((host, data) => {
  const { scene, fox } = host;
  const views: View[] = data.map((jet) => {
    const x = jet.x * TILE;
    basin(scene).setPosition(x, GROUND_TOP + 4).setDepth(FRONT).setAlpha(0.96);
    return {
      jet,
      state: { phase: 'rest', up: 0 },
      phase: 'rest',
      column: column(scene).setPosition(x, GROUND_TOP).setDepth(BACK).setVisible(false),
      crest: crest(scene).setPosition(x, GROUND_TOP).setDepth(BACK).setVisible(false),
      drops: Array.from({ length: DROPS }, () => scene.add.image(x, GROUND_TOP, 'sparkle').setTint(WATER_LIGHT).setDepth(BACK).setScale(0.5).setVisible(false)),
    };
  });
  return {
    update(time, delta) {
      const cam = scene.cameras.main;
      const { body } = fox;
      const dt = delta / 1000;
      views.forEach((v, i) => {
        const x = v.jet.x * TILE;
        const s = jetState(time, i, v.state);
        const seen = x > cam.scrollX - TILE && x < cam.scrollX + cam.width + TILE;
        if (s.phase !== v.phase) {
          v.phase = s.phase;
          if (seen && s.phase === 'warn') audio.sfx('arabes-borboteo');
          if (seen && s.phase === 'rise') audio.sfx('arabes-agua');
        }
        const top = s.up * v.jet.height * TILE;
        const wave = Math.sin(time / 90 + i);
        // En reposo queda un hilo de agua bajo; al avisar, borbotea.
        const tall = top + (s.phase === 'warn' ? 14 + 8 * wave : s.phase === 'rest' ? 6 : 0);
        v.column.setVisible(seen).setScale(1 + 0.03 * wave, Math.max(0.02, (tall + 4) / COLUMN));
        v.crest.setVisible(seen).setPosition(x, GROUND_TOP - tall - (top > 20 ? 0 : 22)).setScale(top > 20 ? 1 + 0.06 * wave : 0.6, top > 20 ? 1 - 0.1 * wave : 0.45);
        for (let k = 0; k < DROPS; k++) {
          // Gotas que saltan de la cresta a los lados y caen.
          const t = (time / 700 + k / DROPS) % 1;
          const side = k % 2 ? 1 : -1;
          const on = seen && (top > 20 || s.phase === 'warn');
          v.drops[k]!.setVisible(on);
          if (on) v.drops[k]!.setPosition(x + side * (10 + 46 * t + 6 * k), GROUND_TOP - Math.max(top, 30) - 70 * t + 130 * t * t).setAlpha(1 - t);
        }
        // Solo cuenta el centro de Rufo: salir es dar un paso.
        if (Math.abs(body.center.x - x) > W / 2) return;
        const vy = liftSpeed(GROUND_TOP - body.bottom, top, body.velocity.y, dt);
        if (vy === undefined) return;
        // La gravedad se suma en el paso de física: se descuenta aquí, igual a 60 que a 120 Hz.
        fox.setVelocityY(vy - GRAVITY * dt);
        host.support();
      });
    },
  };
});
