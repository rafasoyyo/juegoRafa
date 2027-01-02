/**
 * Reto «Los lienzos» (`docs/MUNDO-9.md`, reto D) sobre la pieza `piedras`: un patio inundado con cuadros de pie. Se
 * pisan los que tienen dibujado el objeto del pedestal, y cada uno se pinta de color. Otro pedestal sale del agua a
 * medio camino, porque allí el primero ya no se ve.
 */

import type Phaser from 'phaser';
import { canvasPatios, type CanvasesChallenge, type Model, type View } from '../../../learning/challenges/canvases';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { piedras, type StonesLook, type StonesStage } from '../../challenges/pieces/piedras';
import { bakeGraphics, bakePiece, bakeShared } from '../../ui/bake';
import * as art from './art';
import { CANVASES } from './sizes';

/** Alto del cuadro, centro de su dibujo y ancho de este cuando se ve de cerca. */
const FRAME_H = 100;
const DRAWING_Y = 53;
const DRAWING = 84;
/** Pedestal: alto de la columna y ancho del objeto. */
const COLUMN_H = 236;
const SAMPLE = 140;

const FLASH_MS = 260;
const STEP_STAY_MS = 700;
const TURN_MS = 430;

interface Pedestal {
  object: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
}

const objectCell = (object: Model, view: View, ink = false): string => `${object}-${view}${ink ? '-i' : ''}`;

function drawPatio({ scene, x, width, ground }: StonesStage): void {
  const h = 720 - ground;
  const g = scene.add.graphics().setDepth(DEPTH - 1);
  art.paintCanal(g, x, width, ground, 16);
  for (const bx of [x - 10, x + width - 10]) {
    art.paintMasonry(g, bx, ground, 20, h);
    g.fillStyle(art.STONE_LIGHT).fillRect(bx - 4, ground, 28, 10);
  }
  bakeGraphics(scene, g, { x: x - 14, y: ground, width: width + 28, height: h });
}

function drawPedestal({ scene, ground }: StonesStage, model: Model, x: number, wet: boolean): Pedestal {
  const top = ground - COLUMN_H;
  const g = scene.add.graphics().setDepth(DEPTH - 2);
  const foot = wet ? ground + 60 : ground;
  g.fillStyle(art.STONE).fillRect(x - 28, top, 56, foot - top);
  g.fillStyle(art.STONE_DARK, 0.7);
  for (const dx of [-16, 0, 16]) g.fillRect(x + dx - 2, top + 24, 4, foot - top - 40);
  g.fillStyle(art.STONE_DARK).fillRect(x + 18, top, 10, foot - top);
  g.fillStyle(art.STONE_LIGHT).fillRoundedRect(x - 46, top - 4, 92, 18, 4).fillRoundedRect(x - 36, top + 14, 72, 9, 3).fillRoundedRect(x - 44, foot - 20, 88, 20, 4);
  bakePiece(scene, g, { x: x - 50, y: top - 6, width: 100, height: foot - top + 8 });
  const cy = top - 66;
  const glow = art.drawGlow(scene, x, cy, 240).setDepth(DEPTH - 2).setAlpha(0);
  return { object: art.cell(scene, objectCell(model, 'f'), SAMPLE, x, cy).setDepth(DEPTH - 2), glow };
}

function look(stage: StonesStage, { model, canvases }: CanvasesChallenge): StonesLook {
  const { scene, x, width, sampleX } = stage;
  drawPatio(stage);
  const pedestals = [drawPedestal(stage, model, sampleX, false), drawPedestal(stage, model, x + width / 2, true)];
  const glows: Phaser.GameObjects.Image[] = [];
  const colors: Phaser.GameObjects.Image[] = [];
  let steps = 0;
  const flash = (o: Phaser.GameObjects.Image, stay: number): void => {
    scene.tweens.killTweensOf(o);
    o.setAlpha(0);
    scene.tweens.add({ targets: o, alpha: 1, duration: FLASH_MS, hold: stay, yoyo: true });
  };
  return {
    stone(i, w) {
      const frame = bakeShared(scene, `renacimiento-lienzo-${Math.round(w)}`, { x: -w / 2, y: 0, width: w, height: FRAME_H }, (g) => {
        g.fillStyle(art.WOOD_DEEP).fillRoundedRect(-w / 2, 0, w, FRAME_H, 6);
        g.fillStyle(art.BRASS_DARK).fillRoundedRect(-w / 2, 0, w, FRAME_H - 5, 6);
        g.fillStyle(art.BRASS).fillRoundedRect(-w / 2, 0, w, 9, 4);
        g.fillStyle(art.PAPER).fillRect(-w / 2 + 8, 13, w - 16, FRAME_H - 26);
        g.fillStyle(art.PAPER_SHADE).fillRect(-w / 2 + 8, FRAME_H - 26, w - 16, 13);
      });
      const { object, view, size } = canvases[i]!;
      // De lejos es más pequeño, pero sigue de pie en la misma mesa.
      const y = DRAWING_Y + (1 - size) * 22;
      const ink = art.cell(scene, objectCell(object, view, true), DRAWING * size, 0, y);
      glows[i] = art.drawGlow(scene, 0, DRAWING_Y, 130).setAlpha(0);
      colors[i] = art.cell(scene, objectCell(object, view), DRAWING * size, 0, y).setAlpha(0);
      return [frame, glows[i], ink, colors[i]];
    },
    sinkSfx: 'renacimiento-chapuzon',
    light(i) {
      flash(glows[i]!, STEP_STAY_MS);
    },
    onStep(i) {
      audio.sfx('renacimiento-pincel');
      audio.sfx('renacimiento-campana', { index: steps++ });
      scene.tweens.add({ targets: colors[i], alpha: 1, duration: 320 });
    },
    // El objeto se ilumina y da una vuelta: por delante, de lado, por detrás y otra vez por delante.
    hint1() {
      const views: readonly View[] = ['s', 'b', 's', 'f'];
      for (const { object, glow } of pedestals) {
        flash(glow, TURN_MS * views.length);
        scene.tweens.killTweensOf(object);
        const scale = SAMPLE / object.width;
        object.setScale(scale).setFlipX(false);
        views.forEach((view, n) => {
          scene.tweens.add({ targets: object, scaleX: scale * 0.1, delay: n * TURN_MS, duration: TURN_MS * 0.4, ease: 'Sine.easeIn' });
          scene.time.delayedCall((n + 0.4) * TURN_MS, () => {
            if (!object.active) return;
            art.swapCell(object, objectCell(model, view));
            object.setFlipX(n === 2);
          });
          scene.tweens.add({ targets: object, scaleX: scale, delay: (n + 0.42) * TURN_MS, duration: TURN_MS * 0.4, ease: 'Sine.easeOut' });
        });
      }
      views.forEach((_, n) => scene.time.delayedCall(n * TURN_MS, () => audio.sfx('renacimiento-campana', { index: n })));
      return TURN_MS * views.length + 200;
    },
    onCorrect() {
      audio.sfx('renacimiento-campana', { index: 7 });
    },
  };
}

export const canvasesMechanic: ChallengeMechanic = piedras<CanvasesChallenge>({
  size: CANVASES,
  planner: (band, rng, grade) => {
    const next = canvasPatios(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  stones: (plan) => plan.canvases,
  look,
});
