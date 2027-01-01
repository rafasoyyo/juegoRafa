/**
 * Reto «Las losas del templo» (`docs/MUNDO-5.md`, reto D) sobre la pieza `piedras`: un estanque entre columnas
 * con una losa grabada en cada paso. El mensaje de la orilla dice qué signos se pisan y en qué orden. Cuelga
 * otra vez del dintel, en medio del estanque, porque allí la orilla ya no se ve.
 */

import type Phaser from 'phaser';
import { SLABS_GAP, templeSlabs, type TempleSlabsChallenge } from '../../../learning/challenges/temple-slabs';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { piedras, type StonesLook, type StonesStage } from '../../challenges/pieces/piedras';
import { TILE } from '../../levels/types';
import { bakeGraphics, bakePiece, bakeShared } from '../../ui/bake';
import * as art from './art';
import { TEMPLE_SLABS } from './temple-slabs';

/** Grosor de una losa: llega casi al borde de abajo de la pantalla. */
const SLAB_STONE_H = 90;
const CARVED = 66;
const CARVED_Y = 50;

/** Mensaje: alto de su losa, separación entre signos y altura del centro sobre el suelo, en la orilla y colgado. */
const BOARD_H = 118;
const SIGN = 84;
const SIGN_STEP = 84;
const SHORE_UP = 338;
const HANG_UP = 400;

/** Dintel sobre el suelo y columnas que lo sujetan. */
const LINTEL_UP = 520;
const LINTEL_H = 44;
const COLUMN_W = 46;
const COLUMN_EVERY = 330;

const FLASH_MS = 260;
const STEP_STAY_MS = 900;
const HINT_STAY_MS = 1400;
const HINT1_MS = 1500;
/** Losas tras las que flota un loto: en el agua que queda entre ellas, sin tapar ningún signo. */
const LOTUS_AFTER = [1, 3, 5];
const LOTUS_SCALE = 0.72;

function drawPond({ scene, x, width, ground }: StonesStage): void {
  const h = 720 - ground;
  const g = scene.add.graphics().setDepth(DEPTH - 1);
  g.fillStyle(0x1b7077).fillRect(x, ground, width, h);
  g.fillStyle(0x2ea3a5).fillRect(x, ground, width, 50);
  g.fillStyle(0x4fc0bb).fillRect(x, ground, width, 7);
  g.fillStyle(0xbfede6, 0.7);
  for (let k = 0, px = x + 20; px < x + width - 50; px += 88, k++) g.fillRoundedRect(px, ground + 34 + (k % 3) * 20, 36, 4, 2);
  for (const bx of [x - 8, x + width - 8]) {
    g.fillStyle(art.LIMESTONE_SHADE).fillRect(bx, ground, 16, h);
    g.fillStyle(art.SAND_LIGHT).fillRect(bx - 4, ground, 24, 12);
  }
  bakeGraphics(scene, g, { x: x - 12, y: ground, width: width + 24, height: h });
}

/** Columna de papiro cerrado, con sus anillos pintados; (0, 0) es el centro de su pie. */
function column(scene: Phaser.Scene): Phaser.GameObjects.Image {
  const h = LINTEL_UP;
  const w = COLUMN_W;
  return bakeShared(scene, 'columna-templo', { x: -44, y: -h, width: 88, height: h + 14 }, (g) => {
    g.fillStyle(0xd8b478).fillRect(-w / 2, -h + 80, w, h - 66);
    g.fillStyle(0xba945c).fillRect(-w / 2, -h + 80, 13, h - 66);
    g.fillStyle(art.CORNICE).fillRect(w / 2 - 11, -h + 80, 6, h - 66);
    for (const y of [-h + 84, -60]) {
      [art.OCHRE, art.GOLD, art.INK_BLUE].forEach((c, k) => g.fillStyle(c).fillRect(-w / 2, y + k * 12, w, 8));
    }
    g.fillStyle(art.TEAL).fillPoints([{ x: -40, y: -h + 14 }, { x: 40, y: -h + 14 }, { x: 28, y: -h + 50 }, { x: w / 2, y: -h + 80 }, { x: -w / 2, y: -h + 80 }, { x: -28, y: -h + 50 }] as Phaser.Math.Vector2[], true);
    for (let k = 0; k < 5; k++) g.fillStyle(k % 2 ? art.GOLD : art.OCHRE).fillTriangle(-34 + k * 15, -h + 14, -26 + k * 15, -h + 14, -30 + k * 15, -h + 36);
    g.fillStyle(art.CORNICE).fillRect(-40, -h, 80, 14);
    g.fillStyle(art.LIMESTONE_SHADE).fillRect(-34, -6, 68, 20);
  });
}

