/**
 * Solo en desarrollo: `__piezas()` en la consola juega el nivel con los retos de ejemplo, y
 * `__piezas(true)`, con la demostración de Lalo en todos. Sustituye el primer nivel hasta recargar.
 */

import type Phaser from 'phaser';
import { CHALLENGE_SHAPES } from '../../../levels/challenge-shapes';
import { WORLDS } from '../../../worlds/registry';
import { CHALLENGE_MECHANICS } from '../../registry';
import { EXAMPLE_SHAPES, exampleLevel } from './data';
import { EXAMPLE_MECHANICS } from './view';

export function installPieces(game: Phaser.Game): void {
  Object.assign(window, {
    __piezas(demo = false): void {
      Object.assign(CHALLENGE_SHAPES, EXAMPLE_SHAPES);
      Object.assign(CHALLENGE_MECHANICS, EXAMPLE_MECHANICS);
      const world = WORLDS[0]!;
      (world.levels as unknown[])[1] = exampleLevel('nivel-2', demo);
      for (const s of game.scene.getScenes(true)) game.scene.stop(s.scene.key);
      game.scene.start('Level', { world: world.id, level: 2 });
    },
  });
}
