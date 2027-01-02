/**
 * Reto «El tablero gigante» (`docs/MUNDO-8.md`, reto D) sobre la pieza `piedras`: un foso con casillas partidas con
 * líneas. El estandarte enseña cómo tienen que estar partidas y se pisan solo esas. Otro estandarte sale del agua a
 * medio camino, porque allí la orilla ya no se ve.
 */

import type Phaser from 'phaser';
import { giantBoards, type GiantBoardChallenge } from '../../../learning/challenges/giant-board';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { piedras, type StonesLook, type StonesStage } from '../../challenges/pieces/piedras';
import { bakeGraphics, bakePiece, bakeShared } from '../../ui/bake';
import * as art from './art';
import { GIANT_BOARD } from './sizes';

/** Alto de la casilla, lado de su cuadro y centro de este. */
const TILE_H = 94;
const SQUARE = 66;
const SQUARE_Y = 51;
/** Estandarte: lado de su cuadro, alto sobre el suelo y ancho de la tela. */
const SAMPLE = 104;
const FLAG_UP = 400;
const FLAG_W = 148;
const FLAG_H = 190;

const FLASH_MS = 260;
const STEP_STAY_MS = 700;
const HINT1_MS = 1700;
const BEAT_MS = 130;

interface Flag {
  parts: { image: Phaser.GameObjects.Image; x: number; y: number }[];
  glow: Phaser.GameObjects.Image;
}

function drawMoat({ scene, x, width, ground }: StonesStage): void {
  const h = 720 - ground;
  const g = scene.add.graphics().setDepth(DEPTH - 1);
  g.fillStyle(art.WATER_DARK).fillRect(x, ground, width, h);
  g.fillStyle(art.WATER).fillRect(x, ground, width, 46);
  g.fillStyle(art.WATER_LIGHT).fillRect(x, ground, width, 7);
  g.fillStyle(art.WATER_LIGHT, 0.7);
  for (let k = 0, px = x + 20; px < x + width - 50; px += 88, k++) g.fillRoundedRect(px, ground + 30 + (k % 3) * 20, 36, 4, 2);
  for (const bx of [x - 10, x + width - 10]) {
    art.paintWall(g, bx, ground, 20, h);
    g.fillStyle(art.STONE_LIGHT).fillRect(bx - 4, ground, 28, 11);
  }
  bakeGraphics(scene, g, { x: x - 14, y: ground, width: width + 28, height: h });
}

function drawFlag({ scene, ground }: StonesStage, plan: GiantBoardChallenge, x: number): Flag {
  const top = ground - FLAG_UP;
  const g = scene.add.graphics().setDepth(DEPTH - 2);
  g.fillStyle(art.WOOD_DARK).fillRoundedRect(x - 6, top - 26, 12, FLAG_UP + 32, 5);
  g.fillStyle(art.STONE_LIGHT).fillRoundedRect(x - 40, ground - 18, 80, 24, 6);
  g.fillStyle(art.WOOD_DARK).fillRoundedRect(x - FLAG_W / 2 - 12, top - 10, FLAG_W + 24, 12, 6);
  g.fillStyle(art.GOLD).fillCircle(x, top - 30, 9).fillCircle(x - FLAG_W / 2 - 12, top - 4, 8).fillCircle(x + FLAG_W / 2 + 12, top - 4, 8);
  g.fillStyle(art.BLUE_DARK).fillRect(x - FLAG_W / 2, top, FLAG_W, FLAG_H - 26);
  for (const s of [-1, 1]) g.fillTriangle(x - FLAG_W / 2, top + FLAG_H - 27, x + FLAG_W / 2, top + FLAG_H - 27, x + (s * FLAG_W) / 4, top + FLAG_H + 6);
  g.fillStyle(art.BLUE).fillRect(x - FLAG_W / 2 + 7, top, FLAG_W - 14, FLAG_H - 32);
  g.fillStyle(art.GOLD).fillRect(x - FLAG_W / 2, top + 6, FLAG_W, 5).fillRect(x - FLAG_W / 2, top + FLAG_H - 34, FLAG_W, 5);
  bakePiece(scene, g, { x: x - FLAG_W / 2 - 22, y: top - 40, width: FLAG_W + 44, height: FLAG_UP + 48 });
  const cy = top + 84;
  const glow = art.drawGlow(scene, x, cy, 210).setDepth(DEPTH - 2).setAlpha(0);
  const parts = art.squareParts(scene, plan.banner, SAMPLE, art.BOARD_PAINT).map((image) => {
    image.setPosition(image.x + x, image.y + cy).setDepth(DEPTH - 2);
    return { image, x: image.x, y: image.y };
  });
  // Lo que se separa al abrirse: cada parte, desde el centro del cuadro.
  for (const p of parts) p.image.setData({ dx: Math.sign(Math.round(p.x - x)), dy: Math.sign(Math.round(p.y - cy)) });
  return { parts, glow };
}

