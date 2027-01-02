/**
 * Matas de un nivel y el amigo escondido en una de ellas (spec `hidden-friends`). Cuál lo esconde cambia en cada
 * partida; esa se menea de vez en cuando y el amigo asoma un poco.
 */

import Phaser from 'phaser';
import { audio } from '../audio/audio-engine';
import type { TouchDrop } from '../levels/touch-drops';
import { bakeShared } from '../ui/bake';
import type { FallingBits } from '../ui/falling-bits';
import { fitImage } from '../ui/round-button';
import { BUSH_HALF, type Hideout } from './hideouts';

/** Por delante del suelo y los bloques, por detrás de los enemigos y de Rufo. */
const BUSH_DEPTH = 7;
const FRIEND_DEPTH = 6.5;
const OUT_DEPTH = 12;
const BUSH_H = 84;
const FRIEND_SIZE = 92;
/** Lo que asoma el amigo al moverse la mata, y cada cuánto. */
const PEEK = 30;
const PEEK_EVERY_MS = 2600;
/** A esta distancia de la mata, Rufo la sacude. */
const REACH = { x: BUSH_HALF + 6, y: 84 };

export interface FriendHost {
  /** Textura del amigo y si ya está en el álbum. */
  texture: string;
  owned: boolean;
  /** Rufo lo ha encontrado: se guarda ya. */
  found(): void;
  sparkle(x: number, y: number): void;
}

interface Bush extends Hideout {
  image: Phaser.GameObjects.Image;
  /** Rufo está en ella. */
  touched: boolean;
}

function drawBush(scene: Phaser.Scene, leaf: number, dark: number): Phaser.GameObjects.Image {
  const w = BUSH_HALF;
  return bakeShared(scene, `bush-${leaf}-${dark}`, { x: -w - 4, y: -BUSH_H - 4, width: 2 * w + 8, height: BUSH_H + 12 }, (g) => {
    g.fillStyle(dark);
    for (const [x, y, r] of [[-38, -26, 28], [38, -26, 28], [0, -34, 36], [-18, -52, 26], [20, -50, 26]] as const) g.fillCircle(x, y, r);
    g.fillRoundedRect(-w + 2, -24, 2 * w - 4, 28, 12);
    g.fillStyle(leaf);
    for (const [x, y, r] of [[-40, -28, 20], [38, -30, 20], [-2, -36, 27], [-20, -56, 19], [20, -55, 19]] as const) g.fillCircle(x, y, r);
    g.fillStyle(0xffffff, 0.22);
    for (const [x, y] of [[-46, -36], [-24, -64], [14, -62], [38, -38], [-6, -44]] as const) g.fillEllipse(x, y, 15, 8);
  });
}

