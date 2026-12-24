/**
 * Dibujo de las cuentas y de las palabras de la bandera, el mismo en todos los mundos. Centrados en (0, 0) y
 * ajustados a w×h, valen como modelo, como respuesta y dentro de la vista propia de una prueba.
 */

import Phaser from 'phaser';
import { COLORS } from '../../config';
import { resultOf, type OperationVisual } from '../../../learning/quiz/sums';
import type { Operator, Visual } from '../../../learning/quiz/types';
import type { WordVisual } from '../../../learning/quiz/words';
import { drawObject, drawShape } from '../quiz-art';
import { digits } from '../round-button';
import { drawExtraVisual } from './art';

type C = Phaser.GameObjects.Container;

/** Una cosa de las que se cuentan: su centro y su tamaño, para iluminarla con la pista. */
export interface Counted {
  x: number;
  y: number;
  size: number;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const SIGN: Readonly<Record<Operator, string>> = { add: '+', sub: '−', mul: '×', div: '÷' };
const HOLE_CSS = '#FF6B5E';
const PLATE = 0xfff1d0;
const PLATE_EDGE = 0xe8c98a;

/** El dibujo de una cosa o de una palabra. */
function drawThing(scene: Phaser.Scene, v: Visual, size: number): C {
  if (v.type === 'object') return scene.add.container(0, 0, [drawObject(scene, v.object, size)]);
  if (v.type === 'shape') return drawShape(scene, v.shape, v.color, size * 0.85, v.angle);
  return drawExtraVisual(scene, v, size, size) ?? scene.add.container();
}

/** Lo que ocupa una cosa de su casilla. */
const FILL = 0.86;

/** Casillas de `n` cosas en una caja: hasta 5 en fila, y más en filas de 5 o de 10, lo que deje las cosas más grandes (hasta `max`). */
function gridIn(n: number, box: Box, columns: readonly number[] = n <= 5 ? [n, Math.ceil(n / 2)] : [5, 10], max = 96): Counted[] {
  let cols = 1;
  let cell = 0;
  for (const c of columns) {
    const size = Math.min(box.w / c, box.h / Math.ceil(n / c));
    if (size > cell) [cols, cell] = [c, size];
  }
  cell = Math.min(cell, max);
  const rows = Math.ceil(n / cols);
  return Array.from({ length: n }, (_, i) => ({
    x: box.x + ((i % cols) - (Math.min(cols, n) - 1) / 2) * cell,
    y: box.y + (Math.floor(i / cols) - (rows - 1) / 2) * cell,
    size: cell * FILL,
  }));
}

/** Reparte una caja en `n` platos iguales, con las filas que los dejen más grandes. */
function platesIn(n: number, box: Box): Box[] {
  let best = { cols: n, side: 0 };
  for (let cols = 1; cols <= n; cols++) {
    // Se prefieren platos apaisados: hasta 1,6 veces más anchos que altos.
    const side = Math.min(box.w / cols / 1.3, box.h / Math.ceil(n / cols));
    if (side > best.side) best = { cols, side };
  }
  const { cols } = best;
  const rows = Math.ceil(n / cols);
  const w = Math.min(box.w / cols, 360);
  const h = Math.min(box.h / rows, 190);
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, n - row * cols);
    return { x: box.x + ((i % cols) - (inRow - 1) / 2) * w, y: box.y + (row - (rows - 1) / 2) * h, w: w * 0.9, h: h * 0.88 };
  });
}

/** Hueco del resultado: una casilla con «?». */
function drawHole(scene: Phaser.Scene, x: number, y: number, size: number): Phaser.GameObjects.GameObject[] {
  const g = scene.add.graphics();
  const r = size * 0.22;
  g.fillStyle(COLORS.white).fillRoundedRect(x - size / 2, y - size / 2, size, size, r);
  g.lineStyle(Math.max(3, size * 0.06), COLORS.coral).strokeRoundedRect(x - size / 2, y - size / 2, size, size, r);
  return [g, digits(scene, x, y, '?', size * 0.7, HOLE_CSS)];
}

/** Las cajas poco anchas (las respuestas) llevan la cuenta sin «= ?», para que las cifras se vean grandes. */
const isCompact = (w: number, h: number): boolean => w < h * 2;

/** Lado de la casilla de cada cifra y signo. */
const figureSize = (w: number, h: number, compact: boolean): number => Math.min(h * 0.92, w / (compact ? 3.3 : 5.4), 130);

