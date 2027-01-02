/**
 * Reto «La cinta de la fábrica» (`docs/MUNDO-10.md`, reto D) sobre la pieza `piedras`: un canal con placas y un panel con
 * los pasos para montar un juguete. Cada placa buena pone su pieza en el juguete. El panel se repite a medio canal,
 * porque allí la orilla ya no se ve.
 */

import type Phaser from 'phaser';
import { factoryBelts, type FactoryBeltChallenge, type Piece } from '../../../learning/challenges/factory-belt';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { piedras, type StonesLook, type StonesStage } from '../../challenges/pieces/piedras';
import { bakeGraphics, bakePiece, bakeShared } from '../../ui/bake';
import * as art from './art';
import { FACTORY_BELT } from './sizes';

const PLATE_H = 92;
const MARK_Y = 50;
const PANEL_H = 104;
/** Altura del centro del panel sobre el suelo. */
const PANEL_UP = 372;
const SLOT = 78;
const TOY_W = 128;
const FLASH_MS = 260;
const STEP_STAY_MS = 700;
const HINT_STAY_MS = 1500;
const HINT1_MS = 1600;

const pieceOf = (scene: Phaser.Scene, piece: Piece, w: number): Phaser.GameObjects.Image => {
  const img = scene.add.image(0, 0, `inventos-pieza-${piece}`);
  return img.setScale(w / img.width);
};

function drawCanal({ scene, x, width, ground }: StonesStage): void {
  const g = scene.add.graphics().setDepth(DEPTH - 1);
  art.paintCanal(g, x, width, ground);
  for (const bx of [x - 20, x + width]) art.paintBricks(g, bx, ground, 20, 102);
  bakeGraphics(scene, g, { x: x - 20, y: ground, width: width + 40, height: 102 });
}

interface Panel {
  /** Luz de cada paso. */
  glows: Phaser.GameObjects.Image[];
  icons: Phaser.GameObjects.Image[];
  /** Piezas ya puestas en el juguete. */
  toy: Phaser.GameObjects.Image[];
  toyX: number;
  y: number;
}

/** Panel colgado de una viga: los pasos con sus flechas y, al final, el juguete a medio montar. */
function drawPanel({ scene, ground }: StonesStage, plan: FactoryBeltChallenge, cx: number): Panel {
  const { steps } = plan;
  const w = steps.length * SLOT + TOY_W + 34;
  const y = ground - PANEL_UP;
  const left = cx - w / 2;
  const g = scene.add.graphics().setDepth(DEPTH - 2);
  g.fillStyle(art.IRON_DARK).fillRect(left + 24, 0, 9, y - 40).fillRect(left + w - 33, 0, 9, y - 40);
  g.fillStyle(art.COPPER).fillRoundedRect(left - 6, y - PANEL_H / 2 - 6, w + 12, PANEL_H + 12, 18);
  g.fillStyle(art.IRON_DARK).fillRoundedRect(left, y - PANEL_H / 2, w, PANEL_H, 14);
  steps.forEach((_, i) => {
    const sx = left + 12 + i * SLOT;
    g.fillStyle(art.PAPER).fillRoundedRect(sx, y - 34, SLOT - 16, 68, 10);
    g.fillStyle(art.BRASS).fillTriangle(sx + SLOT - 13, y - 10, sx + SLOT - 13, y + 10, sx + SLOT - 2, y);
  });
  const toyX = left + w - TOY_W / 2 - 10;
  g.fillStyle(0xcfe4dc).fillRoundedRect(toyX - TOY_W / 2 + 4, y - 44, TOY_W - 8, 88, 10);
  g.fillStyle(art.STEEL).fillRoundedRect(toyX - 46, y + 32, 92, 7, 3);
  bakePiece(scene, g, { x: left - 6, y: 0, width: w + 12, height: y + PANEL_H / 2 + 8 });
  const glows = steps.map((_, i) => art.drawGlow(scene, left + 12 + i * SLOT + (SLOT - 16) / 2, y, 118).setDepth(DEPTH - 2).setAlpha(0));
  const icons = steps.map((p, i) => pieceOf(scene, p, 66).setPosition(left + 12 + i * SLOT + (SLOT - 16) / 2, y).setDepth(DEPTH - 1));
  const toy = steps.map((p) => {
    const img = scene.add.image(toyX, y - 4, `inventos-puesta-${p}`).setDepth(DEPTH - 1).setAlpha(0.16);
    return img.setScale(96 / img.width);
  });
  return { glows, icons, toy, toyX, y };
}

