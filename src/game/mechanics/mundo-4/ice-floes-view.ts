/**
 * Dibujo del reto «Las placas de hielo» (`docs/MUNDO-4.md`, reto D) sobre la pieza `piedras`: un lago helado
 * roto en placas y una piedra con una huella pintada a su tamaño real. Aguantan las placas más grandes que la
 * huella; con dos huellas, las que quedan entre una y otra, y sobre la que es demasiado grande para saltarla
 * hay una buena en lo alto de una columna de hielo. En la otra orilla, un reno se sacude la nieve.
 */

import type Phaser from 'phaser';
import { iceFloes, type IceFloesChallenge } from '../../../learning/challenges/ice-floes';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { piedras, type StonesLook, type StonesStage } from '../../challenges/pieces/piedras';
import { STONE_LEVEL } from '../../challenges/pieces/stones';
import { TILE } from '../../levels/types';
import { bakePiece, bakeShape, bakeShared } from '../../ui/bake';
import { ICE, ICE_SHADE, OCHRE, OCHRE_LIGHT, SNOW, SNOW_SHADE, STONE, STONE_DARK, STONE_LIGHT, WATER, WATER_DARK } from './art';
import { ICE_FLOES, REINDEER_W, REINDEER_X } from './ice-floes';

const FACE = 0xc4deee;
/** Grosor de una placa: llega casi al borde de abajo de la pantalla. */
const FLOE_H = 92;
/** Centro de la huella sobre el canto de la placa. */
const PRINT_Y = 52;
/** Grosor de la placa levantada, y el centro de la huella sobre ella. */
const HIGH_H = 34;
const HIGH_PRINT_Y = 17;
/** Alto de la huella respecto a su ancho: tumbada, como se ve en el hielo. */
const PRINT_RATIO = 0.36;
const SIGN_MARGIN = 20;
/** Pie de la huella de más abajo en la piedra: por encima de Rufo. */
const SIGN_FOOT = 118;
const SIGN_STEP = 16;
const STRIP_H = 14;

const SHOW_MS = 160;
const STEP_STAY_MS = 700;
const HINT_STAY_MS = 1700;
const HINT1_MS = 1100;
const FLAKES = 8;

/** Huella de `w` px de ancho justos, centrada en (0, 0). */
function paintPrint(g: Phaser.GameObjects.Graphics, w: number, color: number): void {
  const h = w * PRINT_RATIO;
  g.fillStyle(color).fillEllipse(0, h * 0.2, w * 0.66, h * 0.6);
  for (const [x, y] of [[-0.41, -0.12], [-0.15, -0.33], [0.15, -0.33], [0.41, -0.12]] as const) g.fillEllipse(w * x, h * y, w * 0.18, h * 0.32);
}

function drawLake({ scene, x, width, ground }: StonesStage, { floes }: IceFloesChallenge): void {
  const h = 720 - ground;
  const g = scene.add.graphics().setDepth(DEPTH - 1);
  g.fillStyle(WATER_DARK).fillRect(x, ground + 12, width, h);
  g.fillStyle(WATER).fillRect(x, ground + 12, width, 30);
  g.fillStyle(ICE, 0.5);
  for (let k = 0, px = x + 24; px < x + width - 50; px += 74, k++) g.fillRoundedRect(px, ground + 24 + (k % 3) * 22, 34, 5, 2);
  for (const bx of [x - 14, x + width - 14]) {
    g.fillStyle(STONE_DARK).fillRoundedRect(bx, ground, 28, h + 20, 10);
    g.fillStyle(SNOW_SHADE).fillRoundedRect(bx - 3, ground, 34, 28, 10);
    g.fillStyle(SNOW).fillRoundedRect(bx - 3, ground, 34, 20, 10);
  }
  bakePiece(scene, g, { x: x - 18, y: ground, width: width + 36, height: h });

  // La columna que sujeta la placa levantada, por detrás de la que flota.
  for (const f of floes) {
    if (!f.high) continue;
    const top = STONE_LEVEL * TILE;
    const column = bakeShared(scene, 'columna-hielo', { x: -34, y: -top + 10, width: 68, height: top + 40 }, (c) => {
      c.fillStyle(ICE_SHADE).fillPoints([{ x: -34, y: -top + 10 }, { x: 34, y: -top + 10 }, { x: 20, y: -top + 60 }, { x: 28, y: 50 }, { x: -28, y: 50 }, { x: -20, y: -top + 60 }] as Phaser.Math.Vector2[], true);
      c.fillStyle(FACE).fillRect(-12, -top + 10, 14, top + 30);
    });
    column.setPosition(x + f.x * TILE, ground).setDepth(DEPTH - 1);
  }
}

