/** Dibujos que comparten las mecánicas de los inventos: la paleta, los engranajes, los relojes, los cables y el bloque. */

import Phaser from 'phaser';
import type { Flaw, Side, Wire } from '../../../learning/challenges/light-bridge';
import { FONT } from '../../config';
import { BLOCK_SIZE } from '../../level-course';
import { bakeShared } from '../../ui/bake';

export const COPPER = 0xc77b45;
export const COPPER_DARK = 0x8e4f2b;
export const COPPER_LIGHT = 0xe9a873;
export const BRICK = 0x9b4b3a;
export const BRICK_DARK = 0x6e3229;
export const BRICK_LIGHT = 0xb96550;
export const IRON = 0x2e5e52;
export const IRON_DARK = 0x1d4038;
export const IRON_LIGHT = 0x4f8a78;
export const STEEL = 0x8c979b;
export const STEEL_DARK = 0x5c686d;
export const STEEL_LIGHT = 0xb9c2c4;
export const STEAM = 0xf4f1ea;
export const BRASS = 0xe0b04c;
export const BRASS_DARK = 0xa97b26;
export const NIGHT = 0x22333a;
export const WOOD = 0x7a5238;
export const PAPER = 0xfbf3e2;
export const PAPER_SHADE = 0xe6d5b4;
export const INK = 0x3a2a20;
export const INK_TEXT = '#3a2a20';
/** Agujas: la corta, roja; la larga, azul, en todos los relojes del mundo. */
export const SHORT_HAND = 0xd9482f;
export const LONG_HAND = 0x2e5e8c;
export const SIGNAL = 0xd9482f;
export const GOOD = 0x2f7d58;
export const WIRE = 0xb8632f;
export const WIRE_DARK = 0x6e3517;
export const LIVE = 0xffc23d;
export const LIGHT = 0xffe08a;
export const WATER = 0x4d93a3;
export const WATER_DARK = 0x2d6c7b;
export const WATER_LIGHT = 0xa8d8dd;

/** Centro del contenido de un bloque: la cara clara queda un poco por encima. */
export const FACE_Y = -3;
/** Sitio para dibujar en la cara de un bloque. */
export const FACE = 66;

const rad = Phaser.Math.DegToRad;
type G = Phaser.GameObjects.Graphics;

// --- Engranajes

const TONES: Readonly<Record<number, number>> = { [COPPER]: COPPER_DARK, [BRASS]: BRASS_DARK, [IRON_LIGHT]: IRON, [BRICK_LIGHT]: BRICK, [STEEL]: STEEL_DARK };
/** Colores de una fila, para distinguir las ruedas. */
export const ROW_COLORS = [BRASS, COPPER, IRON_LIGHT, BRICK_LIGHT] as const;

/** Radio en el que dos ruedas se tocan. `module` es el tamaño de un diente: las que encajan llevan el mismo. */
export const gearRadius = (teeth: number, module: number): number => (module * teeth) / 2;

/** Rueda de `teeth` dientes con un punto claro para ver el giro; con 0 grados, un diente mira a la derecha. */
export function gear(scene: Phaser.Scene, teeth: number, module: number, color: number): Phaser.GameObjects.Image {
  const rp = gearRadius(teeth, module);
  const ro = rp + module * 0.85;
  const ri = rp - module * 1.05;
  const size = Math.ceil(ro) + 2;
  return bakeShared(scene, `inventos-rueda-${teeth}-${module.toFixed(2)}-${color}`, { x: -size, y: -size, width: size * 2, height: size * 2 }, (g) => {
    const step = 360 / teeth;
    const points: Phaser.Math.Vector2[] = [];
    for (let k = 0; k < teeth; k++) {
      for (const [f, r] of [[-0.31, ri], [-0.15, ro], [0.15, ro], [0.31, ri]] as const) {
        const a = rad((k + f) * step);
        points.push(new Phaser.Math.Vector2(Math.cos(a) * r, Math.sin(a) * r));
      }
    }
    g.fillStyle(color).fillPoints(points, true);
    g.fillStyle(TONES[color] ?? NIGHT).fillCircle(0, 0, ri * 0.74);
    g.lineStyle(module * 1.2, color);
    const spokes = teeth < 12 ? 4 : 5;
    for (let k = 0; k < spokes; k++) {
      const a = rad((k * 360) / spokes);
      g.lineBetween(0, 0, Math.cos(a) * ri * 0.78, Math.sin(a) * ri * 0.78);
    }
    g.fillStyle(color).fillCircle(0, 0, Math.max(module * 1.1, ri * 0.24));
    g.fillStyle(NIGHT).fillCircle(0, 0, Math.max(module * 0.5, ri * 0.1));
    g.fillStyle(0xffffff).fillCircle(ri * 0.87, 0, module * 0.62);
  });
}

