/** Piezas comunes de los dibujos de las pruebas de los egipcios: losas, flechas, filas de signos y leyendas. */

import type Phaser from 'phaser';
import type { Sign } from '../../../learning/challenges/egypt-signs';
import type { Visual } from '../../../learning/quiz/types';
import { COLORS } from '../../config';
import { drawExtraVisual } from '../../ui/quiz/art';
import { digits } from '../../ui/round-button';
import { paintSlab, signImage, WOOD } from './art';

type G = Phaser.GameObjects.Graphics;

/** Losa centrada en (x, y). */
export function slabAt(g: G, x: number, y: number, w: number, h: number): void {
  paintSlab(g, x - w / 2, y - h / 2, w, h);
}

/** Flecha de `x0` a `x1`. */
export function paintArrow(g: G, x0: number, x1: number, y: number, thick: number, color: number): void {
  const head = thick * 2.2;
  g.fillStyle(color).fillRoundedRect(x0, y - thick / 2, x1 - x0 - head * 0.6, thick, thick / 2);
  g.fillTriangle(x1, y, x1 - head, y - head * 0.75, x1 - head, y + head * 0.75);
}

/** Signos o dibujos de `side` px en fila, centrados en (x, y). */
export function rowOf(scene: Phaser.Scene, signs: readonly Sign[], as: 'sign' | 'thing', x: number, y: number, side: number, step = side): Phaser.GameObjects.Image[] {
  return signs.map((s, i) => signImage(scene, s, as, x + (i - (signs.length - 1) / 2) * step, y, side));
}

/** Cualquier dibujo de las preguntas, centrado en (x, y) y dentro de w×h. */
export function drawAt(scene: Phaser.Scene, v: Visual, x: number, y: number, w: number, h: number): Phaser.GameObjects.Container {
  return (drawExtraVisual(scene, v, w, h) ?? scene.add.container()).setPosition(x, y);
}

/** Casilla vacía de `s` de lado; con `mark`, lleva un «?». */
export function paintHole(scene: Phaser.Scene, x: number, y: number, s: number, mark = true): Phaser.GameObjects.GameObject[] {
  const g = scene.add.graphics();
  g.fillStyle(COLORS.white, 0.92).fillRoundedRect(x - s / 2, y - s / 2, s, s, s * 0.18);
  g.lineStyle(5, COLORS.coral).strokeRoundedRect(x - s / 2, y - s / 2, s, s, s * 0.18);
  return mark ? [g, digits(scene, x, y, '?', s * 0.6, '#FF6B5E')] : [g];
}

export const LEGEND_W = 270;

/** Leyenda de `h` de alto como mucho, centrada en (0, 0): lo de la izquierda se cambia por lo de la derecha. */
export function drawLegend(scene: Phaser.Scene, rows: readonly { from: Visual; to: Visual }[], h: number): Phaser.GameObjects.Container {
  const n = rows.length;
  const row = Math.min(82, (h - 30) / n);
  const side = row * 0.94;
  const g = scene.add.graphics();
  slabAt(g, 0, -3, LEGEND_W, n * row + 30);
  const c = scene.add.container(0, 0, [g]);
  rows.forEach(({ from, to }, i) => {
    const y = (i - (n - 1) / 2) * row - 3;
    paintArrow(g, -22, 24, y, 8, WOOD);
    // Una sílaba necesita más ancho que un dibujo, y su letra ocupa menos de su alto.
    c.add([drawAt(scene, from, -76, y, side, side), to.type === 'word' ? drawAt(scene, to, 78, y, 84, side * 1.7) : drawAt(scene, to, 76, y, side, side)]);
  });
  return c;
}

export const signRows = (legend: readonly Sign[]): { from: Visual; to: Visual }[] =>
  legend.map((s) => ({ from: { type: 'egipto-signs', signs: [s], as: 'sign' }, to: { type: 'egipto-signs', signs: [s], as: 'thing' } }));
