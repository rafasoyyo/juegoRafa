import Phaser from 'phaser';
import { COLORS, GAME_H, MAX_W } from '../config';
import { INK, mixColor, pitWall, skyKey, type Ambient, type GroundStyle } from '../levels/ambients';
import { horizonRainbow } from '../levels/horizon-rainbow';
import { bakeGraphics, bakeShape } from './bake';
import { PIT_DEPTH, PIT_LIP_RADIUS, PIT_TIP, type Span } from '../levels/spikes';
import { digits, fitImage } from './round-button';

/** Fondo de cielo en degradado, fijo a la cámara y del ancho máximo (no hay que recolocarlo). */
export function addSky(scene: Phaser.Scene, key = 'sky'): Phaser.GameObjects.Image {
  return scene.add.image(0, 0, key).setOrigin(0, 0).setDisplaySize(MAX_W, GAME_H).setScrollFactor(0);
}

/** Colores del suelo: los de la paleta salvo en los ambientes de los niveles. `ground` es el borde (hierba si falta). */
export interface GroundColors {
  grass: number;
  grassDark: number;
  earth: number;
  ground?: GroundStyle;
}

/** Esquinas superiores redondeadas de un tramo de suelo: el lado que da a un foso. */
export interface GroundRound {
  left?: boolean;
  right?: boolean;
}

/**
 * Suelo sobre su base: la capa de arriba con el borde de su ambiente. Hierba (bandas rectas, como
 * siempre), arena lisa con motas, nieve con el borde de abajo redondeado o nube festoneada. Con `round`,
 * las esquinas de arriba de ese lado se redondean (borde de un foso) y los bultos no cuelgan sobre él.
 */
export function drawGround(
  scene: Phaser.Scene,
  x: number,
  width: number,
  top: number,
  grass = 36,
  colors: GroundColors = COLORS,
  round: GroundRound = {},
): Phaser.GameObjects.Image[] {
  const g = scene.add.graphics();
  // Los bultos que asoman por fuera del tramo solo lo hacen en los bordes del mundo, donde no se ven; lo
  // que queda bajo el borde de la pantalla tampoco.
  const bake = (): Phaser.GameObjects.Image[] => bakeGraphics(scene, g, { x, y: top, width, height: GAME_H - top });
  const corners = { tl: round.left ? PIT_LIP_RADIUS : 0, tr: round.right ? PIT_LIP_RADIUS : 0, bl: 0, br: 0 };
  const band = (h: number): void => {
    if (corners.tl || corners.tr) g.fillRoundedRect(x, top, width, h, corners);
    else g.fillRect(x, top, width, h);
  };
  g.fillStyle(colors.earth);
  band(GAME_H - top + 40);
  const style = colors.ground ?? 'grass';
  if (style === 'snow' || style === 'cloud') {
    // Borde inferior de bultos: pequeños y juntos en la nieve, grandes y mullidos en la nube.
    const r = style === 'snow' ? 12 : 22;
    const step = style === 'snow' ? 30 : 46;
    // En el lado de un foso, los bultos acaban dentro del tramo.
    const from = round.left ? x + r : x;
    const to = round.right ? x + width - r : x + width + step;
    const bumps = (y: number): void => {
      let px = from;
      for (; px < to; px += step) g.fillCircle(px, y, r);
      if (round.right && px - step < to) g.fillCircle(to, y, r);
    };
    g.fillStyle(colors.grassDark);
    band(grass + 6);
    bumps(top + grass + 6);
    g.fillStyle(colors.grass);
    band(grass);
    bumps(top + grass - 2);
    if (style === 'cloud') {
      g.fillStyle(colors.grassDark, 0.5);
      for (let px = x + step / 2; px < x + width; px += step * 2) g.fillCircle(px, top + 10, 6);
    }
    return bake();
  }
  g.fillStyle(colors.grassDark);
  band(grass + 6);
  g.fillStyle(colors.grass);
  band(grass);
  if (style === 'sand') {
    // Arena lisa con motas.
    g.fillStyle(colors.grassDark, 0.6);
    for (let i = 0, px = x + 20; px < x + width - 10; i++, px += 34 + jitter(i, 5) * 40) g.fillCircle(px, top + 10 + jitter(i, 6) * 18, 2.5 + jitter(i, 7) * 2);
  }
  return bake();
}