/** Centros y giro de partida de una fila horizontal de ruedas que encajan, centrada en 0. */
export function gearRow(teeth: readonly number[], module: number): { x: number; angle: number }[] {
  const width = teeth.reduce((a, t) => a + module * t, 0);
  let edge = -width / 2;
  let angle = 0;
  return teeth.map((t, i) => {
    const prev = teeth[i - 1];
    if (prev !== undefined) {
      // El hueco entre dientes de una cae sobre el diente de la otra.
      const f = ((((-angle * prev) / 360) % 1) + 1) % 1;
      angle = 180 - ((0.5 - f) * 360) / t;
    }
    const x = edge + (module * t) / 2;
    edge += module * t;
    return { x, angle };
  });
}

/** Flecha curva que gira alrededor de (0, 0) por arriba; `spin` 1, como las agujas del reloj. */
export function spinArrow(scene: Phaser.Scene, r: number, spin: 1 | -1, color = SIGNAL, thick = 7): Phaser.GameObjects.Image {
  const size = Math.ceil(r + thick * 2.6);
  return bakeShared(scene, `inventos-giro-${Math.round(r)}-${spin}-${color}-${thick}`, { x: -size, y: -size, width: size * 2, height: size * 2 }, (g) => {
    const [from, to] = spin === 1 ? [-200, -25] : [20, -155];
    g.lineStyle(thick, color).beginPath().arc(0, 0, r, rad(from), rad(to), spin === -1).strokePath();
    g.fillStyle(color).fillCircle(Math.cos(rad(from)) * r, Math.sin(rad(from)) * r, thick / 2);
    const a = rad(to);
    const t = a + (spin * Math.PI) / 2;
    const [x, y] = [Math.cos(a) * r, Math.sin(a) * r];
    const tip = (d: number, side: number): [number, number] => [x + Math.cos(t) * d - Math.sin(t) * side, y + Math.sin(t) * d + Math.cos(t) * side];
    g.fillTriangle(...tip(thick * 2.3, 0), ...tip(-thick * 0.6, thick * 1.9), ...tip(-thick * 0.6, -thick * 1.9));
  });
}

// --- Relojes

/** Lo que marcan las agujas: cualquier minuto, que los relojes también se paran. */
export interface FaceTime {
  h: number;
  m: number;
}

/** Ángulo de cada aguja, en grados desde las doce. */
export const hourAngle = (t: FaceTime): number => (t.h % 12) * 30 + t.m / 2;
export const minuteAngle = (t: FaceTime): number => t.m * 6;

export interface ClockFace extends Phaser.GameObjects.Container {
  hour: Phaser.GameObjects.Image;
  minute: Phaser.GameObjects.Image;
  set(t: FaceTime): ClockFace;
}

/** Aguja de `len` × `w` px que apunta arriba desde (0, 0). */
function hand(scene: Phaser.Scene, len: number, w: number, color: number): Phaser.GameObjects.Image {
  return bakeShared(scene, `inventos-aguja-${Math.round(len)}-${Math.round(w)}-${color}`, { x: -w, y: -len - w, width: w * 2, height: len + w * 2 }, (g) => g.fillStyle(color).fillRoundedRect(-w / 2, -len, w, len + w / 2, w / 2));
}

/** Reloj de radio `r`. Con `numbers`, las doce cifras; si no, rayas. */
export function clock(scene: Phaser.Scene, r: number, t: FaceTime, { numbers = false, rim = IRON as number } = {}): ClockFace {
  const size = Math.ceil(r) + 1;
  const face = bakeShared(scene, `inventos-esfera-${Math.round(r)}-${rim}-${numbers}`, { x: -size, y: -size, width: size * 2, height: size * 2 }, (g) => {
    g.fillStyle(rim).fillCircle(0, 0, r).fillStyle(PAPER).fillCircle(0, 0, r * 0.86);
    if (numbers) return;
    for (let i = 1; i <= 12; i++) {
      const big = i % 3 === 0;
      const a = rad(i * 30 - 90);
      const [from, to] = [r * (big ? 0.6 : 0.68), r * 0.78];
      g.lineStyle(r * (big ? 0.075 : 0.045), big ? 0x6e5a48 : 0xb5a78f).lineBetween(Math.cos(a) * from, Math.sin(a) * from, Math.cos(a) * to, Math.sin(a) * to);
    }
  });
  const parts: Phaser.GameObjects.GameObject[] = [face];
  if (numbers) for (let i = 1; i <= 12; i++) parts.push(clockNumber(scene, r, i));
  const hands = clockHands(scene, r, numbers);
  const c = scene.add.container(0, 0, [...parts, ...hands.parts]) as ClockFace;
  c.hour = hands.hour;
  c.minute = hands.minute;
  c.set = (time) => {
    hands.set(time);
    return c;
  };
  return c.set(t);
}

