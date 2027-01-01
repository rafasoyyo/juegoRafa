/** Dibujos y zonas de las pruebas de la bandera de Roma. */

import type Phaser from 'phaser';
import { ROMAN_VALUE, type RomanSign } from '../../../learning/challenges/road-slabs';
import type { QUIZ_KINDS, Thing, Tile, Visual } from '../../../learning/quiz/worlds/mundo-6/kinds';
import { bakeShared } from '../../ui/bake';
import { digits } from '../../ui/round-button';
import type { QuizLooks, VisualDrawers } from '../view-entry';
import { crate, frame, frameColor, paintSlab, signImages, spots, STONE, STONE_LINE, STONE_SHADE, TERRACOTTA, TERRACOTTA_DARK, TERRACOTTA_LIGHT, WATER, WATER_DARK, WATER_LIGHT, WOOD, WOOD_DARK, WOOD_LIGHT, INK } from './art';
import { romanSumView, drawSum } from './quiz-sum-view';

type Part = Phaser.GameObjects.GameObject;
type Box = Phaser.GameObjects.Container;

/** Ancho de cada cosa respecto a su alto. */
const ASPECT: Readonly<Record<Thing, number>> = {
  soldado: 0.46, sandalia: 0.5, granada: 0.91, anfora: 0.61, cubo: 0.89, mano: 0.86, oca: 1.13, buey: 1.5, jabali: 1.53, perro: 1.54, barco: 1.36, casa: 1.33, pino: 0.91, templo: 1.38, columna: 0.24,
};

/** Una cosa que cabe en `w` × `h`, centrada en (x, y). */
export function thingAt(scene: Phaser.Scene, thing: Thing, x: number, y: number, w: number, h: number): Phaser.GameObjects.Image {
  const height = Math.min(h, w / ASPECT[thing]);
  return scene.add.image(x, y, `roma-${thing}`).setDisplaySize(height * ASPECT[thing], height);
}

/** Casilla de una cosa de `h` px de alto en un grupo. */
const cellW = (thing: Thing, h: number): number => Math.max(h * ASPECT[thing], h * 0.42) + h * 0.1;

/** El modelo lleva detrás una losa; las respuestas, no: ya tienen su botón. */
const isPrompt = (h: number): boolean => h > 200;
/** Lo que puede ocupar un modelo: más ancho que el hueco común, que es para dibujos cuadrados. */
const PROMPT_W = 1.7;

/** Ajusta a `w` × `h` un dibujo de `nw` × `nh` centrado en (0, 0), con su losa si es el modelo. `max`: lo más que se agranda. */
function fit(scene: Phaser.Scene, parts: Part[], nw: number, nh: number, w: number, h: number, max = 2.4): Box {
  const slab = isPrompt(h);
  const pad = slab ? 30 : 0;
  const k = Math.min(max, ((slab ? w * PROMPT_W : w) - pad * 2) / nw, (h - pad * 2) / nh);
  const inner = scene.add.container(0, 0, parts).setScale(k);
  if (!slab) return scene.add.container(0, 0, [inner]);
  const sw = Math.max(170, nw * k + pad * 2);
  const sh = Math.max(150, nh * k + pad * 2);
  const g = bakeShared(scene, `roma-losa-${Math.round(sw)}-${Math.round(sh)}`, { x: -sw / 2, y: -sh / 2, width: sw, height: sh + 8 }, (p) => paintSlab(p, -sw / 2, -sh / 2, sw, sh));
  return scene.add.container(0, 0, [g, inner]);
}

interface Block {
  w: number;
  h: number;
  /** Lo dibuja centrado en (x, y). */
  put: (x: number, y: number) => Part[];
}

