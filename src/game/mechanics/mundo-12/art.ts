/** Dibujos que comparten las mecánicas de la inteligencia artificial: la paleta, las tarjetas, los cestos, la regla, el robot y el bloque. */

import Phaser from 'phaser';
import { isThing, type Card, type CardColor, type CardShape, type CardSize, type Kin, type Trait } from '../../../learning/challenges/robot-cards';
import { BLOCK_SIZE } from '../../level-course';
import { bakeShared } from '../../ui/bake';

export const CREAM = 0xf1e6cc;
export const CREAM_DARK = 0xcdb98f;
export const CREAM_LIGHT = 0xfff8e8;
export const BRASS = 0xc8934a;
export const BRASS_DARK = 0x8e6128;
export const NIGHT = 0x15223f;
export const NIGHT_LIGHT = 0x2a3c66;
export const STEEL = 0x8492ab;
export const STEEL_DARK = 0x54617c;
export const GLOW = 0xffe7a3;
export const MINT = 0x5fd6c4;
export const MINT_DARK = 0x2f9a8c;
export const GOOD = 0x2f9a63;
export const BAD = 0xd8433a;
export const PAPER = 0xfffcf4;
export const PAPER_EDGE = 0xdccba5;

export const PAINT: Readonly<Record<CardColor, number>> = { rojo: 0xd8433a, azul: 0x2d6fc4, amarillo: 0xf0b429, verde: 0x3f9a53, naranja: 0xe98a2b };
const PAINT_DARK: Readonly<Record<CardColor, number>> = { rojo: 0xa93029, azul: 0x22559a, amarillo: 0xc48c14, verde: 0x2e7740, naranja: 0xb96616 };

/** Centro del contenido de un bloque: la cara clara queda un poco por encima. */
export const FACE_Y = -3;
/** Sitio para dibujar en la cara de un bloque. */
export const FACE = 62;

type G = Phaser.GameObjects.Graphics;
type Img = Phaser.GameObjects.Image;
type Box = Phaser.GameObjects.Container;
const vec = (x: number, y: number): Phaser.Math.Vector2 => new Phaser.Math.Vector2(x, y);

// --- Tarjetas

/** Lo que ocupa una forma de su tarjeta. */
const SIZE_K: Readonly<Record<CardSize, number>> = { grande: 0.94, mediano: 0.7, pequeno: 0.46 };

function paintShape(g: G, s: CardShape, r: number): void {
  if (s === 'circulo') g.fillCircle(0, 0, r);
  else if (s === 'cuadrado') g.fillRoundedRect(-r * 0.9, -r * 0.9, r * 1.8, r * 1.8, r * 0.08);
  else if (s === 'redondeado') g.fillRoundedRect(-r * 0.95, -r * 0.95, r * 1.9, r * 1.9, r * 0.56);
  else if (s === 'triangulo') g.fillPoints([vec(0, -r), vec(r * 1.05, r * 0.82), vec(-r * 1.05, r * 0.82)], true);
  else g.fillPoints(Array.from({ length: 10 }, (_, k) => vec(Math.cos((k * Math.PI) / 5 - Math.PI / 2) * (k % 2 ? r * 0.46 : r * 1.04), Math.sin((k * Math.PI) / 5 - Math.PI / 2) * (k % 2 ? r * 0.46 : r * 1.04) + r * 0.06)), true);
}

/** Forma de color de `side` px, centrada. */
export function shapeImage(scene: Phaser.Scene, s: CardShape, color: number, side: number): Img {
  const r = side / 2;
  return bakeShared(scene, `ia-forma-${s}-${color}-${Math.round(side)}`, { x: -r - 3, y: -r - 3, width: side + 6, height: side + 6 }, (g) => {
    g.fillStyle(color);
    paintShape(g, s, r * 0.94);
  });
}

/** Imagen de `public/assets/svg`, centrada, que cabe en `w` × `h` px. */
export function picture(scene: Phaser.Scene, key: string, w: number, h = w): Img {
  const img = scene.add.image(0, 0, key);
  return img.setScale(Math.min(w / img.width, h / img.height));
}

/** Lo que hay en una tarjeta, sin su marco. */
export function cardFigure(scene: Phaser.Scene, c: Card, side: number): Img {
  return isThing(c) ? picture(scene, `ia-obj-${c.thing}`, side) : shapeImage(scene, c.shape, PAINT[c.color], side * SIZE_K[c.size]);
}

