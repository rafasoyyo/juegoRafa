/** Dibujos que comparten las mecánicas del universo: la paleta, las flechas, las luces, los planetas, los alienígenas y el bloque. */

import Phaser from 'phaser';
import type { Board } from '../../../learning/challenges/arrow-robot';
import type { Light } from '../../../learning/challenges/ship-lights';
import type { Alien, Clue } from '../../../learning/challenges/shuttle';
import type { Dir } from '../../../learning/quiz/types';
import { BLOCK_SIZE } from '../../level-course';
import { bakeShared } from '../../ui/bake';

export const NIGHT = 0x23264f;
export const SKY = 0x3a3676;
export const INK = 0x1b1d40;
export const INK_TEXT = '#1b1d40';
export const STAR = 0xffd76a;
export const STAR_DARK = 0xe0ae3a;
export const TEAL = 0x5fe0c8;
export const MAGENTA = 0xf07fb8;
export const ORANGE = 0xff9a52;
export const ORANGE_DARK = 0xd9632f;
export const BLUE = 0x5aa9ff;
export const BLUE_DARK = 0x3778c8;
export const GREEN = 0x6ccb7a;
export const HULL = 0xe9e6f2;
export const HULL_SHADE = 0xbdb8d0;
export const METAL = 0x8e8aa8;
export const METAL_DARK = 0x6a6688;
export const PANEL = 0xc9c5da;
export const PAPER = 0xfbfafe;
export const PALE = 0xf4f1fa;
export const DUST = 0xdad8e8;
export const MOON = 0xa3a0be;
export const MOON_DARK = 0x8683a6;
export const PIT = 0x5b5887;
export const ICE = 0xb7e8f6;
export const ICE_DARK = 0x6fb2d8;
export const GOOD = 0x2fa866;
export const BAD = 0xe5484d;

/** Centro del contenido de un bloque: la cara clara queda un poco por encima. */
export const FACE_Y = -4;

type G = Phaser.GameObjects.Graphics;
type P = readonly [number, number];
const V = (points: readonly P[]): Phaser.Math.Vector2[] => points.map(([x, y]) => new Phaser.Math.Vector2(x, y));

/** Estrella de cinco puntas de radio `r`. */
export function paintStar(g: G, x: number, y: number, r: number, color = STAR): void {
  g.fillStyle(color).fillPoints(
    V(Array.from({ length: 10 }, (_, k): P => {
      const q = k % 2 === 0 ? r : r * 0.48;
      return [x + q * Math.sin((k * Math.PI) / 5), y - q * Math.cos((k * Math.PI) / 5)];
    })),
    true,
  );
}

export function star(scene: Phaser.Scene, r: number, color = STAR): Phaser.GameObjects.Image {
  return bakeShared(scene, `universo-estrella-${r}-${color}`, { x: -r - 1, y: -r - 1, width: 2 * r + 2, height: 2 * r + 2 }, (g) => paintStar(g, 0, 0, r, color));
}

/** Luz suave de `side` px de lado. */
export function glow(scene: Phaser.Scene, x: number, y: number, side: number, color = STAR as number): Phaser.GameObjects.Image {
  const r = 64;
  const image = bakeShared(scene, `universo-halo-${color}`, { x: -r, y: -r, width: 2 * r, height: 2 * r }, (g) => {
    for (let k = 0; k < 8; k++) g.fillStyle(color, 0.17).fillCircle(0, 0, r - k * 7);
  });
  return image.setPosition(x, y).setDisplaySize(side, side);
}

// --- Flechas

const TURN: Readonly<Record<Dir, number>> = { up: 0, right: 90, down: 180, left: -90 };

/** Flecha gruesa hacia arriba, de `size` px, girada `deg` grados. */
function arrowAt(scene: Phaser.Scene, deg: number, size: number, color: number): Phaser.GameObjects.Image {
  const a = Phaser.Math.DegToRad(deg);
  const [s, c] = [(Math.sin(a) * size) / 30, (Math.cos(a) * size) / 30];
  const r = size * 0.66;
  return bakeShared(scene, `universo-flecha-${deg}-${size}-${color}`, { x: -r, y: -r, width: 2 * r, height: 2 * r }, (g) => {
    const shape: P[] = [[0, -15], [14, 1], [5.5, 1], [5.5, 15], [-5.5, 15], [-5.5, 1], [-14, 1]];
    const points = V(shape.map(([x, y]): P => [x * c - y * s, x * s + y * c]));
    g.fillStyle(color).fillPoints(points, true).lineStyle(size * 0.1, color).strokePoints(points, true, true);
  });
}

