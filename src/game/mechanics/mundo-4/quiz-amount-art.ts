/**
 * Dibujos de las pruebas de capacidad, peso, tiempo y camino de la prehistoria (niveles 7 a 11) y zonas del
 * repaso. Como en las de tamaños, lo que se compara va a la misma escala en todas las respuestas.
 */

import type Phaser from 'phaser';
import type { AmountVisual, BasketShape, LoadId, TimeId } from '../../../learning/quiz/worlds/mundo-4/kinds';
import { SEGMENT } from '../../../learning/quiz/worlds/mundo-4/rolled-rope';
import { WEIGHTS } from '../../../learning/quiz/worlds/mundo-4/sinking-raft';
import { COLORS } from '../../config';
import { bakeShape, bakeShared } from '../../ui/bake';
import { drawFox } from '../../ui/characters';
import { fitImage } from '../../ui/round-button';
import { session } from '../../state';
import type { QuizLooks, VisualDrawers } from '../view-entry';
import { OCHRE, SNOW, SNOW_SHADE, STONE, STONE_DARK, STONE_LIGHT, WATER } from './art';
import { card, FAINT, floorOf, paintBasket, points, WOOD, WOOD_LIGHT, type G } from './quiz-kit';
import { drawAnimal } from './quiz-size-art';

type C = Phaser.GameObjects.Container;
type Part = Phaser.GameObjects.GameObject;

const ROPE = 0xd9b27a;
const ROPE_DARK = 0x8a5c3a;
const TRAIL = 0xe3d6bd;
const FLAME = 0xff8a3c;
const FLAME_LIGHT = 0xffd27a;

/** Dibujo de `size`×`size`, centrado y encogido a w×h si no cabe. */
function fitted(scene: Phaser.Scene, parts: Part[], w: number, h: number, width: number, height = width): C {
  return scene.add.container(0, 0, [scene.add.container(0, 0, parts).setScale(Math.min(1, w / width, h / height))]);
}

// --- Cestos ------------------------------------------------------------------------------------

const BASKETS: Readonly<Record<BasketShape, { w: number; h: number }>> = { tall: { w: 64, h: 164 }, mid: { w: 104, h: 116 }, wide: { w: 164, h: 84 } };
const BOWL_STEP = 42;

/** Cuenco lleno de hierba, centrado en (`x`, `y`). */
function paintBowl(g: G, x: number, y: number): void {
  g.fillStyle(0x8f6236).fillPoints(points(x - 18, y - 6, x + 18, y - 6, x + 10, y + 12, x - 10, y + 12), true);
  g.fillStyle(0x8fa352).fillEllipse(x, y - 6, 36, 13);
}

// --- Balsas ------------------------------------------------------------------------------------

/** Caja de una balsa con su carga y su agua. */
const RAFT = { w: 184, h: 230, sea: 34, deck: 160 };
/** Lo que baja la balsa por cada unidad de peso, desde la que va casi vacía. */
const SINK = 9;
const deckY = (weight: number): number => RAFT.sea - 32 + weight * SINK;

function paintSea(g: G, alpha: number): void {
  g.fillStyle(WATER, alpha).fillRoundedRect(-RAFT.w / 2, RAFT.sea, RAFT.w, RAFT.h / 2 - RAFT.sea, { tl: 0, tr: 0, bl: 16, br: 16 });
  g.fillStyle(SNOW, alpha).fillRect(-RAFT.w / 2, RAFT.sea, RAFT.w, 4);
}

function paintDeck(g: G, y: number, faint = false): void {
  for (let i = 0; i < 5; i++) g.fillStyle(faint ? FAINT : i % 2 === 0 ? WOOD[0] : WOOD_LIGHT[0]).fillRoundedRect(-RAFT.deck / 2 + (i * RAFT.deck) / 5, y, RAFT.deck / 5 - 2, 22, 7);
}

