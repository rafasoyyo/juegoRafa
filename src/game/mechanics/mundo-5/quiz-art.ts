/** Dibujos y zonas de las pruebas de la bandera de los egipcios (niveles 1 a 6). */

import type Phaser from 'phaser';
import type { Sign } from '../../../learning/challenges/egypt-signs';
import type { QUIZ_KINDS, Visual } from '../../../learning/quiz/worlds/mundo-5/kinds';
import type { QuizLooks, VisualDrawers } from '../view-entry';
import { CREAM, LIMESTONE_LINE, OCHRE, paintSlab, signImage, WOOD } from './art';
import { numeralImages } from './numeral-art';
import { boatLoadView, egyptCountView } from './quiz-views';
import { amount } from './scribe-bridge-view';

type G = Phaser.GameObjects.Graphics;
type Part = Phaser.GameObjects.GameObject;

/** Losa centrada en (x, y). */
export function slabAt(g: G, x: number, y: number, w: number, h: number): void {
  paintSlab(g, x - w / 2, y - h / 2, w, h);
}

/** Flecha de `x0` a `x1`. */
function paintArrow(g: G, x0: number, x1: number, y: number, thick: number, color: number): void {
  const head = thick * 2.2;
  g.fillStyle(color).fillRoundedRect(x0, y - thick / 2, x1 - x0 - head * 0.6, thick, thick / 2);
  g.fillTriangle(x1, y, x1 - head, y - head * 0.75, x1 - head, y + head * 0.75);
}

/** Signos o dibujos de `side` px en fila, centrados en (x, y). */
export function rowOf(scene: Phaser.Scene, signs: readonly Sign[], as: 'sign' | 'thing', x: number, y: number, side: number, step = side): Phaser.GameObjects.Image[] {
  return signs.map((s, i) => signImage(scene, s, as, x + (i - (signs.length - 1) / 2) * step, y, side));
}

const BOAT = { w: 336, h: 126, scale: 1.02 };

