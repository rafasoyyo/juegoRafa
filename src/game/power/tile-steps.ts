/** Azulejos que el poder `tiles` pone bajo los pies de Rufo al saltar en el aire (`PowerRule.tiles`). */

import Phaser from 'phaser';
import { audio } from '../audio/audio-engine';
import { GROUND_TOP, PLATFORM_BODY } from '../level-course';
import { bakeShared } from '../ui/bake';
import { feetAbove, TILE_MS, TILE_STEP_W, tileStepFeet } from './world-power';

/** Uno bajo los pies, el que se deja atrás y otro de reserva. */
const POOL = 3;
const H = 22;

interface Step {
  zone: Phaser.GameObjects.Zone;
  image: Phaser.GameObjects.Image;
  left: number;
}

export class TileSteps {
  private readonly steps: Step[];
  private next = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fox: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody,
  ) {
    this.steps = Array.from({ length: POOL }, () => {
      const zone = scene.add.zone(0, 0, TILE_STEP_W, PLATFORM_BODY);
      scene.physics.add.existing(zone, true);
      const body = zone.body as Phaser.Physics.Arcade.StaticBody;
      // De un solo sentido, como las plataformas.
      body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false;
      body.enable = false;
      scene.physics.add.collider(fox, zone);
      return { zone, image: drawTile(scene).setVisible(false), left: 0 };
    });
  }

  /** Pone uno bajo los pies: Rufo se queda de pie en él y puede volver a saltar. */
  place(): void {
    const { body } = this.fox;
    const feet = feetAbove(body.bottom);
    const at = tileStepFeet(feet);
    // Cayendo ya dentro de un foso: lo sube hasta el ras.
    if (at > feet) this.fox.y -= at - feet;
    if (at >= feet) this.fox.setVelocityY(0);
    const s = this.steps[this.next]!;
    this.next = (this.next + 1) % POOL;
    const [x, top] = [body.center.x, GROUND_TOP - at];
    const solid = s.zone.body as Phaser.Physics.Arcade.StaticBody;
    solid.enable = true;
    solid.reset(x, top + 1 + PLATFORM_BODY / 2);
    s.left = TILE_MS;
    this.scene.tweens.killTweensOf(s.image);
    s.image.setPosition(x, top + 1).setVisible(true).setAlpha(1).setScale(0.3, 1);
    this.scene.tweens.add({ targets: s.image, scaleX: 1, duration: 130, ease: 'Back.easeOut' });
    audio.sfx('block');
  }

  /** Cada fotograma. `acts`: el poder dura y no está plegado; si no, se van al momento. */
  update(delta: number, acts: boolean): void {
    for (const s of this.steps) {
      if (s.left <= 0) continue;
      s.left = acts ? s.left - delta : 0;
      if (s.left > 0) continue;
      (s.zone.body as Phaser.Physics.Arcade.StaticBody).enable = false;
      this.scene.tweens.add({ targets: s.image, alpha: 0, y: s.image.y + 26, duration: 220, onComplete: () => s.image.setVisible(false) });
    }
  }

  /** ¿Hay uno puesto bajo un cuerpo que va de `x` a `x + width`? */
  under(x: number, width: number): boolean {
    return this.steps.some((s) => s.left > 0 && x < s.zone.x + TILE_STEP_W / 2 && x + width > s.zone.x - TILE_STEP_W / 2);
  }
}

/** Azulejo de canto con una estrella en el centro. */
function drawTile(scene: Phaser.Scene): Phaser.GameObjects.Image {
  const w = TILE_STEP_W;
  return bakeShared(scene, 'power-azulejo-suelo', { x: -w / 2, y: 0, width: w, height: H }, (g) => {
    g.fillStyle(0x163a78).fillRoundedRect(-w / 2, 2, w, H - 2, 7);
    g.fillStyle(0xf8f5ec).fillRoundedRect(-w / 2, 0, w, H - 5, 7);
    g.fillStyle(0x2456a8).fillRoundedRect(-w / 2 + 5, 4, w - 10, H - 13, 3);
    for (const x of [-38, 0, 38]) g.fillStyle(0xe0a63c).fillTriangle(x - 8, 8, x + 8, 8, x, 3).fillTriangle(x - 8, 9, x + 8, 9, x, 14);
  }).setDepth(9);
}