/** Bloques iguales en las filas que los dejen más grandes y, a su derecha, `side`. */
function arrange(scene: Phaser.Scene, blocks: readonly Block[], side: Block | null, w: number, h: number, gap = 16): Box {
  const first = blocks[0];
  const room = { w: isPrompt(h) ? w * PROMPT_W - 60 : w, h: isPrompt(h) ? h - 60 : h };
  const sideW = side ? side.w + (first ? gap * 1.6 : 0) : 0;
  let best = { cols: 1, k: 0, nw: sideW, nh: side?.h ?? 1 };
  if (first) {
    for (let cols = 1; cols <= blocks.length; cols++) {
      const rows = Math.ceil(blocks.length / cols);
      const nw = cols * (first.w + gap) - gap + sideW;
      const nh = Math.max(rows * (first.h + gap) - gap, side?.h ?? 0);
      const k = Math.min(room.w / nw, room.h / nh);
      if (k > best.k + 0.001) best = { cols, k, nw, nh };
    }
  }
  const { cols, nw, nh } = best;
  const rows = Math.ceil(blocks.length / cols);
  const parts = blocks.flatMap((b, i) => b.put(-nw / 2 + b.w / 2 + (i % cols) * (b.w + gap), (Math.floor(i / cols) - (rows - 1) / 2) * (b.h + gap)));
  return fit(scene, side ? [...parts, ...side.put(nw / 2 - side.w / 2, 0)] : parts, nw, nh, w, h);
}

/** Un grupo de `size` cosas de `h` px de alto dentro de su marco. */
function grouped(scene: Phaser.Scene, thing: Thing, size: number, h: number): Block {
  const { at, cols, rows } = spots(size);
  const cw = cellW(thing, h);
  const ch = h * 1.08;
  const width = cols * cw + h * 0.4;
  const height = rows * ch + h * 0.3;
  return {
    w: width,
    h: height,
    put: (x, y) => [frame(scene, width, height, size).setPosition(x, y), ...at.map((p) => thingAt(scene, thing, x + p.x * cw, y + p.y * ch, cw, h))],
  };
}

/** `n` cosas sin marco, en filas de `perRow` como mucho; la última fila empieza donde las demás. */
function loose(scene: Phaser.Scene, thing: Thing, n: number, h: number, perRow = n <= 3 ? n : n <= 4 ? 2 : 3): Block {
  const cols = Math.min(n, perRow);
  const rows = Math.ceil(n / cols);
  const cw = cellW(thing, h);
  const ch = h * 1.12;
  return {
    w: cols * cw,
    h: rows * ch,
    put: (x, y) => Array.from({ length: n }, (_, i) => thingAt(scene, thing, x + ((i % cols) - (cols - 1) / 2) * cw, y + (Math.floor(i / cols) - (rows - 1) / 2) * ch, cw, h)),
  };
}

const TILE: Readonly<Record<Tile, number>> = { azul: 0x2f6d86, rojo: TERRACOTTA, ocre: 0xe3b85c };

/** Caja abierta con sus cosas; vacía si `n` es 0. */
function box(scene: Phaser.Scene, thing: Thing, n: number): Block {
  const w = 104;
  const h = 92;
  return {
    w: w + 16,
    h: h + 16,
    put: (x, y) => {
      const c = crate(scene, w, h, WOOD).setPosition(x, y);
      if (n === 0) return [c];
      const cols = n <= 2 ? n : n === 4 ? 2 : 3;
      const rows = Math.ceil(n / cols);
      const s = Math.min((h - 8) / rows, (w - 4) / cols / Math.max(0.55, ASPECT[thing]));
      const cw = s * Math.max(0.55, ASPECT[thing]);
      return [c, ...Array.from({ length: n }, (_, i) => thingAt(scene, thing, x + ((i % cols) - (cols - 1) / 2) * cw, y - 2 + (Math.floor(i / cols) - (rows - 1) / 2) * s, cw, s * 0.92))];
    },
  };
}

const JAR = { w: 124, h: 168 };

