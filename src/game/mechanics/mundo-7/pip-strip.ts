/**
 * Tira de puntos que sale encima de un reto en las pistas: una o dos filas que se comparan punto a punto. Lo que una
 * fila tiene de más se ve sin contar. La comparten los retos A, B y C.
 */

import type Phaser from 'phaser';
import { bakePiece } from '../../ui/bake';
import * as art from './art';

export interface PipRow {
  n: number;
  /** Color de cada punto, o el de toda la fila. */
  color: number | ((k: number) => number);
}

const PAD = 16;

export class PipStrip {
  private readonly box: Phaser.GameObjects.Container;
  private readonly rows: Phaser.GameObjects.Image[][];

  /** Centrada en (x, y) y de `maxWidth` px de ancho como mucho. Empieza escondida. */
  constructor(private readonly scene: Phaser.Scene, x: number, y: number, maxWidth: number, rows: readonly PipRow[], depth: number) {
    const most = Math.max(...rows.map((r) => r.n));
    const cell = Math.min(32, Math.floor((maxWidth - PAD * 2) / most));
    const w = most * cell + PAD * 2;
    const h = rows.length * (cell + 8) + PAD * 2 - 8;
    const g = scene.add.graphics();
    art.paintPanel(g, -w / 2, -h / 2, w, h);
    this.box = scene.add.container(x, y, [bakePiece(scene, g, { x: -w / 2, y: -h / 2, width: w, height: h + 6 })]).setDepth(depth);
    this.rows = rows.map((row, r) =>
      art.range(row.n).map((k) => {
        const color = typeof row.color === 'number' ? row.color : row.color(k);
        const pip = art.dot(scene, Math.floor(cell * 0.4), color).setPosition((k - (most - 1) / 2) * cell, (r - (rows.length - 1) / 2) * (cell + 8)).setVisible(false);
        this.box.add(pip);
        return pip;
      }),
    );
  }

  /** Enciende el punto `k` de la fila `row`, si lo hay. */
  show(row: number, k: number): void {
    const pip = this.rows[row]?.[k];
    if (!pip) return;
    pip.setVisible(true).setScale(1);
    this.scene.tweens.add({ targets: pip, scale: { from: 0.2, to: 1 }, duration: 160, ease: 'Back.easeOut' });
  }

  /** Los puntos de la fila `row` desde el `from` parpadean: son los que la otra no tiene. */
  blink(row: number, from: number): void {
    const extra = this.rows[row]?.slice(from) ?? [];
    if (extra.length > 0) this.scene.tweens.add({ targets: extra, alpha: 0.25, duration: 200, yoyo: true, repeat: 3 });
  }

  destroy(): void {
    for (const row of this.rows) this.scene.tweens.killTweensOf(row);
    this.box.destroy();
  }
}