/** La barca de papiro, centrada en (x, y). */
export function boatAt(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Image {
  return scene.add.image(x, y, 'egipto-barca').setDisplaySize(BOAT.w * BOAT.scale, BOAT.h * BOAT.scale);
}

/** Casillas de una carga: hasta tres en fila; más, en dos o tres filas. */
function grid(n: number, w: number, h: number): { cols: number; side: number } {
  let best = { cols: n, side: 0 };
  for (let cols = 1; cols <= n; cols++) {
    const side = Math.min(w / cols, h / Math.ceil(n / cols));
    if (side > best.side) best = { cols, side };
  }
  return best;
}

export const QUIZ_VISUALS: VisualDrawers<Visual> = {
  'egipto-signs': (scene, v, w, h) => {
    const n = v.signs.length;
    const pad = !v.slab ? 0 : h < 150 ? h * 0.14 : 44;
    const { cols, side } = grid(n, w - pad, h - pad);
    const rows = Math.ceil(n / cols);
    const parts: Part[] = [];
    if (v.slab) {
      const g = scene.add.graphics();
      slabAt(g, 0, -3, cols * side + pad, rows * side + pad - 6);
      parts.push(g);
    }
    v.signs.forEach((s, i) => {
      const row = Math.floor(i / cols);
      const inRow = Math.min(cols, n - row * cols);
      const x = ((i % cols) - (inRow - 1) / 2) * side;
      parts.push(signImage(scene, s, v.as, x, (row - (rows - 1) / 2) * side - (v.slab ? 3 : 0), side * (n > 1 ? 0.94 : 1)).setAngle(v.turn ?? 0));
    });
    return scene.add.container(0, 0, parts);
  },
  'egipto-legend': (scene, v, _w, h) => {
    const n = v.legend.length;
    const row = Math.min(82, (h - 30) / n);
    const side = row * 0.94;
    const legendW = 270;
    const messageSide = v.message.length > 1 ? 124 : 150;
    const messageW = messageSide * v.message.length + 44;
    const gap = 70;
    const total = legendW + gap + messageW;
    const lx = -total / 2 + legendW / 2;
    const mx = total / 2 - messageW / 2;
    const g = scene.add.graphics();
    slabAt(g, lx, -3, legendW, n * row + 30);
    slabAt(g, mx, -3, messageW, messageSide + 44);
    const parts: Part[] = [g];
    v.legend.forEach((s, i) => {
      const y = (i - (n - 1) / 2) * row - 3;
      paintArrow(g, lx - 22, lx + 24, y, 8, WOOD);
      parts.push(signImage(scene, s, 'sign', lx - 76, y, side), signImage(scene, s, 'thing', lx + 76, y, side));
    });
    return scene.add.container(0, 0, [...parts, ...rowOf(scene, v.message, 'sign', mx, -3, messageSide)]);
  },
  'egipto-message': (scene, v, _w, _h) => {
    const n = v.signs.length;
    const g = scene.add.graphics();
    if (v.mark === 'columns') {
      // Cada signo, justo encima de su respuesta.
      const step = ORDER_CELL + 24;
      slabAt(g, 0, 20, n * step + 10, 176);
      return scene.add.container(0, 0, [g, ...rowOf(scene, v.signs, 'sign', 0, 20, 128, step)]);
    }
    const step = 176;
    slabAt(g, 0, -26, n * step + 40, 190);
    // Se empieza a leer por la bola y se sigue la flecha.
    const from = (-(n - 1) / 2) * step;
    paintArrow(g, from, -from + 34, 106, 14, OCHRE);
    g.fillStyle(OCHRE).fillCircle(from, 106, 19);
    return scene.add.container(0, 0, [g, ...rowOf(scene, v.signs, 'sign', 0, -26, 146, step)]);
  },
  'egipto-slot': (scene, v, w, _h) => {
    // La casilla la pone la fila; aquí van su signo encima y el borde a trazos.
    const g = scene.add.graphics();
    slabAt(g, 0, -SLOT_UP, w * 1.14, w * 1.14);
    const half = w * 0.55;
    g.lineStyle(5, LIMESTONE_LINE).strokeRoundedRect(-half, -half, 2 * half, 2 * half, 16);
    return scene.add.container(0, 0, [g, signImage(scene, v.sign, 'sign', 0, -SLOT_UP, w * 0.92)]);
  },
  'egipto-number': (scene, v, _w, h) => scene.add.container(0, 0, numeralImages(scene, v.n, h * 0.8)),
  'egipto-stones': (scene, v, w, _h) => scene.add.container(0, 0, [scene.add.container(0, 5, amount(scene, v.n)).setScale(v.n < 10 ? w / LOOSE_W : (w * 0.94) / STONES_W)]),
  'egipto-boat': (scene, v, _w, h) => {
    const n = v.message.length;
    const side = 118;
    const count = v.count ? scene.add.container(0, 0, numeralImages(scene, v.count, 96)) : undefined;
    // Cada palito ocupa 0,27 de su alto.
    const countW = v.count ? v.count * 26 + 24 : 0;
    const slabW = n * side + countW + 44;
    const gap = 44;
    const boatW = BOAT.w * BOAT.scale;
    const sx = -(slabW + gap + boatW) / 2 + slabW / 2;
    const bx = (slabW + gap + boatW) / 2 - boatW / 2;
    const g = scene.add.graphics();
    slabAt(g, sx, -3, slabW, Math.min(h - 10, 168));
    const parts: Part[] = [g, ...rowOf(scene, v.message, 'sign', sx - countW / 2, -3, side)];
    if (count) parts.push(count.setPosition(sx + (n * side) / 2 - 2, -3));
    return scene.add.container(0, 0, [...parts, boatAt(scene, bx, 20)]);
  },
  'egipto-word-picture': (scene, v, w, h) => scene.add.container(0, 0, [scene.add.image(0, 0, `egipto-${v.of}`).setDisplaySize(Math.min(w, h), Math.min(w, h))]),
};

/** Ancho de las piedras más anchas de una respuesta: una cesta y tres sueltas. */
const STONES_W = 104;
/** Y sin cestas: las sueltas se ven más grandes. */
const LOOSE_W = 84;
/** Lado de las respuestas de «El mensaje en orden»: la losa pone sus signos a la misma distancia. */
const ORDER_CELL = 160;
/** Lo que sube el signo de una casilla por encima de ella. */
const SLOT_UP = 138;

/** Un signo en el pictograma. */
const icon = (scene: Phaser.Scene, sign: Sign, as: 'sign' | 'thing', size: number, k: number, x = 0, y = 0): Part => signImage(scene, sign, as, x * size, y * size, size * k);

export const QUIZ_LOOKS: QuizLooks<(typeof QUIZ_KINDS)[number]> = {
  'sign-pairs': {
    area: { prompt: { top: 150, bottom: 400 }, options: { top: 440, bottom: 700 }, cell: [180, 180] },
    pictogram: (scene, size) => [icon(scene, 'pez', 'sign', size, 0.42, -0.2), icon(scene, 'pez', 'sign', size, 0.42, 0.2)],
  },
  'sign-legend': {
    area: { prompt: { top: 138, bottom: 460 }, options: { top: 480, bottom: 700 }, cell: [230, 170] },
    pictogram: (scene, size) => [icon(scene, 'pan', 'sign', size, 0.42, -0.2), icon(scene, 'pan', 'thing', size, 0.42, 0.2)],
  },
  'egypt-count': {
    area: { prompt: { top: 150, bottom: 400 }, options: { top: 440, bottom: 700 }, cell: [200, 180] },
    pictogram: (scene, size) => numeralImages(scene, 12, size * 0.46),
    view: egyptCountView,
  },
  'sign-order': {
    area: { prompt: { top: 165, bottom: 455 }, options: { top: 470, bottom: 700 }, cell: [ORDER_CELL, 160] },
    pictogram: (scene, size) => {
      const g = scene.add.graphics();
      paintArrow(g, -size * 0.28, size * 0.3, size * 0.24, size * 0.08, OCHRE);
      return [g, icon(scene, 'sol', 'sign', size, 0.36, -0.17, -0.06), icon(scene, 'ave', 'sign', size, 0.36, 0.17, -0.06)];
    },
  },
  'missing-sign': {
    area: { prompt: { top: 220, bottom: 450 }, options: { top: 470, bottom: 700 }, cell: [180, 170], rowSize: 136 },
    pictogram: (scene, size) => {
      const g = scene.add.graphics();
      const s = size * 0.34;
      g.fillStyle(CREAM).fillRoundedRect(size * 0.03, -s / 2, s, s, s * 0.2);
      g.lineStyle(size * 0.04, OCHRE).strokeRoundedRect(size * 0.03, -s / 2, s, s, s * 0.2);
      return [g, icon(scene, 'sol', 'sign', size, 0.4, -0.2)];
    },
  },
  'boat-load': {
    area: { prompt: { top: 140, bottom: 410 }, options: { top: 440, bottom: 700 }, cell: [210, 190] },
    pictogram: (scene, size) => [icon(scene, 'pan', 'thing', size, 0.36, 0, -0.14), scene.add.image(0, size * 0.12, 'egipto-barca').setDisplaySize(size * 0.76, size * 0.285)],
    view: boatLoadView,
  },
};
