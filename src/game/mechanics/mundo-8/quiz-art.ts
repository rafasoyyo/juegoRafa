/** Dibujos y zonas de las pruebas de la bandera de los caballeros. */

import Phaser from 'phaser';
import { partsOf, sum, WHOLE } from '../../../learning/challenges/fractions';
import type { Cloth, Fold, QUIZ_KINDS, Shape, Thing, Visual } from '../../../learning/quiz/worlds/mundo-8/kinds';
import { bakeShared } from '../../ui/bake';
import type { QuizLooks, VisualDrawers } from '../view-entry';
import * as art from './art';
import { orderView, roundSeatsView } from './quiz-views';
import { bakeTable } from './table-view';

type Part = Phaser.GameObjects.GameObject;
type Box = Phaser.GameObjects.Container;
type G = Phaser.GameObjects.Graphics;

/** Ancho de cada cosa respecto a su alto. */
const ASPECT: Readonly<Record<Thing, number>> = { manzana: 1, farol: 0.63, jarra: 0.98, yelmo: 0.87, anilla: 1 };
const CLOTH: Readonly<Record<Cloth, number>> = { rojo: 0xc8413a, azul: 0x2f6fb8, verde: 0x3f8f52, amarillo: 0xf0bd3a };
const PALE = 0xf3e6c8;
const HOLE = 0xe3d3ae;

/** Una cosa que cabe en `w` × `h`, centrada en (x, y). */
function thingAt(scene: Phaser.Scene, thing: Thing, x: number, y: number, w: number, h: number): Phaser.GameObjects.Image {
  const height = Math.min(h, w / ASPECT[thing]);
  if (thing === 'anilla') return ring(scene, art.GOLD, height).setPosition(x, y);
  return scene.add.image(x, y, `caballeros-${thing}`).setDisplaySize(height * ASPECT[thing], height);
}

/** Anilla vista de frente, de `d` px. */
const ring = (scene: Phaser.Scene, color: number, d: number): Phaser.GameObjects.Image => {
  const s = Math.round(d);
  return bakeShared(scene, `caballeros-anilla-${color}-${s}`, { x: -s / 2, y: -s / 2, width: s, height: s }, (g) => {
    g.lineStyle(s * 0.2, art.INK, 0.35).strokeCircle(0, 1, s * 0.37);
    g.lineStyle(s * 0.17, color).strokeCircle(0, 0, s * 0.37);
  });
};

/** El modelo lleva detrás un panel; las respuestas, no: ya tienen su botón. */
const isPrompt = (h: number): boolean => h > 200;
/** Lo que puede ocupar un modelo: más ancho que el hueco común, que es para dibujos cuadrados. */
const PROMPT_W = 1.7;

/** Ajusta a `w` × `h` un dibujo de `nw` × `nh` centrado en (0, 0), con su panel si es el modelo. `max`: lo más que se agranda. */
function fit(scene: Phaser.Scene, parts: Part[], nw: number, nh: number, w: number, h: number, max = 2.4): Box {
  const slab = isPrompt(h);
  const pad = slab ? 30 : 0;
  const k = Math.min(max, ((slab ? w * PROMPT_W : w) - pad * 2) / nw, (h - pad * 2) / nh);
  const inner = scene.add.container(0, 0, parts).setScale(k);
  if (!slab) return scene.add.container(0, 0, [inner]);
  const sw = Math.max(170, nw * k + pad * 2);
  const sh = Math.max(150, nh * k + pad * 2);
  const back = bakeShared(scene, `caballeros-panel-${Math.round(sw)}-${Math.round(sh)}`, { x: -sw / 2, y: -sh / 2, width: sw, height: sh + 8 }, (g) => art.paintPanel(g, -sw / 2, -sh / 2, sw, sh));
  return scene.add.container(0, 0, [back, inner]);
}

/** Dibujo fijo de `w` × `h` px centrado en (0, 0). */
const painted = (scene: Phaser.Scene, id: string, w: number, h: number, draw: (g: G) => void): Phaser.GameObjects.Image => bakeShared(scene, `caballeros-${id}`, { x: -w / 2, y: -h / 2, width: w, height: h }, draw);

/** `n` cosas en filas de cinco como mucho, centradas en (x, y), y lo que ocupan. */
function grid(scene: Phaser.Scene, thing: Thing, n: number, s: number, x = 0, y = 0, perRow = n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : 5): { parts: Part[]; w: number; h: number } {
  const rows = Math.ceil(n / perRow);
  const cw = s * 1.06;
  const ch = s * 1.1;
  const parts = Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, n - row * perRow);
    return thingAt(scene, thing, x + ((i % perRow) - (inRow - 1) / 2) * cw, y + (row - (rows - 1) / 2) * ch, s, s);
  });
  return { parts, w: Math.min(n, perRow) * cw, h: rows * ch };
}