/** La pared del foso asoma esto por cada lado bajo las esquinas redondeadas del suelo, en px. */
const PIT_WALL_BLEED = 12;
/** Sombra bajo el borde del foso: alto y opacidad de arriba. */
const PIT_SHADOW_H = 26;
const PIT_SHADOW_ALPHA = 0.45;

/**
 * Interior de un foso de pinchos de `x` a `x + width`, bajo el suelo en `top`: la pared con la tierra del
 * ambiente oscurecida, una sombra en degradado bajo el borde y, bajo el fondo, la tierra con una línea
 * más oscura. Se dibuja antes que los tramos de suelo, que lo tapan por los lados.
 */
export function drawPit(scene: Phaser.Scene, x: number, width: number, top: number, ambient: Ambient): Phaser.GameObjects.Image[] {
  const g = scene.add.graphics();
  const left = x - PIT_WALL_BLEED;
  const w = width + 2 * PIT_WALL_BLEED;
  const wall = pitWall(ambient);
  const floor = top + PIT_DEPTH;
  g.fillStyle(wall).fillRect(left, top, w, PIT_DEPTH);
  // Degradado por bandas (alfa de 0,45 a 0) bajo el borde.
  const bands = 8;
  for (let k = 0; k < bands; k++) {
    g.fillStyle(INK, PIT_SHADOW_ALPHA * (1 - k / bands)).fillRect(left, top + (k * PIT_SHADOW_H) / bands, w, PIT_SHADOW_H / bands);
  }
  g.fillStyle(ambient.earth).fillRect(left, floor, w, GAME_H - floor + 40);
  g.fillStyle(mixColor(wall, INK, 0.35)).fillRect(left, floor, w, 4);
  return bakeGraphics(scene, g, { x: left, y: top, width: w, height: GAME_H - top });
}

/** Picos de una grieta de hielo: ancho, y color de cada cara. */
const SHARD_W = 24;
const ICE = { light: 0xf2fbff, mid: 0xbfe0ee, dark: 0x86b9d2 } as const;

/**
 * Fondo de una grieta de hielo de `x` a `x + width`, bajo el suelo en `top`: picos de hielo desiguales, con la
 * punta más alta donde la tienen los pinchos (`PIT_TIP`), y vetas claras en la pared. Se juega igual que ellos.
 */
export function drawIceShards(scene: Phaser.Scene, x: number, width: number, top: number): Phaser.GameObjects.Image[] {
  const g = scene.add.graphics();
  const floor = top + PIT_DEPTH;
  const n = Math.round(width / SHARD_W);
  const w = width / n;
  for (const [side, dir] of [[x, 1], [x + width, -1]] as const) g.fillStyle(ICE.dark, 0.7).fillTriangle(side, top + 8, side + dir * 13, top + 24, side, top + 46);
  for (let i = 0; i < n; i++) {
    const left = x + i * w;
    const tip = left + w * (0.35 + 0.3 * jitter(i, 21));
    const y = top + PIT_TIP + (i % 3 === 1 ? 0 : 5 + jitter(i, 22) * 9);
    g.fillStyle(ICE.mid).fillTriangle(left - 2, floor, tip, y, left + w + 2, floor);
    g.fillStyle(ICE.light).fillTriangle(left - 2, floor, tip, y, left + w * 0.45, floor);
  }
  g.fillStyle(ICE.dark).fillRect(x, floor - 5, width, 5);
  return bakeGraphics(scene, g, { x, y: top, width, height: PIT_DEPTH });
}