function look(stage: StonesStage, plan: FactoryBeltChallenge): StonesLook {
  const { scene, x, width, sampleX } = stage;
  drawCanal(stage);
  const panels = [drawPanel(stage, plan, sampleX - 20), drawPanel(stage, plan, x + width / 2)];
  const glows: Phaser.GameObjects.Image[] = [];
  const flash = (o: Phaser.GameObjects.Image, stay: number): void => {
    scene.tweens.killTweensOf(o);
    o.setAlpha(0);
    scene.tweens.add({ targets: o, alpha: 1, duration: FLASH_MS, hold: stay, yoyo: true });
  };
  let notes = 0;
  const placed = new Set<number>();
  return {
    stone(i, w) {
      const plate = bakeShared(scene, `inventos-placa-${Math.round(w)}`, { x: -w / 2, y: 0, width: w, height: PLATE_H }, (g) => {
        g.fillStyle(art.STEEL_DARK).fillRect(-7, PLATE_H - 20, 14, 20).fillRoundedRect(-w / 2, 0, w, PLATE_H - 6, 12);
        g.fillStyle(art.STEEL).fillRoundedRect(-w / 2, 0, w, PLATE_H - 14, 12);
        g.fillStyle(art.STEEL_LIGHT).fillRoundedRect(-w / 2, 0, w, 11, 5);
        const face = Math.min(w / 2 - 7, 56);
        g.fillStyle(art.PAPER).fillRoundedRect(-face, 16, face * 2, PLATE_H - 34, 10);
        g.fillStyle(art.NIGHT);
        for (const s of [-1, 1]) if (w / 2 - 12 > face) g.fillCircle(s * (w / 2 - 12), 40, 4);
      });
      const glow = art.drawGlow(scene, 0, MARK_Y - 4, 130).setAlpha(0);
      glows[i] = glow;
      return [plate, glow, pieceOf(scene, plan.plates[i]!.piece, 78).setPosition(0, MARK_Y - 4)];
    },
    sinkSfx: 'inventos-chapuzon',
    light(i) {
      flash(glows[i]!, STEP_STAY_MS);
    },
    onStep(i) {
      const plate = plan.plates[i]!;
      if (placed.has(i)) return;
      placed.add(i);
      const k = plan.steps.indexOf(plate.piece);
      audio.sfx('inventos-encaja');
      audio.sfx('inventos-campana', { index: notes++ });
      for (const { toy } of panels) {
        const part = toy[k]!;
        const size = 96 / part.width;
        scene.tweens.killTweensOf(part);
        part.setAlpha(1).setScale(size * 1.5);
        scene.tweens.add({ targets: part, scale: size, duration: 300, ease: 'Back.easeIn' });
      }
    },
    hint1(next) {
      audio.sfx('inventos-tictac');
      const piece = next === undefined ? plan.steps[0]! : plan.plates[next]!.piece;
      const k = plan.steps.indexOf(piece);
      for (const { glows: lights, icons } of panels) {
        flash(lights[k]!, HINT_STAY_MS);
        const icon = icons[k]!;
        const size = 66 / icon.width;
        scene.tweens.killTweensOf(icon);
        icon.setScale(size);
        scene.tweens.add({ targets: icon, scale: size * 1.25, duration: 200, yoyo: true, repeat: 2, ease: 'Sine.easeInOut' });
      }
      return HINT1_MS;
    },
    onCorrect() {
      audio.sfx('scale');
      const { toy } = panels[1]!;
      for (const part of toy) scene.tweens.add({ targets: part, y: part.y - 14, duration: 160, yoyo: true, repeat: 2, ease: 'Sine.easeOut' });
    },
  };
}

export const factoryBeltMechanic: ChallengeMechanic = piedras<FactoryBeltChallenge>({
  size: FACTORY_BELT,
  planner: (band, rng, grade) => {
    const next = factoryBelts(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  stones: (plan) => plan.plates,
  look,
});