export const arrow = (scene: Phaser.Scene, d: Dir, size: number, color = INK as number): Phaser.GameObjects.Image => arrowAt(scene, TURN[d], size, color);

const SLANT = { up: 0, down: 180, right: 90, 'up-right': 45, 'down-right': 135 } as const;
export const heading = (scene: Phaser.Scene, d: keyof typeof SLANT, size: number, color = INK as number): Phaser.GameObjects.Image => arrowAt(scene, SLANT[d], size, color);

/** Hueco con el borde a trazos, de lado `side`. */
export function slot(scene: Phaser.Scene, side: number, color = ORANGE as number): Phaser.GameObjects.Image {
  const h = side / 2;
  return bakeShared(scene, `universo-hueco-${side}-${color}`, { x: -h - 3, y: -h - 3, width: side + 6, height: side + 6 }, (g) => {
    g.fillStyle(color, 0.14).fillRoundedRect(-h, -h, side, side, 7).lineStyle(3, color);
    const step = side / 4;
    for (let k = 0; k < 4; k++) {
      const from = -h + k * step + step * 0.2;
      const to = from + step * 0.6;
      g.lineBetween(from, -h, to, -h).lineBetween(from, h, to, h).lineBetween(-h, from, -h, to).lineBetween(h, from, h, to);
    }
  });
}

// --- El robot y su cuadrícula

export interface Grid {
  /** Centro de una casilla. */
  at(row: number, col: number): { x: number; y: number };
  cell: number;
  robot: Phaser.GameObjects.Image;
  battery: Phaser.GameObjects.Image | undefined;
  /** Todo lo que se ha creado, de atrás adelante. */
  parts: Phaser.GameObjects.Image[];
}

const ROBOT_FACE = 0.86;

/** Cuadrícula del robot, centrada en (`cx`, `cy`). */
export function grid(scene: Phaser.Scene, b: Pick<Board, 'rows' | 'cols' | 'start' | 'craters'> & Partial<Pick<Board, 'goal'>>, cell: number, cx: number, cy: number): Grid {
  const [w, h] = [b.cols * cell, b.rows * cell];
  const key = `universo-rejilla-${b.rows}-${b.cols}-${cell}-${b.craters.map((c) => `${c.row}${c.col}`).join('')}`;
  const base = bakeShared(scene, key, { x: -w / 2 - 10, y: -h / 2 - 10, width: w + 20, height: h + 20 }, (g) => {
    g.fillStyle(METAL).fillRoundedRect(-w / 2 - 9, -h / 2 - 9, w + 18, h + 18, 13);
    g.fillStyle(NIGHT).fillRoundedRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 8);
    g.fillStyle(0x3b4080);
    for (let r = 0; r < b.rows; r++) for (let c = 0; c < b.cols; c++) g.fillRoundedRect(-w / 2 + c * cell + 2, -h / 2 + r * cell + 2, cell - 4, cell - 4, 6);
    for (const { row, col } of b.craters) {
      const [x, y] = [-w / 2 + (col + 0.5) * cell, -h / 2 + (row + 0.5) * cell];
      g.fillStyle(MOON).fillEllipse(x, y, cell * 0.82, cell * 0.6).fillStyle(0x15163a).fillEllipse(x, y + cell * 0.03, cell * 0.62, cell * 0.38);
    }
  }).setPosition(cx, cy);
  const at = (row: number, col: number): { x: number; y: number } => ({ x: cx - w / 2 + (col + 0.5) * cell, y: cy - h / 2 + (row + 0.5) * cell });
  const put = (key: string, row: number, col: number, size: number): Phaser.GameObjects.Image => {
    const p = at(row, col);
    const img = scene.add.image(p.x, p.y, key);
    return img.setScale((cell * size) / img.height);
  };
  const battery = b.goal ? put('universo-bateria', b.goal.row, b.goal.col, 0.78) : undefined;
  const robot = put('universo-robot', b.start.row, b.start.col, ROBOT_FACE);
  return { at, cell, robot, battery, parts: [base, ...(battery ? [battery] : []), robot] };
}

// --- Luces