/** Las dos agujas y su eje, para una esfera de radio `r`. */
export function clockHands(scene: Phaser.Scene, r: number, short = true): { hour: ClockFace['hour']; minute: ClockFace['minute']; parts: Phaser.GameObjects.Image[]; set(t: FaceTime): void } {
  const minute = hand(scene, r * (short ? 0.54 : 0.64), Math.max(4, r * 0.1), LONG_HAND);
  const hour = hand(scene, r * 0.4, Math.max(6, r * 0.16), SHORT_HAND);
  const pin = bakeShared(scene, `inventos-eje-${Math.round(r)}`, { x: -r * 0.12, y: -r * 0.12, width: r * 0.24, height: r * 0.24 }, (g) => g.fillStyle(INK).fillCircle(0, 0, r * 0.1));
  return {
    hour,
    minute,
    parts: [minute, hour, pin],
    set(t) {
      hour.setAngle(hourAngle(t));
      minute.setAngle(minuteAngle(t));
    },
  };
}

/** Cifra de la hora `i` en una esfera de radio `r`. */
export function clockNumber(scene: Phaser.Scene, r: number, i: number): Phaser.GameObjects.Text {
  const a = rad(i * 30 - 90);
  return scene.add.text(Math.cos(a) * r * 0.69, Math.sin(a) * r * 0.69, String(i), { fontFamily: FONT, fontStyle: '800', fontSize: `${Math.round(r * 0.27)}px`, color: INK_TEXT }).setOrigin(0.5);
}

// --- Cables

const TO: Readonly<Record<Side, readonly [number, number]>> = { l: [-0.5, 0], r: [0.5, 0], u: [0, -0.5], d: [0, 0.5] };
/** Punto `t` (de 0 a 1) del cable que va del lado `a` al `b` de una casilla de lado 1, con la esquina redondeada. */
export function wirePoint(a: Side, b: Side, t: number): { x: number; y: number } {
  const [ax, ay] = TO[a];
  const [bx, by] = TO[b];
  // Recto o, en curva, un arco que pasa cerca del centro.
  const k = ax + bx === 0 && ay + by === 0 ? 0 : 1;
  const u = 1 - t;
  return k === 0 ? { x: ax * u + bx * t, y: ay * u + by * t } : { x: ax * u * u * u + bx * t * t * t + 3 * u * t * (ax * 0.3 * u + bx * 0.3 * t), y: ay * u * u * u + by * t * t * t + 3 * u * t * (ay * 0.3 * u + by * 0.3 * t) };
}

/** Partes del cable que se dibujan con cada defecto. */
const KEPT: Readonly<Record<Flaw | 'sano', readonly (readonly [number, number])[]>> = { sano: [[0, 1]], roto: [[0, 0.34], [0.66, 1]], corto: [[0.36, 0.64]], punta: [[0, 0.58]] };

function strokeWire(g: G, { a, b, flaw }: Wire, side: number, width: number, color: number): void {
  for (const [from, to] of KEPT[flaw ?? 'sano']) {
    const pts = Array.from({ length: 13 }, (_, i) => {
      const p = wirePoint(a, b, from + ((to - from) * i) / 12);
      return new Phaser.Math.Vector2(p.x * side, p.y * side);
    });
    g.lineStyle(width, WIRE_DARK).strokePoints(pts);
    g.lineStyle(width * 0.56, color).strokePoints(pts);
  }
  if (!flaw) return;
  // Hilos pelados donde se corta.
  for (const [from, to] of KEPT[flaw]) {
    for (const [t, dir] of [[from, -1], [to, 1]] as const) {
      if (t === 0 || t === 1) continue;
      const p = wirePoint(a, b, t);
      const q = wirePoint(a, b, Math.min(1, Math.max(0, t + dir * 0.01)));
      const ang = Math.atan2(q.y - p.y, q.x - p.x);
      for (const s of [-0.7, 0, 0.7]) g.lineStyle(Math.max(2, width * 0.2), COPPER_LIGHT).lineBetween(p.x * side, p.y * side, p.x * side + Math.cos(ang + s) * width, p.y * side + Math.sin(ang + s) * width);
    }
  }
}

