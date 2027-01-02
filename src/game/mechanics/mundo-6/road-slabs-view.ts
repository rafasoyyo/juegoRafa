/**
 * Reto «Las losas de la calzada» (`docs/MUNDO-6.md`, reto D) sobre la pieza `piedras`: un tramo de calzada
 * inundado. El miliario de la orilla lleva un grupo y se pisan las losas que valen lo mismo. Otro miliario sale
 * del agua a medio camino, porque allí la orilla ya no se ve.
 */

import type Phaser from 'phaser';
import { ROMAN_VALUE, roadSlabs, type DotForm, type Mark, type RoadSlabsChallenge } from '../../../learning/challenges/road-slabs';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { piedras, type StonesLook, type StonesStage } from '../../challenges/pieces/piedras';
import { bakeGraphics, bakePiece, bakeShared } from '../../ui/bake';
import * as art from './art';
import { ROAD_SLABS } from './road-slabs';

const SLAB_H = 90;
const MARK_Y = 52;
/** Lo grabado en el miliario, más grande que en las losas. */
const BIG = 1.55;
const STONE_W = 168;
const STONE_UP = 360;
const PLAQUE_H = 168;

const FLASH_MS = 260;
const STEP_STAY_MS = 700;
const HINT_STAY_MS = 1400;
const HINT1_MS = 1500;
const KNOCK_MS = 95;

/** Centros de los puntos, en px, para una cara de unos 100 × 60. */
function dotsAt(n: number, form: DotForm): { at: { x: number; y: number }[]; r: number } {
  if (form === 'fila') {
    const step = Math.min(26, 102 / n);
    return { at: Array.from({ length: n }, (_, k) => ({ x: (k - (n - 1) / 2) * step, y: 0 })), r: Math.min(10, step * 0.42) };
  }
  if (form === 'corro' && n > 1) {
    const r = n === 2 ? 15 : 22;
    return { at: Array.from({ length: n }, (_, k) => ({ x: Math.cos((k / n) * 2 * Math.PI - Math.PI / (n === 2 ? 4 : 2)) * r * 1.15, y: Math.sin((k / n) * 2 * Math.PI - Math.PI / (n === 2 ? 4 : 2)) * r })), r: n > 6 ? 7 : 9 };
  }
  // Dos filas: la de arriba, la más larga.
  const top = Math.ceil(n / 2);
  return {
    at: Array.from({ length: n }, (_, k) => (k < top ? { x: (k - (top - 1) / 2) * 24, y: n > 1 ? -13 : 0 } : { x: (k - top - (n - top - 1) / 2) * 24 + (n % 2 ? 0 : 8), y: 13 })),
    r: 9,
  };
}

/** Lo grabado, centrado en (0, 0) y ampliado `k` veces. */
function markImages(scene: Phaser.Scene, m: Mark, k = 1): Phaser.GameObjects.Image[] {
  if ('signs' in m) return art.signImages(scene, m.signs, (m.signs.length > 3 ? 32 : 42) * k);
  const { at, r } = dotsAt(m.dots, m.form);
  return [
    bakeShared(scene, `roma-puntos-${m.dots}-${m.form}-${k}`, { x: -60 * k, y: -34 * k, width: 120 * k, height: 68 * k }, (g) => {
      for (const p of at) {
        g.fillStyle(art.TERRACOTTA_DARK).fillCircle(p.x * k, p.y * k + 1.5, r * k);
        g.fillStyle(art.TERRACOTTA).fillCircle(p.x * k, p.y * k, r * k);
      }
    }),
  ];
}

const knocks = (m: Mark): number => ('dots' in m ? m.dots : m.signs.length);

function drawFlood({ scene, x, width, ground }: StonesStage): void {
  const h = 720 - ground;
  const g = scene.add.graphics().setDepth(DEPTH - 1);
  g.fillStyle(art.WATER_DARK).fillRect(x, ground, width, h);
  g.fillStyle(art.WATER).fillRect(x, ground, width, 48);
  g.fillStyle(art.WATER_LIGHT).fillRect(x, ground, width, 7);
  g.fillStyle(art.WATER_LIGHT, 0.7);
  for (let k = 0, px = x + 20; px < x + width - 50; px += 88, k++) g.fillRoundedRect(px, ground + 30 + (k % 3) * 20, 36, 4, 2);
  for (const bx of [x - 8, x + width - 8]) {
    g.fillStyle(art.STONE_SHADE).fillRect(bx, ground, 16, h);
    g.fillStyle(art.STONE_LIGHT).fillRect(bx - 4, ground, 24, 12);
  }
  bakeGraphics(scene, g, { x: x - 12, y: ground, width: width + 24, height: h });
}

interface Milestone {
  mark: Phaser.GameObjects.Container;
  glow: Phaser.GameObjects.Image;
}