/** La cuenta en cifras. `xs` son los centros de las dos cantidades y del signo si van bajo sus cosas. */
function drawFigures(scene: Phaser.Scene, v: OperationVisual, box: Box, compact: boolean, xs?: { a: number; sign: number; b: number }): Phaser.GameObjects.GameObject[] {
  const s = figureSize(box.w, box.h, compact);
  const mid = compact ? box.x : box.x - s * 1.05;
  const at = xs ?? { a: mid - s * 1.05, sign: mid, b: mid + s * 1.05 };
  const eq = xs ? box.x + box.w / 2 - s * 1.75 : box.x + s * 1.05;
  const result = compact ? [] : [digits(scene, eq, box.y, '=', s * 0.8), ...drawHole(scene, eq + s * 1.05, box.y, s * 0.86)];
  return [
    digits(scene, at.a, box.y, String(v.a), s * 0.8),
    digits(scene, at.sign, box.y, SIGN[v.op], s * 0.8),
    digits(scene, at.b, box.y, String(v.b), s * 0.8),
    ...result,
  ];
}

/**
 * La cuenta con el hueco de su resultado. `counted` recibe las cosas que hay que contar para acertarla: las
 * dos cantidades al sumar, las que quedan al restar, todas al agrupar y las de un plato al repartir.
 */
export function drawOperation(scene: Phaser.Scene, v: OperationVisual, w: number, h: number, counted: Counted[] = []): C {
  const c = scene.add.container(0, 0);
  const signs = v.show !== 'things';
  const compact = isCompact(w, h);
  if (v.show === 'signs' && !v.help) return c.add(drawFigures(scene, v, { x: 0, y: 0, w, h }, compact));

  const put = (spots: readonly Counted[]): void => {
    for (const p of spots) c.add(drawThing(scene, v.thing, p.size).setPosition(p.x, p.y));
  };
  const figuresH = signs ? h * 0.36 : 0;
  const top: Box = { x: 0, y: -figuresH / 2, w, h: h - figuresH };
  const figures: Box = { x: 0, y: h / 2 - figuresH / 2, w, h: figuresH };
  const plates = (n: number, box: Box): Box[] => {
    const boxes = platesIn(n, box);
    const g = scene.add.graphics();
    for (const b of boxes) {
      const r = Math.min(22, b.h * 0.25);
      g.fillStyle(PLATE).fillRoundedRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, r);
      g.lineStyle(3, PLATE_EDGE).strokeRoundedRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, r);
    }
    c.add(g);
    return boxes;
  };
  const inside = (b: Box): Box => ({ ...b, w: b.w * 0.88, h: b.h * 0.86 });

  switch (v.op) {
    case 'add': {
      // Cada grupo encima de su cifra; a la derecha, el sitio del resultado.
      const s = figureSize(w, figures.h, compact);
      const free = compact ? w : w - s * 2.4;
      const gap = s * 0.8;
      const each = (free - gap) / 2;
      const left = -w / 2;
      const boxAt = (x: number): Box => ({ x, y: top.y, w: each, h: top.h * 0.94 });
      // Las cosas de los dos grupos, del mismo tamaño: el del grupo más grande.
      const cell = gridIn(Math.max(v.a, v.b), inside(boxAt(0)))[0]!.size / FILL;
      const xs = { a: left + each / 2, sign: left + each + gap / 2, b: left + each * 1.5 + gap };
      for (const [n, x] of [[v.a, xs.a], [v.b, xs.b]] as const) {
        if (n === 0) continue;
        const box = boxAt(x);
        const g = scene.add.graphics();
        g.fillStyle(PLATE).fillRoundedRect(x - each / 2, box.y - box.h / 2, each, box.h, Math.min(22, box.h * 0.2));
        c.add(g);
        const spots = gridIn(n, inside(box), undefined, cell);
        put(spots);
        counted.push(...spots);
      }
      c.add(drawFigures(scene, v, figures, compact, xs));
      return c;
    }
    case 'sub': {
      // Todas las cosas, y tachadas las que se van.
      const spots = gridIn(v.a, { ...top, w: w * 0.96, h: top.h * 0.94 });
      const stay = spots.slice(0, v.a - v.b);
      const gone = spots.slice(v.a - v.b);
      put(stay);
      for (const p of gone) {
        const k = p.size * 0.42;
        const g = scene.add.graphics({ x: p.x, y: p.y });
        g.lineStyle(Math.max(4, p.size * 0.1), COLORS.coral).lineBetween(-k, k, k, -k);
        c.add([drawThing(scene, v.thing, p.size).setPosition(p.x, p.y).setAlpha(0.35), g]);
      }
      counted.push(...stay);
      c.add(drawFigures(scene, v, figures, compact));
      return c;
    }
    case 'mul': {
      // `a` platos con `b` cosas en cada uno.
      const hole = signs ? 0 : Math.min(110, w * 0.2);
      const area = { ...top, x: -hole * 0.6, w: w - hole * 1.2 };
      for (const b of plates(v.a, area)) {
        const spots = gridIn(v.b, inside(b));
        put(spots);
        counted.push(...spots);
      }
      if (signs) c.add(drawFigures(scene, v, figures, compact));
      else c.add(drawHole(scene, w / 2 - hole / 2, top.y, hole * 0.86));
      return c;
    }
    case 'div': {
      if (v.help) {
        // Ya repartidas: las mismas en cada plato.
        const each = resultOf(v);
        plates(v.b, top).forEach((b, i) => {
          const spots = gridIn(each, inside(b));
          put(spots);
          if (i === 0) counted.push(...spots);
        });
      } else {
        // Las cosas arriba y los platos vacíos debajo.
        put(gridIn(v.a, { ...top, y: top.y - top.h * 0.28, h: top.h * 0.42 }, [5, 10, v.a]));
        for (const b of plates(v.b, { ...top, y: top.y + top.h * 0.24, h: top.h * 0.5 })) {
          c.add(drawHole(scene, b.x, b.y, Math.min(b.w, b.h) * 0.7));
        }
      }
      if (signs) c.add(drawFigures(scene, v, figures, compact));
      return c;
    }
  }
}