/** Cada carga con el pie en (0, 0). */
const LOAD: Readonly<Record<LoadId, (scene: Phaser.Scene) => Part>> = {
  hare: (scene) => drawAnimal(scene, 'hare', 40),
  deer: (scene) => drawAnimal(scene, 'deer', 104),
  mammoth: (scene) => drawAnimal(scene, 'mammoth', 104),
  hay: (scene) =>
    bakeShared(scene, 'prehistoria-heno', { x: -66, y: -106, width: 132, height: 108 }, (g) => {
      g.fillStyle(0xd9c98a).fillPoints(points(-62, 0, -56, -44, -34, -84, 0, -104, 34, -84, 56, -44, 62, 0), true);
      g.fillStyle(0xc2ae68).fillPoints(points(10, -98, 34, -84, 56, -44, 62, 0, 30, 0, 28, -50), true);
      g.lineStyle(4, 0x9a8646);
      for (const [x0, y0, x1, y1] of [[-40, -10, -30, -50], [-14, -30, -8, -78], [16, -8, 14, -52], [40, -14, 32, -46]] as const) g.lineBetween(x0, y0, x1, y1);
    }),
  furs: (scene) =>
    bakeShared(scene, 'prehistoria-fardo', { x: -44, y: -62, width: 88, height: 64 }, (g) => {
      g.fillStyle(0xb98a5a).fillRoundedRect(-42, -58, 84, 58, 22);
      g.fillStyle(0x9a6c44).fillRoundedRect(10, -58, 32, 58, { tl: 0, tr: 22, bl: 0, br: 22 });
      g.fillStyle(0x6b4428).fillRect(-22, -58, 7, 58).fillRect(12, -58, 7, 58);
    }),
  rock: (scene) =>
    bakeShared(scene, 'prehistoria-pedrusco', { x: -36, y: -52, width: 72, height: 54 }, (g) => {
      g.fillStyle(STONE_DARK).fillPoints(points(-34, 0, -30, -32, -8, -50, 22, -42, 34, -12, 32, 0), true);
      g.fillStyle(STONE).fillPoints(points(-34, 0, -30, -32, -8, -50, 0, -26, -8, 0), true);
      g.fillStyle(STONE_LIGHT).fillPoints(points(-30, -32, -8, -50, 22, -42, 0, -26), true);
    }),
};

// --- Cuerdas -----------------------------------------------------------------------------------

/** Cuerda por una serie de puntos. */
function paintRope(g: G, at: readonly Phaser.Math.Vector2[]): void {
  for (const [w, color] of [[15, ROPE_DARK], [9, ROPE]] as const) {
    g.lineStyle(w, color).strokePoints(at as Phaser.Math.Vector2[], false);
    g.fillStyle(color);
    for (const p of at) g.fillCircle(p.x, p.y, w / 2);
  }
}

/** Todas empiezan en el mismo sitio de su tarjeta, para poder compararlas. */
const ROPE_LEFT = -90;

/** Espiral que se cierra hacia dentro: más vueltas cuanto más larga es la cuerda. */
function spiral(length: number): Phaser.Math.Vector2[] {
  const turns = 0.9 + length / 90;
  const n = Math.ceil(turns * 24);
  return points(
    ...Array.from({ length: n + 1 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      const r = 52 - (i / 24) * 15;
      return [Math.cos(a) * r, Math.sin(a) * r * 0.8];
    }).flat(),
  );
}

// --- Hoguera, noche, invierno… -----------------------------------------------------------------

/** Leños de cada piso, de abajo arriba. */
const PILES: Readonly<Record<number, readonly number[]>> = { 1: [1], 2: [2], 3: [2, 1], 4: [3, 1], 5: [3, 2], 6: [3, 2, 1] };