/**
 * Colinas redondeadas que asoman por detrás del suelo: la misma elipse repetida cada `step`, como imágenes
 * de una sola textura. Solo se hornea la mitad de arriba: la de abajo queda siempre tapada por el suelo.
 */
export function drawHills(scene: Phaser.Scene, groundTop: number, from: number, to: number, step: number, color: number, scrollFactor = 1, phase = 0): Phaser.GameObjects.Image[] {
  const w = step * 1.1;
  const h = 420;
  const key = bakeShape(scene, w, h / 2, (g) => g.fillStyle(color).fillEllipse(w / 2, h / 2, w, h));
  const hills: Phaser.GameObjects.Image[] = [];
  for (let x = from + phase; x < to; x += step) {
    hills.push(scene.add.image(x, groundTop + 100, key).setOrigin(0.5, 1).setScrollFactor(scrollFactor, 1));
  }
  return hills;
}

export function addClouds(scene: Phaser.Scene, from: number, to: number, step: number, scrollFactor: number, style = { tint: 0xffffff, alpha: 1 }): Phaser.GameObjects.Image[] {
  const clouds: Phaser.GameObjects.Image[] = [];
  const ys = [150, 200, 120, 180];
  let i = 0;
  for (let x = from; x < to; x += step) {
    clouds.push(
      scene.add
        .image(x, ys[i % ys.length] ?? 150, 'cloud')
        .setScale(0.8 + (i % 3) * 0.15)
        .setScrollFactor(scrollFactor, 1)
        .setTint(style.tint)
        .setAlpha(style.alpha),
    );
    i++;
  }
  return clouds;
}

