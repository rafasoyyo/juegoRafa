/**
 * Dibujos de las pruebas de comparar tamaños de la prehistoria (niveles 1 a 6). Lo que se
 * compara va siempre a la misma escala en el modelo y en las respuestas, con los pies en el suelo de su tarjeta.
 */

import type Phaser from 'phaser';
import type { Animal, AnimalId, SizeVisual } from '../../../learning/quiz/worlds/mundo-4/kinds';
import { adult, heightOf, young } from '../../../learning/quiz/worlds/mundo-4/animals';
import { COLORS } from '../../config';
import { bakeShared } from '../../ui/bake';
import type { QuizLooks, VisualDrawers } from '../view-entry';
import { card, drawAsk, FAINT, floorOf, paintPole, points, WOOD, WOOD_LIGHT, type G } from './quiz-kit';
import { OCHRE, OCHRE_LIGHT, paintHand, SNOW, STONE, STONE_DARK, STONE_LIGHT } from './art';

type C = Phaser.GameObjects.Container;
type Part = Phaser.GameObjects.GameObject;

const BONE = 0xefe4cc;
const CAVE = 0x8a7466;
const CAVE_LIGHT = 0xa48d7d;
const CAVE_DARK = 0x2a1d1e;

// --- Animales ----------------------------------------------------------------------------------

/** Una imagen del animal: su caja en las coordenadas del dibujo y, si no es entera, dónde va su esquina. */
interface Sprite {
  key: string;
  x: number;
  y: number;
  w: number;
  h: number;
}
/** El dibujo de cada animal: de `left` a `right` y de `top` a los pies. */
const BODIES: Readonly<Record<AnimalId, { left: number; right: number; top: number; feet: number; sprites: readonly Sprite[] }>> = {
  mammoth: {
    left: 6,
    right: 322,
    top: 14,
    feet: 232,
    sprites: [
      { key: 'prehistoria-trompa', x: 240, y: 60, w: 90, h: 135 },
      { key: 'prehistoria-mamut', x: 0, y: 0, w: 330, h: 250 },
    ],
  },
  deer: { left: 0, right: 174, top: 2, feet: 200, sprites: [{ key: 'prehistoria-reno', x: 0, y: 0, w: 174, h: 202 }] },
  smilodon: {
    left: 14,
    right: 316,
    top: 28,
    feet: 178,
    sprites: [
      { key: 'prehistoria-smilodon', x: 0, y: 0, w: 330, h: 190 },
      { key: 'prehistoria-smilodon-cabeza', x: 214, y: 24, w: 104, h: 90 },
    ],
  },
  hare: { left: 0, right: 92, top: 0, feet: 72, sprites: [{ key: 'prehistoria-liebre', x: 0, y: 0, w: 92, h: 72 }] },
};

/** Animal de `height` px de alto con los pies en (0, 0). */
export function drawAnimal(scene: Phaser.Scene, animal: AnimalId, height: number): C {
  const b = BODIES[animal];
  const k = height / (b.feet - b.top);
  const middle = (b.left + b.right) / 2;
  return scene.add.container(
    0,
    0,
    b.sprites.map((s) => scene.add.image((s.x - middle) * k, (s.y - b.feet) * k, s.key).setOrigin(0, 0).setDisplaySize(s.w * k, s.h * k)),
  );
}

const widthOf = (animal: AnimalId, height: number): number => ((BODIES[animal].right - BODIES[animal].left) * height) / (BODIES[animal].feet - BODIES[animal].top);

// --- Huellas -----------------------------------------------------------------------------------

/** Alto de la huella de cada adulto; la de la cría encoge como ella. */
const PRINT: Readonly<Record<AnimalId, number>> = { mammoth: 164, deer: 100, smilodon: 104, hare: 48 };

/** Huella de `s` de alto, centrada en (0, 0): cada especie, con su forma. */
const PAINT_PRINT: Readonly<Record<AnimalId, (g: G, s: number) => void>> = {
  mammoth: (g, s) => {
    g.fillEllipse(0, 0, s * 0.94, s);
    g.fillStyle(COLORS.white);
    for (const [x, y] of [[-0.27, -0.3], [0, -0.39], [0.27, -0.3]] as const) g.fillEllipse(x * s, y * s, s * 0.19, s * 0.13);
  },
  deer: (g, s) => {
    for (const side of [-1, 1]) g.fillPoints(points(side * 0.05 * s, 0.5 * s, side * 0.05 * s, -0.36 * s, side * 0.16 * s, -0.5 * s, side * 0.33 * s, -0.2 * s, side * 0.36 * s, 0.18 * s, side * 0.24 * s, 0.46 * s), true);
  },
  smilodon: (g, s) => {
    g.fillEllipse(0, s * 0.22, s * 0.62, s * 0.52);
    for (const [x, y] of [[-0.38, -0.12], [-0.15, -0.34], [0.15, -0.34], [0.38, -0.12]] as const) g.fillEllipse(x * s, y * s, s * 0.21, s * 0.29);
  },
  hare: (g, s) => {
    for (const side of [-1, 1]) g.fillEllipse(side * 0.25 * s, -0.16 * s, s * 0.25, s * 0.66);
    for (const y of [0.24, 0.42]) g.fillEllipse(0, y * s, s * 0.17, s * 0.16);
  },
};