export const LIGHT_COLOR: Readonly<Record<Light, number>> = { azul: BLUE, verde: GREEN, magenta: MAGENTA, amarilla: STAR };
/** Nota de cada luz, en la escala de `universo-luz`. */
export const LIGHT_NOTE: Readonly<Record<Light, number>> = { azul: 0, verde: 1, magenta: 2, amarilla: 3 };

/** Figura de la luz, para no depender solo del color. */
function paintMark(g: G, l: Light, q: number): void {
  g.fillStyle(NIGHT);
  if (l === 'azul') g.fillCircle(0, 0, q);
  else if (l === 'verde') g.fillTriangle(0, -q * 1.25, q * 1.2, q * 0.85, -q * 1.2, q * 0.85);
  else if (l === 'magenta') g.fillRect(-q * 0.95, -q * 0.95, q * 1.9, q * 1.9);
  else g.fillPoints(V([[0, -q * 1.4], [q * 1.4, 0], [0, q * 1.4], [-q * 1.4, 0]]), true);
}

/** Luz de radio `r`; apagada, solo un aro con su figura dentro o, sin `l`, vacío. */
export function lamp(scene: Phaser.Scene, l: Light | undefined, r: number, on = true): Phaser.GameObjects.Image {
  const s = r + 3;
  return bakeShared(scene, `universo-lampara-${l}-${r}-${on}`, { x: -s, y: -s, width: 2 * s, height: 2 * s }, (g) => {
    if (!l) return void g.fillStyle(0x3b4080).fillCircle(0, 0, r).lineStyle(3, METAL).strokeCircle(0, 0, r);
    g.fillStyle(on ? LIGHT_COLOR[l] : 0x4a4a78).fillCircle(0, 0, r);
    if (on) {
      g.fillStyle(0xffffff, 0.4).fillCircle(-r * 0.42, -r * 0.46, r * 0.2);
      paintMark(g, l, r * 0.42);
    }
  });
}

// --- Alienígenas y sus pistas

/** Busto de un alienígena de `h` px de alto, centrado. */
export function alien(scene: Phaser.Scene, a: Alien, h: number): Phaser.GameObjects.Container {
  const layers = [
    ...(a.antennae ? [`universo-alien-antenas-${a.color}`] : []),
    `universo-alien-${a.color}`,
    ...(a.skin === 'lisa' ? [] : [`universo-alien-${a.skin}-${a.color}`]),
    `universo-alien-ojos-${a.eyes}-${a.color}`,
  ];
  const images = layers.map((key) => scene.add.image(0, 0, key));
  for (const img of images) img.setScale(h / img.height);
  return scene.add.container(0, 0, images);
}

export const ALIEN_COLOR: Readonly<Record<Alien['color'], number>> = { verde: 0x6cbf7a, violeta: 0xa68ce0, naranja: 0xf0a56a, azul: 0x79b8e8 };

function paintClue(g: G, c: Clue): void {
  if (c.trait === 'antennae') {
    g.fillStyle(0xb5b0cc).slice(0, 27, 25, Math.PI, 2 * Math.PI).fillPath();
    g.lineStyle(5, INK).beginPath().moveTo(-8, 2).lineTo(-12, -12).lineTo(-19, -16).strokePath().beginPath().moveTo(8, 2).lineTo(12, -12).lineTo(19, -16).strokePath();
    g.fillStyle(STAR_DARK).fillCircle(-20, -17, 6).fillCircle(20, -17, 6);
  } else if (c.trait === 'eyes') {
    const spots: P[] = c.value === 1 ? [[0, 0]] : c.value === 2 ? [[-12, 0], [12, 0]] : [[-17, 7], [0, -9], [17, 7]];
    const r = c.value === 1 ? 15 : c.value === 2 ? 11 : 9;
    for (const [x, y] of spots) g.fillStyle(INK).fillCircle(x, y, r + 2.5).fillStyle(0xffffff).fillCircle(x, y, r).fillStyle(INK).fillCircle(x, y, r * 0.5);
  } else if (c.trait === 'color') {
    g.fillStyle(ALIEN_COLOR[c.value]).fillCircle(0, 7, 16).fillTriangle(-13.5, -1, 13.5, -1, 0, -23);
  } else {
    g.fillStyle(0xb5b0cc).fillRoundedRect(-23, -23, 46, 46, 12);
    if (c.value === 'rayas') for (const x of [-13, 0, 13]) g.lineStyle(7, INK).lineBetween(x - 3, -13, x + 3, 13);
    else for (const [x, y, r] of [[-11, -10, 5], [10, -12, 6.5], [-2, 4, 6], [13, 9, 5], [-14, 13, 4.5]] as const) g.fillStyle(INK).fillCircle(x, y, r);
  }
  if (c.not) g.lineStyle(7, BAD).lineBetween(-22, -22, 22, 22).lineBetween(22, -22, -22, 22);
}