/** Hoguera de `logs` leños con el pie en (0, 0). */
function paintFire(g: G, logs: number): void {
  const pile = PILES[logs] ?? PILES[6]!;
  const top = -pile.length * 28;
  g.fillStyle(FLAME).fillCircle(0, top - 26, 30).fillTriangle(-28, top - 36, 28, top - 36, 5, top - 96).fillTriangle(-30, top - 26, -8, top - 40, -26, top - 70);
  g.fillStyle(FLAME_LIGHT).fillCircle(0, top - 18, 17).fillTriangle(-15, top - 24, 15, top - 24, 0, top - 60);
  pile.forEach((n, row) => {
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 35;
      const y = -16 - row * 28;
      g.fillStyle(WOOD[2]).fillCircle(x, y, 17);
      g.fillStyle(WOOD_LIGHT[1]).fillCircle(x, y, 12);
      g.fillStyle(WOOD[1]).fillCircle(x, y, 5);
    }
  });
}

/** Lado de los dibujos de lo que dura. */
const TIME = 176;

const paintTime = {
  jump(g: G): void {
    g.fillStyle(SNOW_SHADE).fillRoundedRect(-80, 62, 160, 12, 6);
    g.fillStyle(COLORS.coral);
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      g.fillCircle(-66 + u * 132, 50 - Math.sin(u * Math.PI) * 118, 4.5);
    }
  },
  fire(g: G): void {
    g.fillStyle(SNOW_SHADE).fillEllipse(0, 66, 150, 24);
    g.translateCanvas(0, 66);
    paintFire(g, 3);
    g.translateCanvas(0, -66);
  },
  /** `full`: con luna llena o creciente. */
  night(g: G, full: boolean): void {
    g.fillStyle(0x24364c).fillRoundedRect(-88, -88, 176, 176, 18);
    g.fillStyle(0xf7e6b4).fillCircle(22, -34, 28);
    if (!full) g.fillStyle(0x24364c).fillCircle(36, -42, 25);
    g.fillStyle(0xffffff);
    for (const [x, y, r] of [[-60, -58, 4], [-34, -20, 3], [-66, 0, 3], [66, -70, 3], [68, 0, 4], [-14, -66, 3]] as const) g.fillCircle(x, y, r);
    g.fillStyle(0x8397a8).fillRoundedRect(-88, 40, 176, 48, { tl: 0, tr: 0, bl: 18, br: 18 }).fillEllipse(-30, 42, 116, 34).fillEllipse(54, 44, 68, 24);
  },
  winter(g: G): void {
    g.fillStyle(0xa9c0ce).fillRoundedRect(-88, -88, 176, 176, 18);
    for (const [x, top] of [[-48, -74], [30, -60]] as const) {
      g.fillStyle(0xe6e2da).fillRect(x - 7, top, 14, 130);
      g.lineStyle(6, 0xb9b6b4).lineBetween(x, top + 46, x + 28, top + 18).lineBetween(x, top + 62, x - 24, top + 38);
      g.fillStyle(0x3a3438);
      for (let i = 0; i < 4; i++) g.fillRect(x - 7 + (i % 2) * 5, top + 16 + i * 26, 9, 4);
      g.fillStyle(SNOW).fillEllipse(x, top, 24, 13).fillEllipse(x + 27, top + 16, 24, 10).fillEllipse(x - 24, top + 36, 24, 10);
    }
    g.fillStyle(SNOW).fillRoundedRect(-88, 44, 176, 44, { tl: 0, tr: 0, bl: 18, br: 18 }).fillEllipse(-20, 46, 130, 34).fillEllipse(58, 48, 60, 24);
    for (const [x, y] of [[-76, -40], [-14, -58], [2, -10], [68, -70], [70, -12], [-22, 14], [-70, 22]] as const) g.fillCircle(x, y, 5);
  },
};

