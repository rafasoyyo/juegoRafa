/** Escenas de las pruebas del Renacimiento: el camino, el cuadro de la casa y los que miran. Las usan los dibujos y las vistas. */

import type Phaser from 'phaser';
import type { Detail, OnRoad, Viewer } from '../../../learning/quiz/worlds/mundo-9/kinds';
import { bakeShared } from '../../ui/bake';
import * as art from './art';

type Part = Phaser.GameObjects.GameObject;
type G = Phaser.GameObjects.Graphics;

/** Dibujo fijo de `w` × `h` px centrado en (0, 0). */
export const painted = (scene: Phaser.Scene, id: string, w: number, h: number, draw: (g: G) => void): Phaser.GameObjects.Image => bakeShared(scene, `renacimiento-${id}`, { x: -w / 2, y: -h / 2, width: w, height: h }, draw);

/** Camino que se aleja: tamaño natural. */
export const ROAD = { w: 760, h: 380, zoom: 1 } as const;
export const SMALL_ROAD = { w: 420, h: 380, zoom: 1.35 } as const;
type RoadSize = { readonly w: number; readonly h: number; readonly zoom: number };
/** De cerca a lejos: el pie de la cosa (desde arriba) y su tamaño. */
const DEPTH = [{ y: 366, size: 196 }, { y: 250, size: 108 }, { y: 158, size: 58 }] as const;

/** Sitio y tamaño de una cosa del camino, desde su centro. Lo lejano se junta hacia el medio. */
export function roadSpot({ depth, x }: Pick<OnRoad, 'depth' | 'x'>, road: RoadSize = ROAD): { x: number; y: number; size: number } {
  const { y, size: natural } = DEPTH[depth]!;
  const size = natural * road.zoom;
  const spread = [1, 0.74, 0.5][depth]!;
  return { x: (x - 0.5) * (road.w - 150) * spread, y: y - size * 0.45 - road.h / 2, size };
}

export function roadScene(scene: Phaser.Scene, items: readonly OnRoad[], id = 'camino', road: RoadSize = ROAD): Phaser.GameObjects.Container {
  const { w, h } = road;
  const back = painted(scene, id, w, h, (g) => {
    const [l, t] = [-w / 2, -h / 2];
    g.fillStyle(0xbfdfe2).fillRoundedRect(l, t, w, h, 18);
    g.fillStyle(0xf6e3b4).fillRect(l, t + 70, w, 50);
    g.fillStyle(0xa9c0a0).fillEllipse(-w * 0.27, t + 136, w * 0.5, 90).fillEllipse(w * 0.27, t + 132, w * 0.44, 74);
    g.fillStyle(art.SAGE).fillRoundedRect(l, t + 120, w, h - 120, { tl: 0, tr: 0, bl: 18, br: 18 });
    // El camino se estrecha: es lo que dice qué está lejos.
    g.fillStyle(0xe3c893).fillPoints([{ x: -26, y: t + 120 }, { x: 26, y: t + 120 }, { x: w * 0.395, y: h / 2 }, { x: -w * 0.395, y: h / 2 }] as Phaser.Math.Vector2[], true);
    g.fillStyle(0xcfae74);
    for (let k = 0; k < 6; k++) {
      const u = (k + 1) / 7;
      g.fillEllipse(Math.sin(k * 2.3) * w * 0.26 * u * u, t + 130 + (h - 150) * u * u, 60 * u + 8, 9 * u + 2);
    }
  });
  const things = [...items].sort((a, b) => b.depth - a.depth).map((item) => {
    const { x, y, size } = roadSpot(item, road);
    return art.cell(scene, item.art, size, x, y);
  });
  return scene.add.container(0, 0, [back, ...things]);
}

/** El cuadro de la casa. */
export const PICTURE = { w: 380, h: 320 } as const;
/** Centro y tamaño de cada parte, desde el centro del cuadro. */
export const DETAIL_AT: Readonly<Record<Detail, { x: number; y: number; size: number }>> = {
  sol: { x: -126, y: -104, size: 124 },
  nube: { x: -8, y: -112, size: 118 },
  pajaro: { x: 128, y: -72, size: 84 },
  cipres: { x: -128, y: 34, size: 176 },
  puerta: { x: 44, y: 91, size: 132 },
  bandera: { x: 28, y: -48, size: 92 },
  flor: { x: 138, y: 104, size: 84 },
};