function drawTemple(stage: StonesStage): void {
  const { scene, x, width, ground } = stage;
  const n = Math.round(width / COLUMN_EVERY) + 1;
  const inset = 30;
  for (let k = 0; k < n; k++) column(scene).setPosition(x + inset + (k * (width - inset * 2)) / (n - 1), ground).setDepth(DEPTH - 3).setAlpha(0.9);
  const top = ground - LINTEL_UP - LINTEL_H;
  const g = scene.add.graphics().setDepth(DEPTH - 3);
  g.fillStyle(art.LIMESTONE).fillRect(x - 24, top, width + 48, LINTEL_H);
  g.fillStyle(art.LIMESTONE_SHADE).fillRect(x - 24, top + LINTEL_H - 8, width + 48, 8);
  g.fillStyle(art.CORNICE).fillRect(x - 34, top, width + 68, 14);
  // Las cuerdas de la losa que cuelga.
  for (const dx of [-46, 40]) g.fillStyle(art.WOOD).fillRect(x + width / 2 + dx, top + LINTEL_H, 6, LINTEL_UP - HANG_UP);
  bakeGraphics(scene, g, { x: x - 34, y: top, width: width + 68, height: LINTEL_H + LINTEL_UP - HANG_UP });
}

/** Una copia del mensaje: sus signos y la luz de cada uno. */
interface Board {
  signs: Phaser.GameObjects.Image[];
  glows: Phaser.GameObjects.Image[];
}

function drawBoard(stage: StonesStage, plan: TempleSlabsChallenge, x: number, up: number, legs: boolean): Board {
  const { scene, ground } = stage;
  const n = plan.message.length;
  const width = Math.max(150, n * SIGN_STEP + 28);
  const y = ground - up;
  const left = x - width / 2;
  const g = scene.add.graphics().setDepth(DEPTH - 2);
  if (legs) for (const px of [left + 8, left + width - 22]) g.fillStyle(art.WOOD).fillRect(px, y, 14, up);
  art.paintSlab(g, left, y - BOARD_H / 2, width, BOARD_H);
  bakePiece(scene, g, { x: left, y: y - BOARD_H / 2, width, height: BOARD_H / 2 + (legs ? up : BOARD_H / 2 + 6) });
  const at = (k: number): number => x + (k - (n - 1) / 2) * SIGN_STEP;
  const glows = plan.message.map((_, k) => art.drawGlow(scene, at(k), y, SIGN * 1.35).setDepth(DEPTH - 2).setAlpha(0));
  const signs = plan.message.map((s, k) => art.signImage(scene, s, 'sign', at(k), y, SIGN).setDepth(DEPTH - 2));
  return { signs, glows };
}

/** Flor de loto con sus hojas; (0, 0) es donde toca el agua. */
function lotus(scene: Phaser.Scene): Phaser.GameObjects.Image {
  return bakeShared(scene, 'loto-estanque', { x: -34, y: -28, width: 68, height: 38 }, (g) => {
    g.fillStyle(0x4d7d35).fillEllipse(0, 3, 66, 13);
    g.fillStyle(0xe58aa4).fillTriangle(-20, -12, -4, 2, -14, 3).fillTriangle(20, -12, 4, 2, 14, 3);
    g.fillStyle(0xf2b4c4).fillTriangle(-11, -21, 1, 2, -12, 2).fillTriangle(11, -21, -1, 2, 12, 2);
    g.fillStyle(0xfad7e0).fillTriangle(0, -26, -8, 2, 8, 2);
  });
}

