/**
 * Los dos caminos en el juego (`two-ways.ts`): dibuja los arcos del acueducto por detrás de la calzada y apaga la
 * pareja de cada bloque golpeado.
 */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakeGraphics } from '../../ui/bake';
import * as art from './art';
import { blockAt, type TwoWays } from './two-ways';

/** Por detrás de los bloques, de los rivales y del zorro. */
const DEPTH = 1;
const PIER = 26;
/** Grueso del tablero por debajo de la cara que se pisa. */
const DECK = 30;

export const twoWaysView = featureView<TwoWays[]>(({ scene, world, spendBlock }, data) => {
  const pairOf = new Map<number, number>();
  for (const w of data) {
    w.arriba.forEach((x, k) => {
      const [up, down] = [blockAt(world.blocks, x, TILE), blockAt(world.blocks, w.abajo[k]!, TILE)];
      pairOf.set(up, down).set(down, up);
    });
    for (const p of world.platforms) {
      if (p.x < w.inicio * TILE || p.x >= w.fin * TILE) continue;
      const n = Math.max(1, Math.round(p.width / 170));
      const span = p.width / n;
      const h = GROUND_TOP - p.top;
      const g = scene.add.graphics().setDepth(DEPTH);
      // El paño de detrás, en sombra: la calzada pasa por delante.
      for (let k = 0; k <= n; k++) {
        const x = Math.min(Math.max(p.x + k * span - PIER / 2, p.x), p.x + p.width - PIER);
        g.fillStyle(art.STONE).fillRect(x, p.top + DECK, PIER, h - DECK);
        g.fillStyle(art.STONE_SHADE).fillRect(x + PIER - 8, p.top + DECK, 8, h - DECK);
        g.fillStyle(art.STONE_LIGHT).fillRect(x - 4, p.top + 92, PIER + 8, 9);
      }
      for (let k = 0; k < n; k++) {
        // Cada arco: el relleno entre el tablero y la curva.
        const x0 = p.x + k * span + PIER / 2;
        const w0 = span - PIER;
        const top = p.top + DECK;
        g.fillStyle(art.STONE);
        for (let s = 0; s < 12; s++) {
          const [a, b] = [s / 12, (s + 1) / 12];
          const y = (u: number): number => top + 62 * (1 - Math.sqrt(1 - (2 * u - 1) ** 2));
          g.fillPoints([{ x: x0 + a * w0, y: top - 2 }, { x: x0 + b * w0 + 1, y: top - 2 }, { x: x0 + b * w0 + 1, y: y(b) + 8 }, { x: x0 + a * w0, y: y(a) + 8 }] as Phaser.Math.Vector2[], true);
        }
      }
      g.fillStyle(art.STONE_SHADE).fillRect(p.x, p.top + 20, p.width, DECK - 14);
      // Un hilo de agua por el canal: es un acueducto.
      g.fillStyle(art.WATER).fillRect(p.x, p.top + 14, p.width, 6);
      bakeGraphics(scene, g, { x: p.x - 6, y: p.top, width: p.width + 12, height: h });
    }
  }
  return {
    update() {},
    onBlock(index) {
      const other = pairOf.get(index);
      if (other === undefined) return;
      pairOf.delete(other);
      pairOf.delete(index);
      spendBlock(other);
      const b = world.blocks[other]!;
      audio.sfx('tick', { index: 1 });
      const puff = scene.add.image(b.x, b.bottom - TILE / 2, 'sparkle').setTint(art.WATER_LIGHT).setScale(0.6).setDepth(6);
      scene.tweens.add({ targets: puff, scale: 2, alpha: 0, angle: 90, duration: 420, onComplete: () => puff.destroy() });
    },
  };
});