/** Dibujo de lo que dura `what`, centrado en (0, 0), sobre blanco para poder taparlo todo al ordenar. */
function drawTime(scene: Phaser.Scene, what: TimeId, look: number): Part[] {
  const art = bakeShared(scene, `prehistoria-rato-${what}-${look}`, { x: -TIME / 2, y: -TIME / 2, width: TIME, height: TIME }, (g) => {
    if (what === 'night') paintTime.night(g, look === 1);
    else if (what === 'winter') paintTime.winter(g);
    else {
      g.fillStyle(COLORS.white).fillRoundedRect(-88, -88, 176, 176, 18);
      if (what === 'jump') paintTime.jump(g);
      if (what === 'fire') paintTime.fire(g);
    }
  });
  if (what === 'jump') return [art, drawFox(scene, 0, 8, 'jump', session.outfit, 84)];
  if (what === 'bite') {
    // Una galleta con un mordisco y sus migas.
    const bite = scene.add.graphics().fillStyle(COLORS.white).fillCircle(46, -42, 22).fillCircle(62, -14, 19).fillCircle(18, -60, 17);
    bite.fillStyle(0xd9a05a).fillCircle(56, 44, 5).fillCircle(70, 30, 4).fillCircle(66, 58, 3.5);
    return [art, fitImage(scene.add.image(0, 0, 'cookie'), 126), bite];
  }
  return [art];
}

// --- Caminos -----------------------------------------------------------------------------------

/** Lado de la cuadrícula: lo que mide un paso. */
const STEP = 30;

function paintPath(g: G, heights: readonly number[], steps: boolean): void {
  const x0 = (-heights.length * STEP) / 2;
  const at: number[] = [x0, 0];
  heights.forEach((h, i) => at.push(x0 + i * STEP, -h * STEP, x0 + (i + 1) * STEP, -h * STEP));
  at.push(-x0, 0);
  const line = points(...at);
  g.lineStyle(20, TRAIL).strokePoints(line, false);
  g.fillStyle(TRAIL);
  for (const p of line) g.fillCircle(p.x, p.y, 10);
  if (!steps) return;
  // Un punto en medio de cada paso.
  g.fillStyle(OCHRE);
  line.slice(1).forEach((b, i) => {
    const a = line[i]!;
    const n = Math.round((Math.abs(b.x - a.x) + Math.abs(b.y - a.y)) / STEP);
    for (let k = 0; k < n; k++) g.fillCircle(a.x + ((b.x - a.x) * (k + 0.5)) / n, a.y + ((b.y - a.y) * (k + 0.5)) / n, 5.5);
  });
}

// --- Altas -------------------------------------------------------------------------------------

