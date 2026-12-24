/** Dibujo de los retos de ejemplo: lo mínimo que un reto tiene que poner sobre cada pieza. */

import Phaser from 'phaser';
import { audio } from '../../../audio/audio-engine';
import { COLORS } from '../../../config';
import { BLOCK_SIZE } from '../../../level-course';
import { bakePiece } from '../../../ui/bake';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenge-view';
import { drawFace } from '../../faces';
import { each, type ChallengeMechanic } from '../../mechanic';
import { hueco } from '../hueco';
import { pared } from '../pared';
import { piedras, type Piedras } from '../piedras';
import type { PieceLook, PieceStage } from '../piece-view';
import { transporte } from '../transporte';
import { GAP, orderPlan, RIDE, ROW, rowPlan, samePlan, sumPlan, TWO_ROWS, twoRowsPlan, WALL, type DotsPlan, type ExampleKind, type StonesPlan } from './data';

const STONE = 0x8a7f73;
const WATER = 0x6fc3f0;
const WOOD = 0xc98a58;
const GOOD = 0x7ed07e;
const FACE = 78;
const OPEN_MS = 700;

function rect(scene: Phaser.Scene, x: number, y: number, w: number, h: number, color: number, r = 12): Phaser.GameObjects.Image {
  const g = scene.add.graphics();
  g.fillStyle(color).fillRoundedRect(x, y, w, h, r);
  return bakePiece(scene, g, { x, y, width: w, height: h });
}

const dots = (scene: Phaser.Scene, value: number, size = FACE): Phaser.GameObjects.Container => drawFace(scene, { type: 'dots', value }, size).container;

/** Muestra con lo que se pide y, debajo, lo que se va golpeando. `finish` es la celebración de cada pieza. */
function dotsLook(stage: PieceStage, plan: DotsPlan, finish: () => number): PieceLook {
  const { scene } = stage;
  const w = Math.max(1, plan.sample.length) * FACE + 24;
  const sample = scene.add.container(stage.sampleX, stage.ground - 330, [rect(scene, -w / 2, -FACE / 2 - 12, w, FACE + 24, COLORS.white, 18), ...plan.sample.map((v, i) => dots(scene, v).setX((i - (plan.sample.length - 1) / 2) * FACE))]).setDepth(DEPTH);
  let shown: Phaser.GameObjects.Container[] = [];
  const pulse = (targets: object): number => {
    scene.tweens.add({ targets, scale: 1.15, duration: 160, yoyo: true, repeat: 1 });
    return 700;
  };
  return {
    rule: plan.rule,
    options: plan.values.length,
    option: (i) => [rect(scene, -BLOCK_SIZE / 2, -BLOCK_SIZE / 2, BLOCK_SIZE, BLOCK_SIZE, COLORS.white, 18), dots(scene, plan.values[i]!, BLOCK_SIZE * 0.8)],
    progress(hits) {
      shown.forEach((s) => s.destroy());
      shown = hits.map((h, i) => dots(scene, plan.values[h]!, 50).setPosition(stage.sampleX + (i - (hits.length - 1) / 2) * 54, stage.ground - 235).setDepth(DEPTH));
    },
    hint1(hits) {
      const last = stage.block(hits[hits.length - 1]!);
      const copy = dots(scene, plan.values[hits[hits.length - 1]!]!).setPosition(last.x, last.y).setDepth(DEPTH + 2);
      scene.tweens.add({ targets: copy, x: stage.sampleX, y: stage.ground - 440, duration: 450, yoyo: true, hold: 300, onComplete: () => copy.destroy() });
      return 1200;
    },
    hint2: () => pulse(sample),
    onCorrect(hits) {
      audio.sfx('scale');
      pulse(hits.map((h) => stage.block(h)));
      return finish();
    },
  };
}

