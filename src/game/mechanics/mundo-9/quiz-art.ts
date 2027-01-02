/** Dibujos y zonas de las pruebas de la bandera del Renacimiento. */

import type Phaser from 'phaser';
import type { Light, QUIZ_KINDS, Visual } from '../../../learning/quiz/worlds/mundo-9/kinds';
import { bakeShared } from '../../ui/bake';
import type { QuizLooks, VisualDrawers } from '../view-entry';
import * as art from './art';
import { lookScene, painted, PICTURE, pictureScene, roadScene, SMALL_ROAD, viewScene } from './quiz-pictures';
import { blueprintView, clothesLineView, nearFarView, spotDifferenceView } from './quiz-views';

type Part = Phaser.GameObjects.GameObject;
type Box = Phaser.GameObjects.Container;

/** El modelo lleva detrás un panel; las respuestas, no: ya tienen su botón. */
const isPrompt = (h: number): boolean => h > 200;
/** Lo que puede ocupar un modelo: más ancho que el hueco común, que es para dibujos cuadrados. */
const PROMPT_W = 1.8;

/** Ajusta a `w` × `h` un dibujo de `nw` × `nh` centrado en (0, 0), con su panel si es el modelo. `max`: lo más que se agranda. */
function fit(scene: Phaser.Scene, parts: Part[], nw: number, nh: number, w: number, h: number, max = 2.4, panel = true): Box {
  const slab = panel && isPrompt(h);
  const pad = slab ? 30 : 0;
  const k = Math.min(max, ((isPrompt(h) ? w * PROMPT_W : w) - pad * 2) / nw, (h - pad * 2) / nh);
  const inner = scene.add.container(0, 0, parts).setScale(k);
  if (!slab) return scene.add.container(0, 0, [inner]);
  const sw = Math.max(170, nw * k + pad * 2);
  const sh = Math.max(150, nh * k + pad * 2);
  const back = bakeShared(scene, `renacimiento-panel-${Math.round(sw)}-${Math.round(sh)}`, { x: -sw / 2, y: -sh / 2, width: sw, height: sh + 8 }, (g) => art.paintPanel(g, -sw / 2, -sh / 2, sw, sh));
  return scene.add.container(0, 0, [back, inner]);
}

const SIDE = 120;

/** Agua con el reflejo dentro; `part`, el barco, ya vuelto o sin volver. */
function inWater(scene: Phaser.Scene, part: Phaser.GameObjects.Image): Part[] {
  const back = painted(scene, 'agua', 150, 136, (g) => {
    g.fillStyle(art.WATER_DARK).fillRoundedRect(-75, -68, 150, 136, 14);
    g.fillStyle(art.WATER).fillRoundedRect(-75, -68, 150, 130, 14);
    g.fillStyle(art.WATER_LIGHT).fillRect(-68, -62, 136, 5);
    for (const [x, y] of [[-58, 40], [20, 48], [34, -34], [-64, -20]] as const) g.fillStyle(art.WATER_LIGHT, 0.7).fillRoundedRect(x, y, 30, 4, 2);
  });
  return [back, part.setAlpha(0.92)];
}

const LAMP: Readonly<Record<Light, readonly [number, number]>> = { izq: [-98, -6], der: [98, -6], alto: [0, -106] };

/** Sombra en el suelo, al otro lado de la luz. */
const shadowOf = (scene: Phaser.Scene, light: Light): Phaser.GameObjects.Image =>
  painted(scene, `sombra-${light}`, 280, 200, (g) => {
    g.fillStyle(art.WOOD_DEEP, 0.5);
    if (light === 'alto') {
      g.fillEllipse(0, 50, 86, 16);
      return;
    }
    const d = light === 'izq' ? 1 : -1;
    g.fillPoints(([[-24, 48], [22, 48], [112, 26], [118, 12], [98, 8], [70, 16]] as const).map(([x, y]) => ({ x: x * d, y })) as Phaser.Math.Vector2[], true);
  });

const DARK_END = [0xd3e6f0, 0x9cc3db, 0x5f9ac2, 0x356e9c, 0x1c4266] as const;