export function pictureScene(scene: Phaser.Scene, gone: readonly Detail[] = [], changed: readonly Detail[] = []): Phaser.GameObjects.Container {
  const { w, h } = PICTURE;
  const back = painted(scene, 'cuadro-fondo', w + 28, h + 34, (g) => {
    g.fillStyle(art.WOOD_DEEP).fillRoundedRect(-w / 2 - 14, -h / 2 - 8, w + 28, h + 24, 10);
    g.fillStyle(art.BRASS_DARK).fillRoundedRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 26, 10);
    g.fillStyle(art.BRASS).fillRoundedRect(-w / 2 - 9, -h / 2 - 9, w + 18, h + 16, 7);
    g.fillStyle(0x8fc3d6).fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle(0xcfe3d8).fillRect(-w / 2, -10, w, 90);
    g.fillStyle(0xa9c0a0).fillEllipse(74, 62, 150, 90);
    g.fillStyle(art.SAGE).fillRect(-w / 2, 62, w, h / 2 - 62);
    g.fillStyle(art.SAGE_DARK, 0.4).fillEllipse(-110, 126, 130, 14).fillEllipse(140, 140, 84, 12);
  });
  const parts: Part[] = [back];
  const put = (name: string, at: { x: number; y: number; size: number }): void => void parts.push(art.cell(scene, name, at.size, at.x, at.y));
  const has = (d: Detail): boolean => !gone.includes(d);
  for (const d of ['sol', 'nube', 'pajaro', 'cipres', 'bandera'] as const) if (has(d)) put(`cu-${d}`, DETAIL_AT[d]);
  put('cu-casa', { x: 18, y: 48, size: 196 });
  put(changed.includes('puerta') ? 'cu-puerta-b' : 'cu-puerta-a', DETAIL_AT.puerta);
  if (has('flor')) put('cu-flor', DETAIL_AT.flor);
  return scene.add.container(0, 0, parts);
}

/** Dibujo enmarcado: lo que ha pintado alguien. */
export function framed(scene: Phaser.Scene, name: string, size: number): Phaser.GameObjects.Container {
  const back = painted(scene, 'marco', 160, 168, (g) => art.paintPanel(g, -80, -80, 160, 160));
  return scene.add.container(0, 0, [back, art.cell(scene, name, 118)]).setScale(size / 160);
}

/** Rayas de la mirada, de los ojos a la cosa. */
const gaze = (scene: Phaser.Scene, id: string, x: number, y: number, x2: number, y2: number): Phaser.GameObjects.Image =>
  painted(scene, `mirada-${id}`, 560, 340, (g) => {
    g.lineStyle(6, art.TILE_RED);
    art.dashes(g, x, y, x2, y2, 11);
  });