function look(stage: StonesStage, plan: TempleSlabsChallenge): StonesLook {
  const { scene, x, width, ground, sampleX } = stage;
  drawTemple(stage);
  drawPond(stage);
  const flowers = LOTUS_AFTER.map((i) => {
    const { x: at, width: w } = plan.slabs[i]!;
    return lotus(scene).setPosition(x + (at + w / 2 + SLABS_GAP / 2) * TILE, ground + 80).setDepth(DEPTH + 1).setScale(LOTUS_SCALE);
  });
  const boards = [drawBoard(stage, plan, sampleX, SHORE_UP, true), drawBoard(stage, plan, x + width / 2, HANG_UP, false)];
  const glows: Phaser.GameObjects.Image[] = [];
  const n = plan.message.length;
  let steps = 0;

  const flash = (o: Phaser.GameObjects.Image, stay: number, delay = 0): void => {
    scene.tweens.killTweensOf(o);
    o.setAlpha(0);
    scene.tweens.add({ targets: o, alpha: 1, delay, duration: FLASH_MS, hold: stay, yoyo: true });
  };
  /** El signo `k` del mensaje se enciende en las dos copias, y solo él. */
  const showSign = (k: number, stay: number): void => {
    for (const b of boards) {
      b.glows.forEach((g, i) => {
        if (i === k) return;
        scene.tweens.killTweensOf(g);
        g.setAlpha(0);
      });
      flash(b.glows[k]!, stay);
    }
  };
  const signOf = (i: number): number => (plan.slabs[i]!.order ?? 0) % n;

  return {
    stone(i, w) {
      const slab = bakeShared(scene, `losa-templo-${Math.round(w)}`, { x: -w / 2, y: 0, width: w, height: SLAB_STONE_H }, (g) => {
        g.fillStyle(0x9c7038).fillRoundedRect(-w / 2, 0, w, SLAB_STONE_H, 10);
        g.fillStyle(art.SAND).fillRoundedRect(-w / 2, 0, w, SLAB_STONE_H - 8, 10);
        g.fillStyle(art.CREAM).fillRoundedRect(-w / 2, 0, w, 14, 7);
      });
      glows[i] = art.drawGlow(scene, 0, CARVED_Y, CARVED * 1.5).setAlpha(0);
      return [slab, glows[i], art.signImage(scene, plan.slabs[i]!.sign, 'sign', 0, CARVED_Y, CARVED)];
    },
    sinkSfx: 'egipto-chapuzon',
    // En las pistas, cada losa se enciende a la vez que su signo del mensaje.
    light(i) {
      flash(glows[i]!, HINT_STAY_MS);
      showSign(signOf(i), STEP_STAY_MS);
    },
    onStep() {
      audio.sfx('egipto-arpa', { index: steps++ % 5 });
    },
    hint1(next) {
      const k = next === undefined ? 0 : signOf(next);
      audio.sfx('egipto-arpa', { index: k });
      showSign(k, HINT_STAY_MS);
      for (const b of boards) {
        const s = b.signs[k]!;
        scene.tweens.killTweensOf(s);
        s.setDisplaySize(SIGN, SIGN);
        scene.tweens.add({ targets: s, scale: s.scale * 1.15, duration: 200, yoyo: true, repeat: 2, ease: 'Sine.easeInOut', onComplete: () => s.setDisplaySize(SIGN, SIGN) });
      }
      return HINT1_MS;
    },
    onCorrect() {
      audio.sfx('scale');
      flowers.forEach((f, k) => scene.tweens.add({ targets: f, scale: LOTUS_SCALE * 1.4, y: f.y - 8, delay: 120 * k, duration: 220, yoyo: true, repeat: 1, ease: 'Sine.easeInOut' }));
    },
  };
}

export const templeSlabsMechanic: ChallengeMechanic = piedras<TempleSlabsChallenge>({
  size: TEMPLE_SLABS,
  planner: (band, rng, grade) => {
    const next = templeSlabs(band, rng);
    // Sin `risingDifficulty`, el que enseña Lalo es el más fácil.
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  stones: (plan) => plan.slabs,
  look,
});