/** Marco de tarjeta de `side` px: igual en todas, para que solo cambie lo que importa. */
export function plate(scene: Phaser.Scene, side: number, edge = PAPER_EDGE, w = side): Img {
  return bakeShared(scene, `ia-tarjeta-${Math.round(w)}-${Math.round(side)}-${edge}`, { x: -w / 2 - 1, y: -side / 2 - 1, width: w + 2, height: side + 8 }, (g) => {
    const r = side * 0.14;
    g.fillStyle(0x0b1428, 0.22).fillRoundedRect(-w / 2, -side / 2 + 5, w, side, r);
    g.fillStyle(edge).fillRoundedRect(-w / 2, -side / 2, w, side, r);
    g.fillStyle(PAPER).fillRoundedRect(-w / 2 + side * 0.055, -side / 2 + side * 0.055, w - side * 0.11, side * 0.89, r * 0.75);
  });
}

/** Tarjeta de `side` px, centrada. */
export function card(scene: Phaser.Scene, c: Card, side: number): Box {
  return scene.add.container(0, 0, [plate(scene, side), cardFigure(scene, c, side * 0.78)]);
}

/** Hueco de tarjeta, con borde a trazos. */
export function slot(scene: Phaser.Scene, side: number, color = GLOW): Img {
  return bakeShared(scene, `ia-hueco-${Math.round(side)}-${color}`, { x: -side / 2 - 3, y: -side / 2 - 3, width: side + 6, height: side + 6 }, (g) => {
    g.fillStyle(0xffffff, 0.1).fillRoundedRect(-side / 2, -side / 2, side, side, side * 0.14);
    g.lineStyle(4, color);
    const h = side / 2 - 2;
    for (let k = -2; k <= 2; k++) {
      const d = (k * side) / 5.4;
      for (const s of [-h, h]) g.lineBetween(d - side * 0.055, s, d + side * 0.055, s).lineBetween(s, d - side * 0.055, s, d + side * 0.055);
    }
  });
}

/** Cesto de color de `w` px de ancho, centrado. */
export function basket(scene: Phaser.Scene, color: CardColor, w: number): Img {
  return bakeShared(scene, `ia-cesto-${color}-${Math.round(w)}`, { x: -w / 2 - 2, y: -w * 0.42, width: w + 4, height: w * 0.84 }, (g) => {
    const h = w * 0.58;
    g.lineStyle(w * 0.07, PAINT_DARK[color]).beginPath().arc(0, -h * 0.28, w * 0.3, Math.PI, 0).strokePath();
    g.fillStyle(PAINT[color]).fillPoints([vec(-w * 0.46, -h * 0.3), vec(w * 0.46, -h * 0.3), vec(w * 0.36, h * 0.68), vec(-w * 0.36, h * 0.68)], true);
    g.fillStyle(PAINT_DARK[color]).fillPoints([vec(w * 0.16, -h * 0.3), vec(w * 0.46, -h * 0.3), vec(w * 0.36, h * 0.68), vec(w * 0.06, h * 0.68)], true);
    g.fillStyle(0xffffff, 0.28).fillRect(-w * 0.4, h * 0.02, w * 0.8, h * 0.1).fillRect(-w * 0.37, h * 0.32, w * 0.74, h * 0.1);
    g.fillStyle(PAINT[color]).fillRoundedRect(-w * 0.5, -h * 0.42, w, h * 0.24, h * 0.1);
  });
}

/** Marca de bien o de mal, de `side` px. */
export function mark(scene: Phaser.Scene, ok: boolean, side: number): Img {
  const r = side / 2;
  return bakeShared(scene, `ia-marca-${ok}-${Math.round(side)}`, { x: -r - 1, y: -r - 1, width: side + 2, height: side + 2 }, (g) => {
    g.fillStyle(0xffffff).fillCircle(0, 0, r).fillStyle(ok ? GOOD : BAD).fillCircle(0, 0, r * 0.88);
    g.lineStyle(r * 0.28, 0xffffff);
    if (ok) g.strokePoints([vec(-r * 0.42, 0), vec(-r * 0.1, r * 0.34), vec(r * 0.44, -r * 0.34)]);
    else g.lineBetween(-r * 0.34, -r * 0.34, r * 0.34, r * 0.34).lineBetween(-r * 0.34, r * 0.34, r * 0.34, -r * 0.34);
  });
}

// --- La regla

const KIN_KEY: Readonly<Record<Kin, string>> = { animal: 'huella', fruta: 'fruta', vehiculo: 'rueda', cosa: 'caja' };