export class HideoutView {
  /** Para que respondan también al dedo. */
  readonly images: Phaser.GameObjects.Image[];
  private readonly bushes: Bush[];
  private readonly friend: Phaser.GameObjects.Image;
  private readonly at: number;
  private out = false;
  private nextPeek = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    spots: readonly Hideout[],
    colors: { leaf: number; dark: number },
    private readonly bits: FallingBits,
    private readonly host: FriendHost,
  ) {
    this.leaves = { shape: 'leaf', colors: [colors.leaf, colors.dark], size: 22, count: 5 };
    this.bushes = spots.map((s) => ({ ...s, touched: false, image: drawBush(scene, colors.leaf, colors.dark).setPosition(s.x, s.y + 4).setDepth(BUSH_DEPTH) }));
    this.images = this.bushes.map((b) => b.image);
    this.at = Math.floor(Math.random() * spots.length);
    const home = spots[this.at]!;
    this.friend = fitImage(scene.add.image(home.x, home.y + 2, host.texture), FRIEND_SIZE).setOrigin(0.5, 1).setDepth(FRIEND_DEPTH).setVisible(false);
  }

  private readonly leaves: TouchDrop;

  /** En cada fotograma, con los pies de Rufo. Sin crear objetos. */
  update(time: number, x: number, feet: number): void {
    for (let i = 0; i < this.bushes.length; i++) {
      const b = this.bushes[i]!;
      const near = Math.abs(x - b.x) < REACH.x && Math.abs(feet - b.y) < REACH.y;
      if (near && !b.touched) this.shake(b, i === this.at);
      b.touched = near;
    }
    if (this.out || time < this.nextPeek) return;
    this.nextPeek = time + PEEK_EVERY_MS;
    const home = this.bushes[this.at]!;
    if (Math.abs(home.x - this.scene.cameras.main.midPoint.x) < this.scene.scale.width / 2) this.peek(home);
  }

  private wiggle(b: Bush, angle: number, repeat: number): void {
    this.scene.tweens.killTweensOf(b.image);
    this.scene.tweens.add({ targets: b.image, angle: { from: -angle, to: angle }, duration: 80, yoyo: true, repeat, ease: 'Sine.easeInOut', onComplete: () => b.image.setAngle(0) });
  }

  private peek(b: Bush): void {
    this.wiggle(b, 3, 2);
    this.friend.setVisible(true);
    this.scene.tweens.add({ targets: this.friend, y: b.y + 2 - PEEK, duration: 260, hold: 420, yoyo: true, ease: 'Sine.easeInOut', onComplete: () => !this.out && this.friend.setVisible(false) });
  }

  private shake(b: Bush, hides: boolean): void {
    audio.sfx('rustle');
    this.wiggle(b, 7, 3);
    this.bits.spill(this.leaves, b.x, b.y - BUSH_H * 0.8, 90, 70);
    if (hides && !this.out) this.leap(b);
  }

  /** El amigo sale de un salto, celebra y, si es nuevo, se mete en el álbum; si no, se queda saludando. */
  private leap(b: Bush): void {
    this.out = true;
    const { scene, friend, host } = this;
    scene.tweens.killTweensOf(friend);
    friend.setVisible(true).setDepth(OUT_DEPTH);
    const isNew = !host.owned;
    host.found();
    audio.sfx('friend');
    const top = b.y - 170;
    scene.tweens.add({ targets: friend, y: top, duration: 340, ease: 'Back.easeOut' });
    scene.tweens.add({ targets: friend, angle: { from: -10, to: 10 }, duration: 130, yoyo: true, repeat: 4, ease: 'Sine.easeInOut', onComplete: () => friend.setAngle(0) });
    host.sparkle(b.x, top - FRIEND_SIZE / 2);
    if (!isNew) {
      scene.tweens.add({ targets: friend, y: b.y - BUSH_H * 0.72, delay: 1150, duration: 300, ease: 'Bounce.easeOut', onComplete: () => this.greet() });
      return;
    }
    const book = fitImage(scene.add.image(b.x, top - 150, 'icon-album'), 96).setDepth(OUT_DEPTH + 1);
    const { scale } = book;
    book.setScale(0);
    scene.tweens.add({ targets: book, scale, delay: 500, duration: 260, ease: 'Back.easeOut' });
    scene.tweens.add({
      targets: friend,
      y: book.y + 10,
      scale: friend.scale * 0.15,
      delay: 1250,
      duration: 360,
      ease: 'Quad.easeIn',
      onComplete: () => {
        friend.setVisible(false);
        audio.sfx('star', { index: 2 });
        host.sparkle(book.x, book.y);
        scene.tweens.add({ targets: book, scale: scale * 1.25, duration: 120, yoyo: true });
        scene.tweens.add({ targets: book, alpha: 0, y: book.y - 60, delay: 500, duration: 320, onComplete: () => book.destroy() });
      },
    });
  }

  private greet(): void {
    this.scene.tweens.add({ targets: this.friend, y: this.friend.y - 16, duration: 300, yoyo: true, repeat: -1, repeatDelay: 700, ease: 'Quad.easeOut' });
  }
}