const plate = (scene: Phaser.Scene, w: number): Phaser.GameObjects.Image =>
  painted(scene, `plato-${Math.round(w)}`, w, w * 0.42, (g) => {
    g.fillStyle(art.IRON).fillEllipse(0, 3, w * 0.98, w * 0.34);
    g.fillStyle(0xffffff).fillEllipse(0, 0, w * 0.96, w * 0.32);
    g.fillStyle(0xe6ebf2).fillEllipse(0, 0, w * 0.66, w * 0.2);
  });

/** Barras de pie sobre la misma línea, de `bar` px de ancho. */
const bars = (scene: Phaser.Scene, id: string, list: readonly (readonly [height: number, color: number])[], bar = 44): { image: Phaser.GameObjects.Image; w: number; h: number } => {
  const h = Math.max(...list.map(([n]) => n));
  const w = list.length * (bar + 14) - 14;
  return {
    w,
    h,
    image: painted(scene, id, w + 20, h + 12, (g) => {
      list.forEach(([n, color], k) => g.fillStyle(color).fillRoundedRect(-w / 2 + k * (bar + 14), h / 2 - n, bar, n, 7));
      g.fillStyle(art.WOOD_DARK).fillRoundedRect(-w / 2 - 8, h / 2, w + 16, 5, 2);
    }),
  };
};

type Pts = readonly (readonly [number, number])[];
const circle = (from: number, to: number, r = 50): Pts => Array.from({ length: 31 }, (_, k) => {
  const a = from + ((to - from) * k) / 30;
  return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r] as const;
});
const heart: Pts = Array.from({ length: 40 }, (_, k) => {
  const t = (k / 40) * Math.PI * 2;
  return [50 + 3 * 16 * Math.sin(t) ** 3, 44 - 3 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))] as const;
});
/** Cada tela en un cuadro de 100 × 100, todas a la misma escala: doblada se ve cuánto mengua. */
const SHAPES: Readonly<Record<Shape, Pts>> = {
  cuadrado: [[0, 0], [100, 0], [100, 100], [0, 100]],
  'cuadrado-pequeno': [[25, 25], [75, 25], [75, 75], [25, 75]],
  tira: [[25, 0], [75, 0], [75, 100], [25, 100]],
  triangulo: [[0, 0], [100, 0], [0, 100]],
  'triangulo-pequeno': [[25, 25], [75, 25], [25, 75]],
  apaisado: [[0, 25], [100, 25], [100, 75], [0, 75]],
  'apaisado-pequeno': [[25, 37.5], [75, 37.5], [75, 62.5], [25, 62.5]],
  redondo: circle(0, Math.PI * 2),
  'medio-redondo': circle(Math.PI / 2, Math.PI * 1.5).map(([x, y]) => [x + 25, y] as const),
  'cuarto-redondo': [[75, 75], ...circle(Math.PI, Math.PI * 1.5).map(([x, y]) => [x + 25, y + 25] as const)],
  pico: [[0, 0], [100, 0], [50, 100]],
  'medio-pico': [[25, 0], [75, 0], [75, 100]],
  gallardete: [[10, 0], [90, 0], [90, 100], [50, 70], [10, 100]],
  bota: [[22, 0], [58, 0], [58, 62], [94, 68], [94, 100], [22, 100]],
  banderin: [[8, 4], [96, 50], [8, 96]],
  torcido: [[0, 8], [66, 8], [100, 92], [34, 92]],
  corazon: heart,
  cruz: [[34, 0], [66, 0], [66, 34], [100, 34], [100, 66], [66, 66], [66, 100], [34, 100], [34, 66], [0, 66], [0, 34], [34, 34]],
};
const FOLDS: Readonly<Record<Fold, readonly (readonly [number, number, number, number])[]>> = {
  vertical: [[50, -10, 50, 110]],
  horizontal: [[-10, 50, 110, 50]],
  diagonal: [[108, -8, -8, 108]],
  cruz: [[50, -10, 50, 110], [-10, 50, 110, 50]],
};

/** Lado del dibujo de un redondo o de un cuadrado antes de ajustarlo. */
const NOMINAL = 200;
const R = 96;