/** Dibujo de un rasgo, de `s` px: mancha de color, silueta de la forma, huella, fruta o rueda, y grande o pequeño. */
function traitIcon(scene: Phaser.Scene, t: Trait, s: number): Img {
  const r = s / 2;
  return bakeShared(scene, `ia-rasgo-${t.is}-${t.v}-${Math.round(s)}`, { x: -r - 1, y: -r - 1, width: s + 2, height: s + 2 }, (g) => {
    if (t.is === 'color') {
      // Una mancha de pintura: sin forma, para que solo se vea el color.
      g.fillStyle(PAINT[t.v]).fillCircle(0, 0, r * 0.62);
      for (const [x, y, k] of [[-0.56, -0.3, 0.32], [0.5, -0.46, 0.36], [0.6, 0.3, 0.26], [-0.34, 0.6, 0.3], [0.2, 0.66, 0.24], [-0.12, -0.68, 0.2]] as const) g.fillCircle(x * r, y * r, k * r);
      g.fillStyle(0xffffff, 0.45).fillCircle(-r * 0.24, -r * 0.24, r * 0.14);
    } else if (t.is === 'forma') {
      g.fillStyle(MINT);
      paintShape(g, t.v, r * 0.92);
      g.fillStyle(NIGHT);
      paintShape(g, t.v, r * 0.62);
    } else if (t.is === 'tamano') {
      const big = t.v === 'grande';
      g.fillStyle(MINT, big ? 1 : 0.35).fillRoundedRect(-r * 0.95, -r * 0.55, r * 1.2, r * 1.4, r * 0.14);
      g.fillStyle(MINT, big ? 0.35 : 1).fillRoundedRect(r * 0.4, r * 0.3, r * 0.52, r * 0.55, r * 0.1);
    } else if (KIN_KEY[t.v] === 'huella') {
      g.fillStyle(MINT).fillEllipse(0, r * 0.34, r * 1.05, r * 0.85);
      for (const [x, y] of [[-0.66, -0.12], [-0.25, -0.56], [0.25, -0.56], [0.66, -0.12]] as const) g.fillEllipse(x * r, y * r, r * 0.34, r * 0.48);
    } else if (KIN_KEY[t.v] === 'fruta') {
      g.fillStyle(MINT).fillCircle(-r * 0.24, r * 0.2, r * 0.56).fillCircle(r * 0.24, r * 0.2, r * 0.56);
      g.fillEllipse(r * 0.3, -r * 0.66, r * 0.56, r * 0.28).fillRect(-r * 0.05, -r * 0.72, r * 0.11, r * 0.5);
    } else if (KIN_KEY[t.v] === 'rueda') {
      g.fillStyle(MINT).fillCircle(0, 0, r * 0.88).fillStyle(NIGHT).fillCircle(0, 0, r * 0.56).fillStyle(MINT).fillCircle(0, 0, r * 0.22);
      g.lineStyle(r * 0.13, MINT);
      for (let k = 0; k < 3; k++) g.lineBetween(Math.cos((k * Math.PI) / 3) * r * 0.6, Math.sin((k * Math.PI) / 3) * r * 0.6, -Math.cos((k * Math.PI) / 3) * r * 0.6, -Math.sin((k * Math.PI) / 3) * r * 0.6);
    } else g.fillStyle(MINT).fillRoundedRect(-r * 0.75, -r * 0.6, r * 1.5, r * 1.3, r * 0.14);
  });
}

/** La regla entera: sus rasgos, uno al lado del otro, de `s` px cada uno. */
export function ruleIcon(scene: Phaser.Scene, rule: readonly Trait[], s: number): Box {
  const step = s * 1.1;
  return scene.add.container(0, 0, rule.map((t, k) => traitIcon(scene, t, s).setX((k - (rule.length - 1) / 2) * step)));
}

// --- El robot

export type RobotPose = 'down' | 'point' | 'up' | 'tray' | 'salta';
export type RobotFace = 'on' | 'doubt' | 'thanks' | 'off';

/** Medidas del dibujo: de sus 170 de alto, los pies están en 168 y el centro de la pantalla en (60, 54). */
const ROBOT_W = 140;
const ROBOT_TALL = 170;
const SCREEN = { x: 60, y: 54, w: 72, h: 46 };
const FACE_COLOR = GLOW;