export const AMOUNT_VISUALS: VisualDrawers<AmountVisual> = {
  'prehistoria-basket': (scene, v, _w, h) => {
    const { w: bw, h: bh } = BASKETS[v.shape];
    const floor = floorOf(h) - (v.bowls > 0 ? 88 : 12);
    const g = scene.add.graphics();
    paintBasket(g, 0, floor, bw, bh, v.fill);
    for (let i = 0; i < v.bowls; i++) {
      const row = Math.floor(i / 4);
      const inRow = Math.min(4, v.bowls - row * 4);
      paintBowl(g, ((i % 4) - (inRow - 1) / 2) * BOWL_STEP, floor + 30 + row * 36);
    }
    return scene.add.container(0, 0, [g]);
  },
  'prehistoria-raft': (scene, v, w, h) => {
    const y = deckY(WEIGHTS[v.load]);
    const back = bakeShared(scene, 'prehistoria-balsa-fondo', { x: -RAFT.w / 2, y: -RAFT.h / 2, width: RAFT.w, height: RAFT.h }, (g) => g.fillStyle(COLORS.white).fillRoundedRect(-RAFT.w / 2, -RAFT.h / 2, RAFT.w, RAFT.h, 16));
    const deck = bakeShared(scene, 'prehistoria-balsa', { x: -RAFT.deck / 2, y: 0, width: RAFT.deck, height: 24 }, (g) => paintDeck(g, 0)).setY(y);
    const sea = bakeShared(scene, 'prehistoria-balsa-agua', { x: -RAFT.w / 2, y: 0, width: RAFT.w, height: RAFT.h / 2 }, (g) => paintSea(g, 0.72));
    return fitted(scene, [back, deck, scene.add.container(0, y + 2, [LOAD[v.load](scene)]), sea], w, h, RAFT.w, RAFT.h);
  },
  'prehistoria-rank': (scene, v, w, h) => {
    const g = scene.add.graphics();
    if (v.of === 'raft') {
      paintDeck(g, deckY(v.step * 2 - 0.5), true);
      paintSea(g, 0.3);
      return fitted(scene, [g], w, h, RAFT.w, RAFT.h);
    }
    // Ratos cada vez más largos.
    const long = v.step * 48;
    g.fillStyle(FAINT).fillRoundedRect(-72, -14, 144, 28, 14);
    g.fillStyle(COLORS.coral, 0.75).fillRoundedRect(-72, -14, long, 28, 14);
    return fitted(scene, [g], w, h, TIME);
  },
  'prehistoria-rope': (scene, v) => {
    const g = scene.add.graphics();
    paintRope(g, points(ROPE_LEFT + 8, 0, ROPE_LEFT + v.length - 8, 0));
    return scene.add.container(0, 0, [g]);
  },
  'prehistoria-rolled': (scene, v, _w, h) => {
    const g = scene.add.graphics();
    const x = -215;
    paintRope(g, points(x + 8, -4, x + v.length - 8, -4));
    g.fillStyle(COLORS.coral).fillRoundedRect(-2, -10, 44, 12, 6).fillTriangle(40, -24, 40, 16, 66, -4);
    const coil = scene.add.graphics({ x: 150, y: -4 });
    paintRope(coil, spiral(v.length));
    return scene.add.container(0, 0, [card(scene, 480, h), g, coil]);
  },
  'prehistoria-knots': (scene, v) => {
    const dx = v.width / v.segments;
    const dy = Math.sqrt(Math.max(0, SEGMENT * SEGMENT - dx * dx));
    const at = Array.from({ length: v.segments + 1 }, (_, i) => ({ x: ROPE_LEFT + 6 + i * dx, y: i % 2 === 0 ? dy / 2 : -dy / 2 }));
    const g = scene.add.graphics();
    at.slice(1).forEach((b, i) => g.lineStyle(11, i % 2 === 0 ? ROPE_DARK : 0xd08b45).lineBetween(at[i]!.x, at[i]!.y, b.x, b.y));
    g.fillStyle(0x4a3024);
    for (const p of at) g.fillCircle(p.x, p.y, 7.5);
    return scene.add.container(0, 0, [g]);
  },
  'prehistoria-rope-piece': (scene, _v, w, h) => {
    // De lado a lado de la casilla: en fila, parece una cuerda con nudos.
    const cell = Math.min(w, h) / 0.86;
    const piece = bakeShared(scene, 'prehistoria-tramo', { x: -50, y: -16, width: 100, height: 32 }, (g) => {
      paintRope(g, points(-36, 0, 36, 0));
      g.fillStyle(0x4a3024).fillCircle(-42, 0, 8).fillCircle(42, 0, 8);
    });
    return scene.add.container(0, 0, [piece.setScale(cell / 100)]);
  },
  'prehistoria-step': (scene, _v, w, h) => {
    const cell = Math.min(w, h) / 0.86;
    const step = bakeShared(scene, 'prehistoria-paso', { x: -50, y: -36, width: 100, height: 72 }, (g) => {
      g.fillStyle(0xd2c1a0).fillRect(-50, -36, 100, 72);
      g.fillStyle(TRAIL).fillRect(-48, -30, 96, 60);
      g.fillStyle(OCHRE).fillEllipse(-4, 0, 26, 30);
      for (const [x, y] of [[14, -20], [23, -7], [23, 8], [14, 20]] as const) g.fillEllipse(x, y, 13, 10);
    });
    return scene.add.container(0, 0, [step.setScale(cell / 100)]);
  },
  'prehistoria-fire': (scene, v, _w, h) => {
    const fire = bakeShared(scene, `prehistoria-hoguera-${v.logs}`, { x: -60, y: -184, width: 120, height: 186 }, (g) => paintFire(g, v.logs));
    return scene.add.container(0, 0, [fire.setY(floorOf(h) - 6)]);
  },
  'prehistoria-time': (scene, v, w, h) => fitted(scene, drawTime(scene, v.what, v.look), w, h, TIME),
  'prehistoria-path': (scene, v) => {
    const g = scene.add.graphics();
    paintPath(g, v.heights, v.steps);
    const end = (v.heights.length * STEP) / 2 + 26;
    const fire = bakeShared(scene, 'prehistoria-hoguera-3', { x: -60, y: -184, width: 120, height: 186 }, (f) => paintFire(f, 3));
    return scene.add.container(0, 0, [g, drawFox(scene, -end, 20, 'idle', session.outfit, 54), fire.setScale(0.4).setPosition(end, 20)]);
  },
};