function look(stage: StonesStage, plan: GiantBoardChallenge): StonesLook {
  const { scene, x, width, sampleX } = stage;
  drawMoat(stage);
  const flags = [drawFlag(stage, plan, sampleX), drawFlag(stage, plan, x + width / 2)];
  const glows: Phaser.GameObjects.Image[] = [];
  const flash = (o: Phaser.GameObjects.Image, stay: number): void => {
    scene.tweens.killTweensOf(o);
    o.setAlpha(0);
    scene.tweens.add({ targets: o, alpha: 1, duration: FLASH_MS, hold: stay, yoyo: true });
  };
  return {
    stone(i, w) {
      const slab = bakeShared(scene, `caballeros-casilla-${Math.round(w)}`, { x: -w / 2, y: 0, width: w, height: TILE_H }, (g) => {
        g.fillStyle(art.WOOD_DARK).fillRoundedRect(-w / 2, 0, w, TILE_H, 10);
        g.fillStyle(art.WOOD_MID).fillRoundedRect(-w / 2, 0, w, TILE_H - 7, 10);
        g.fillStyle(art.WOOD_LIGHT).fillRoundedRect(-w / 2, 0, w, 13, 6);
      });
      glows[i] = art.drawGlow(scene, 0, SQUARE_Y, 128).setAlpha(0);
      return [slab, glows[i], ...art.squareParts(scene, plan.tiles[i]!.cut, SQUARE, art.BOARD_PAINT).map((p) => p.setY(p.y + SQUARE_Y))];
    },
    sinkSfx: 'caballeros-chapuzon',
    light(i) {
      flash(glows[i]!, STEP_STAY_MS);
    },
    // Un golpe de laúd por cada parte de la casilla.
    onStep() {
      for (let k = 0; k < plan.parts; k++) scene.time.delayedCall(k * BEAT_MS, () => audio.sfx('caballeros-laud', { index: k * 2 }));
    },
    // El estandarte se ilumina y sus partes se separan un momento: se ven cuántas son y cómo.
    hint1() {
      audio.sfx('caballeros-tela');
      for (const { parts, glow } of flags) {
        flash(glow, HINT1_MS - 700);
        for (const { image, x: px, y: py } of parts) {
          scene.tweens.killTweensOf(image);
          image.setPosition(px, py);
          if (parts.length === 1) scene.tweens.add({ targets: image, scale: 1.12, duration: 300, yoyo: true, repeat: 1 });
          else scene.tweens.add({ targets: image, x: px + (image.getData('dx') as number) * 11, y: py + (image.getData('dy') as number) * 11, duration: 340, hold: 800, yoyo: true, ease: 'Sine.easeInOut' });
        }
      }
      for (let k = 0; k < plan.parts; k++) scene.time.delayedCall(340 + k * 170, () => audio.sfx('caballeros-laud', { index: k * 2 }));
      return HINT1_MS;
    },
    onCorrect() {
      audio.sfx('caballeros-trompeta');
    },
  };
}

export const giantBoardMechanic: ChallengeMechanic = piedras<GiantBoardChallenge>({
  size: GIANT_BOARD,
  planner: (band, rng, grade) => {
    const next = giantBoards(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  stones: (plan) => plan.tiles,
  look,
});