/** Trozo de cable en una casilla de `side` px; `live`, con corriente. */
export function wire(scene: Phaser.Scene, w: Wire, side: number, width: number, live = false): Phaser.GameObjects.Image {
  const s = side / 2 + width;
  return bakeShared(scene, `inventos-cable-${w.a}${w.b}-${w.flaw ?? 'sano'}-${side}-${width}-${live}`, { x: -s, y: -s, width: s * 2, height: s * 2 }, (g) => strokeWire(g, w, side, width, live ? LIVE : WIRE));
}

/** Pila centrada en (0, 0), con su polo a la derecha. */
export function battery(scene: Phaser.Scene, w: number): Phaser.GameObjects.Image {
  return bakeShared(scene, `inventos-pila-${w}`, { x: -w / 2, y: -w * 0.4, width: w + 2, height: w * 0.8 }, (g) => {
    g.fillStyle(IRON).fillRoundedRect(-w * 0.5, -w * 0.34, w * 0.88, w * 0.68, 5);
    g.fillStyle(BRASS).fillRoundedRect(-w * 0.5, -w * 0.34, w * 0.28, w * 0.68, { tl: 5, bl: 5, tr: 0, br: 0 });
    g.fillStyle(STEEL).fillRect(w * 0.38, -w * 0.16, w * 0.12, w * 0.32);
    g.fillStyle(0xffffff).fillRect(-w * 0.02, -w * 0.04, w * 0.28, w * 0.08).fillRect(w * 0.08, -w * 0.14, w * 0.08, w * 0.28);
  });
}

/** Bombilla de `h` px de alto, centrada en su ampolla. */
export function bulb(scene: Phaser.Scene, h: number, on: boolean, base = STEEL as number): Phaser.GameObjects.Image {
  const k = h / 54;
  return bakeShared(scene, `inventos-bombilla-${Math.round(h)}-${on}-${base}`, { x: -20 * k, y: -22 * k, width: 40 * k, height: 56 * k }, (g) => {
    g.fillStyle(on ? 0xffd964 : 0xdde6e6).fillCircle(0, -3 * k, 17.5 * k).fillPoints([[-14, 7], [14, 7], [9, 17], [-9, 17]].map(([x, y]) => new Phaser.Math.Vector2(x! * k, y! * k)), true);
    g.lineStyle(2.4 * k, on ? 0xc2571f : STEEL).strokePoints([[-6, 15], [-5, 1], [0, 6], [5, 1], [6, 15]].map(([x, y]) => new Phaser.Math.Vector2(x! * k, y! * k)));
    g.fillStyle(0xffffff, 0.9).fillCircle(-7 * k, -10 * k, 3 * k);
    g.fillStyle(base).fillRoundedRect(-9 * k, 15 * k, 18 * k, 12 * k, 3 * k).fillStyle(NIGHT).fillRect(-6 * k, 27 * k, 12 * k, 4 * k);
  });
}

// --- Obra

/** Panel de cobre con la cara clara; (x, y) es la esquina de arriba a la izquierda. */
export function paintPanel(g: G, x: number, y: number, w: number, h: number): void {
  g.fillStyle(COPPER_DARK).fillRoundedRect(x, y + 6, w, h, 14);
  g.fillStyle(COPPER).fillRoundedRect(x, y, w, h, 14);
  g.fillStyle(PAPER).fillRoundedRect(x + 9, y + 9, w - 18, h - 18, 8);
  g.fillStyle(COPPER_DARK);
  for (const [px, py] of [[x + 6, y + h / 2], [x + w - 6, y + h / 2]] as const) g.fillCircle(px, py, 2.6);
}

/** Muro de ladrillo de `w` × `h` px: unos pocos ladrillos más oscuros, siempre los mismos. */
export function paintBricks(g: G, x: number, y: number, w: number, h: number, color = BRICK, shade = BRICK_DARK): void {
  g.fillStyle(color).fillRect(x, y, w, h);
  g.fillStyle(shade, 0.5);
  for (let j = 0, py = y + 6; py < y + h - 12; j++, py += 24) {
    for (let k = 0, px = x + (j % 2 ? 28 : 6); px < x + w - 20; k++, px += 46) if ((k * 7 + j * 13) % 5 < 2) g.fillRect(px, py, Math.min(34, x + w - px - 4), 13);
  }
}

