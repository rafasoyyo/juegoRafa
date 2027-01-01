/** Lo que sale de un bloque al golpearlo: vuela a su sitio y, si no era, vuelve. Lo comparten los retos A, B y C. */

import type Phaser from 'phaser';
import { FACE_Y } from './art';

export type Movable = Phaser.GameObjects.Image | Phaser.GameObjects.Container | Phaser.GameObjects.Text;

export interface Landing {
  image: Movable;
  x: number;
  y: number;
}

export class BlockTrial {
  private readonly contents: Phaser.GameObjects.Container[] = [];
  private out: { block: number; pieces: Landing[] } | undefined;
  /** Cambia con cada pista: lo que quedaba de la anterior se descarta. */
  private turn = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly block: (i: number) => Phaser.GameObjects.Container,
  ) {}

  /** Guarda lo que lleva dibujado el bloque `i`, para esconderlo mientras está fuera. */
  hold(i: number, things: Phaser.GameObjects.GameObject[]): Phaser.GameObjects.Container {
    return (this.contents[i] = this.scene.add.container(0, 0, things));
  }

  /** Empieza una pista o una celebración: lo que quedara a medias se recoge en el acto. */
  begin(): void {
    this.turn++;
    this.takeBack();
  }

  /** Hace `run` dentro de `ms`, si no ha empezado otra cosa. */
  later(ms: number, run: () => void): void {
    const { turn } = this;
    this.scene.time.delayedCall(ms, () => {
      if (turn === this.turn) run();
    });
  }

  /** Saca las `pieces` del bloque `i`, una tras otra durante `spread` ms, hacia su sitio. Devuelve lo que tardan (ms). */
  send(i: number, pieces: Landing[], ms: number, spread = 0): number {
    const from = this.block(i);
    this.contents[i]!.setVisible(false);
    this.out = { block: i, pieces };
    pieces.forEach(({ image, x, y }, k) => {
      const { scaleX, scaleY } = image;
      image.setPosition(from.x, from.y + FACE_Y).setScale(scaleX * 0.4, scaleY * 0.4);
      this.scene.tweens.add({ targets: image, x, y, scaleX, scaleY, delay: (k * spread) / pieces.length, duration: ms, ease: 'Sine.easeInOut' });
    });
    return ms + spread;
  }

  /** Todo vuelve a su bloque en `ms`. */
  goHome(ms: number): void {
    if (!this.out) return;
    const home = this.block(this.out.block);
    for (const { image } of this.out.pieces) {
      this.scene.tweens.add({ targets: image, x: home.x, y: home.y + FACE_Y, scaleX: image.scaleX * 0.4, scaleY: image.scaleY * 0.4, duration: ms, ease: 'Sine.easeInOut' });
    }
    this.later(ms, () => this.takeBack());
  }

  /** Era lo que faltaba: se queda donde está. */
  keep(): void {
    this.out = undefined;
  }

  private takeBack(): void {
    if (!this.out) return;
    for (const { image } of this.out.pieces) {
      this.scene.tweens.killTweensOf(image);
      image.destroy();
    }
    this.contents[this.out.block]!.setVisible(true);
    this.out = undefined;
  }
}