/** Jarra de barro con una ventana que enseña el agua, hasta `level` de 4. */
function jarBlock(scene: Phaser.Scene, level: number): Block {
  const { w, h } = JAR;
  return {
    w,
    h,
    put: (x, y) => [
      bakeShared(scene, `roma-jarra-${level}`, { x: -w / 2, y: -h / 2, width: w, height: h }, (g) => {
        g.lineStyle(11, TERRACOTTA_DARK).strokeEllipse(-34, -40, 42, 62).strokeEllipse(34, -40, 42, 62);
        g.fillStyle(TERRACOTTA_DARK).fillRoundedRect(-28, 66, 56, 17, 6);
        g.fillStyle(TERRACOTTA_LIGHT).fillEllipse(0, 12, 112, 132);
        g.fillStyle(TERRACOTTA).fillRect(-24, -72, 48, 30);
        g.fillStyle(TERRACOTTA_LIGHT).fillRoundedRect(-34, -84, 68, 18, 8);
        const top = -38;
        const tall = 104;
        g.fillStyle(0xfdf3dc).fillRoundedRect(-27, top, 54, tall, 12);
        if (level > 0) {
          const water = ((tall - 8) * level) / 4;
          const y0 = top + tall - 4 - water;
          g.fillStyle(WATER).fillRoundedRect(-23, y0, 46, water, { tl: 3, tr: 3, bl: 9, br: 9 });
          g.fillStyle(WATER_LIGHT).fillRect(-23, y0, 46, 6);
        }
        g.fillStyle(STONE_SHADE);
        for (let k = 1; k < 4; k++) g.fillRect(-27, top + tall - 4 - ((tall - 8) * k) / 4, 12, 3);
      }).setPosition(x, y),
    ],
  };
}

const ARCH = { w: 124, course: 19, top: 62, most: 6 };

/** Arco sobre sus hiladas; todos al mismo tamaño y apoyados en el mismo suelo. */
function archBlock(scene: Phaser.Scene, courses: number, stones: 2 | 5, label: boolean): Block {
  const { w, course, top, most } = ARCH;
  const wall = most * course + top;
  const h = wall + (label ? 58 : 0);
  return {
    w,
    h,
    put: (x, y) => {
      const ground = -h / 2 + wall;
      const arch = bakeShared(scene, `roma-arco-${stones}-${courses}-${label}`, { x: -w / 2, y: -h / 2, width: w, height: wall + 2 }, (g) => {
        const leg = 34;
        const spring = ground - courses * course;
        const r = w / 2 - leg / 2 - 2;
        g.lineStyle(leg - 4, STONE).beginPath().arc(0, spring, r, Math.PI, 0).strokePath();
        g.fillStyle(STONE_SHADE);
        for (const a of [0.25, 0.5, 0.75]) g.fillCircle(-Math.cos(a * Math.PI) * r, spring - Math.sin(a * Math.PI) * r, 4);
        const width = stones === 2 ? leg : (w - 4) / 5;
        const xs = stones === 2 ? [-w / 2 + 2, w / 2 - 2 - leg] : [0, 1, 2, 3, 4].map((i) => -w / 2 + 2 + i * width);
        for (let k = 0; k < courses; k++) {
          const py = ground - (k + 1) * course;
          for (const px of xs) {
            g.fillStyle(0x9c8560).fillRoundedRect(px, py, width, course, 3);
            g.fillStyle(k % 2 ? 0xe9d8b4 : 0xd2b98b).fillRoundedRect(px + 1.5, py + 1.5, width - 3, course - 3, 3);
          }
        }
      }).setPosition(x, y);
      return label ? [arch, digits(scene, x, y + h / 2 - 25, String(courses * stones), 62)] : [arch];
    },
  };
}

/** Cesta de mimbre con fruta. */
function basket(scene: Phaser.Scene, each: number): Block {
  const w = 120;
  const h = 120;
  return {
    w,
    h,
    put: (x, y) => [
      ...Array.from({ length: each }, (_, i) => thingAt(scene, 'granada', x + (i - (each - 1) / 2) * 31, y - 28, 42, 42)),
      bakeShared(scene, 'roma-cesta', { x: -w / 2, y: -h / 2, width: w, height: h }, (g) => {
        g.fillStyle(WOOD_LIGHT).fillPoints([{ x: -52, y: -14 }, { x: 52, y: -14 }, { x: 38, y: 54 }, { x: -38, y: 54 }] as Phaser.Math.Vector2[], true);
        g.fillStyle(WOOD).fillRect(-47, 6, 94, 6).fillRect(-43, 26, 86, 6);
        g.fillStyle(WOOD_DARK).fillRoundedRect(-58, -18, 116, 15, 7);
      }).setPosition(x, y),
    ],
  };
}

