/**
 * Retratos del poder `paint` (`PowerRule.paints`): el rival que toca Rufo se queda quieto, pintado y con su marco, y ya
 * no molesta en lo que queda de nivel.
 */

import type Phaser from 'phaser';
import { audio } from '../audio/audio-engine';
import type { EnemyView } from '../enemies/enemy-views';
import { overlaps, type Rect } from '../enemies/enemy-motion';
import { bakeShared } from '../ui/bake';

/** El pincel llega un poco más allá que Rufo, en px. */
const REACH = 18;
/** Los rivales están en 8: el lienzo va detrás y las manchas, delante. */
const [BEHIND, FRONT] = [7.6, 8.4];
const PAD = 26;
const MIN = 104;
const SPLASH = [0xeebf3c, 0x3f7db3, 0xc9473a, 0x5e9a58] as const;

export class Portraits {
  private readonly done = new Set<EnemyView>();
  private readonly brush: Rect = { x: 0, y: 0, w: 0, h: 0 };

  constructor(private readonly scene: Phaser.Scene) {}

  /** ¿Ya es un retrato? Ni se mueve ni pincha. */
  has(enemy: EnemyView): boolean {
    return this.done.has(enemy);
  }

  /** Cada fotograma con el poder: pinta a los rivales que toca el cuerpo `body`. */
  paint(enemies: readonly EnemyView[], body: { x: number; y: number; width: number; height: number }): void {
    const { brush } = this;
    brush.x = body.x - REACH;
    brush.y = body.y - REACH;
    brush.w = body.width + 2 * REACH;
    brush.h = body.height + 2 * REACH;
    for (const enemy of enemies) {
      if (this.done.has(enemy)) continue;
      for (const box of enemy.boxes()) {
        if (!overlaps(brush, box)) continue;
        this.frame(enemy);
        break;
      }
    }
  }

  private frame(enemy: EnemyView): void {
    const index = this.done.size;
    this.done.add(enemy);
    enemy.gesture();
    const boxes = enemy.boxes().filter((b) => b.w > 0 && b.h > 0);
    const left = Math.min(...boxes.map((b) => b.x));
    const right = Math.max(...boxes.map((b) => b.x + b.w));
    const top = Math.min(...boxes.map((b) => b.y));
    const bottom = Math.max(...boxes.map((b) => b.y + b.h));
    const w = Math.max(MIN, Math.round(right - left) + 2 * PAD);
    const h = Math.max(MIN, Math.round(bottom - top) + 2 * PAD);
    const x = (left + right) / 2;
    // El marco se apoya en el suelo si el rival va por él.
    const y = bottom + PAD * 0.5 - h / 2;
    const canvas = drawCanvas(this.scene, w, h).setPosition(x, y).setDepth(BEHIND).setScale(0.3);
    const splash = drawSplash(this.scene, SPLASH[index % SPLASH.length]!).setPosition(x + w / 2 - 22, y - h / 2 + 24).setDepth(FRONT).setScale(0);
    this.scene.tweens.add({ targets: canvas, scale: 1, duration: 280, ease: 'Back.easeOut' });
    this.scene.tweens.add({ targets: splash, scale: 1, delay: 120, duration: 260, ease: 'Back.easeOut' });
    audio.sfx('rustle');
    audio.sfx('rebound', { index });
  }
}

/** Lienzo de `w` × `h` px con su marco dorado. */
function drawCanvas(scene: Phaser.Scene, w: number, h: number): Phaser.GameObjects.Image {
  return bakeShared(scene, `power-retrato-${w}-${h}`, { x: -w / 2 - 8, y: -h / 2 - 8, width: w + 16, height: h + 20 }, (g) => {
    g.fillStyle(0x6e4a2d).fillRoundedRect(-w / 2 - 8, -h / 2 - 4, w + 16, h + 16, 8);
    g.fillStyle(0xc9a04e).fillRoundedRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 8);
    g.fillStyle(0x94702a).fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle(0xf6eacb).fillRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6);
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) g.fillStyle(0xf0d48a).fillCircle(sx * (w / 2 + 2), sy * (h / 2 + 2), 5);
  });
}

/** Mancha de pintura con sus gotas. */
function drawSplash(scene: Phaser.Scene, color: number): Phaser.GameObjects.Image {
  return bakeShared(scene, `power-mancha-${color}`, { x: -30, y: -26, width: 60, height: 56 }, (g) => {
    g.fillStyle(color).fillEllipse(0, 0, 40, 28).fillCircle(-18, 8, 7).fillCircle(20, -10, 6).fillCircle(13, 15, 5).fillCircle(-12, -14, 5);
    g.fillRoundedRect(-4, 6, 8, 21, 4);
    g.fillStyle(0xffffff, 0.35).fillEllipse(-6, -5, 14, 6);
  });
}
