/**
 * Reto «Los azulejos de la fuente» (`docs/MUNDO-7.md`, reto D) sobre la pieza `piedras`: un estanque con azulejos y una
 * fuente con su número. Se pisan los que suman lo mismo, y cada uno enciende su chorro. La fuente se repite a medio
 * estanque, porque allí la orilla ya no se ve.
 */

import type Phaser from 'phaser';
import { fountainTiles, type FountainTilesChallenge } from '../../../learning/challenges/fountain-tiles';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { piedras, type StonesLook, type StonesStage } from '../../challenges/pieces/piedras';
import { TILE } from '../../levels/types';
import { bakeGraphics, bakePiece, bakeShared } from '../../ui/bake';
import * as art from './art';
import { FOUNTAIN_TILES } from './fountain-tiles';

const TILE_H = 92;
const MARK_Y = 50;
const FLASH_MS = 260;
const STEP_STAY_MS = 700;
const HINT_STAY_MS = 1500;
const HINT1_MS = 1600;
const JET_H = 190;

function drawPond({ scene, x, width, ground }: StonesStage): void {
  const h = 720 - ground;
  const g = scene.add.graphics().setDepth(DEPTH - 1);
  g.fillStyle(art.WATER_DARK).fillRect(x, ground, width, h);
  g.fillStyle(art.WATER).fillRect(x, ground, width, 46);
  g.fillStyle(art.WATER_LIGHT).fillRect(x, ground, width, 6);
  g.fillStyle(art.WATER_LIGHT, 0.6);
  for (let k = 0, px = x + 20; px < x + width - 50; px += 88, k++) g.fillRoundedRect(px, ground + 28 + (k % 3) * 20, 36, 4, 2);
  for (const bx of [x - 24, x + width]) art.paintFrieze(g, bx, ground + 3, 24, 20);
  bakeGraphics(scene, g, { x: x - 28, y: ground, width: width + 56, height: h });
}

interface Fountain {
  mark: Phaser.GameObjects.Container;
  glow: Phaser.GameObjects.Image;
  pips: Phaser.GameObjects.Image | undefined;
}

/** Fuente con su placa: puntos, o la cifra desde los 7 años, con sus puntos debajo en la primera pista. */
function drawFountain({ scene, ground }: StonesStage, plan: FountainTilesChallenge, x: number): Fountain {
  const { target, digits } = plan;
  art.stand(scene, 'arabes-surtidor', x, ground + 6, 230).setDepth(DEPTH - 2);
  const y = ground - 322;
  const g = scene.add.graphics().setDepth(DEPTH - 2);
  g.fillStyle(art.GOLD_DARK).fillRect(x - 5, y + 50, 10, 60);
  art.paintPanel(g, x - 78, y - 66, 156, digits ? 148 : 132);
  bakePiece(scene, g, { x: x - 78, y: y - 66, width: 156, height: 200 });
  const glow = art.drawGlow(scene, x, y, 180).setDepth(DEPTH - 2).setAlpha(0);
  const face = digits ? art.digits(scene, target, 84) : art.dots(scene, target, target <= 3 ? 16 : 14, art.COBALT, target >= 4 ? 2 : undefined);
  const mark = scene.add.container(x, digits ? y - 8 : y, [face]).setDepth(DEPTH - 2);
  const pips = digits ? art.dots(scene, target, 6, art.CLAY, 5).setPosition(x, y + 52).setDepth(DEPTH - 2).setAlpha(0) : undefined;
  return { mark, glow, pips };
}

/** Lo que lleva el azulejo `i`: uno o dos grupos de puntos, o la suma en cifras. */
function marks(scene: Phaser.Scene, parts: readonly number[], digits: boolean): Phaser.GameObjects.GameObject[] {
  if (digits) return [art.digits(scene, parts.join('+'), 40)];
  const [a = 1, b] = parts;
  if (b === undefined) return [art.dots(scene, a, a > 3 ? 8 : 10, art.COBALT, a === 5 ? 3 : undefined)];
  const per = (n: number): number | undefined => (n === 3 ? 2 : n >= 5 ? 2 : undefined);
  const line = bakeShared(scene, 'arabes-raya', { x: -2, y: -24, width: 4, height: 48 }, (g) => g.fillStyle(0xc9c2b2).fillRoundedRect(-2, -24, 4, 48, 2));
  const r = (n: number): number => (n >= 5 ? 6 : 8);
  return [art.dots(scene, a, r(a), art.COBALT, per(a)).setX(-27), line, art.dots(scene, b, r(b), art.CLAY, per(b)).setX(27)];
}