/** Flecha hacia la derecha, centrada en (x, y). */
function arrow(scene: Phaser.Scene, x: number, y: number): Part {
  return bakeShared(scene, 'roma-flecha', { x: -28, y: -22, width: 56, height: 44 }, (g) => g.fillStyle(0xd9a441).fillRoundedRect(-28, -7, 34, 14, 6).fillTriangle(0, -22, 28, 0, 0, 22)).setPosition(x, y);
}

/** Un signo con la cantidad que vale debajo, en el marco de su grupo. */
export function signBlock(scene: Phaser.Scene, sign: RomanSign): Block {
  const value = ROMAN_VALUE[sign];
  const w = value === 1 ? 46 : 104;
  const h = 150;
  const { at, cols } = spots(value);
  const s = value === 5 ? 24 : (w - 14) / cols;
  return {
    w,
    h,
    put: (x, y) => [
      ...signImages(scene, [sign], 84).map((i) => i.setPosition(x + i.x, y - 32)),
      bakeShared(scene, `roma-puntos-${value}`, { x: -w / 2, y: -28, width: w, height: 56 }, (g) => {
        if (value > 1) {
          g.fillStyle(frameColor(value)).fillRoundedRect(-w / 2, -28, w, 56, 10);
          g.fillStyle(0xfff5e0).fillRoundedRect(-w / 2 + 4, -24, w - 8, 48, 7);
        }
        g.fillStyle(INK);
        for (const p of at) g.fillCircle(p.x * s, p.y * (value === 5 ? 24 : 21), value === 1 ? 9 : 7);
      }).setPosition(x, y + 46),
    ],
  };
}

/** Bloques uno al lado de otro, cada uno con su ancho. */
function inRow(scene: Phaser.Scene, blocks: readonly Block[], gap: number, w: number, h: number): Box {
  const nw = blocks.reduce((sum, b) => sum + b.w + gap, -gap);
  let x = -nw / 2;
  const parts = blocks.flatMap((b) => {
    x += b.w + gap;
    return b.put(x - gap - b.w / 2, 0);
  });
  return fit(scene, parts, nw, Math.max(...blocks.map((b) => b.h)), w, h);
}

const divider: Block = { w: 4, h: 150, put: () => [] };