/** Pista en su ficha clara de `side` px. */
export function clue(scene: Phaser.Scene, c: Clue, side: number): Phaser.GameObjects.Image {
  const img = bakeShared(scene, `universo-pista-${c.trait}-${c.value}-${c.not ?? false}`, { x: -32, y: -32, width: 64, height: 64 }, (g) => {
    g.fillStyle(PALE).fillRoundedRect(-30, -30, 60, 60, 12);
    paintClue(g, c);
  });
  return img.setScale(side / 60);
}

// --- Cielo y suelo

/** Planeta de radio `r`, con `rings` anillos. */
export function planet(scene: Phaser.Scene, r: number, color: number, shade: number, rings = 0): Phaser.GameObjects.Image {
  const wide = r * (rings > 0 ? 1.45 + 0.27 * (rings - 1) : 1) + 3;
  return bakeShared(scene, `universo-planeta-${Math.round(r)}-${color}-${rings}`, { x: -wide, y: -Math.max(r + 2, wide * 0.5), width: 2 * wide, height: 2 * Math.max(r + 2, wide * 0.5) }, (g) => {
    const ring = (k: number, front: boolean): void => {
      const [rx, ry] = [r * (1.35 + 0.27 * k), r * (0.3 + 0.08 * k)];
      const points = Array.from({ length: 21 }, (_, i): P => {
        const a = (i / 20) * Math.PI * (front ? 1 : -1);
        const [x, y] = [Math.cos(a) * rx, Math.sin(a) * ry];
        return [x * 0.97 + y * 0.24, -x * 0.24 + y * 0.97];
      });
      g.lineStyle(Math.max(3, r * 0.1), 0xe3b65c, front ? 1 : 0.7).strokePoints(V(points));
    };
    for (let k = 0; k < rings; k++) ring(k, false);
    g.fillStyle(shade).fillCircle(0, 0, r);
    g.fillStyle(color).fillPoints(V(lit(r)), true);
    for (let k = 0; k < rings; k++) ring(k, true);
  });
}