function look(stage: StonesStage, plan: FountainTilesChallenge): StonesLook {
  const { scene, x, width, sampleX, ground } = stage;
  drawPond(stage);
  const fountains = [drawFountain(stage, plan, sampleX), drawFountain(stage, plan, x + width / 2)];
  const glows: Phaser.GameObjects.Image[] = [];
  // Un chorro detrás de cada azulejo bueno: se queda encendido al pisarlo.
  const jets = plan.tiles.map((t) => {
    const jet = bakeShared(scene, 'arabes-chorro', { x: -34, y: -JET_H, width: 68, height: JET_H }, (g) => {
      for (const [dx, top] of [[-24, 70], [24, 70], [-12, 30], [12, 30], [0, 0]] as const) {
        g.lineStyle(7, art.WATER_LIGHT, 0.9).beginPath().moveTo(dx * 0.2, 0);
        for (let k = 1; k <= 12; k++) g.lineTo(dx * 0.2 + dx * (k / 12) ** 2, -(JET_H - top - 8) * Math.sin(((k / 12) * Math.PI) / 2));
        g.strokePath();
        g.fillStyle(0xffffff).fillCircle(dx * 1.2, -(JET_H - top - 8), 6);
      }
    });
    return jet.setPosition(x + t.x * TILE, ground + 24).setDepth(DEPTH - 1).setVisible(false);
  });
  let lit = 0;
  const flash = (o: Phaser.GameObjects.Image, stay: number): void => {
    scene.tweens.killTweensOf(o);
    o.setAlpha(0);
    scene.tweens.add({ targets: o, alpha: 1, duration: FLASH_MS, hold: stay, yoyo: true });
  };
  return {
    stone(i, w) {
      const slab = bakeShared(scene, `arabes-losa-${Math.round(w)}`, { x: -w / 2, y: 0, width: w, height: TILE_H }, (g) => {
        g.fillStyle(art.COBALT_DARK).fillRoundedRect(-w / 2, 0, w, TILE_H, 12);
        g.fillStyle(art.COBALT_LIGHT).fillRoundedRect(-w / 2, 0, w, TILE_H - 8, 12);
        g.fillStyle(0x7ea5e4).fillRoundedRect(-w / 2, 0, w, 10, 5);
        g.fillStyle(art.WHITE).fillRoundedRect(-Math.min(w / 2 - 6, 62), 15, Math.min(w - 12, 124), TILE_H - 28, 10);
      });
      const glow = art.drawGlow(scene, 0, MARK_Y - 4, 120).setAlpha(0);
      glows[i] = glow;
      const t = plan.tiles[i]!;
      return [slab, glow, scene.add.container(0, MARK_Y - 3, marks(scene, t.parts, plan.digits))];
    },
    sinkSfx: 'arabes-chapuzon',
    light(i) {
      flash(glows[i]!, STEP_STAY_MS);
    },
    onStep(i) {
      const jet = jets[i]!;
      if (jet.visible) return;
      audio.sfx('arabes-laud', { index: lit++ });
      audio.sfx('arabes-agua');
      jet.setVisible(true);
      scene.tweens.add({ targets: jet, scaleY: { from: 0, to: 1 }, duration: 420, ease: 'Back.easeOut' });
    },
    hint1() {
      audio.sfx('arabes-laud', { index: 2 });
      for (const { mark, glow, pips } of fountains) {
        flash(glow, HINT_STAY_MS);
        if (pips) flash(pips, HINT_STAY_MS + 900);
        scene.tweens.killTweensOf(mark);
        mark.setScale(1);
        scene.tweens.add({ targets: mark, scale: 1.14, duration: 200, yoyo: true, repeat: 2, ease: 'Sine.easeInOut' });
      }
      return HINT1_MS;
    },
    onCorrect() {
      audio.sfx('scale');
    },
  };
}

export const fountainTilesMechanic: ChallengeMechanic = piedras<FountainTilesChallenge>({
  size: FOUNTAIN_TILES,
  planner: (band, rng, grade) => {
    const next = fountainTiles(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  stones: (plan) => plan.tiles,
  look,
});
