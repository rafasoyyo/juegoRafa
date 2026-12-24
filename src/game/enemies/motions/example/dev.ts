/** Solo en desarrollo: `__enemigos()` en la consola pone un enemigo de cada movimiento en un nivel llano. */

import Phaser from 'phaser';
import { GROUND_TOP } from '../../../level-course';
import { TILE, type LevelData } from '../../../levels/types';
import { bakePiece } from '../../../ui/bake';
import { WORLDS } from '../../../worlds/registry';
import type { EnemyView } from '../../enemy-views';
import { motionView, type MotionLook } from '../motion-view';
import type { Motion } from '../motions';
import { EXAMPLE_MOTIONS } from './data';

const COLOR = { calm: 0xb8a48c, warn: 0xffb020, danger: 0xe0543f } as const;
const EVERY = 7;

/** Una caja que tiembla al avisar y se pone roja cuando pincha. */
function look(motion: Motion): MotionLook {
  const { w, h } = motion.box;
  return {
    shadow: true,
    art(scene, spawn, _ground, depth) {
      const parts = Array.from({ length: spawn.of }, () => {
        const g = scene.add.graphics();
        g.fillStyle(0xffffff).fillRoundedRect(-w / 2, -h, w, h, 12);
        return bakePiece(scene, g, { x: -w / 2, y: -h, width: w, height: h }).setDepth(depth);
      });
      return {
        draw(s, part, baseY, timeMs) {
          const shake = s.pose === 'warn' ? Math.sin(timeMs / 20) * 4 * s.progress : 0;
          parts[part]!.setPosition(s.x + shake, baseY).setTint(s.danger ? COLOR.danger : s.pose === 'warn' ? COLOR.warn : COLOR.calm);
        },
        gesture: () => undefined,
      };
    },
  };
}

export function installEnemies(game: Phaser.Game): void {
  Object.assign(window, {
    __enemigos(): void {
      const motions = Object.values(EXAMPLE_MOTIONS);
      const world = WORLDS[0]!;
      const level: LevelData = { id: 'nivel-2', ambient: 'prado', length: 20 + motions.length * EVERY, steps: [], platforms: [], blocks: [], spikes: [], challenges: [] };
      (world.levels as unknown[])[1] = level;
      for (const s of game.scene.getScenes(true)) game.scene.stop(s.scene.key);
      const scene = game.scene.getScene('Level');
      scene.events.once(Phaser.Scenes.Events.CREATE, () => {
        const views = motions.map((m, i) => {
          const from = (13 + i * EVERY) * TILE;
          return motionView(m, look(m))(scene, { kind: 'ejemplo', ...m.place({ from, to: from + (EVERY - 1) * TILE }, () => 0.5) }, GROUND_TOP);
        });
        (scene as unknown as { enemies: EnemyView[] }).enemies = views;
      });
      game.scene.start('Level', { world: world.id, level: 2 });
    },
  });
}