const TABLE_Y = 96;
/** Mesa con sus cosas y los que la miran, cada uno desde su sitio. */
export function lookScene(scene: Phaser.Scene, arts: readonly string[], viewers: readonly Viewer[], hidden?: string, drawing?: string): { parts: Part[]; w: number; h: number } {
  const wide = arts.length > 1 || hidden ? 300 : 170;
  const table = painted(scene, `mesa-${wide}`, 560, 340, (g) => {
    g.fillStyle(art.WOOD_LIGHT).fillRoundedRect(-wide / 2, TABLE_Y, wide, 16, 5);
    g.fillStyle(art.WOOD_DARK).fillRect(-wide / 2 + 14, TABLE_Y + 16, 14, 34).fillRect(wide / 2 - 28, TABLE_Y + 16, 14, 34);
    if (!hidden) return;
    // El muro tapa lo que hay detrás.
    g.fillStyle(art.TILE_DARK).fillRect(-4, TABLE_Y - 170, 24, 170);
    g.fillStyle(art.TILE_RED).fillRect(-10, TABLE_Y - 170, 22, 170);
    g.fillStyle(art.OCHRE).fillRect(-16, TABLE_Y - 180, 42, 14);
  });
  const SIZE = 148;
  // El pie de las cosas queda a 0,4 casillas de su centro.
  const y = TABLE_Y - SIZE * 0.4;
  const parts: Part[] = [table];
  const xs = hidden ? [-82] : arts.length > 1 ? [-70, 70] : [0];
  arts.forEach((name, k) => parts.push(art.cell(scene, name, SIZE, xs[k]!, y)));
  if (hidden) parts.push(art.cell(scene, hidden, SIZE, 88, y));
  const side = wide / 2 + 76;
  for (const who of viewers) {
    if (who === 'lalo') parts.push(art.cell(scene, 'lalo', 116, 0, -100), gaze(scene, 'lalo', 0, -48, 0, -22));
    else if (who === 'fox') parts.push(art.cell(scene, 'fox', 150, -side, TABLE_Y - 4), gaze(scene, `fox-${wide}`, -side + 50, TABLE_Y - 24, xs[0]! - 52, y + 6));
    else parts.push(art.cell(scene, 'inventora', 150, side, TABLE_Y - 2), gaze(scene, `inv-${wide}`, side - 46, TABLE_Y - 30, 52, y + 6));
  }
  // Sin Lalo arriba sobra el techo.
  const [top, bottom] = [viewers.includes('lalo') ? -152 : TABLE_Y - 184, TABLE_Y + 50];
  const shift = drawing ? -92 : 0;
  for (const p of parts as Phaser.GameObjects.Image[]) p.setPosition(p.x + shift, p.y - (top + bottom) / 2);
  if (!drawing) return { parts, w: viewers.includes('fox') ? 2 * side + 130 : wide + 30, h: bottom - top };
  parts.push(framed(scene, drawing, 196).setPosition(side + 88, 0));
  return { parts, w: 2 * (side + 188), h: bottom - top };
}

/** Cómo ve Rufo la jarra: desde lo alto de una torre, desde el pie, de lejos o con un muro en medio. */
export function viewScene(scene: Phaser.Scene, from: 'arriba' | 'abajo' | 'lejos' | 'tapada'): Part[] {
  const ground = 92;
  const box = (x: number, top: number, w: number): ((g: G) => void) => (g) => {
    g.fillStyle(art.STONE).fillRect(x - w / 2, top, w, ground - top);
    g.fillStyle(art.STONE_DARK).fillRect(x + w / 2 - 10, top, 10, ground - top);
    g.fillStyle(art.STONE_LIGHT).fillRect(x - w / 2 - 6, top - 8, w + 12, 12);
  };
  const [fox, jar] = { arriba: [[-62, -62], [58, 62]], abajo: [[-62, 62], [58, -62]], lejos: [[-92, 66], [96, 74]], tapada: [[-78, 62], [78, 62]] }[from] as [[number, number], [number, number]];
  const back = painted(scene, `vista-${from}`, 250, 210, (g) => {
    g.fillStyle(0xd9ecec).fillRoundedRect(-125, -105, 250, 210, 14);
    g.fillStyle(art.SAGE).fillRoundedRect(-125, ground, 250, 105 - ground, { tl: 0, tr: 0, bl: 14, br: 14 });
    if (from === 'arriba') box(-62, -24, 84)(g);
    if (from === 'abajo') box(58, -24, 84)(g);
    if (from === 'tapada') box(0, -54, 34)(g);
    if (from === 'lejos') g.fillStyle(0xe3c893).fillTriangle(-110, ground, 120, ground - 6, 120, ground + 4);
  });
  const far = from === 'lejos' ? 0.46 : 1;
  const parts: Part[] = [back, art.cell(scene, 'jarra-f', 80 * far, jar[0], jar[1]), art.cell(scene, 'fox', 88, fox[0], fox[1])];
  if (from !== 'tapada') {
    const d = Math.hypot(jar[0] - fox[0], jar[1] - fox[1]);
    const [ux, uy] = [(jar[0] - fox[0]) / d, (jar[1] - fox[1]) / d];
    parts.push(painted(scene, `vista-mirada-${from}`, 250, 210, (g) => {
      g.lineStyle(5, art.TILE_RED);
      art.dashes(g, fox[0] + ux * 46, fox[1] + uy * 46, jar[0] - ux * 40 * far, jar[1] - uy * 40 * far, 8);
    }));
  }
  return parts;
}