/** Miliario: una columna con su placa. Con signos, debajo lleva lo que vale cada uno, en grupos. */
function drawMilestone(stage: StonesStage, plan: RoadSlabsChallenge, x: number): Milestone {
  const { scene, ground } = stage;
  const { target } = plan;
  const signs = 'signs' in target ? target.signs : undefined;
  const top = ground - STONE_UP;
  const h = signs ? PLAQUE_H : PLAQUE_H - 32;
  const w = STONE_W + (signs && signs.length > 3 ? 44 : 0);
  const g = scene.add.graphics().setDepth(DEPTH - 2);
  g.fillStyle(art.STONE_SHADE).fillRoundedRect(x - 52, top - 34, 104, STONE_UP + 40, 22);
  g.fillStyle(art.STONE).fillRoundedRect(x - 52, top - 34, 84, STONE_UP + 40, 22);
  g.fillStyle(art.STONE_LIGHT).fillRoundedRect(x - 66, ground - 22, 132, 28, 6);
  art.paintSlab(g, x - w / 2, top, w, h);
  bakePiece(scene, g, { x: x - w / 2, y: top - 34, width: w, height: STONE_UP + 42 });
  const y = signs ? top + 56 : top + h / 2;
  const glow = art.drawGlow(scene, x, y, 190).setDepth(DEPTH - 2).setAlpha(0);
  const k = signs && signs.length > 3 ? 1.35 : BIG;
  const mark = scene.add.container(x, y, markImages(scene, target, k)).setDepth(DEPTH - 2);
  if (signs) {
    const groups = signs.map((s) => art.group(scene, ROMAN_VALUE[s], s === 'I' ? 13 : 9.5, () => bakeShared(scene, 'roma-punto', { x: -5, y: -5, width: 10, height: 10 }, (d) => d.fillStyle(art.TERRACOTTA).fillCircle(0, 0, 4.4))));
    const gap = 5;
    let left = x - (groups.reduce((n, o) => n + o.width + gap, -gap)) / 2;
    for (const o of groups) {
      o.container.setPosition(left + o.width / 2, top + h - 40).setDepth(DEPTH - 2);
      left += o.width + gap;
    }
  }
  return { mark, glow };
}

function look(stage: StonesStage, plan: RoadSlabsChallenge): StonesLook {
  const { scene, x, width, sampleX } = stage;
  drawFlood(stage);
  const milestones = [drawMilestone(stage, plan, sampleX), drawMilestone(stage, plan, x + width / 2)];
  const glows: Phaser.GameObjects.Image[] = [];
  const flash = (o: Phaser.GameObjects.Image, stay: number): void => {
    scene.tweens.killTweensOf(o);
    o.setAlpha(0);
    scene.tweens.add({ targets: o, alpha: 1, duration: FLASH_MS, hold: stay, yoyo: true });
  };
  return {
    stone(i, w) {
      const slab = bakeShared(scene, `roma-losa-${Math.round(w)}`, { x: -w / 2, y: 0, width: w, height: SLAB_H }, (g) => {
        g.fillStyle(0x94805f).fillRoundedRect(-w / 2, 0, w, SLAB_H, 12);
        g.fillStyle(art.STONE).fillRoundedRect(-w / 2, 0, w, SLAB_H - 8, 12);
        g.fillStyle(art.STONE_LIGHT).fillRoundedRect(-w / 2, 0, w, 14, 7);
        g.fillStyle(art.CREAM).fillRoundedRect(-Math.min(w / 2 - 6, 58), 18, Math.min(w - 12, 116), SLAB_H - 30, 9);
      });
      glows[i] = art.drawGlow(scene, 0, MARK_Y - 4, 120).setAlpha(0);
      return [slab, glows[i], scene.add.container(0, MARK_Y - 4, markImages(scene, plan.slabs[i]!.mark))];
    },
    sinkSfx: 'roma-chapuzon',
    light(i) {
      flash(glows[i]!, STEP_STAY_MS);
    },
    // Tantos golpes como puntos, o como signos, lleva la losa.
    onStep(i) {
      for (let k = 0; k < knocks(plan.slabs[i]!.mark); k++) scene.time.delayedCall(k * KNOCK_MS, () => audio.sfx('roma-martillo', { index: k }));
    },
    hint1() {
      audio.sfx('roma-flauta', { index: 2 });
      for (const { mark, glow } of milestones) {
        flash(glow, HINT_STAY_MS);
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

export const roadSlabsMechanic: ChallengeMechanic = piedras<RoadSlabsChallenge>({
  size: ROAD_SLABS,
  planner: (band, rng, grade) => {
    const next = roadSlabs(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  stones: (plan) => plan.slabs,
  look,
});