export const QUIZ_VISUALS: VisualDrawers<Visual> = {
  'roma-things': (scene, v, w, h) => arrange(scene, [], loose(scene, v.thing, v.n, 100), w, h),
  'roma-parade': (scene, v, w, h) => inRow(scene, v.things.map((t): Block => ({ w: 90 * Math.max(0.9, ASPECT[t]), h: 90, put: (x, y) => [thingAt(scene, t, x, y, 90 * ASPECT[t], 90)] })), 16, w, h),
  'roma-ranks': (scene, v, w, h) => {
    const most = Math.max(...v.rows);
    const sh = 100;
    const cw = 56;
    const ch = 112;
    const nw = most * cw;
    const nh = v.rows.length * ch;
    const parts = v.rows.flatMap((n, r) => {
      const y = (r - (v.rows.length - 1) / 2) * ch;
      return Array.from({ length: v.gaps ? most : n }, (_, i): Part => {
        const x = -nw / 2 + (i + 0.5) * cw;
        if (i < n) return thingAt(scene, 'soldado', x, y, cw, sh);
        return bakeShared(scene, 'roma-falta', { x: -24, y: -48, width: 48, height: 96 }, (g) => g.lineStyle(4, TERRACOTTA, 0.75).strokeRoundedRect(-20, -44, 40, 88, 12).fillStyle(TERRACOTTA, 0.1).fillRoundedRect(-20, -44, 40, 88, 12)).setPosition(x, y);
      });
    });
    return fit(scene, parts, nw, nh, w, h, 1.6);
  },
  'roma-groups': (scene, v, w, h) => arrange(scene, Array.from({ length: v.groups }, () => grouped(scene, v.thing, v.size, 60)), v.loose ? loose(scene, v.thing, v.loose, 60) : null, w, h),
  'roma-hands': (scene, v, w, h) => {
    const side = 96;
    const hand: Block = { w: side, h: 116, put: (x, y) => [frame(scene, side, 116, 5).setPosition(x, y), thingAt(scene, 'mano', x, y, 80, 92)] };
    return arrange(scene, Array.from({ length: v.hands }, () => hand), v.loose ? loose(scene, 'granada', v.loose, 46, 1) : null, w, h);
  },
  'roma-crates': (scene, v, w, h) => arrange(scene, v.counts.map((n) => box(scene, v.thing, n)), null, w, h),
  'roma-deal': (scene, v, w, h) => inRow(scene, [loose(scene, v.thing, v.total, 56, v.total === 12 ? 4 : 3), { w: 56, h: 44, put: (x, y) => [arrow(scene, x, y)] }, ...Array.from({ length: v.boxes }, () => box(scene, v.thing, 0))], 14, w, h),
  'roma-baskets': (scene, v, w, h) => arrange(scene, Array.from({ length: v.n }, () => basket(scene, v.each)), null, w, h),
  'roma-ring': (scene, v, w, h) => {
    const th = 80;
    const cw = cellW(v.thing, th) + 6;
    const ch = th * 1.35;
    const cols = Math.min(v.n, v.size * Math.floor(10 / v.size));
    const rows = Math.ceil(v.n / cols);
    const at = (i: number): [number, number] => [((i % cols) - (cols - 1) / 2) * cw, (Math.floor(i / cols) - (rows - 1) / 2) * ch];
    const ring = frame(scene, v.size * cw + 4, th * 1.24, v.size).setPosition((at(0)[0] + at(v.size - 1)[0]) / 2, at(0)[1]);
    return fit(scene, [ring, ...Array.from({ length: v.n }, (_, i) => thingAt(scene, v.thing, ...at(i), cw - 6, th))], cols * cw + 8, rows * ch, w, h);
  },
  'roma-arch': (scene, v, w, h) => {
    const b = archBlock(scene, v.courses, v.stones, v.label ?? false);
    return fit(scene, b.put(0, 0), b.w, b.h, w, h);
  },
  'roma-mosaic': (scene, v, w, h) => {
    const s = 46;
    const rows = v.rows.length;
    const cols = Math.max(...v.rows.map((r) => r.length));
    const nw = cols * s + 14;
    const nh = rows * s + 14;
    const image = bakeShared(scene, `roma-mosaico-${v.rows.map((r) => r.join('')).join('-')}`, { x: -nw / 2, y: -nh / 2, width: nw, height: nh }, (g) => {
      g.fillStyle(STONE_LINE).fillRoundedRect(-nw / 2, -nh / 2, nw, nh, 8);
      v.rows.forEach((row, r) => row.forEach((c, i) => g.fillStyle(TILE[c]).fillRoundedRect(-nw / 2 + 9 + i * s, -nh / 2 + 9 + r * s, s - 4, s - 4, 6)));
    });
    return fit(scene, [image], nw, nh, w, h, 1.5);
  },
  'roma-signs': (scene, v, w, h) => inRow(scene, v.signs.map((s) => signBlock(scene, s)), 16, w, h),
  'roma-jar': (scene, v, w, h) => arrange(scene, [jarBlock(scene, v.level)], null, w, h),
  'roma-jar-pair': (scene, v, w, h) => inRow(scene, [jarBlock(scene, v.level), { w: 60, h: 40, put: (x, y) => [digits(scene, x, y, '=', 70)] }, jarBlock(scene, 0)], 8, w, h),
  'roma-pour': (scene, v, w, h) => {
    const rule: Block[] = [loose(scene, 'cubo', v.per, 62, v.per <= 2 ? 1 : 2), { w: 56, h: 44, put: (x, y) => [arrow(scene, x, y)] }, jarBlock(scene, 4)];
    const line: Block = { ...divider, put: (x, y) => [bakeShared(scene, 'roma-raya', { x: -2, y: -75, width: 4, height: 150 }, (g) => g.fillStyle(WATER_DARK, 0.35).fillRect(-2, -75, 4, 150)).setPosition(x, y)] };
    const ask = v.buckets ? [loose(scene, 'cubo', v.buckets, 62, 4)] : Array.from({ length: v.jars ?? 0 }, () => jarBlock(scene, 0));
    return inRow(scene, [...rule, line, ...ask], 14, w, h);
  },
  'roma-sum': (scene, v, w, h) => fit(scene, [drawSum(scene, v, v.look !== 'signs').container], 560, 200, w, h, 1),
};