function look(stage: StonesStage, plan: IceFloesChallenge): StonesLook {
  const { scene, ground, sampleX } = stage;
  drawLake(stage, plan);

  const sizes = plan.under === undefined ? [plan.print] : [plan.print, plan.under];
  const colors = [OCHRE, OCHRE_LIGHT];
  const makePrint = (k: number): Phaser.GameObjects.Image => {
    const w = sizes[k]! * TILE;
    return bakeShared(scene, `huella-${k}-${Math.round(w)}`, { x: -w / 2 - 1, y: -w * PRINT_RATIO * 0.5 - 1, width: w + 2, height: w * PRINT_RATIO + 2 }, (g) => paintPrint(g, w, colors[k]!));
  };

  // La piedra: la huella y, si hay dos, una placa entre la pequeña y la grande.
  const widest = Math.max(...sizes) * TILE;
  const signW = widest + SIGN_MARGIN * 2;
  let y = -SIGN_FOOT;
  const signs: Phaser.GameObjects.Image[] = [];
  let strip: Phaser.GameObjects.Image | undefined;
  for (let k = sizes.length - 1; k >= 0; k--) {
    const h = sizes[k]! * TILE * PRINT_RATIO;
    signs.push(makePrint(k).setPosition(0, y - h / 2));
    y -= h + SIGN_STEP;
    if (k > 0) {
      const w = ((plan.print + plan.under!) / 2) * TILE;
      strip = bakeShared(scene, 'placa-muestra', { x: -w / 2, y: -STRIP_H, width: w, height: STRIP_H + 4 }, (g) => {
        g.fillStyle(ICE_SHADE).fillRoundedRect(-w / 2, -STRIP_H + 4, w, STRIP_H, 6);
        g.fillStyle(SNOW).fillRoundedRect(-w / 2, -STRIP_H, w, STRIP_H - 2, 6);
      }).setPosition(0, y);
      y -= STRIP_H + SIGN_STEP;
    }
  }
  const signH = -y + 8;
  const board = bakeShared(scene, 'piedra-huella', { x: -signW / 2 - 4, y: -signH - 4, width: signW + 8, height: signH + 4 }, (g) => {
    g.fillStyle(STONE_DARK).fillRoundedRect(-signW / 2, -signH, signW, signH + 20, 34);
    g.fillStyle(STONE_LIGHT).fillRoundedRect(-signW / 2, -signH, signW - 8, signH + 20, 34);
    g.fillStyle(STONE).fillRoundedRect(-signW / 2 + 22, -74, signW * 0.4, 6, 3).fillRoundedRect(signW * 0.08, -44, signW * 0.28, 6, 3);
    g.fillStyle(SNOW).fillRoundedRect(-signW / 2 + 14, -signH - 4, signW - 36, 14, 7);
  });
  scene.add.container(sampleX, ground, [board, ...(strip ? [strip] : []), ...signs]).setDepth(DEPTH - 1);

  // El reno, con nieve en el lomo, mira hacia Rufo.
  const scale = REINDEER_W / 174;
  const deer = scene.add.image(0, 0, 'prehistoria-reno').setOrigin(0.5, 1).setDisplaySize(REINDEER_W, 202 * scale).setFlipX(true);
  const snow = bakeShared(scene, 'nieve-lomo', { x: -58, y: -14, width: 116, height: 24 }, (g) => {
    g.fillStyle(SNOW_SHADE).fillRoundedRect(-56, -4, 112, 12, 6);
    g.fillStyle(SNOW).fillRoundedRect(-56, -8, 112, 12, 6).fillEllipse(-20, -6, 50, 14).fillEllipse(24, -6, 44, 12);
  }).setPosition(34, -118);
  const reindeer = scene.add.container(stage.x + stage.width + REINDEER_X, ground + 4, [deer, snow]).setDepth(DEPTH - 1);
  const flake = bakeShape(scene, 16, 16, (g) => g.fillStyle(SNOW).fillCircle(8, 8, 8));
  const flakes = Array.from({ length: FLAKES }, () => scene.add.image(0, 0, flake).setDepth(DEPTH).setVisible(false));

  const prints: Phaser.GameObjects.Image[][] = [];
  let steps = 0;

  /** La huella sobre la placa `i`, a su tamaño: cabe en las buenas y se sale de las pequeñas. Si hay dos, una detrás de otra. */
  const show = (i: number, stay: number): void => {
    prints[i]?.forEach((p, k) => {
      scene.tweens.killTweensOf(p);
      p.setAlpha(0);
      scene.tweens.add({ targets: p, alpha: 1, delay: k * (stay + SHOW_MS * 2), duration: SHOW_MS, hold: stay, yoyo: true });
    });
  };
  const hide = (i: number): void => {
    for (const p of prints[i] ?? []) {
      scene.tweens.killTweensOf(p);
      p.setAlpha(0);
    }
  };

  return {
    stone(i, width) {
      const { high } = plan.floes[i]!;
      const h = high ? HIGH_H : FLOE_H;
      const slab = bakeShared(scene, `placa-${high ? 'alta-' : ''}${Math.round(width)}`, { x: -width / 2, y: 0, width, height: h }, (g) => {
        g.fillStyle(ICE_SHADE).fillRoundedRect(-width / 2, 0, width, h, 16);
        g.fillStyle(FACE).fillRoundedRect(-width / 2, 0, width, h - 8, 13);
        g.fillStyle(SNOW).fillRoundedRect(-width / 2, 0, width, 18, 9);
      });
      prints[i] = sizes.map((_, k) => makePrint(k).setPosition(0, high ? HIGH_PRINT_Y : PRINT_Y).setAlpha(0));
      return [slab, ...prints[i]];
    },
    // Con las buenas de una en una y sus vecinas, la huella acaba pasando por todas las placas.
    light(i) {
      for (const k of [i - 1, i, i + 1]) show(k, HINT_STAY_MS);
    },
    // Al pisar no se chiva de las vecinas: solo se ve que en esta sí cabe.
    sinkSfx: 'prehistoria-crujido',
    onStep(i) {
      hide(i - 1);
      hide(i + 1);
      show(i, STEP_STAY_MS);
      audio.sfx('prehistoria-hielo', { index: steps++ % 5 });
    },
    hint1() {
      audio.sfx('prehistoria-palmo', { index: 2 });
      for (const s of signs) scene.tweens.add({ targets: s, scale: s.scale * 1.09, duration: 180, yoyo: true, repeat: 2, ease: 'Sine.easeInOut' });
      return HINT1_MS;
    },
    onCorrect() {
      audio.sfx('scale');
      scene.time.delayedCall(350, () => {
        audio.sfx('prehistoria-nieve');
        scene.tweens.add({ targets: deer, angle: { from: -2.5, to: 2.5 }, duration: 70, yoyo: true, repeat: 5, onComplete: () => deer.setAngle(0) });
        scene.tweens.add({ targets: snow, y: snow.y - 12, alpha: 0, duration: 260 });
        flakes.forEach((f, k) => {
          const side = k - (FLAKES - 1) / 2;
          f.setPosition(reindeer.x + 34 + side * 12, reindeer.y - 122).setAlpha(1).setScale(0.6 + (k % 3) * 0.3).setVisible(true);
          scene.tweens.add({ targets: f, x: f.x + side * 14, duration: 800 });
          scene.tweens.add({ targets: f, y: { from: f.y - 24 - (k % 3) * 12, to: ground - 6 }, alpha: { from: 1, to: 0.3 }, duration: 800, ease: 'Quad.easeIn', onComplete: () => f.setVisible(false) });
        });
      });
    },
  };
}

export const iceFloesMechanic: ChallengeMechanic = piedras<IceFloesChallenge>({
  size: ICE_FLOES,
  planner: iceFloes,
  stones: (plan) => plan.floes,
  look,
});