/** Los ojos, en unidades del dibujo y centrados en la pantalla. */
function eyes(scene: Phaser.Scene, face: Exclude<RobotFace, 'off'>, k: number): Img {
  const w = SCREEN.w * k;
  const h = SCREEN.h * k;
  return bakeShared(scene, `ia-ojos-${face}-${k.toFixed(2)}`, { x: -w / 2, y: -h / 2, width: w, height: h }, (g) => {
    g.fillStyle(FACE_COLOR);
    if (face === 'on') for (const x of [-14, 14]) g.fillRoundedRect((x - 5) * k, -9 * k, 10 * k, 18 * k, 5 * k);
    else if (face === 'doubt') {
      // Un ojo a medio cerrar y el otro arriba: piensa.
      g.fillRoundedRect(-19 * k, 1 * k, 11 * k, 7 * k, 3 * k).fillRoundedRect(9 * k, -11 * k, 10 * k, 17 * k, 5 * k);
      g.fillStyle(MINT);
      for (const x of [-6, 0, 6]) g.fillCircle(x * k, 17 * k, 1.8 * k);
    } else {
      g.lineStyle(4.5 * k, FACE_COLOR);
      for (const x of [-14, 14]) g.beginPath().arc(x * k, 4 * k, 8 * k, Math.PI * 1.1, Math.PI * 1.9).strokePath();
    }
  });
}

/** El pequeño robot: (0, 0) es el suelo entre sus pies. Parpadea solo y enseña lo que piensa en su pantalla. */
export class Robot {
  readonly root: Box;
  private readonly body: Img;
  private readonly faces: Readonly<Record<Exclude<RobotFace, 'off'>, Img>>;
  private readonly k: number;
  private shown: Box | Img | undefined;
  private now: RobotFace = 'on';
  private bubble: Box | undefined;

  constructor(private readonly scene: Phaser.Scene, x: number, y: number, readonly height: number, pose: RobotPose = 'down', face: RobotFace = 'on') {
    this.k = height / ROBOT_TALL;
    this.body = scene.add.image(0, 0, `ia-robot-${pose}`).setOrigin((SCREEN.x + 4) / ROBOT_W, 168 / ROBOT_TALL);
    this.body.setScale(height / this.body.height);
    this.faces = { on: eyes(scene, 'on', this.k), doubt: eyes(scene, 'doubt', this.k), thanks: eyes(scene, 'thanks', this.k) };
    const all = Object.values(this.faces);
    for (const f of all) f.setY(this.screenY);
    this.root = scene.add.container(x, y, [this.body, ...all]);
    this.face(face);
    scene.tweens.add({ targets: this.faces.on, scaleY: 0.1, duration: 90, yoyo: true, repeat: -1, repeatDelay: 3300, delay: 1500 });
  }

  /** Altura de la pantalla respecto a los pies. */
  get screenY(): number {
    return (SCREEN.y - 168) * this.k;
  }

  pose(pose: RobotPose): this {
    this.body.setTexture(`ia-robot-${pose}`);
    return this;
  }

  face(face: RobotFace): this {
    this.now = face;
    for (const [name, img] of Object.entries(this.faces)) img.setVisible(name === face && !this.shown);
    return this;
  }

  /** Enseña algo en su pantalla (`w` × `h` px); sin nada, vuelven los ojos. */
  show(what?: Box | Img, w = 1, h = w): this {
    this.shown?.destroy();
    this.shown = what;
    if (what) {
      const fit = Math.min((SCREEN.w * 0.86 * this.k) / w, (SCREEN.h * 0.84 * this.k) / h);
      what.setPosition(0, this.screenY).setScale(what.scaleX * fit, what.scaleY * fit);
      this.root.add(what);
    }
    return this.face(this.now);
  }

  /** Proyecta algo sobre su cabeza, en un cuadro de luz de `w` × `h` px. Sin nada, lo apaga. */
  project(what?: Box | Img, w = 0, h = 0): this {
    this.bubble?.destroy();
    this.bubble = undefined;
    if (!what) return this;
    const back = bakeShared(this.scene, `ia-proyeccion-${Math.round(w)}-${Math.round(h)}`, { x: -w / 2 - 4, y: -h / 2 - 4, width: w + 8, height: h + 26 }, (g) => {
      g.fillStyle(MINT, 0.4).fillTriangle(-12, h / 2, 12, h / 2, 0, h / 2 + 20);
      g.fillStyle(MINT).fillRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 16).fillStyle(NIGHT).fillRoundedRect(-w / 2, -h / 2, w, h, 13);
    });
    this.bubble = this.scene.add.container(0, -this.height - h / 2 - 18, [back, what]).setScale(0);
    this.root.add(this.bubble);
    this.scene.tweens.add({ targets: this.bubble, scale: 1, duration: 220, ease: 'Back.easeOut' });
    return this;
  }

  /** Salta de contento `times` veces. */
  hop(times = 2): void {
    const y = this.root.y;
    this.scene.tweens.add({ targets: this.root, y: { from: y, to: y - 18 }, duration: 150, yoyo: true, repeat: times - 1, ease: 'Sine.easeOut', onComplete: () => this.root.setY(y) });
  }

  /** Mueve la cabeza de lado a lado: no es eso. */
  shake(): void {
    const x = this.root.x;
    this.scene.tweens.add({ targets: this.root, x: { from: x - 4, to: x + 4 }, duration: 80, yoyo: true, repeat: 3, onComplete: () => this.root.setX(x) });
  }
}