const pic = (scene: Phaser.Scene, thing: Thing, size: number, x: number, y: number, k: number): Part => thingAt(scene, thing, x * size, y * size, k * size, k * size);
/** Zonas de un modelo apaisado y tres respuestas cuadradas. */
const AREA = { prompt: { top: 140, bottom: 410 }, options: { top: 440, bottom: 700 }, cell: [200, 184] } as const;
const area = (cell: readonly [number, number] = AREA.cell): { prompt: { top: number; bottom: number }; options: { top: number; bottom: number }; cell: [number, number] } => ({ prompt: AREA.prompt, options: AREA.options, cell: [cell[0], cell[1]] });

export const QUIZ_LOOKS: QuizLooks<(typeof QUIZ_KINDS)[number]> = {
  'equal-rows': { area: area([220, 180]), pictogram: (scene, size) => [-0.2, 0, 0.2].map((x) => pic(scene, 'soldado', size, x, 0, 0.5)) },
  'count-pairs': { area: area(), pictogram: (scene, size) => [pic(scene, 'sandalia', size, -0.15, 0, 0.5), pic(scene, 'sandalia', size, 0.15, 0, 0.5)], view: romanSumView },
  fives: { area: area([220, 184]), pictogram: (scene, size) => [pic(scene, 'mano', size, 0, 0, 0.6)], view: romanSumView },
  'same-boxes': { area: area([230, 180]), pictogram: (scene, size) => [-0.19, 0.19].map((x) => scene.add.container(x * size, 0, box(scene, 'granada', 2).put(0, 0)).setScale((size * 0.34) / 120)) },
  'tens-ones': {
    area: area(),
    pictogram: (scene, size) => [frame(scene, 60, 60, 5).setPosition(-size * 0.1, 0).setDisplaySize(size * 0.5, size * 0.5), pic(scene, 'granada', size, -0.1, 0, 0.32), pic(scene, 'granada', size, 0.28, 0, 0.24)],
  },
  'how-many-groups': { area: area(), pictogram: (scene, size) => [scene.add.container(0, 0, basket(scene, 3).put(0, 0)).setScale((size * 0.6) / 120)] },
  'arch-pattern': {
    area: { prompt: { top: 190, bottom: 430 }, options: { top: 460, bottom: 700 }, cell: [190, 190], rowSize: 168 },
    pictogram: (scene, size) => [scene.add.image(0, 0, 'roma-arcos').setDisplaySize(size * 0.72, size * 0.41)],
  },
  'mosaic-count': {
    area: area(),
    pictogram: (scene, size) => {
      const g = scene.add.graphics();
      const s = size * 0.2;
      (['azul', 'ocre', 'rojo', 'rojo', 'azul', 'ocre'] as const).forEach((c, i) => g.fillStyle(TILE[c]).fillRoundedRect(((i % 3) - 1.5) * s + 1, (Math.floor(i / 3) - 1) * s + 1, s - 2, s - 2, 3));
      return [g];
    },
  },
  leftover: { area: area([230, 180]), pictogram: (scene, size) => [pic(scene, 'oca', size, -0.2, -0.12, 0.3), pic(scene, 'oca', size, 0.14, -0.12, 0.3), pic(scene, 'jabali', size, 0, 0.2, 0.36)] },
  'roman-signs': { area: area([220, 184]), pictogram: (scene, size) => signImages(scene, ['I', 'V', 'X'], size * 0.34), view: romanSumView },
  'water-jars': { area: area([200, 190]), pictogram: (scene, size) => [scene.add.container(0, 0, jarBlock(scene, 2).put(0, 0)).setScale((size * 0.64) / JAR.h)] },
  'roman-review': { area: area(), pictogram: (scene, size) => [scene.add.image(0, 0, 'roma-fuente').setDisplaySize(size * 0.66, size * 0.53)] },
};
