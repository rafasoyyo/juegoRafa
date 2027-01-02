/**
 * El eco del poder `echo` (`PowerRule.echo`): una copia de luz de Rufo que va por delante y salta con él. Al subir abre
 * los bloques «?» que golpea, y el rival que toca se queda quieto unos segundos.
 */

import type Phaser from 'phaser';
import { audio } from '../audio/audio-engine';
import type { EnemyView } from '../enemies/enemy-views';
import { overlaps, type Rect } from '../enemies/enemy-motion';
import { bakeShared } from '../ui/bake';

/** Lo que dura quieto un rival, en ms. */
export const STILL_MS = 4500;
/** Lo que tarda el eco en cambiar de lado, en ms. */
const TURN_MS = 140;
const TINT = 0x7ff0df;
const ALPHA = 0.55;

interface Body {
  x: number;
  y: number;
  width: number;
  height: number;
  velocity: { y: number };
}

export class Echo {
  private readonly image: Phaser.GameObjects.Image;
  /** Rivales quietos: hasta cuándo, y su halo. */
  private readonly still = new Map<EnemyView, { until: number; since: number; halo: Phaser.GameObjects.Image }>();
  /** Tiempo que ha estado quieto cada uno: al despertar sigue por donde iba. */
  private readonly lags = new Map<EnemyView, number>();
  private readonly box: Rect = { x: 0, y: 0, w: 0, h: 0 };
  private ahead = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    /** Cuánto va por delante, en px. */
    private readonly lead: number,
    depth = 9,
  ) {
    this.image = scene.add.image(0, 0, 'sparkle').setDepth(depth).setVisible(false);
  }

  /** ¿Está quieto? Ni se mueve ni pincha. */
  has(enemy: EnemyView): boolean {
    return this.still.has(enemy);
  }

  /** Tiempo que lleva de retraso un rival por haber estado quieto. */
  lag(enemy: EnemyView): number {
    return this.lags.get(enemy) ?? 0;
  }

  /** Cada fotograma: despierta a los que ya toca, salvo si Rufo está encima. */
  tick(now: number, body: Body): void {
    for (const [enemy, s] of this.still) {
      if (now < s.until || this.touches(enemy, body.x, body.y, body)) continue;
      this.lags.set(enemy, this.lag(enemy) + now - s.since);
      this.still.delete(enemy);
      s.halo.destroy();
    }
  }

  private touches(enemy: EnemyView, x: number, y: number, body: Body): boolean {
    const { box } = this;
    box.x = x;
    box.y = y;
    box.w = body.width;
    box.h = body.height;
    for (const b of enemy.boxes()) if (overlaps(box, b)) return true;
    return false;
  }

  /** Con el poder puesto: coloca el eco y mira lo que toca. `hit` abre un bloque. */
  act<B extends { x: number; y: number }>(now: number, delta: number, body: Body, side: 1 | -1, enemies: readonly EnemyView[], blocks: readonly B[], blockSize: number, hit: (block: B) => void): void {
    this.ahead += (side * this.lead - this.ahead) * Math.min(1, delta / TURN_MS);
    const x = body.x + this.ahead;
    for (const enemy of enemies) if (!this.still.has(enemy) && this.touches(enemy, x, body.y, body)) this.stop(enemy, now);
    if (body.velocity.y >= 0) return;
    for (const block of blocks) {
      const over = Math.abs(block.x - x - body.width / 2) < (blockSize + body.width) / 2 - 8;
      if (over && body.y <= block.y + blockSize / 2 + 6 && body.y > block.y - blockSize / 2) hit(block);
    }
  }

  private stop(enemy: EnemyView, now: number): void {
    enemy.gesture();
    audio.sfx('rebound', { index: this.still.size });
    const b = enemy.boxes()[0]!;
    const halo = bakeShared(this.scene, 'power-eco', { x: -60, y: -60, width: 120, height: 120 }, (g) => {
      g.fillStyle(TINT, 0.16).fillCircle(0, 0, 58).lineStyle(5, TINT, 0.9).strokeCircle(0, 0, 54).lineStyle(3, TINT, 0.5).strokeCircle(0, 0, 44);
    })
      .setPosition(b.x + b.w / 2, b.y + b.h / 2)
      .setDepth(8.4);
    this.scene.tweens.add({ targets: halo, scale: { from: 0.4, to: Math.max(1, (Math.max(b.w, b.h) + 50) / 108) }, duration: 260, ease: 'Back.easeOut' });
    this.still.set(enemy, { until: now + STILL_MS, since: now, halo });
  }

  /** Tras la física, con Rufo ya en su sitio: el eco lleva su misma postura. `fade`, de 0 a 1, cuánto se ve. */
  place(fox: Phaser.GameObjects.Sprite, time: number, on: boolean, fade = 1): void {
    this.image.setVisible(on);
    if (!on) return;
    this.image
      .setTexture(fox.texture.key, fox.frame.name)
      .setOrigin(fox.originX, fox.originY)
      .setPosition(fox.x + this.ahead, fox.y)
      .setScale(fox.scaleX, fox.scaleY)
      .setRotation(fox.rotation)
      .setFlipX(fox.flipX)
      .setTint(TINT)
      .setAlpha((ALPHA + Math.sin(time / 160) * 0.1) * fade);
  }
}