// --- Obra

/** Panel de metal crema con la cara azul noche; (x, y) es la esquina de arriba a la izquierda. */
export function paintPanel(g: G, x: number, y: number, w: number, h: number): void {
  g.fillStyle(CREAM_DARK).fillRoundedRect(x - 7, y - 1, w + 14, h + 14, 20);
  g.fillStyle(CREAM).fillRoundedRect(x - 7, y - 7, w + 14, h + 14, 20);
  g.fillStyle(NIGHT).fillRoundedRect(x, y, w, h, 14);
}

/** Fondo de un foso, de `ground` al borde de abajo: noche con puntos de luz unidos, como una constelación. */
export function paintPit(g: G, x: number, width: number, ground: number): void {
  g.fillStyle(0x0e1730).fillRect(x, ground, width, 102);
  g.fillStyle(0x1a2850).fillRect(x, ground + 52, width, 50);
  const pts = Array.from({ length: Math.max(3, Math.round(width / 74)) }, (_, k) => vec(x + 30 + k * 74, ground + 46 + ((k * 37) % 42)));
  g.lineStyle(2, MINT, 0.35);
  for (let k = 1; k < pts.length; k++) if (pts[k]!.x < x + width - 12) g.lineBetween(pts[k - 1]!.x, pts[k - 1]!.y, pts[k]!.x, pts[k]!.y);
  for (const p of pts) if (p.x < x + width - 12) g.fillStyle(MINT, 0.3).fillCircle(p.x, p.y, 8).fillStyle(GLOW).fillCircle(p.x, p.y, 3.4);
  for (const ex of [x, x + width - 12]) g.fillStyle(STEEL_DARK).fillRect(ex, ground, 12, 102).fillStyle(STEEL).fillRect(ex, ground, 5, 102);
}

/** Bloque de metal crema con la cara clara, el que se golpea en este mundo. */
export function drawBlock(scene: Phaser.Scene): Img {
  const s = BLOCK_SIZE;
  return bakeShared(scene, 'ia-bloque', { x: -s / 2, y: -s / 2, width: s, height: s + 6 }, (g) => {
    g.fillStyle(BRASS_DARK).fillRoundedRect(-s / 2, -s / 2 + 6, s, s, 16);
    g.fillStyle(BRASS).fillRoundedRect(-s / 2, -s / 2, s, s, 16);
    g.fillStyle(0xe5ba78).fillRoundedRect(-s / 2 + 5, -s / 2 + 3, s - 10, 7, 4);
    g.fillStyle(PAPER).fillRoundedRect(-s / 2 + 7, -s / 2 + 7, s - 14, s - 16, 10);
    g.fillStyle(MINT);
    for (const x of [-1, 1]) g.fillCircle(x * (s / 2 - 3.6), -2, 2.4);
  });
}

/** Luz cálida de `side` px de lado y bordes suaves. */
export function drawGlow(scene: Phaser.Scene, x: number, y: number, side: number, color = GLOW): Img {
  const r = 64;
  const image = bakeShared(scene, `ia-luz-${color}`, { x: -r, y: -r, width: 2 * r, height: 2 * r }, (g) => {
    for (let k = 0; k < 8; k++) g.fillStyle(color, 0.18).fillCircle(0, 0, r - k * 7);
  });
  return image.setPosition(x, y).setDisplaySize(side, side);
}

/** Chispas en (`x`, `y`). Para momentos sueltos. */
export function sparks(scene: Phaser.Scene, x: number, y: number, depth: number, color = GLOW, spread = 46): void {
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2 + 0.4;
    const s = scene.add.image(x, y, 'sparkle').setTint(color).setDepth(depth).setScale(0.6);
    scene.tweens.add({ targets: s, x: x + Math.cos(a) * spread, y: y + Math.sin(a) * spread * 0.86, scale: 0.1, alpha: 0, duration: 520, ease: 'Quad.easeOut', onComplete: () => s.destroy() });
  }
}

/** Dibujo de `public/assets/svg` de pie en (`x`, `y`), de `h` px de alto. */
export function stand(scene: Phaser.Scene, key: string, x: number, y: number, h: number): Img {
  const img = scene.add.image(x, y, key).setOrigin(0.5, 1);
  return img.setScale(h / img.height);
}