const printSize = (a: Animal): number => (PRINT[a.animal] * heightOf(a)) / heightOf(adult(a.animal));

function drawPrint(scene: Phaser.Scene, a: Animal, color: number = OCHRE): Phaser.GameObjects.Image {
  const s = printSize(a);
  return bakeShared(scene, `prehistoria-pata-${a.animal}-${Math.round(s)}-${color}`, { x: -s / 2 - 2, y: -s / 2 - 2, width: s + 4, height: s + 4 }, (g) => PAINT_PRINT[a.animal](g.fillStyle(color), s));
}

// --- Bastones, palos y manos -------------------------------------------------------------------

/** Bastón de pie con el pomo arriba, con el pie en (0, 0). */
function paintStick(g: G, length: number): void {
  g.fillStyle(WOOD[0]).fillPoints(points(-9, 0, -11, 24 - length, 11, 24 - length, 9, 0), true).fillEllipse(0, 15 - length, 34, 30);
  g.fillStyle(WOOD_LIGHT[0]).fillPoints(points(-9, 0, -11, 24 - length, -2, 24 - length, -2, 0), true).fillEllipse(-5, 13 - length, 16, 20);
  g.fillStyle(BONE).fillRect(-11, 38 - length, 22, 6).fillRect(-11, 50 - length, 22, 6);
}

/** Mano que ocupa `unit` de ancho, centrada en (0, 0). */
function drawHand(scene: Phaser.Scene, unit: number, color: number = OCHRE): Phaser.GameObjects.Image {
  // La mano pintada va de 0,07 a 0,75 de su caja.
  const s = unit / 0.72;
  return bakeShared(scene, `prehistoria-palma-${Math.round(s)}-${color}`, { x: -s * 0.41, y: -s / 2, width: s * 0.72, height: s }, (g) => {
    g.translateCanvas(-s * 0.41, -s / 2);
    paintHand(g, s, color);
  });
}

// --- Hachas ------------------------------------------------------------------------------------

const AXE_RATIO = 52 / 98;
/** Hacha de `size` de alto con la punta de abajo en (0, 0). */
const drawAxe = (scene: Phaser.Scene, size: number): Phaser.GameObjects.Image => scene.add.image(0, 0, 'prehistoria-hacha').setOrigin(0.5, 1).setDisplaySize(size * AXE_RATIO, size);

// --- Gente -------------------------------------------------------------------------------------

const PERSON_RATIO = 112 / 244;
/** Centro del cuerpo en la imagen, sin contar el brazo extendido. */
const PERSON_X = 0.4;
const drawPerson = (scene: Phaser.Scene, height: number): Phaser.GameObjects.Image => scene.add.image(0, 0, 'prehistoria-persona').setOrigin(PERSON_X, 1).setDisplaySize(height * PERSON_RATIO, height);

function paintRock(g: G, h: number): void {
  const w = 76;
  g.fillStyle(STONE_DARK).fillRoundedRect(-w, -h, w * 2, h, Math.min(14, h / 2));
  g.fillStyle(STONE).fillRoundedRect(-w, -h, w * 1.5, h, Math.min(14, h / 2));
  g.fillStyle(STONE_LIGHT).fillRoundedRect(-w, -h, w * 2, Math.min(h, 12), 6);
}

// --- Cueva -------------------------------------------------------------------------------------

/** Ancho de la entrada: por él pasan todos los que caben de alto. */
const DOOR_W = 148;
const CAVE_H = 200;

/** Cueva con el suelo en (0, 0) y la entrada de `opening` de alto justos en todo su ancho. */
function paintCave(g: G, opening: number): void {
  g.fillStyle(CAVE).fillPoints(points(-190, 0, -178, -92, -138, -150, -74, -188, 10, -CAVE_H, 88, -182, 146, -140, 180, -76, 190, 0), true);
  g.fillStyle(CAVE_LIGHT).fillPoints(points(-178, -92, -138, -150, -74, -188, 10, -CAVE_H, 88, -182, 30, -168, -60, -152, -122, -112), true);
  g.fillStyle(SNOW).fillPoints(points(-138, -150, -74, -188, 10, -CAVE_H, 88, -182, 146, -140, 96, -160, 44, -172, -10, -176, -70, -164), true);
  g.fillStyle(CAVE_DARK).fillRoundedRect(-DOOR_W / 2, -opening, DOOR_W, opening, { tl: 14, tr: 14, bl: 0, br: 0 });
}

