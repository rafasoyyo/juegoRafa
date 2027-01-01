/** Losas que el poder `drive` pone sobre los fosos por los que pasa Rufo (`PowerRule.paves`). */

import Phaser from 'phaser';
import { audio } from '../audio/audio-engine';
import { GROUND_TOP } from '../level-course';
import type { WorldSpike } from '../levels/types';
import { bakeShared } from '../ui/bake';
import { paveState } from './world-power';

interface Slab {
  pit: WorldSpike;
  zone: Phaser.GameObjects.Zone;
  image: Phaser.GameObjects.Image;
  on: boolean;
}

export class Paving {
  private readonly slabs: Slab[];

  constructor(
    private readonly scene: Phaser.Scene,
    fox: Phaser.Physics.Arcade.Sprite,
    pits: readonly WorldSpike[],
  ) {
    this.slabs = pits.map((pit) => {
      const zone = scene.add.zone(pit.x + pit.width / 2, GROUND_TOP + 50, pit.width, 100);
      scene.physics.add.existing(zone, true);
      (zone.body as Phaser.Physics.Arcade.StaticBody).enable = false;
      scene.physics.add.collider(fox, zone);
      return { pit, zone, image: drawSlab(scene, pit).setVisible(false), on: false };
    });
  }

  /** Cada fotograma, antes de mirar los pinchos. `driving`: el poder actúa ahora. */
  update(body: Phaser.Physics.Arcade.Body, driving: boolean): void {
    for (const s of this.slabs) {
      const on = paveState(s.pit, s.on, driving, body.x, body.width, body.bottom);
      if (on === s.on) continue;
      s.on = on;
      (s.zone.body as Phaser.Physics.Arcade.StaticBody).enable = on;
      this.scene.tweens.killTweensOf(s.image);
      if (on) {
        s.image.setVisible(true).setAlpha(1).setY(GROUND_TOP - 46);
        this.scene.tweens.add({ targets: s.image, y: GROUND_TOP, duration: 200, ease: 'Bounce.easeOut' });
        audio.sfx('block');
      } else this.scene.tweens.add({ targets: s.image, alpha: 0, duration: 260, onComplete: () => s.image.setVisible(false) });
    }
  }

  /** ¿Hay una losa puesta bajo un cuerpo que va de `x` a `x + width`? */
  under(x: number, width: number): boolean {
    return this.slabs.some((s) => s.on && x < s.pit.x + s.pit.width && x + width > s.pit.x);
  }
}

/** Losas de piedra de lado a lado del foso, a ras de suelo. */
function drawSlab(scene: Phaser.Scene, pit: WorldSpike): Phaser.GameObjects.Image {
  const w = pit.width + 16;
  const h = 26;
  const n = Math.max(1, Math.round(pit.width / 90));
  return bakeShared(scene, `power-losas-${Math.round(pit.width)}`, { x: 0, y: 0, width: w, height: h }, (g) => {
    for (let i = 0; i < n; i++) {
      const x = (i * w) / n;
      g.fillStyle(0x9c8560).fillRoundedRect(x + 1, 0, w / n - 2, h, 8);
      g.fillStyle(0xe9d8b4).fillRoundedRect(x + 1, 0, w / n - 2, h - 7, 8);
      g.fillStyle(0xfbf1dc).fillRoundedRect(x + 8, 3, w / n - 24, 4, 2);
    }
  })
    .setPosition(pit.x - 8 + w / 2, GROUND_TOP)
    .setDepth(5);
}