export const QUIZ_VISUALS: VisualDrawers<Visual> = {
  'caballeros-round': (scene, v, w, h) => {
    const images = art.roundCut(scene, v.look, v.cut, R, v.from, v.apart ? 9 : 0);
    const gaps = new Set(v.gaps ?? []);
    let at = v.from;
    const parts = v.cut.flatMap((n, i): Part[] => {
      const angle = at * art.STEP_DEG;
      at += n;
      if (!gaps.has(i)) return [images[i]!];
      images[i]!.destroy();
      // En la muestra, la parte que se pide va en rojo; en lo demás, el hueco se ve vacío y con su borde.
      if (v.look === 'muestra') return [art.ghostSector(scene, n, R, art.RED_DARK).setAngle(angle), art.ghostSector(scene, n, R - 5, art.RED).setAngle(angle)];
      return [art.ghostSector(scene, n, R, art.RED).setAngle(angle), art.ghostSector(scene, n, R - 5, HOLE).setAngle(angle)];
    });
    return fit(scene, parts, NOMINAL, NOMINAL, w, h, 1.3);
  },
  'caballeros-pieces': (scene, v, w, h) => {
    if (!v.loose || v.sizes.length === 0) {
      // Cada trozo en su sitio del redondo, un poco separado: se ve cuánto ocupan y que son sueltos.
      const images = art.roundCut(scene, v.look, v.sizes, R - 8, v.from, v.sizes.length > 1 ? 7 : 0);
      // Un trozo suelto se centra, sin cambiar de tamaño.
      if (v.sizes.length === 1 && v.sizes[0]! < WHOLE) {
        const mid = ((v.from + v.sizes[0]! / 2) / WHOLE) * Math.PI * 2 - Math.PI / 2;
        const back = (1 - sum(v.sizes) / WHOLE) * R * 0.55;
        images[0]!.setPosition(-Math.cos(mid) * back, -Math.sin(mid) * back);
      }
      return fit(scene, images, NOMINAL, NOMINAL, w, h, 1.3);
    }
    const r = 62;
    const odd = v.sizes.length % 2;
    const rows = v.sizes.length <= 2 ? [v.sizes] : [v.sizes.slice(0, 2 - odd), v.sizes.slice(2 - odd)];
    return fit(scene, rows.flatMap((row, k) => art.sectorRow(scene, v.look, row, r, (k - (rows.length - 1) / 2) * (r + 12))), 252, 150, w, h, 1.3);
  },
  'caballeros-things': (scene, v, w, h) => {
    const g = grid(scene, v.thing, v.n, 60);
    return fit(scene, g.parts, Math.max(g.w, 130), Math.max(g.h, 110), w, h, 1.5);
  },
  'caballeros-pair': (scene, v, w, h) =>
    fit(scene, [
      thingAt(scene, v.thing, -72, 0, 116, 116),
      painted(scene, 'pareja', 124, 124, (g) => {
        g.fillStyle(art.RED).fillRoundedRect(-60, -60, 120, 120, 20).fillStyle(PALE).fillRoundedRect(-55, -55, 110, 110, 16);
      }).setPosition(72, 0),
    ], 270, 130, w, h),
  'caballeros-ratio': (scene, v, w, h) => {
    const g = grid(scene, v.thing, v.n, 46, 0, 0, v.n <= 5 ? v.n : undefined);
    const width = Math.max(260, g.w);
    const [gray, red] = v.ratio === 'mitad' ? [width, width / 2] : [width / 2, width];
    const top = -(g.h + 54) / 2;
    const both = painted(scene, `razon-${v.ratio}-${Math.round(width)}`, width, 46, (p) => {
      p.fillStyle(art.IRON).fillRoundedRect(-width / 2, -23, gray, 18, 8);
      p.fillStyle(art.RED).fillRoundedRect(-width / 2, 3, red, 18, 8);
    }).setPosition(0, top + 23);
    for (const p of g.parts) (p as Phaser.GameObjects.Image).y += 27;
    return fit(scene, [both, ...g.parts], width, g.h + 54, w, h, 1.5);
  },
  'caballeros-deal': (scene, v, w, h) => {
    const g = grid(scene, v.thing, v.total, 78, 0, -56, v.total);
    const plates = Array.from({ length: v.plates }, (_, k) => plate(scene, 130).setPosition((k - (v.plates - 1) / 2) * 150, 58));
    return fit(scene, [...g.parts, ...plates], Math.max(g.w, v.plates * 150), 190, w, h, 1.6);
  },
  'caballeros-plate': (scene, v, w, h) => {
    const g = grid(scene, v.thing, v.n, 74, 0, -18, v.n);
    return fit(scene, [plate(scene, 172).setPosition(0, 30), ...g.parts], 180, 130, w, h, 1.5);
  },
  'caballeros-guests': (scene, v, w, h) =>
    fit(scene, Array.from({ length: v.n }, (_, k) => scene.add.image((k - (v.n - 1) / 2) * 104, 0, `caballeros-comensal-${k + 1}`).setDisplaySize(100, 148)), v.n * 104, 150, w, h, 1.4),
  'caballeros-equal': (scene, v, w, h) => {
    const b = bars(scene, `igual-${v.same}`, v.same ? [[104, art.BLUE], [104, art.BLUE]] : [[104, art.RED], [52, art.RED]], 48);
    return fit(scene, [b.image], 150, 130, w, h, 1.4);
  },
  'caballeros-bars': (scene, v, w, h) => {
    const b = bars(scene, `barras-${v.ask}`, [[130, v.ask === 'mayor' ? art.RED : HOLE], [88, HOLE], [46, v.ask === 'menor' ? art.RED : HOLE]]);
    return fit(scene, [b.image], b.w + 20, b.h + 12, w, h, 1.5);
  },
  'caballeros-stairs': (scene, v, w, h) => {
    const steps: (readonly [number, number])[] = [[130, art.RED], [88, art.GOLD], [46, art.BLUE]];
    const b = bars(scene, `escalera-${v.order}`, v.order === 'baja' ? steps : steps.reverse());
    return fit(scene, [b.image], b.w + 20, b.h + 12, w, h, 1.5);
  },
  'caballeros-banner': (scene, v, w, h) => fit(scene, [scene.add.image(0, 0, `caballeros-estandarte-${v.n + 1}`).setDisplaySize(114, 120).setAngle(v.angle)], 126, 126, w, h, 2),
  'caballeros-cloth': (scene, v, w, h) =>
    fit(scene, [
      painted(scene, `tela-${v.color}`, 132, 142, (g) => {
        g.fillStyle(CLOTH[v.color]).fillRect(-50, -56, 100, 96).fillTriangle(-50, 39, 0, 39, -25, 68).fillTriangle(0, 39, 50, 39, 25, 68);
        g.fillStyle(0xffffff, 0.18).fillRect(-50, -56, 22, 96);
        g.fillStyle(art.WOOD_DARK).fillRoundedRect(-64, -68, 128, 13, 6);
      }),
    ], 134, 144, w, h, 1.5),
  'caballeros-square': (scene, v, w, h) => {
    const s = 150;
    const image = painted(scene, `cuadro-${v.cut}-${v.painted}-${v.color}`, s + 12, s + 12, (g) => {
      partsOf(v.cut).forEach((part, i) => {
        const pts = part.map(([x, y]) => new Phaser.Math.Vector2((x - 0.5) * s, (y - 0.5) * s));
        g.fillStyle(i < v.painted ? CLOTH[v.color] : PALE).fillPoints(pts, true);
        g.lineStyle(5, art.WOOD_DARK).strokePoints(pts, true, true);
      });
    });
    return fit(scene, [image], s + 12, s + 12, w, h, 1.4);
  },
  'caballeros-fold': (scene, v, w, h) => {
    const s = 1.5;
    const pts = SHAPES[v.shape].map(([x, y]) => new Phaser.Math.Vector2((x - 50) * s, (y - 50) * s));
    const image = painted(scene, `doblez-${v.shape}-${v.fold ?? ''}`, 190, 190, (g) => {
      g.fillStyle(art.BLUE).fillPoints(pts, true);
      g.lineStyle(5, art.BLUE_DARK).strokePoints(pts, true, true);
      if (!v.fold) return;
      // La línea de doblar, a trazos gruesos que se salen de la tela.
      for (const [x0, y0, x1, y1] of FOLDS[v.fold]) {
        const n = 15;
        for (let k = 0; k < n; k += 2) {
          const at = (t: number): [number, number] => [(x0 + (x1 - x0) * t - 50) * s, (y0 + (y1 - y0) * t - 50) * s];
          g.lineStyle(9, art.INK, 0.5).lineBetween(...at(k / n), ...at((k + 1) / n));
          g.lineStyle(6, art.LIGHT).lineBetween(...at(k / n), ...at((k + 1) / n));
        }
      }
    });
    return fit(scene, [image], v.fold ? 190 : 156, v.fold ? 190 : 156, w, h, 1.4);
  },
  'caballeros-posts': (scene, v, w, h) => {
    const most = Math.max(4, ...v.posts.map((p) => p.length));
    const step = 30;
    const tall = most * step + 34;
    const parts = v.posts.flatMap((rings, k): Part[] => {
      const x = (k - (v.posts.length - 1) / 2) * 104;
      const post = painted(scene, `poste-${most}`, 92, tall, (g) => {
        g.fillStyle(art.WOOD_DARK).fillRoundedRect(-44, tall / 2 - 14, 88, 14, 6);
        g.fillStyle(art.WOOD_MID).fillRoundedRect(-6, -tall / 2, 12, tall - 8, 6);
      }).setPosition(x, 0);
      // De canto, ensartadas de abajo arriba.
      return [post, ...rings.map((c, i) => painted(scene, `aro-${c}`, 74, 28, (g) => {
        const color = c === 'roja' ? CLOTH.rojo : CLOTH.azul;
        g.fillStyle(art.INK, 0.4).fillRoundedRect(-36, -11, 72, 25, 12);
        g.fillStyle(color).fillRoundedRect(-36, -13, 72, 24, 12);
        g.fillStyle(0xffffff, 0.35).fillRoundedRect(-28, -10, 56, 6, 3);
      }).setPosition(x, tall / 2 - 28 - i * step))];
    });
    return fit(scene, parts, v.posts.length * 104, tall, w, h, 1.4);
  },
  // Lo pinta la vista en la mesa: aquí solo hace falta un sitio vacío.
  'caballeros-seat': (scene) => scene.add.container(0, 0),
};