const drawStones: Piedras<StonesPlan>['look'] = (stage, plan) => {
  const { scene, ground } = stage;
  rect(scene, stage.x, ground + 24, stage.width, 90, WATER, 4).setDepth(DEPTH - 1);
  const sample = rect(scene, stage.sampleX - 40, ground - 200, 80, 200, STONE).setDepth(DEPTH - 1);
  const lamps: Phaser.GameObjects.Arc[] = [];
  return {
    stone(i, width) {
      const { high, good } = plan.stones[i]!;
      lamps[i] = scene.add.circle(0, high ? 18 : 24, 12, good ? GOOD : COLORS.coral, 0.5);
      return [rect(scene, -width / 2, 0, width, high ? 36 : 60, STONE, 14), lamps[i]!];
    },
    light: (i) => void scene.tweens.add({ targets: lamps[i], scale: { from: 1.6, to: 1 }, alpha: { from: 1, to: 0.7 }, duration: 400 }),
    onStep: (i) => audio.sfx('tick', { index: (plan.stones[i]!.order ?? i) + 1 }),
    hint1() {
      scene.tweens.add({ targets: sample, alpha: 0.3, duration: 160, yoyo: true, repeat: 2 });
      return 1000;
    },
    onCorrect: () => audio.sfx('scale'),
  };
};

const wall = (planner: typeof samePlan): ChallengeMechanic =>
  pared<DotsPlan>({
    size: WALL,
    planner: each(planner),
    options: (p) => p.values.length,
    look(stage, plan) {
      const slab = rect(stage.scene, stage.x, stage.ground - stage.height, stage.width, stage.height, STONE).setDepth(DEPTH);
      return dotsLook(stage, plan, () => {
        stage.scene.tweens.add({ targets: slab, y: `-=${stage.height}`, alpha: 0, duration: OPEN_MS });
        return OPEN_MS;
      });
    },
  });

export const EXAMPLE_MECHANICS: Readonly<Record<ExampleKind, ChallengeMechanic>> = {
  'ejemplo-pared': wall(samePlan),
  'ejemplo-orden': wall(orderPlan),
  'ejemplo-suma': wall(sumPlan),
  'ejemplo-hueco': hueco<DotsPlan>({
    size: GAP,
    planner: each(samePlan),
    options: (p) => p.values.length,
    width: (p) => p.width,
    look(stage, plan) {
      rect(stage.scene, stage.x, stage.ground + 60, stage.width, 60, WATER, 4).setDepth(DEPTH - 1);
      return dotsLook(stage, plan, () => {
        const plank = rect(stage.scene, stage.x, stage.ground, stage.width, 40, WOOD).setDepth(DEPTH);
        stage.scene.tweens.add({ targets: plank, y: { from: plank.y - 300, to: plank.y }, duration: OPEN_MS, ease: 'Bounce.easeOut' });
        return OPEN_MS;
      });
    },
  }),
  'ejemplo-transporte': transporte<DotsPlan>({
    size: RIDE,
    planner: each(samePlan),
    options: (p) => p.values.length,
    look(stage, plan) {
      rect(stage.scene, stage.x, stage.ground + 24, stage.width, 90, WATER, 4).setDepth(DEPTH - 1);
      stage.vehicle.add(rect(stage.scene, -stage.deckWidth / 2, 0, stage.deckWidth, 50, COLORS.coral, 20));
      return {
        ...dotsLook(stage, plan, () => {
          stage.scene.tweens.add({ targets: stage.vehicle, y: stage.ground - 8, duration: 140, yoyo: true, repeat: 1 });
          return 600;
        }),
        onRide: (t) => void stage.vehicle.setAngle(Math.sin(t * 20) * 1.5),
        onArrive: () => void stage.vehicle.setAngle(0),
      };
    },
  }),
  'ejemplo-piedras': piedras<StonesPlan>({ size: ROW, planner: each(rowPlan), stones: (p) => p.stones, look: drawStones }),
  'ejemplo-dos-filas': piedras<StonesPlan>({ size: TWO_ROWS, planner: each(twoRowsPlan), stones: (p) => p.stones, look: drawStones }),
};