export const QUIZ_VISUALS: VisualDrawers<Visual> = {
  'renacimiento-art': (scene, v, w, h) => {
    const image = art.cell(scene, v.art, SIDE).setAngle(v.angle ?? 0).setFlipX(v.flip ?? false).setFlipY(v.water === 'espejo');
    if (v.water) return fit(scene, inWater(scene, image), 150, 136, w, h, 1.6);
    return fit(scene, [image], SIDE, SIDE / art.artRatio(v.art), w, h, 2);
  },
  'renacimiento-row': (scene, v, w, h) => {
    const signs = (name: string): boolean => name.startsWith('signo-') && name !== 'signo-hueco';
    // Las cosas vistas desde arriba son redondas y pequeñas: se juntan y se agrandan.
    const [step, side] = v.on === 'plan' ? [92, 142] : [112, 108];
    const widths = v.arts.map((name) => (signs(name) ? 74 : step));
    const total = widths.reduce((a, b) => a + b, 0);
    let x = -total / 2;
    const parts: Part[] = v.arts.map((name, i) => {
      x += widths[i]!;
      return art.cell(scene, name, signs(name) ? 92 : side, x - widths[i]! / 2, 0);
    });
    if (v.on === 'plan') parts.unshift(painted(scene, `prado-${v.arts.length}`, total + 24, 132, (g) => g.fillStyle(0xdce6c8).fillRoundedRect(-total / 2 - 12, -66, total + 24, 132, 16)));
    if (v.on === 'suelo') parts.unshift(painted(scene, `suelo-${v.arts.length}`, total + 24, 132, (g) => g.fillStyle(art.SAGE).fillRoundedRect(-total / 2 - 12, 42, total + 24, 12, 6)));
    return fit(scene, parts, total + (v.on ? 24 : 0), v.on ? 132 : 112, w, h, 1.7);
  },
  'renacimiento-mirror': (scene, v, w, h) => {
    if (v.axis === 'agua') {
      const place = painted(scene, 'agua-hueco', 240, 220, (g) => {
        g.fillStyle(art.WATER_DARK).fillRoundedRect(-120, 8, 240, 100, 12);
        g.fillStyle(art.WATER).fillRoundedRect(-120, 8, 240, 94, 12);
        g.fillStyle(art.WATER_LIGHT).fillRect(-114, 8, 228, 6);
        g.fillStyle(0xffffff, 0.35).fillRoundedRect(-58, 20, 116, 78, 12);
        g.lineStyle(5, art.TILE_DARK);
        for (const [a, b, c, d] of [[-58, 20, 58, 20], [-58, 98, 58, 98], [-58, 20, -58, 98], [58, 20, 58, 98]] as const) art.dashes(g, a, b, c, d, 8);
      });
      return fit(scene, [place, art.cell(scene, v.art, 128, 0, -46)], 240, 220, w, h, 1.6);
    }
    const side = 210;
    // La media casilla empieza a 18 de 84 del borde izquierdo: vuelta, su corte cae sobre el espejo.
    const off = (side * 24) / 84;
    const wing = v.art.startsWith('mariposa');
    const half = art.cell(scene, v.art, side, -off, 0).setFlipX(true);
    const glass = painted(scene, `espejo-${wing}`, 250, 200, (g) => {
      g.fillStyle(0xffffff, 0.5).fillRoundedRect(12, -86, 108, 172, 14);
      g.lineStyle(5, art.TILE_DARK);
      for (const [a, b, c, d] of [[12, -86, 120, -86], [12, 86, 120, 86], [120, -86, 120, 86]] as const) art.dashes(g, a, b, c, d, 9);
      g.fillStyle(art.BRASS).fillRoundedRect(-5, -98, 10, 196, 5).fillStyle(0xd9ecec).fillRect(-2, -90, 4, 180);
    });
    const parts: Part[] = [half, glass];
    if (wing) parts.push(art.cell(scene, 'cuerpo', side, 0, 0));
    return fit(scene, parts, 250, 200, w, h, 1.5);
  },
  'renacimiento-line': (scene, v, w, h) => {
    const width = v.n * 92;
    const image = painted(scene, `cuerda-${v.n}-${v.dark}`, width + 20, 130, (g) => {
      g.fillStyle(art.WOOD_DARK).fillRoundedRect(-width / 2, -58, width, 8, 4);
      for (let k = 0; k < v.n; k++) {
        const t = Math.round((k * 4) / (v.n - 1));
        g.fillStyle(DARK_END[v.dark ? 4 - t : t]!).fillRect(-width / 2 + k * 92 + 12, -50, 68, 92);
      }
    });
    return fit(scene, [image], width + 20, 130, w, h, 1.4);
  },
  'renacimiento-shadow': (scene, v, w, h) => {
    const parts: Part[] = [painted(scene, 'suelo-sombra', 280, 200, (g) => g.fillStyle(art.OCHRE_DARK).fillRoundedRect(-134, 54, 268, 8, 4))];
    if (v.show === 'sombra') parts.push(shadowOf(scene, v.light));
    parts.push(art.cell(scene, v.art, 148, 0, -8));
    if (v.show === 'luz') parts.push(art.cell(scene, 'lampara', 112, ...LAMP[v.light]));
    // Con la luz en alto se necesita más sitio por arriba.
    return fit(scene, [scene.add.container(0, 36, parts)], 250, 206, w, h, 1.5);
  },
  'renacimiento-look': (scene, v, w, h) => {
    const { parts, w: nw, h: nh } = lookScene(scene, v.arts, v.viewers, v.hidden, v.drawing);
    return fit(scene, parts, nw, nh, w, h, 1.3);
  },
  'renacimiento-view': (scene, v, w, h) => fit(scene, viewScene(scene, v.from), 250, 210, w, h, 1.3),
  // Dos cosas en un camino, para elegir el cuadro: casi cuadrado, y más grandes.
  'renacimiento-road': (scene, v, w, h) => fit(scene, [roadScene(scene, v.items, 'camino-cuadro', SMALL_ROAD)], SMALL_ROAD.w, SMALL_ROAD.h, w, h, 1, false),
  'renacimiento-picture': (scene, v, w, h) => fit(scene, [pictureScene(scene, v.gone, v.changed)], PICTURE.w + 28, PICTURE.h + 34, w, h, 1.2, false),
  // Los sitios que se tocan dentro de la escena los dibuja la vista.
  'renacimiento-item': (scene) => scene.add.container(0, 0),
  'renacimiento-spot': (scene) => scene.add.container(0, 0),
  'renacimiento-detail': (scene) => scene.add.container(0, 0),
};