const pic = (scene: Phaser.Scene, key: string, size: number, x: number, y: number, h: number): Phaser.GameObjects.Image => {
  const img = scene.add.image(x * size, y * size, `caballeros-${key}`);
  return img.setScale((h * size) / img.height);
};
/** Zonas de un modelo apaisado y tres respuestas cuadradas. */
const area = (cell: readonly [number, number] = [200, 184]): { prompt: { top: number; bottom: number }; options: { top: number; bottom: number }; cell: [number, number] } => ({
  prompt: { top: 140, bottom: 410 },
  options: { top: 440, bottom: 700 },
  cell: [cell[0], cell[1]],
});

export const QUIZ_LOOKS: QuizLooks<(typeof QUIZ_KINDS)[number]> = {
  'half-or-whole': { area: area(), pictogram: (scene, size) => art.roundCut(scene, 'tarta', [6, 6], size * 0.3, 0, size * 0.04) },
  'fair-share': { area: area(), pictogram: (scene, size) => art.roundCut(scene, 'queso', [4, 4, 4], size * 0.3, 0, size * 0.03) },
  'other-half': { area: area(), pictogram: (scene, size) => [art.ghostSector(scene, 12, size * 0.32, HOLE), art.sector(scene, 'vidriera', 9, size * 0.32)] },
  'half-group': { area: area(), pictogram: (scene, size) => [pic(scene, 'manzana', size, -0.17, 0, 0.32), pic(scene, 'manzana', size, 0.17, 0, 0.32)] },
  'banner-match': { area: area(), pictogram: (scene, size) => [pic(scene, 'estandarte-1', size, 0, 0, 0.6)] },
  'double-it': { area: area([220, 184]), pictogram: (scene, size) => [pic(scene, 'farol', size, -0.15, 0, 0.5), pic(scene, 'farol', size, 0.15, 0, 0.5)] },
  'bigger-piece': { area: area([220, 184]), pictogram: (scene, size) => art.sectorRow(scene, 'tarta', [6, 3], size * 0.19, 0), view: orderView },
  'round-seats': { area: area(), pictogram: (scene, size) => [bakeTable(scene, size * 0.33)], view: roundSeatsView },
  'fold-it': {
    area: area(),
    pictogram: (scene, size) => {
      const g = scene.add.graphics();
      const s = size * 0.27;
      g.fillStyle(art.BLUE).fillRect(-s, -s, s, 2 * s).fillStyle(art.BLUE_DARK).fillPoints([{ x: 0, y: -s }, { x: s * 0.8, y: -s * 1.2 }, { x: s * 0.8, y: s * 0.8 }, { x: 0, y: s }] as Phaser.Math.Vector2[], true);
      return [g];
    },
  },
  'ring-score': { area: area(), pictogram: (scene, size) => [ring(scene, CLOTH.rojo, size * 0.42).setPosition(-size * 0.1, size * 0.05), ring(scene, CLOTH.azul, size * 0.42).setPosition(size * 0.12, -size * 0.07)] },
  'build-whole': { area: area([230, 180]), pictogram: (scene, size) => art.roundCut(scene, 'empanada', [6, 3, 3], size * 0.3, 0, size * 0.03) },
  'knights-review': { area: area(), pictogram: (scene, size) => [art.sector(scene, 'escudo', 12, size * 0.32)] },
};