/** Contorno de la parte iluminada: el disco menos una media luna abajo a la derecha. */
function lit(r: number): P[] {
  const out: P[] = [];
  for (let i = 0; i <= 20; i++) {
    const a = Math.PI * (0.75 + i / 20);
    out.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  for (let i = 1; i < 20; i++) {
    const a = Math.PI * (-0.25 + i / 20);
    const [u, v] = [Math.cos(a) * r, Math.sin(a) * r];
    // Se aplasta hacia la diagonal.
    const d = (u + v) / 2;
    out.push([u - d * 0.62, v - d * 0.62]);
  }
  return out;
}

/** Cráter con cristales de hielo, de `ground` al borde de abajo. */
export function paintCrater(g: G, x: number, width: number, ground: number): void {
  g.fillStyle(0x34356a).fillRect(x, ground, width, 102).fillStyle(PIT).fillRect(x, ground + 46, width, 56);
  const peaks: readonly (readonly [number, number, number])[] = [[0, 26, 34], [24, 32, 52], [54, 30, 40]];
  for (let px = x + 8; px < x + width - 84; px += 104) {
    for (const [dx, w, h] of peaks) {
      g.fillStyle(ICE).fillTriangle(px + dx, ground + 100, px + dx + w, ground + 100, px + dx + w / 2, ground + 100 - h);
      g.fillStyle(ICE_DARK).fillTriangle(px + dx + w / 2, ground + 100, px + dx + w, ground + 100, px + dx + w / 2, ground + 100 - h);
    }
  }
}

/** Roca plana de `w` × `h` px: (0, 0) es el centro de su cara de arriba. */
export function paintRock(g: G, w: number, h: number, light: number, dark: number): void {
  const k = w / 2;
  g.fillStyle(dark).fillPoints(V([[-k, 3], [-k * 0.86, 0], [k * 0.88, 0], [k, 4], [k * 0.84, h * 0.66], [k * 0.3, h], [-k * 0.46, h * 0.94], [-k * 0.88, h * 0.6]]), true);
  g.fillStyle(light).fillPoints(V([[-k, 3], [-k * 0.86, 0], [k * 0.88, 0], [k, 4], [k * 0.4, h * 0.46], [-k * 0.4, h * 0.5]]), true);
  g.fillStyle(dark).fillEllipse(-k * 0.3, h * 0.2, k * 0.34, h * 0.13).fillEllipse(k * 0.45, h * 0.18, k * 0.24, h * 0.1);
}

/** Pared de la estación: paneles con remaches y una franja naranja. */
export function paintWall(g: G, x: number, y: number, w: number, h: number): void {
  g.fillStyle(0x4a4c82).fillRect(x, y, w, h).fillStyle(0x34366a).fillRect(x, y, w, 16);
  g.fillStyle(ORANGE).fillRect(x, y + h - 10, w, 5);
  for (let px = x + 70; px < x + w - 20; px += 84) g.fillStyle(0x3d3f72).fillRect(px, y + 16, 4, h - 16);
  g.fillStyle(0x6a6c9c);
  for (let px = x + 14; px < x + w - 8; px += 42) g.fillCircle(px, y + 27, 2.6);
}

/** Pantalla con marco metálico; (`x`, `y`) es la esquina de arriba a la izquierda. */
export function paintScreen(g: G, x: number, y: number, w: number, h: number): void {
  g.fillStyle(METAL_DARK).fillRoundedRect(x, y + 5, w, h, 18).fillStyle(METAL).fillRoundedRect(x, y, w, h, 18).fillStyle(NIGHT).fillRoundedRect(x + 9, y + 9, w - 18, h - 18, 12);
}

/** Tarjeta clara con marco metálico, para las cuentas y las palabras. */
export function paintCard(g: G, x: number, y: number, w: number, h: number): void {
  g.fillStyle(METAL_DARK).fillRoundedRect(x, y + 6, w, h, 18).fillStyle(METAL).fillRoundedRect(x, y, w, h, 18).fillStyle(PALE).fillRoundedRect(x + 8, y + 8, w - 16, h - 16, 12);
}

/** Bloque azul de la estación, con la cara clara. */
export function drawBlock(scene: Phaser.Scene): Phaser.GameObjects.Image {
  const s = BLOCK_SIZE;
  return bakeShared(scene, 'universo-bloque', { x: -s / 2, y: -s / 2, width: s, height: s + 6 }, (g) => {
    g.fillStyle(0x1c1e45).fillRoundedRect(-s / 2, -s / 2 + 6, s, s, 14);
    g.fillStyle(0x4c78c2).fillRoundedRect(-s / 2, -s / 2, s, s, 14);
    g.fillStyle(TEAL).fillRoundedRect(-s / 2 + 4, -s / 2 + 4, s - 8, s - 12, 11);
    g.fillStyle(PALE).fillRoundedRect(-s / 2 + 7, -s / 2 + 7, s - 14, s - 18, 8);
    g.fillStyle(METAL);
    for (const cx of [-1, 1]) for (const y of [-s / 2 + 14, s / 2 - 19]) g.fillCircle(cx * (s / 2 - 14), y, 2.4);
  });
}

// --- Momentos sueltos (lo que se repite usa su reserva)

/** Motas que salen de un punto: polvo de luna, chispas o destellos. */
export function burst(scene: Phaser.Scene, x: number, y: number, depth: number, color = DUST as number, n = 7, far = 54): void {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + 0.4;
    const s = scene.add.image(x, y, 'sparkle').setTint(color).setDepth(depth).setScale(0.5);
    scene.tweens.add({ targets: s, x: x + Math.cos(a) * far, y: y + Math.sin(a) * far * 0.8, scale: 0.1, alpha: 0, duration: 520, ease: 'Quad.easeOut', onComplete: () => s.destroy() });
  }
}

/** Dibujo de `public/assets/svg` de pie en (`x`, `y`), de `h` px de alto. */
export function stand(scene: Phaser.Scene, key: string, x: number, y: number, h: number): Phaser.GameObjects.Image {
  const img = scene.add.image(x, y, key).setOrigin(0.5, 1);
  return img.setScale(h / img.height);
}