/** Número pseudoaleatorio fijo (0-1) para repartir la decoración igual cada vez. */
function jitter(i: number, salt = 0): number {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

/** Paralaje y opacidad de la decoración: más lenta que el suelo y más apagada que el recorrido. */
const DECOR_SCROLL = 0.52;
const DECOR_ALPHA = 0.72;

/**
 * Escenario completo de un nivel con su ambiente, de atrás adelante: cielo, arcoíris del horizonte
 * (si el mundo lo lleva, `horizon`: según `horizonRainbow`, con la vista de `viewW`), sol o luna y estrellas, nubes, colinas lejanas, decoración, colinas cercanas y suelo. Con el prado queda igual que el
 * escenario de siempre (nubes, dos capas de colinas y suelo con los colores de la paleta). El suelo va
 * por tramos (`spans`) y entre ellos, los fosos de los pinchos (`pits`): primero los fosos y después
 * los tramos, con la esquina redondeada del lado del foso. Sin tramos, un solo suelo de todo el ancho.
 * Devuelve el arcoíris del horizonte, si lo hay (el prólogo lo hace destellar), y lo que responde al tocarlo, en
 * orden de dibujo.
 */
export function addScenery(
  scene: Phaser.Scene,
  ambient: Ambient,
  worldW: number,
  groundTop: number,
  horizon: { level: number; lastLevel: number } | null,
  viewW: number,
  ground: { spans: readonly Span[]; pits: readonly Span[] } = { spans: [{ from: 0, to: worldW }], pits: [] },
): { rainbow?: Phaser.GameObjects.Image; touchables: Phaser.GameObjects.Image[] } {
  const touchables: Phaser.GameObjects.Image[] = [];
  addSky(scene, skyKey(ambient.id));

  // Arcoíris del horizonte: la capa más lejana, detrás del sol, la luna, las nubes y las colinas.
  let arc: Phaser.GameObjects.Image | undefined;
  if (horizon) {
    const rainbow = horizonRainbow(horizon.level, horizon.lastLevel, ambient, viewW, worldW);
    arc = scene.add.image(rainbow.x, rainbow.bottom, 'decor-rainbow').setOrigin(0.5, 1);
    arc.setDisplaySize(rainbow.width, (rainbow.width * arc.height) / arc.width).setScrollFactor(rainbow.scrollFactor, 1).setAlpha(rainbow.alpha);
  }

  if (ambient.decor === 'sunset') {
    touchables.push(scene.add.image(MAX_W * 0.62, groundTop - 90, 'decor-sun').setScrollFactor(0.03, 1));
  }
  if (ambient.decor === 'night' || ambient.decor === 'fireflies') {
    touchables.push(scene.add.image(MAX_W * 0.72, 220, 'decor-moon').setScrollFactor(0.03, 1));
  }
  if (ambient.decor === 'night' || ambient.decor === 'fireflies' || ambient.decor === 'stars') addStars(scene, worldW * 0.1 + MAX_W);
  if (ambient.volcano) addVolcano(scene, groundTop);

  touchables.push(...addClouds(scene, 120, worldW * 0.3 + MAX_W, 520, 0.3, ambient.cloud));
  if (ambient.decor === 'mountains') {
    // Picos nevados lejanos, detrás de las colinas.
    for (let i = 0, x = 120; x < worldW * 0.25 + MAX_W; i++, x += 520 + jitter(i) * 360) {
      touchables.push(
        scene.add
          .image(x, groundTop - 40, 'decor-peak')
          .setOrigin(0.5, 1)
          .setScale(0.8 + jitter(i, 2) * 0.45)
          .setScrollFactor(0.25, 1)
          .setAlpha(0.85),
      );
    }
  }
  drawHills(scene, groundTop, -200, worldW * 0.45 + MAX_W, 900, ambient.hillLight, 0.45);
  if (ambient.decor === 'beach') drawSea(scene, groundTop, worldW * 0.45 + MAX_W, ambient.sea);
  if (ambient.decor === 'rainbow') {
    // Nubes grandes y bajas, delante del arcoíris.
    for (let i = 0, x = 200; x < worldW * 0.4 + MAX_W; i++, x += 700 + jitter(i) * 400) {
      touchables.push(
        scene.add
          .image(x, groundTop - 150 - jitter(i, 1) * 90, 'cloud')
          .setScale(1.8 + jitter(i, 2) * 0.6)
          .setScrollFactor(0.4, 1)
          .setAlpha(0.9),
      );
    }
  }

  const decorTo = worldW * DECOR_SCROLL + MAX_W;
  const groundDecor: Partial<Record<Ambient['decor'], { key: string; every: number; scale: number }>> = {
    trees: { key: 'decor-tree', every: 260, scale: 0.75 },
    'autumn-trees': { key: 'decor-tree-autumn', every: 260, scale: 0.75 },
    beach: { key: 'decor-palm', every: 420, scale: 0.85 },
    jungle: { key: 'decor-leaf', every: 240, scale: 0.7 },
    snow: { key: 'decor-pine-snow', every: 300, scale: 0.8 },
    desert: { key: 'decor-cactus', every: 460, scale: 0.6 },
    ferns: { key: 'decor-fern', every: 240, scale: 0.7 },
    geysers: { key: 'decor-geyser', every: 460, scale: 0.75 },
    ruins: { key: 'decor-column', every: 420, scale: 0.6 },
    basalt: { key: 'decor-basalt', every: 380, scale: 0.65 },
    crystals: { key: 'decor-crystal', every: 300, scale: 0.6 },
    embers: { key: 'decor-basalt', every: 620, scale: 0.55 },
  };
  const common = groundDecor[ambient.decor];
  for (const planted of [...(common ? [common] : []), ...(ambient.plants ?? [])]) {
    for (let i = 0, x = 60; x < decorTo; i++, x += planted.every + jitter(i) * planted.every) {
      touchables.push(
        scene.add
          .image(x, groundTop - 10 + jitter(i, 1) * 30, planted.key)
          .setOrigin(0.5, 1)
          .setScale(planted.scale + jitter(i, 2) * 0.4)
          .setScrollFactor(DECOR_SCROLL, 1)
          .setAlpha(DECOR_ALPHA),
      );
    }
  }
  if (ambient.decor === 'jungle') {
    // Lianas que cuelgan desde arriba, entre la decoración y las colinas cercanas.
    for (let i = 0, x = 180; x < decorTo; i++, x += 380 + jitter(i, 8) * 300) {
      touchables.push(
        scene.add
          .image(x, -20 - jitter(i, 9) * 60, 'decor-vine')
          .setOrigin(0.5, 0)
          .setScale(0.8 + jitter(i, 3) * 0.4)
          .setScrollFactor(DECOR_SCROLL, 1)
          .setAlpha(DECOR_ALPHA),
      );
    }
  }
  if (ambient.decor === 'snow') addSnowflakes(scene, groundTop, worldW * 0.3 + MAX_W);
  if (ambient.decor === 'fireflies') addGlows(scene, 'decor-firefly', groundTop, worldW * DECOR_SCROLL + MAX_W, false);
  if (ambient.decor === 'embers') addGlows(scene, 'decor-ember', groundTop, worldW * DECOR_SCROLL + MAX_W, true);

  const near = { groundTop: groundTop + 30, from: -200, step: 800, phase: 420, scroll: 0.6 };
  // En la playa el mar llega hasta la arena: sin colinas cercanas.
  if (ambient.decor !== 'beach') {
    drawHills(scene, near.groundTop, near.from, worldW * near.scroll + MAX_W, near.step, ambient.hill, near.scroll, near.phase);
  }
  if (ambient.decor === 'flowers') {
    // Matas de flores plantadas en la cima de las colinas cercanas (se mueven con ellas).
    for (let i = 0, x = 40; x < worldW * near.scroll + MAX_W; i++, x += 150 + jitter(i) * 200) {
      const top = hillTop(x, near);
      if (top > groundTop - 40) continue;
      touchables.push(
        scene.add
          .image(x, top + 14, 'decor-flowers')
          .setOrigin(0.5, 1)
          .setScale(0.75 + jitter(i, 2) * 0.35)
          .setScrollFactor(near.scroll, 1)
          .setAlpha(0.85),
      );
    }
  }
  for (const pit of ground.pits) drawPit(scene, pit.from, pit.to - pit.from, groundTop, ambient);
  for (const span of ground.spans) {
    const round = { left: ground.pits.some((p) => p.to === span.from), right: ground.pits.some((p) => p.from === span.to) };
    drawGround(scene, span.from, span.to - span.from, groundTop, 36, ambient, round);
  }
  return arc ? { rainbow: arc, touchables } : { touchables };
}

/** Altura (`y`) de la cima de una capa de colinas de `drawHills` en `x`. */
function hillTop(x: number, hills: { groundTop: number; from: number; step: number; phase: number }): number {
  const first = hills.from + hills.phase;
  const k = Math.round((x - first) / hills.step);
  const dx = x - (first + k * hills.step);
  const rx = (hills.step * 1.1) / 2;
  return hills.groundTop + 100 - 210 * Math.sqrt(Math.max(0, 1 - (dx / rx) ** 2));
}

/**
 * Franja de mar en el horizonte de la playa, con ondas claras; se mueve con las colinas lejanas. `sea` es el
 * color del agua (el azul claro de siempre si falta); la franja de arriba y las ondas, más claras.
 */
function drawSea(scene: Phaser.Scene, groundTop: number, to: number, sea?: number): void {
  const g = scene.add.graphics().setScrollFactor(0.45, 1);
  const top = groundTop - 96;
  g.fillStyle(sea ?? 0x7fcfe8).fillRect(-200, top, to + 200, groundTop - top + 10);
  g.fillStyle(sea === undefined ? 0x9adbee : mixColor(sea, 0xffffff, 0.2)).fillRect(-200, top, to + 200, 14);
  g.fillStyle(sea === undefined ? 0xd4f1f8 : mixColor(sea, 0xffffff, 0.5), 0.9);
  for (let i = 0, x = -160; x < to; i++, x += 120 + jitter(i, 10) * 120) {
    g.fillRoundedRect(x, top + 28 + jitter(i, 11) * 50, 34 + jitter(i, 12) * 30, 6, 3);
  }
  bakeGraphics(scene, g, { x: -200, y: top, width: to + 200, height: groundTop - top + 10 });
}

/**
 * El gran volcán de la isla, lejos y casi quieto: humea despacio por el cráter, que brilla al latir. No
 * hace daño (`docs/MUNDO-3.md`, «Decisiones»).
 */
function addVolcano(scene: Phaser.Scene, groundTop: number): void {
  // A la izquierda del centro, para no tapar el sol del atardecer.
  const x = MAX_W * 0.36;
  const scroll = 0.08;
  const scale = 0.62;
  const volcano = scene.add.image(x, groundTop + 30, 'decor-volcano').setOrigin(0.5, 1).setScale(scale).setScrollFactor(scroll, 1).setAlpha(0.8);
  // El borde del cráter está a 70 px de lo alto de la textura (`BootScene.makeIslandDecor`).
  const craterY = volcano.y - volcano.displayHeight + 70 * scale;
  const glow = scene.add.ellipse(x, craterY, 200 * scale, 40 * scale, 0xff9b4a, 0.4).setScrollFactor(scroll, 1);
  scene.tweens.add({ targets: glow, alpha: 0.1, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  for (let i = 0; i < 3; i++) {
    const puff = scene.add.image(x, craterY - 10, 'cloud').setScale(0.25).setTint(0x8a8490).setAlpha(0).setScrollFactor(scroll, 1);
    scene.tweens.add({
      targets: puff,
      y: craterY - 120,
      x: x + 50,
      scale: 0.7,
      alpha: { from: 0.7, to: 0 },
      duration: 6000,
      delay: i * 2000,
      repeat: -1,
      ease: 'Sine.easeOut',
    });
  }
}

/**
 * Luces pequeñas que flotan: luciérnagas que se encienden y se apagan cerca del suelo, o brasas que suben
 * desde el suelo y se apagan (`rise`).
 */
function addGlows(scene: Phaser.Scene, key: string, groundTop: number, to: number, rise: boolean): void {
  for (let i = 0, x = 60; x < to; i++, x += 140 + jitter(i, 18) * 160) {
    const y = groundTop - 40 - jitter(i, 19) * (rise ? 60 : 220);
    const glow = scene.add.image(x, y, key).setScale(0.8 + jitter(i, 20) * 0.6).setScrollFactor(DECOR_SCROLL, 1).setAlpha(0);
    const delay = jitter(i, 21) * 3000;
    if (rise) {
      scene.tweens.add({ targets: glow, y: y - 220, alpha: { from: 0.95, to: 0 }, duration: 3200 + jitter(i, 22) * 1600, delay, repeat: -1, ease: 'Sine.easeOut' });
    } else {
      scene.tweens.add({ targets: glow, alpha: 0.95, x: x + 20, y: y - 16, duration: 1400 + jitter(i, 22) * 900, delay, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }
}

/** Copos de nieve lentos que caen sin parar, con paralaje. */
function addSnowflakes(scene: Phaser.Scene, groundTop: number, to: number): void {
  for (let i = 0, x = 20; x < to; i++, x += 80 + jitter(i, 13) * 80) {
    const y0 = jitter(i, 14) * groundTop;
    const flake = scene.add
      .image(x, y0, 'decor-flake')
      .setScale(0.5 + jitter(i, 15) * 0.7)
      .setScrollFactor(0.3, 1)
      .setAlpha(0.85);
    // Velocidad constante: el primer tramo sale de donde está y luego vuelve a caer desde arriba.
    const speed = (groundTop + 20) / (7000 + jitter(i, 16) * 5000);
    const loop = (): void => {
      flake.setY(-20);
      scene.tweens.add({ targets: flake, y: groundTop, duration: (groundTop + 20) / speed, ease: 'Linear', onComplete: loop });
    };
    scene.tweens.add({ targets: flake, y: groundTop, duration: (groundTop - y0) / speed, ease: 'Linear', onComplete: loop });
    scene.tweens.add({ targets: flake, x: x + 24, duration: 1800 + jitter(i, 17) * 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
}

/** Estrellas de la noche: muy lentas, y una de cada tres titila despacio. */
function addStars(scene: Phaser.Scene, to: number): void {
  for (let i = 0, x = 30; x < to; i++, x += 70 + jitter(i) * 70) {
    const star = scene.add
      .image(x, 30 + jitter(i, 1) * 330, 'decor-star')
      .setScale(0.5 + jitter(i, 2) * 0.6)
      .setScrollFactor(0.1, 1)
      .setAlpha(0.85);
    if (i % 3 === 0) {
      scene.tweens.add({ targets: star, alpha: 0.3, duration: 1600 + jitter(i, 3) * 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: jitter(i, 4) * 2000 });
    }
  }
}

export interface CookieCounter {
  container: Phaser.GameObjects.Container;
  setValue(value: number): void;
  readonly width: number;
}

/** Píldora blanca con una galleta y un número. (x, y) es su centro. */
export function cookieCounter(scene: Phaser.Scene, x: number, y: number, value: number, shadowColor: number = COLORS.shadow): CookieCounter {
  const h = 80;
  const minW = 170;
  const container = scene.add.container(x, y);
  const g = scene.add.graphics();
  const cookie = fitImage(scene.add.image(0, 0, 'cookie'), 46);
  const text = digits(scene, 0, 0, String(value), 42);
  container.add([g, cookie, text]);

  const counter = {
    container,
    width: minW,
    setValue(v: number): void {
      text.setText(String(v));
      const w = Math.max(minW, 28 + 46 + 14 + text.width + 28);
      counter.width = w;
      g.clear();
      g.fillStyle(shadowColor).fillRoundedRect(-w / 2, -h / 2 + 6, w, h, h / 2);
      g.fillStyle(COLORS.white).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      cookie.setPosition(-w / 2 + 28 + 23, 0);
      text.setOrigin(0, 0.5).setPosition(cookie.x + 23 + 14, 2);
    },
  };
  counter.setValue(value);
  return counter;
}

/** Fija a la cámara un objeto y, si es un contenedor, todo lo que contiene. */
export function fixToCamera<T extends Phaser.GameObjects.GameObject>(obj: T): T {
  const sf = obj as unknown as { setScrollFactor?: (x: number, y?: number) => unknown };
  sf.setScrollFactor?.(0, 0);
  if (obj instanceof Phaser.GameObjects.Container) obj.each((child: Phaser.GameObjects.GameObject) => fixToCamera(child));
  return obj;
}

/** Pequeño salto de escala para celebrar un cambio. */
export function bump(scene: Phaser.Scene, target: Phaser.GameObjects.Components.Transform & Phaser.GameObjects.GameObject): void {
  scene.tweens.add({ targets: target, scale: 1.15, duration: 90, yoyo: true, ease: 'Quad.easeOut' });
}

/** Grosor dibujado de una plataforma (su cuerpo físico es algo más grueso, ver `LevelScene`). */
export const PLATFORM_THICKNESS = 36;
/** Piedra de las lajas. */
const GREY_SLAB = { mid: 0x9aa3b2, dark: 0x6b7588 } as const;

/** Escalón: tierra con hierba encima, esquinas de arriba redondeadas; llega hasta dentro del suelo. */
export function drawStep(scene: Phaser.Scene, x: number, width: number, top: number, groundTop: number, colors: GroundColors): Phaser.GameObjects.Image[] {
  const g = scene.add.graphics();
  const h = groundTop - top + 20;
  const r = { tl: 18, tr: 18, bl: 0, br: 0 };
  g.fillStyle(colors.earth).fillRoundedRect(x, top, width, h, r);
  g.fillStyle(colors.grassDark).fillRoundedRect(x, top, width, 30, r);
  g.fillStyle(colors.grass).fillRoundedRect(x, top, width, 24, r);
  // Piedrecitas en la tierra para que se lea como un bloque de suelo y no como una pared lisa.
  g.fillStyle(colors.grassDark, 0.25);
  for (let px = x + 30; px < x + width - 20; px += 70) g.fillCircle(px, top + 44 + ((px / 70) % 2) * 12, 6);
  return bakeGraphics(scene, g, { x, y: top, width, height: h });
}

/** Plataforma de un solo sentido: un tronco con musgo encima, una nube mullida o una laja de piedra, según el ambiente. */
export function drawPlatform(scene: Phaser.Scene, x: number, width: number, top: number, ambient: Ambient): Phaser.GameObjects.Image[] {
  const g = scene.add.graphics();
  const h = PLATFORM_THICKNESS;
  // Del musgo (4 px por encima) a los bultos de la nube, que asoman hasta 16 px por abajo y 6 por la derecha.
  const bake = (): Phaser.GameObjects.Image[] => bakeGraphics(scene, g, { x: x - 8, y: top - 4, width: width + 16, height: h + 24 });
  if (ambient.platform === 'cloud') {
    g.fillStyle(0xd9cfe0).fillRoundedRect(x, top + 6, width, h, h / 2);
    for (let px = x + 26; px < x + width - 10; px += 40) g.fillCircle(px, top + h - 2, 16);
    g.fillStyle(COLORS.white).fillRoundedRect(x, top, width, h - 4, (h - 4) / 2);
    for (let px = x + 26; px < x + width - 10; px += 40) g.fillCircle(px, top + h - 10, 14);
    return bake();
  }
  if (ambient.platform === 'slab') {
    // Piedra partida: cantos en ángulo, la cara de abajo en sombra y dos grietas.
    const points = (list: readonly (readonly [number, number])[]): Phaser.Math.Vector2[] => list.map(([px, py]) => ({ x: px, y: py })) as Phaser.Math.Vector2[];
    const r = x + width;
    const SLAB = ambient.slab ?? GREY_SLAB;
    g.fillStyle(SLAB.dark).fillPoints(points([[x, top + 2], [r, top + 2], [r - 8, top + 22], [r - 34, top + h], [x + width * 0.55, top + h - 5], [x + 30, top + h + 3], [x + 6, top + 20]]), true);
    g.fillStyle(SLAB.mid).fillPoints(points([[x, top + 2], [r, top + 2], [r - 10, top + 19], [x + 8, top + 19]]), true);
    g.lineStyle(3, SLAB.dark).lineBetween(x + width * 0.3, top + 8, x + width * 0.36, top + 20).lineBetween(x + width * 0.72, top + 8, x + width * 0.68, top + 20);
    g.fillStyle(ambient.grass).fillRoundedRect(x, top - 4, width, 12, 6);
    return bake();
  }
  g.fillStyle(0x7d5432).fillRoundedRect(x, top + 4, width, h, h / 2);
  g.fillStyle(0x9a6a3f).fillRoundedRect(x, top, width, h, h / 2);
  g.fillStyle(0xb07d4c).fillRoundedRect(x + 22, top + 14, width - 44, 6, 3);
  // Corte del tronco (anillos) en los dos extremos.
  for (const cx of [x + h / 2, x + width - h / 2]) {
    g.fillStyle(0xd9a66a).fillCircle(cx, top + h / 2, h / 2 - 3);
    g.fillStyle(0xb07d4c).fillCircle(cx, top + h / 2, h / 4);
  }
  // Musgo del color de la hierba del ambiente.
  g.fillStyle(ambient.grass).fillRoundedRect(x + 10, top - 4, width - 20, 12, 6);
  return bake();
}