/** Los renglones de Baloo 2 vienen muy separados: se juntan esta parte de la letra, sin que se toquen. */
const TIGHTEN = 0.3;

/** Reparte las palabras en `rows` renglones lo más parejos posible. */
function wrap(text: string, rows: number): string[] {
  const words = text.split(' ');
  const target = text.length / rows;
  const out: string[] = [];
  let line = '';
  for (const word of words) {
    const joined = line === '' ? word : `${line} ${word}`;
    if (line !== '' && out.length < rows - 1 && joined.length > target + word.length / 2) {
      out.push(line);
      line = word;
    } else {
      line = joined;
    }
  }
  return [...out, line];
}

/** Texto en los renglones que lo dejen más grande dentro de w×h, hasta `max` (para que las respuestas salgan parejas). */
function drawText(scene: Phaser.Scene, text: string, w: number, h: number, max: number): Phaser.GameObjects.Text {
  const BASE = 100;
  const t = digits(scene, 0, 0, text, BASE).setAlign('center').setLineSpacing(-BASE * TIGHTEN);
  let best = { text, size: 0 };
  for (let rows = 1; rows <= Math.min(3, text.split(' ').length); rows++) {
    const lines = wrap(text, rows).join('\n');
    t.setText(lines);
    const size = Math.min(max, BASE * Math.min(w / t.width, h / t.height));
    if (size > best.size) best = { text: lines, size };
  }
  // Se vuelve a pintar a su tamaño (escalar el texto lo dejaría borroso).
  return t.setText(best.text).setFontSize(Math.floor(best.size)).setLineSpacing(-best.size * TIGHTEN);
}

/** Una palabra o una frase, con su dibujo al lado (o encima, en una caja alta) si está a la vista. */
export function drawWord(scene: Phaser.Scene, v: WordVisual, w: number, h: number, counted: Counted[] = []): C {
  const max = Math.min(100, h * 0.42);
  if (!v.show) return scene.add.container(0, 0, [drawText(scene, v.text, w * 0.94, h * 0.9, max)]);
  const beside = w > h * 1.4;
  const gap = Math.min(32, w * 0.05);
  const size = beside ? Math.min(h * 0.9, w * 0.34) : h * 0.58;
  const text = beside ? drawText(scene, v.text, w - size - gap, h * 0.9, max) : drawText(scene, v.text, w * 0.94, h * 0.36, max);
  const spot: Counted = beside ? { x: -(text.width + gap) / 2, y: 0, size } : { x: 0, y: -h * 0.2, size };
  text.setPosition(beside ? (size + gap) / 2 : 0, beside ? 0 : h * 0.3);
  counted.push(spot);
  return scene.add.container(0, 0, [drawThing(scene, v.picture, size).setPosition(spot.x, spot.y), text]);
}