/** Zonas con las respuestas en tarjetas grandes: una fila de cuatro cabe a 4:3. */
const CARDS = { prompt: { top: 150, bottom: 330 }, options: { top: 372, bottom: 696 } } as const;

/** Dibujo de `size` de lado hecho una vez para un pictograma. */
const small = (scene: Phaser.Scene, size: number, side: number, draw: (g: G) => void): Phaser.GameObjects.Image =>
  scene.add
    .image(
      0,
      0,
      bakeShape(scene, side, side, (g) => {
        g.translateCanvas(side / 2, side / 2);
        draw(g);
      }),
    )
    .setDisplaySize(size, size);

export const AMOUNT_LOOKS: QuizLooks<'holds-more' | 'sinking-raft' | 'rolled-rope' | 'lasts-longer' | 'shortest-path' | 'clan-review'> = {
  'holds-more': {
    area: { ...CARDS, cell: [204, 300] },
    pictogram: (scene, size) => [small(scene, size * 0.8, 140, (g) => paintBasket(g, 0, 52, 96, 100, 0.94))],
  },
  'sinking-raft': {
    area: { prompt: { top: 150, bottom: 400 }, options: { top: 430, bottom: 700 }, cell: [204, 260], rowSize: 160 },
    pictogram: (scene, size) => [
      small(scene, size * 0.8, 220, (g) => {
        g.fillStyle(0xb98a5a).fillRoundedRect(-40, -50, 80, 60, 22);
        paintDeck(g, 8);
        g.fillStyle(WATER, 0.75).fillRoundedRect(-92, 14, 184, 60, 14);
      }),
    ],
  },
  'rolled-rope': {
    area: { prompt: { top: 170, bottom: 410 }, options: { top: 450, bottom: 690 }, cell: [204, 160] },
    pictogram: (scene, size) => [small(scene, size * 0.72, 130, (g) => paintRope(g, spiral(150)))],
  },
  'lasts-longer': {
    area: { prompt: { top: 150, bottom: 370 }, options: { top: 410, bottom: 696 }, cell: [210, 230], rowSize: 160 },
    pictogram: (scene, size) => [small(scene, size * 0.84, 210, (g) => (g.translateCanvas(0, 86), paintFire(g, 3)))],
  },
  'shortest-path': {
    area: { prompt: { top: 170, bottom: 396 }, options: { top: 420, bottom: 696 }, cell: [280, 220] },
    pictogram: (scene, size) => [small(scene, size * 0.72, 180, (g) => paintPath(g, [1, 1, 0, -1, -1], true))],
  },
  'clan-review': {
    // Cada pregunta se dibuja con las zonas de su propio tipo.
    area: { prompt: { top: 150, bottom: 480 }, options: { top: 500, bottom: 700 }, cell: [150, 150] },
    pictogram: (scene, size) => [fitImage(scene.add.image(0, 0, 'icon-campfire'), size * 0.72)],
  },
};