/** Canal de agua, de `ground` al borde de abajo. */
export function paintCanal(g: G, x: number, width: number, ground: number): void {
  g.fillStyle(WATER_DARK).fillRect(x, ground, width, 102);
  g.fillStyle(WATER).fillRect(x, ground + 8, width, 42);
  g.fillStyle(WATER_LIGHT).fillRect(x, ground + 8, width, 5);
  g.fillStyle(WATER_LIGHT, 0.65);
  for (let k = 0, px = x + 22; px < x + width - 50; px += 88, k++) g.fillRoundedRect(px, ground + 30 + (k % 3) * 18, 36, 4, 2);
}

/** Bloque de cobre con remaches y la cara clara, el que se golpea en este mundo. */
export function drawBlock(scene: Phaser.Scene): Phaser.GameObjects.Image {
  const s = BLOCK_SIZE;
  return bakeShared(scene, 'inventos-bloque', { x: -s / 2, y: -s / 2, width: s, height: s + 6 }, (g) => {
    g.fillStyle(0x5b341d).fillRoundedRect(-s / 2, -s / 2 + 6, s, s, 14);
    g.fillStyle(COPPER).fillRoundedRect(-s / 2, -s / 2, s, s, 14);
    g.fillStyle(COPPER_LIGHT).fillRoundedRect(-s / 2 + 4, -s / 2 + 3, s - 8, 8, 5);
    g.fillStyle(PAPER).fillRoundedRect(-s / 2 + 7, -s / 2 + 7, s - 14, s - 16, 9);
    g.fillStyle(0x5b341d);
    for (const cx of [-1, 1]) for (const y of [-16, 10]) g.fillCircle(cx * (s / 2 - 4), y, 2.4);
  });
}

/** Luz cálida de `side` px de lado y bordes suaves. */
export function drawGlow(scene: Phaser.Scene, x: number, y: number, side: number): Phaser.GameObjects.Image {
  const r = 64;
  const image = bakeShared(scene, 'inventos-luz', { x: -r, y: -r, width: 2 * r, height: 2 * r }, (g) => {
    for (let k = 0; k < 8; k++) g.fillStyle(LIVE, 0.18).fillCircle(0, 0, r - k * 7);
  });
  return image.setPosition(x, y).setDisplaySize(side, side);
}

/** Nube de vapor de unos 90 px, centrada. */
export function steam(scene: Phaser.Scene): Phaser.GameObjects.Image {
  return bakeShared(scene, 'inventos-nube', { x: -46, y: -36, width: 92, height: 66 }, (g) => {
    g.fillStyle(STEAM);
    for (const [x, y, r] of [[-26, 4, 18], [0, -8, 25], [26, 2, 19], [2, 10, 17]] as const) g.fillCircle(x, y, r);
  });
}

/** Una nube que sube y se deshace. Para momentos sueltos: lo que se repite usa su reserva. */
export function puff(scene: Phaser.Scene, x: number, y: number, depth: number, scale = 0.6): void {
  const s = steam(scene).setPosition(x, y).setDepth(depth).setScale(scale * 0.4).setAlpha(0.9);
  scene.tweens.add({ targets: s, y: y - 90, x: x - 26, scale, alpha: 0, duration: 1100, ease: 'Sine.easeOut', onComplete: () => s.destroy() });
}

/** Chispas en (`x`, `y`): el cable no llega. */
export function sparks(scene: Phaser.Scene, x: number, y: number, depth: number, color = LIVE as number): void {
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.4;
    const s = scene.add.image(x, y, 'sparkle').setTint(color).setDepth(depth).setScale(0.5);
    scene.tweens.add({ targets: s, x: x + Math.cos(a) * 44, y: y + Math.sin(a) * 38, scale: 0.1, alpha: 0, duration: 420, ease: 'Quad.easeOut', onComplete: () => s.destroy() });
  }
}

/** Dibujo de `public/assets/svg` de pie en (`x`, `y`), de `h` px de alto. */
export function stand(scene: Phaser.Scene, key: string, x: number, y: number, h: number): Phaser.GameObjects.Image {
  const img = scene.add.image(x, y, key).setOrigin(0.5, 1);
  return img.setScale(h / img.height);
}
