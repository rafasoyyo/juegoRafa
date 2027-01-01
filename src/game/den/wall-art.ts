/** Paredes de la madriguera, pintadas por código una sola vez, y su muestra para los botones. */

import type Phaser from 'phaser';
import { MAX_W } from '../config';
import { bakeShared } from '../ui/bake';

export const WALL_H = 500;

type Paint = (g: Phaser.GameObjects.Graphics, w: number, h: number, k: number) => void;

/** Cada pared se pinta en `w`×`h`; `k` es el tamaño del dibujo (1 en la habitación, menos en la muestra). */
const PAINTS: Readonly<Record<string, Paint>> = {
  earth: (g, w, h, k) => {
    g.fillStyle(0xe7c79c).fillRect(0, 0, w, h);
    g.fillStyle(0xd9b383);
    for (let i = 0, y = 50 * k; y < h; y += 92 * k, i++) for (let x = (i % 2 ? 130 : 40) * k; x < w; x += 190 * k) g.fillEllipse(x, y + ((x * 7) % 23) * k, 46 * k, 24 * k);
  },
  stars: (g, w, h, k) => {
    g.fillStyle(0x4a5596).fillRect(0, 0, w, h);
    for (let i = 0, y = 46 * k; y < h; y += 78 * k, i++) {
      for (let x = (i % 2 ? 100 : 34) * k, j = i; x < w; x += 132 * k, j++) {
        const r = (j % 3 === 0 ? 15 : 8) * k;
        g.fillStyle(j % 3 === 0 ? 0xffe48a : 0xffffff).fillCircle(x, y, r * 0.45).fillTriangle(x, y - r, x - r * 0.3, y, x + r * 0.3, y).fillTriangle(x, y + r, x - r * 0.3, y, x + r * 0.3, y);
        g.fillTriangle(x - r, y, x, y - r * 0.3, x, y + r * 0.3).fillTriangle(x + r, y, x, y - r * 0.3, x, y + r * 0.3);
      }
    }
  },
  stripes: (g, w, h, k) => {
    g.fillStyle(0xd8f0e2).fillRect(0, 0, w, h);
    g.fillStyle(0xb4e0c8);
    for (let x = 0; x < w; x += 120 * k) g.fillRect(x, 0, 60 * k, h);
  },
  rainbow: (g, w, h, k) => {
    g.fillStyle(0xdff2ff).fillRect(0, 0, w, h);
    const colors = [0xff8a7a, 0xffb45c, 0xffe06a, 0x8fd893, 0x8fc8f5, 0xc3a6f2];
    const r0 = Math.min(w * 0.46, h * 1.5);
    colors.forEach((c, i) => g.fillStyle(c).fillCircle(w / 2, h * 1.12, r0 - i * r0 * 0.09));
    g.fillStyle(0xdff2ff).fillCircle(w / 2, h * 1.12, r0 - colors.length * r0 * 0.09);
    g.fillStyle(0xffffff);
    for (const [x, y] of [[0.1, 0.3], [0.86, 0.24]] as const) for (const [dx, r] of [[-34, 24], [0, 34], [36, 26]] as const) g.fillCircle(w * x + dx * k, h * y, r * k);
  },
};

/** Textura de la pared entera. */
export function paintWall(scene: Phaser.Scene, id: string): string {
  const img = bakeShared(scene, `den-wall-${id}`, { x: 0, y: 0, width: MAX_W, height: WALL_H }, (g) => {
    // El arcoíris va centrado en la parte que se ve.
    (PAINTS[id] ?? PAINTS.earth!)(g, id === 'rainbow' ? scene.scale.width : MAX_W, WALL_H, 1);
  });
  const key = img.texture.key;
  img.destroy();
  return key;
}

/** Muestra cuadrada de una pared, centrada en su punto. */
export function wallSwatch(scene: Phaser.Scene, id: string, size: number): Phaser.GameObjects.Image {
  return bakeShared(scene, `den-swatch-${id}-${size}`, { x: -size / 2, y: -size / 2, width: size, height: size }, (g) => {
    g.translateCanvas(-size / 2, -size / 2);
    (PAINTS[id] ?? PAINTS.earth!)(g, size, size, 0.42);
  });
}
