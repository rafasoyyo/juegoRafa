/**
 * Paisaje que responde al tocarlo (spec `touch-reactions`): lo tocado se menea y suelta lo suyo. Solo se mira qué
 * hay bajo el dedo al tocar, nunca en cada fotograma.
 */

import type Phaser from 'phaser';
import { audio } from '../audio/audio-engine';
import { dropFor, type TouchDrop } from '../levels/touch-drops';
import type { FallingBits } from './falling-bits';

/** Parte de la caja del dibujo que cuenta: las esquinas suelen ser aire. */
const INNER = 0.84;
const WIGGLE_MS = 90;

export class Touchables {
  private readonly moving = new Set<Phaser.GameObjects.Image>();

  constructor(
    private readonly scene: Phaser.Scene,
    /** En orden de dibujo: lo último está delante. */
    private readonly images: readonly Phaser.GameObjects.Image[],
    private readonly bits: FallingBits,
    /** Lo que suelta lo que no dice nada. */
    private readonly plain: TouchDrop,
  ) {}

  /** Responde a un toque en (x, y) de la pantalla. Devuelve `false` si no hay nada ahí. */
  touch(x: number, y: number): boolean {
    for (let i = this.images.length - 1; i >= 0; i--) {
      const img = this.images[i]!;
      if (!img.active || !img.visible || img.alpha < 0.1 || !this.under(img, x, y)) continue;
      this.react(img);
      return true;
    }
    return false;
  }

  private under(img: Phaser.GameObjects.Image, x: number, y: number): boolean {
    const cam = this.scene.cameras.main;
    const w = img.displayWidth;
    const h = img.displayHeight;
    const cx = img.x - cam.scrollX * img.scrollFactorX + (0.5 - img.originX) * w;
    const cy = img.y - cam.scrollY * img.scrollFactorY + (0.5 - img.originY) * h;
    return Math.abs(x - cx) <= (w * INNER) / 2 && Math.abs(y - cy) <= (h * INNER) / 2;
  }

  private react(img: Phaser.GameObjects.Image): void {
    audio.sfx('rustle');
    const top = img.y - img.originY * img.displayHeight;
    const cx = img.x + (0.5 - img.originX) * img.displayWidth;
    const drop = dropFor(img.texture.key) ?? this.plain;
    // Cae desde la copa hasta el pie, o un trecho corto si cuelga o flota.
    this.bits.spill(drop, cx, top + img.displayHeight * 0.3, Math.min(220, img.displayWidth * 0.7), Math.max(130, Math.min(300, img.displayHeight * 0.65)), img.scrollFactorX);
    if (this.moving.has(img)) return;
    this.moving.add(img);
    const { angle } = img;
    const swing = img.displayHeight > 260 ? 2 : 5;
    this.scene.tweens.add({
      targets: img,
      angle: { from: angle - swing, to: angle + swing },
      duration: WIGGLE_MS,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        img.setAngle(angle);
        this.moving.delete(img);
      },
    });
  }
}