/** Dibujos del pictograma: casilla, sitio y ancho, en fracciones de su círculo. */
const pics = (...list: readonly (readonly [name: string, x: number, y: number, w: number, flip?: boolean])[]) => (scene: Phaser.Scene, size: number): Part[] =>
  list.map(([name, x, y, w, flip]) => art.cell(scene, name, w * size, x * size, y * size).setFlipX(flip ?? false));

/** Zonas de un modelo apaisado y tres respuestas. */
const area = (cell: readonly [number, number] = [200, 184]): { prompt: { top: number; bottom: number }; options: { top: number; bottom: number }; cell: [number, number] } => ({
  prompt: { top: 140, bottom: 410 },
  options: { top: 440, bottom: 700 },
  cell: [cell[0], cell[1]],
});

export const QUIZ_LOOKS: QuizLooks<(typeof QUIZ_KINDS)[number]> = {
  'mix-colors': { area: area([240, 170]), pictogram: pics(['bote-y', -0.17, 0, 0.46], ['bote-b', 0.17, 0, 0.46]) },
  'light-dark': { area: area([160, 184]), pictogram: pics(['tela-azul-1', -0.18, 0, 0.36], ['tela-azul-5', 0.18, 0, 0.36]), view: clothesLineView },
  'art-mirror': { area: area(), pictogram: pics(['mariposa-0', 0.12, 0, 0.62], ['mariposa-0', -0.12, 0, 0.62, true], ['cuerpo', 0, 0, 0.62]) },
  'near-far': { area: area(), pictogram: pics(['carro', 0.1, 0.08, 0.56], ['carro', -0.22, -0.2, 0.24]), view: nearFarView },
  'top-view': { area: area([250, 176]), pictogram: pics(['torre', -0.14, 0, 0.56], ['torre-t', 0.2, 0.06, 0.4]) },
  'shadow-artist': { area: area([230, 184]), pictogram: pics(['jarra-f', -0.14, 0, 0.46], ['jarra-f-n', 0.18, 0, 0.46]) },
  'half-face': { area: area(), pictogram: pics(['cara-a-10', 0, 0, 0.66]) },
  'pattern-tiles': { area: area(), pictogram: pics(['azulejo-c', 0, 0, 0.62]) },
  blueprint: { area: area(), pictogram: pics(['p-2-r-1', 0, 0, 0.74]), view: blueprintView },
  'who-sees': { area: area([230, 190]), pictogram: pics(['lalo', -0.16, -0.06, 0.42], ['jarra-t', 0.2, 0.1, 0.4]) },
  'spot-difference': { area: area([250, 210]), pictogram: pics(['cu-casa', -0.03, 0.04, 0.58], ['cu-sol', 0.2, -0.2, 0.3]), view: spotDifferenceView },
  'workshop-review': { area: area(), pictogram: pics(['pagina', 0, 0, 0.76], ['dibujo-10', 0, 0, 0.58]) },
};