// --- Altas -------------------------------------------------------------------------------------

export const SIZE_VISUALS: VisualDrawers<SizeVisual> = {
  'prehistoria-animal': (scene, v, w, h) => {
    // Todos a la misma escala; solo se encoge al ir de dibujo de una palabra.
    const height = heightOf(v);
    const fit = Math.min(1, w / widthOf(v.animal, height), h / height);
    const small = fit < 1;
    return scene.add.container(0, 0, [drawAnimal(scene, v.animal, height * fit).setPosition(0, small ? (height * fit) / 2 : floorOf(h))]);
  },
  'prehistoria-cave': (scene, v, _w, h) => {
    const base = Math.min(h / 2, CAVE_H / 2 + 6);
    const cave = bakeShared(scene, `prehistoria-cueva-${v.opening}`, { x: -192, y: -CAVE_H - 2, width: 384, height: CAVE_H + 4 }, (g) => paintCave(g, v.opening)).setPosition(v.biggest ? -110 : 0, base);
    if (!v.biggest) return scene.add.container(0, 0, [cave]);
    const ask = scene.add.container(210, base - 90, [card(scene, 230, 160), drawAsk(scene, 'biggest', 200, 130).setY(-4)]);
    return scene.add.container(0, 0, [cave, ask]);
  },
  'prehistoria-ask': (scene, v, w, h) => {
    // Como modelo, en su tarjeta; junto a una palabra ya hay una.
    const alone = w > h * 1.4;
    const ask = drawAsk(scene, v.ask, w, alone ? h - 24 : h);
    return scene.add.container(0, 0, alone ? [card(scene, 260, h), ask.setY(-4)] : [ask]);
  },
  'prehistoria-stick': (scene, v, _w, h) =>
    scene.add.container(0, 0, [bakeShared(scene, `prehistoria-baston-${v.length}`, { x: -18, y: -v.length - 1, width: 36, height: v.length + 2 }, (g) => paintStick(g, v.length)).setPosition(0, floorOf(h) - v.lift)]),
  'prehistoria-print': (scene, v, _w, h) => {
    const parts: Part[] = [];
    const mine = drawPrint(scene, v);
    if (v.beside === 'animal') {
      parts.push(card(scene, 440, h), drawAnimal(scene, v.animal, heightOf(v) * 1.2).setPosition(-100, 66), mine.setPosition(115, -4));
    } else if (v.beside === 'other') {
      // La otra huella de la familia, apagada; la que se pregunta, con un aro.
      const other: Animal = v.young ? adult(v.animal) : young(v.animal);
      const ring = scene.add.graphics().lineStyle(7, COLORS.coral).strokeCircle(105, -4, Math.min(h / 2 - 12, printSize(v) * 0.5 + 18));
      parts.push(card(scene, 440, h), drawPrint(scene, other, FAINT).setPosition(-105, -4), mine.setPosition(105, -4), ring);
    } else {
      parts.push(card(scene, 260, h), mine.setPosition(0, -4));
    }
    return scene.add.container(0, 0, parts);
  },
  'prehistoria-measure': (scene, v, _w, h) => {
    const unit = v.hands > 5 ? 66 : 84;
    const left = (-v.hands * unit) / 2;
    const y = -h * 0.2;
    const row = h * 0.16;
    const g = scene.add.graphics();
    paintPole(g, left, y, v.hands * unit, v.tone);
    // Las rayas de cada extremo bajan hasta las manos: ahí empieza y acaba lo que se mide.
    g.lineStyle(4, FAINT);
    for (const x of [left, -left]) g.lineBetween(x, y + 16, x, row + unit * 0.66);
    const hands = Array.from({ length: v.painted }, (_, i) => drawHand(scene, unit * 0.94, i % 2 === 0 ? OCHRE : OCHRE_LIGHT).setPosition(left + (i + 0.5) * unit, row));
    if (v.painted < v.hands) {
      // Lo que falta por medir, con puntos y sin contar huecos.
      g.fillStyle(COLORS.coral);
      for (let x = left + v.painted * unit + 18; x < -left - 8; x += 24) g.fillCircle(x, row + 6, 5);
    }
    return scene.add.container(0, 0, [card(scene, Math.max(260, v.hands * unit + 70), h), g, ...hands]);
  },
  'prehistoria-span': (scene, _v, w, h) => {
    // El trozo de palo llega de lado a lado de la casilla: en fila, parecen un palo entero.
    const size = Math.min(w, h);
    const cell = size / 0.86;
    const k = cell / 84;
    const pole = bakeShared(scene, 'prehistoria-trozo', { x: -42, y: -15, width: 84, height: 30 }, (g) => paintPole(g, -41, 0, 82, 0)).setScale(k).setY(-size * 0.36);
    return scene.add.container(0, 0, [pole, drawHand(scene, 60).setScale(k * 0.94).setY(size * 0.16)]);
  },
  'prehistoria-axe': (scene, v, _w, h) => scene.add.container(0, 0, [drawAxe(scene, v.size).setY(floorOf(h) - 14)]),
  'prehistoria-axe-row': (scene, v, _w, h) => {
    const step = 92;
    const base = h / 2 - 30;
    const at = (i: number): number => (i - (v.sizes.length - 1) / 2) * step;
    const g = scene.add.graphics();
    // El hueco, igual de alto que la fila para no decir el tamaño.
    const tall = Math.max(...v.sizes);
    g.lineStyle(5, COLORS.coral).strokeRoundedRect(at(v.hole) - 38, base - tall, 76, tall + 6, 14);
    const mark = scene.add.graphics().fillStyle(COLORS.coral).fillCircle(at(v.hole), base - tall / 2, 9);
    const axes = v.sizes.flatMap((size, i) => (i === v.hole ? [] : [drawAxe(scene, size).setPosition(at(i), base)]));
    return scene.add.container(0, 0, [card(scene, v.sizes.length * step + 40, h), g, mark, ...axes]);
  },
  'prehistoria-person': (scene, v, _w, h) => {
    const floor = floorOf(h);
    const rock = v.stone > 0 ? [bakeShared(scene, `prehistoria-roca-${v.stone}`, { x: -77, y: -v.stone, width: 154, height: v.stone }, (g) => paintRock(g, v.stone)).setPosition(0, floor)] : [];
    return scene.add.container(0, 0, [...rock, drawPerson(scene, v.height).setY(floor - v.stone)]);
  },
};

