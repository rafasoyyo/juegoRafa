/** Cositas que caen al tocar el paisaje o sacudir una mata (`levels/touch-drops.ts`): de una reserva, sin crear nada al jugar. */

import type Phaser from 'phaser';
import type { DropShape, TouchDrop } from '../levels/touch-drops';
import { bakeShape } from './bake';

const POOL = 18;
const SIZE = 32;
const FALL_MS = 850;

/** Siluetas blancas de 32×32 (se tiñen al usarlas). */
const SHAPES: Readonly<Record<DropShape, (g: Phaser.GameObjects.Graphics) => void>> = {
  leaf: (g) => g.fillStyle(0xffffff).fillEllipse(16, 16, 30, 15).fillStyle(0x000000, 0.14).fillRoundedRect(3, 15, 26, 2.5, 1),
  round: (g) => g.fillStyle(0xffffff).fillCircle(16, 16, 15).fillStyle(0x000000, 0.12).fillEllipse(17, 24, 20, 9),
  fruit: (g) => g.fillStyle(0xffffff).fillEllipse(16, 18, 20, 27).fillStyle(0xffffff, 0.9).fillRect(15, 0, 3, 7).fillStyle(0xffffff, 0.35).fillEllipse(12, 13, 5, 9),
  drop: (g) => g.fillStyle(0xffffff).fillCircle(16, 20, 11).fillTriangle(6, 16, 26, 16, 16, 0),
  star: (g) => g.fillStyle(0xffffff).fillCircle(16, 16, 6).fillTriangle(16, 0, 11, 16, 21, 16).fillTriangle(16, 32, 11, 16, 21, 16).fillTriangle(0, 16, 16, 11, 16, 21).fillTriangle(32, 16, 16, 11, 16, 21),
};

export class FallingBits {
  private readonly pool: Phaser.GameObjects.Image[];
  private readonly keys = new Map<DropShape, string>();
  private next = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    depth: number,
  ) {
    this.pool = Array.from({ length: POOL }, () => scene.add.image(0, 0, 'dust').setDepth(depth).setVisible(false));
  }

  /** Suelta lo que diga `drop` desde (x, y), repartido en `spread` px, hasta `fall` px más abajo. */
  spill(drop: TouchDrop, x: number, y: number, spread: number, fall: number, scrollFactor = 1): void {
    const key = this.texture(drop.shape);
    for (let i = 0; i < drop.count; i++) {
      const bit = this.pool[this.next++ % POOL]!;
      this.scene.tweens.killTweensOf(bit);
      const at = x + ((i + 0.5) / drop.count - 0.5) * spread;
      bit
        .setTexture(key)
        .setVisible(true)
        .setAlpha(1)
        .setAngle(i * 47)
        .setPosition(at, y - (i % 3) * 12)
        .setScale((drop.size / SIZE) * (0.85 + (i % 3) * 0.15))
        .setTint(drop.colors[i % drop.colors.length]!)
        .setScrollFactor(scrollFactor, 1);
      const delay = (i % 4) * 60;
      this.scene.tweens.add({ targets: bit, y: y + fall, angle: bit.angle + (i % 2 ? 160 : -160), delay, duration: FALL_MS, ease: 'Quad.easeIn' });
      this.scene.tweens.add({ targets: bit, x: at + (i % 2 ? 22 : -22), delay, duration: FALL_MS, ease: 'Sine.easeInOut' });
      this.scene.tweens.add({ targets: bit, alpha: 0, delay: delay + FALL_MS * 0.75, duration: FALL_MS * 0.4, onComplete: () => bit.setVisible(false) });
    }
  }

  private texture(shape: DropShape): string {
    let key = this.keys.get(shape);
    if (!key) this.keys.set(shape, (key = bakeShape(this.scene, SIZE, SIZE, SHAPES[shape])));
    return key;
  }
}