/** Respuestas altas, para lo que se compara de pie. */
const TALL = { prompt: { top: 156, bottom: 306 }, options: { top: 322, bottom: 700 } } as const;

export const SIZE_LOOKS: QuizLooks<'cave-fit' | 'longest-stick' | 'whose-print' | 'hand-spans' | 'tool-row' | 'who-is-taller'> = {
  'cave-fit': {
    // Cuatro respuestas de 204 caben en una fila a 4:3.
    area: { prompt: { top: 140, bottom: 400 }, options: { top: 430, bottom: 700 }, cell: [204, 220] },
    pictogram: (scene, size) => [bakeShared(scene, 'prehistoria-cueva-80', { x: -192, y: -CAVE_H - 2, width: 384, height: CAVE_H + 4 }, (g) => paintCave(g, 80)).setScale((size * 0.8) / 384).setY(size * 0.2)],
  },
  'longest-stick': {
    area: { ...TALL, cell: [170, 380] },
    pictogram: (scene, size) => {
      const k = size / 330;
      const stick = (length: number, x: number): Part => bakeShared(scene, `prehistoria-baston-${length}`, { x: -18, y: -length - 1, width: 36, height: length + 2 }, (g) => paintStick(g, length)).setScale(k * 1.3).setPosition(x * size, size * 0.34);
      return [stick(96, -0.16), stick(155, 0.14)];
    },
  },
  'whose-print': {
    area: { prompt: { top: 140, bottom: 370 }, options: { top: 400, bottom: 700 }, cell: [230, 220] },
    pictogram: (scene, size) => [drawPrint(scene, adult('smilodon')).setScale((size * 0.6) / PRINT.smilodon)],
  },
  'hand-spans': {
    area: { prompt: { top: 160, bottom: 430 }, options: { top: 470, bottom: 690 }, cell: [160, 160] },
    pictogram: (scene, size) => [drawHand(scene, 60).setScale((size * 0.42) / 60)],
  },
  'tool-row': {
    area: { prompt: { top: 140, bottom: 350 }, options: { top: 390, bottom: 690 }, cell: [150, 200] },
    pictogram: (scene, size) => [72, 104, 136].map((s, i) => drawAxe(scene, (s * size) / 230).setPosition((i - 1) * size * 0.25, size * 0.3)),
  },
  'who-is-taller': {
    area: { ...TALL, cell: [200, 380] },
    pictogram: (scene, size) => [0.42, 0.68].map((s, i) => drawPerson(scene, size * s).setPosition((i - 0.5) * size * 0.38, size * 0.36)),
  },
};
