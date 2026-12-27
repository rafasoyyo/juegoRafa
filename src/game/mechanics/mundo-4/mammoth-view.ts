/**
 * Dibujo del reto «El mamut» (`docs/MUNDO-4.md`, reto C) sobre la pieza `transporte`: un mamut metido en un
 * río helado mira a Rufo y levanta con la trompa un cesto con una marca de ocre, y cada bloque lleva un cesto con hierba.
 * Con la que llega justo a la marca, come, se da la vuelta, se agacha y cruza con Rufo en el lomo.
 */

import type Phaser from 'phaser';
import { mammoths, type Basket, type BasketShape, type MammothChallenge } from '../../../learning/challenges/mammoth';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { transporte, type RideLook, type RideStage } from '../../challenges/pieces/transporte';
import { BLOCK_SIZE, GROUND_TOP } from '../../level-course';
import { ROW_BASE } from '../../levels/types';
import { bakePiece, bakeShape, bakeShared } from '../../ui/bake';
import { drawBlock, OCHRE, SNOW, SNOW_SHADE, STONE_DARK, STONE_LIGHT } from './art';
import { FAR_BANK, MAMMOTH } from './mammoth';

const WATER = 0x5f93b8;
const WATER_DARK = 0x3f6f96;
const ICE = 0xe3f1fa;
const ICE_SHADE = 0xa9cbe0;
const WICKER = 0x8f6236;
const WICKER_DARK = 0x5e3d22;
const GRASS = 0x8fa352;
const GRASS_LIGHT = 0xb4c66f;
const GRASS_DARK = 0x5f7a2e;

/** El mamut: escala del dibujo, el punto de su lomo que va a ras del suelo y el arranque de la trompa. */
const SCALE = 1.25;
/** La trompa, algo más larga: en alto llega al pie del cesto. */
const TRUNK_SCALE = 1.45;
const BODY = { w: 330, h: 250, x: 119, y: 100 };
const TRUNK = { w: 90, h: 135, x: 26, y: 30, atX: 266, atY: 90 };
/** Punta de la trompa respecto a su arranque, colgando. */
const TIP = { x: 34 * TRUNK_SCALE, y: 84 * TRUNK_SCALE };
/** Giro de la trompa (en grados) con el cesto en alto y al llevárselo a la boca. */
const UP = -138;
const MOUTH = -88;

/** Centro del cesto del mamut, entre el último bloque y el agua: se ve también en una pantalla 4:3. */
const HELD_X = -37;
/** Lo que entra la orilla en tierra: tapa los colmillos mientras mira a Rufo. */
const NEAR_BANK = 62;
const TURN_MS = 420;

/** Pie de los cestos bajo el centro de su bloque, y la altura que comparten todos. */
const FOOT = 32;
const FOOT_Y = -ROW_BASE.low - BLOCK_SIZE / 2 + FOOT;
/** Puntos de los puñados, sobre el centro del bloque. */
const DOTS_UP = 29;
const DOT_STEP = 13.5;

interface BasketSize {
  w: number;
  h: number;
  /** Lo que sube la hierba con cada puñado. */
  step: number;
}

/** Mismo cesto para todos. */
const PLAIN: BasketSize = { w: 56, h: 56, step: 13 };
/** De distinta forma y con el mismo sitio: lo que sube la hierba va al revés que el ancho. */
const SHAPED: Record<BasketShape, BasketSize> = {
  tall: { w: 28, h: 50, step: 9 },
  same: { w: 42, h: 36, step: 6 },
  wide: { w: 63, h: 25, step: 4 },
};

const FLY_MS = 560;
const LOOK_MS = 700;
const EAT_MS = 650;
const COUNT_MS = 210;
const LINE_MS = 700;
const LINE_STAY_MS = 2400;
const TUFTS = 6;

/** Cesto vacío con el pie centrado en (0, 0). */
function paintBasket(g: Phaser.GameObjects.Graphics, { w, h }: BasketSize): void {
  const quad = (top: number, bottom: number, y0: number, y1: number): Phaser.Math.Vector2[] =>
    [{ x: -top, y: y0 }, { x: top, y: y0 }, { x: bottom, y: y1 }, { x: -bottom, y: y1 }] as Phaser.Math.Vector2[];
  g.fillStyle(WICKER_DARK).fillPoints(quad(w / 2 + 3, w * 0.42 + 3, -h, 2), true);
  g.fillStyle(WICKER).fillPoints(quad(w / 2, w * 0.42, -h, -1), true);
  g.fillStyle(WICKER_DARK, 0.35);
  for (let y = -h + 9; y < -4; y += 9) g.fillRect(-w * 0.44, y, w * 0.88, 2.5);
}

/** La hierba de `amount` puñados, por delante del mimbre. */
function paintGrass(g: Phaser.GameObjects.Graphics, size: BasketSize, amount: number): void {
  const top = amount * size.step;
  const half = (y: number): number => size.w * (0.42 + (0.08 * y) / size.h) - 2;
  g.fillStyle(GRASS).fillPoints([{ x: -half(top), y: -top }, { x: half(top), y: -top }, { x: half(0), y: -2 }, { x: -half(0), y: -2 }] as Phaser.Math.Vector2[], true);
  g.fillStyle(GRASS_LIGHT).fillRect(-half(top), -top, half(top) * 2, 3);
  g.fillStyle(GRASS_DARK);
  for (let x = -half(0) + 5; x < half(0) - 2; x += 8) g.fillRect(x, -Math.min(top - 4, 9), 2, Math.min(top - 4, 7));
}

function drawRiver({ scene, x, width, ground }: RideStage): void {
  const h = 720 - ground;
  const back = scene.add.graphics().setDepth(DEPTH - 2);
  back.fillStyle(WATER_DARK).fillRect(x, ground, width, h);
  back.fillStyle(WATER).fillRect(x, ground, width, 26);
  for (let k = 0; k < 4; k++) {
    const cx = x + width * (0.42 + k * 0.15);
    const w = 74 + (k % 2) * 26;
    back.fillStyle(ICE_SHADE).fillRoundedRect(cx - w / 2, ground + 16, w, 18, 8);
    back.fillStyle(ICE).fillRoundedRect(cx - w / 2, ground + 10, w, 16, 8);
  }
  bakePiece(scene, back, { x, y: ground, width, height: h });

  // El agua por delante de las patas, y la otra orilla por delante de la cabeza cuando llega.
  const front = scene.add.graphics().setDepth(DEPTH + 1);
  front.fillStyle(WATER, 0.8).fillRect(x, ground + 66, width, h);
  front.fillStyle(ICE, 0.7);
  for (let k = 0, px = x + 30; px < x + width - 50; px += 86, k++) front.fillRoundedRect(px, ground + 72 + (k % 2) * 12, 36, 5, 2);
  for (const [bx, bw] of [[x - NEAR_BANK, NEAR_BANK + 4], [x + width - 4, FAR_BANK]] as const) {
    front.fillStyle(STONE_DARK).fillRoundedRect(bx, ground, bw, h + 20, 12);
    front.fillStyle(SNOW_SHADE).fillRoundedRect(bx - 4, ground, bw + 8, 30, 12);
    front.fillStyle(SNOW).fillRoundedRect(bx - 4, ground, bw + 8, 22, 11);
  }
  bakePiece(scene, front, { x: x - NEAR_BANK - 4, y: ground, width: width + NEAR_BANK + FAR_BANK + 8, height: h });
}

function look(stage: RideStage, plan: MammothChallenge): RideLook {
  const { scene, vehicle, ground } = stage;
  drawRiver(stage);

  const sizeOf = (shape: BasketShape): BasketSize => (plan.dots ? SHAPED[shape] : PLAIN);
  const area = (s: BasketSize): { x: number; y: number; width: number; height: number } => ({ x: -s.w / 2 - 4, y: -s.h - 2, width: s.w + 8, height: s.h + 6 });
  const id = (shape: BasketShape): string => `cesto-${plan.dots ? shape : 'liso'}`;
  const makeBasket = (shape: BasketShape): Phaser.GameObjects.Image => bakeShared(scene, id(shape), area(sizeOf(shape)), (g) => paintBasket(g, sizeOf(shape)));
  const makeGrass = (shape: BasketShape, n: number): Phaser.GameObjects.Image => bakeShared(scene, `${id(shape)}-${n}`, area(sizeOf(shape)), (g) => n > 0 && paintGrass(g, sizeOf(shape), n));
  const dot = plan.dots ? bakeShape(scene, 24, 24, (g) => g.fillStyle(0xffffff).fillCircle(12, 12, 12)) : '';
  const makeDots = (n: number, y: number, color: number): Phaser.GameObjects.Image[] =>
    plan.dots ? Array.from({ length: n }, (_, k) => scene.add.image((k - (n - 1) / 2) * DOT_STEP, y, dot).setDisplaySize(11, 11).setTint(color)) : [];

  // El mamut, con la trompa por detrás de la cabeza.
  const trunk = scene.add
    .image((TRUNK.atX - BODY.x) * SCALE, (TRUNK.atY - BODY.y) * SCALE, 'prehistoria-trompa')
    .setOrigin(TRUNK.x / TRUNK.w, TRUNK.y / TRUNK.h)
    .setDisplaySize(TRUNK.w * TRUNK_SCALE, TRUNK.h * TRUNK_SCALE);
  const body = scene.add.image(0, 0, 'prehistoria-mamut').setOrigin(BODY.x / BODY.w, BODY.y / BODY.h).setDisplaySize(BODY.w * SCALE, BODY.h * SCALE);
  const beast = scene.add.container(0, 0, [trunk, body]);
  const tipAt = (angle: number): { x: number; y: number } => {
    const a = (angle * Math.PI) / 180;
    return { x: trunk.x + TIP.x * Math.cos(a) - TIP.y * Math.sin(a), y: trunk.y + TIP.x * Math.sin(a) + TIP.y * Math.cos(a) };
  };

  // El cesto que levanta, con su marca. Va con la punta de la trompa.
  const own = sizeOf('same');
  const tries = plan.baskets.map((b) => makeGrass('same', b.amount).setVisible(false));
  const markY = -plan.mark * own.step;
  const mark = scene.add.rectangle(0, markY, own.w + 18, 5, OCHRE);
  const asked = makeDots(plan.mark, -FOOT - DOTS_UP, OCHRE);
  const plaque = plan.dots ? [bakeShared(scene, 'puntos', { x: -40, y: -12, width: 80, height: 24 }, (g) => g.fillStyle(STONE_LIGHT).fillRoundedRect(-38, -11, 76, 22, 11)).setPosition(0, -FOOT - DOTS_UP)] : [];
  const held = scene.add.container(0, FOOT_Y, [makeBasket('same'), ...tries, mark, ...plaque, ...asked]);
  const high = tipAt(UP);
  const grip = { x: 14, y: FOOT_Y - high.y };
  held.x = stage.x + HELD_X - vehicle.x;
  trunk.setAngle(UP);
  // Mira a Rufo, metido en el agua lo justo para que el cesto quede en su sitio.
  const aside = held.x + high.x + grip.x;
  beast.setPosition(aside, 0).setScale(-1, 1);
  vehicle.add([beast, held]);

  const inBlock: Phaser.GameObjects.Image[] = [];
  const blockDots: Phaser.GameObjects.Image[][] = [];
  const tuft = bakeShape(scene, 26, 22, (g) => {
    g.fillStyle(GRASS_DARK).fillTriangle(2, 4, 10, 22, 15, 22).fillTriangle(24, 4, 11, 22, 16, 22);
    g.fillStyle(GRASS).fillTriangle(12, 0, 8, 22, 18, 22);
  });
  const tufts = Array.from({ length: TUFTS }, () => scene.add.image(0, 0, tuft).setDepth(DEPTH + 3).setVisible(false));
  const line = scene.add.rectangle(0, 0, 10, 5, OCHRE).setOrigin(1, 0.5).setDepth(DEPTH + 3).setVisible(false);
  const pop = (o: Phaser.GameObjects.Image): void => {
    scene.tweens.add({ targets: o, scale: { from: o.scale, to: o.scale * 1.7 }, duration: COUNT_MS * 0.45, yoyo: true });
  };
  /** Cambia con cada pista: lo que quedaba de la anterior se descarta. */
  let turn = 0;

  const clear = (): void => {
    turn++;
    line.setVisible(false);
    for (const t of tries) t.setVisible(false);
    inBlock.forEach((g) => g.setVisible(true));
  };

  /** La hierba vuela de un sitio a otro, mata a mata. */
  const fly = (from: { x: number; y: number }, to: { x: number; y: number }): void => {
    audio.sfx('prehistoria-hierba');
    tufts.forEach((t, k) => {
      const drift = ((k % 3) - 1) * 14;
      t.setPosition(from.x + drift, from.y).setAngle(0).setVisible(true);
      scene.tweens.killTweensOf(t);
      scene.tweens.add({ targets: t, x: to.x + drift * 0.6, angle: k % 2 ? 160 : -160, duration: FLY_MS - 150, delay: k * 25, onComplete: () => t.setVisible(false) });
      scene.tweens.add({ targets: t, y: { from: from.y, to: Math.min(from.y, to.y) - 60 - k * 6 }, duration: (FLY_MS - 150) / 2, delay: k * 25, yoyo: true, ease: 'Quad.easeOut' });
    });
  };
  const heldAt = (): { x: number; y: number } => ({ x: vehicle.x + held.x, y: vehicle.y + held.y - 20 });

  /** El cesto `i` se echa en el del mamut: la hierba sube hasta donde llega. */
  const pour = (i: number): void => {
    const { amount } = plan.baskets[i]!;
    if (amount === 0) return;
    const id = turn;
    inBlock[i]!.setVisible(false);
    fly(stage.block(i), heldAt());
    scene.time.delayedCall(FLY_MS, () => {
      if (id !== turn) return;
      const grass = tries[i]!.setVisible(true).setScale(1, 0);
      scene.tweens.add({ targets: grass, scaleY: 1, duration: 260, ease: 'Sine.easeOut' });
    });
  };

  const drawOption = (i: number, { shape, amount }: Basket): Phaser.GameObjects.GameObject[] => {
    inBlock[i] = makeGrass(shape, amount).setPosition(0, FOOT);
    blockDots[i] = makeDots(amount, -DOTS_UP, GRASS_DARK);
    return [drawBlock(scene), makeBasket(shape).setPosition(0, FOOT), inBlock[i], ...blockDots[i]];
  };

  /** Los puñados, uno a uno: los de la marca y después los de cada bloque. */
  const count = (): number => {
    const id = turn;
    let at = 0;
    for (const row of [asked, ...blockDots]) {
      row.forEach((d, k) => {
        scene.time.delayedCall(at + k * COUNT_MS, () => {
          if (id !== turn) return;
          pop(d);
          audio.sfx('prehistoria-palmo', { index: k });
        });
      });
      at += row.length * COUNT_MS + 260;
    }
    return at;
  };

  /** La marca se alarga hasta el primer bloque, a la misma altura en todos los cestos. */
  const stretch = (): number => {
    const id = turn;
    const right = vehicle.x + held.x;
    const left = stage.block(0).x - BLOCK_SIZE / 2 - 14;
    line.setPosition(right, ground + FOOT_Y + markY).setSize(right - left, 5).setScale(0, 1).setAlpha(1).setVisible(true);
    audio.sfx('prehistoria-palmo', { index: 2 });
    scene.tweens.add({ targets: line, scaleX: 1, duration: LINE_MS, ease: 'Sine.easeInOut' });
    scene.time.delayedCall(LINE_MS + LINE_STAY_MS, () => {
      if (id === turn) line.setVisible(false);
    });
    return LINE_MS + 500;
  };

  const swing = (to: number, duration: number, withBasket: boolean): void => {
    scene.tweens.add({
      targets: trunk,
      angle: to,
      duration,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        if (!withBasket) return;
        const p = tipAt(trunk.angle);
        held.setPosition(aside - p.x - grip.x, p.y + grip.y);
      },
    });
  };

  return {
    rule: { mode: 'uno', correct: plan.correct },
    options: plan.baskets.length,
    option: (i) => drawOption(i, plan.baskets[i]!),
    hint1([i = 0]) {
      clear();
      const id = turn;
      pour(i);
      const shown = FLY_MS + 260 + LOOK_MS;
      // Resopla y la devuelve.
      scene.time.delayedCall(shown, () => {
        if (id !== turn) return;
        audio.sfx('prehistoria-resoplido');
        scene.tweens.add({ targets: held, angle: { from: -7, to: 7 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => held.setAngle(0) });
        tries[i]!.setVisible(false);
        if (plan.baskets[i]!.amount > 0) fly(heldAt(), stage.block(i));
      });
      scene.time.delayedCall(shown + FLY_MS, () => {
        if (id === turn) inBlock[i]!.setVisible(true);
      });
      return shown + FLY_MS;
    },
    hint2() {
      clear();
      return plan.dots ? count() : stretch();
    },
    onCorrect([i = plan.correct]) {
      clear();
      pour(i);
      const full = FLY_MS + 400;
      scene.time.delayedCall(full, () => {
        audio.sfx('scale');
        swing(MOUTH, EAT_MS, true);
      });
      scene.time.delayedCall(full + EAT_MS, () => {
        audio.sfx('prehistoria-hierba');
        scene.tweens.add({ targets: tries[i]!, scaleY: 0, duration: 420 });
        scene.tweens.add({ targets: body, angle: 1.5, duration: 110, yoyo: true, repeat: 2 });
        scene.tweens.add({ targets: held, alpha: 0, delay: 450, duration: 200 });
      });
      // Se da la vuelta, dobla la pata y llama a Rufo.
      const fed = full + EAT_MS + 650;
      scene.time.delayedCall(fed, () => {
        held.setVisible(false);
        swing(0, TURN_MS, false);
        scene.tweens.add({ targets: beast, scaleX: 1, x: 0, duration: TURN_MS, ease: 'Sine.easeInOut' });
      });
      const eaten = fed + TURN_MS;
      scene.time.delayedCall(eaten, () => {
        audio.sfx('prehistoria-mamut');
        scene.tweens.add({ targets: beast, y: 12, angle: 2.5, duration: 380, yoyo: true, hold: 260, ease: 'Sine.easeInOut' });
      });
      return eaten + 500;
    },
    onRide(progress) {
      const stride = progress * Math.PI * 8;
      beast.setPosition(0, Math.sin(stride) * 3).setAngle(Math.sin(stride / 2) * 0.8);
      trunk.setAngle(Math.sin(stride / 2) * 7);
    },
    onArrive() {
      beast.setPosition(0, 0).setAngle(0);
      trunk.setAngle(0);
    },
  };
}

export const mammoth: ChallengeMechanic = transporte<MammothChallenge>({
  size: MAMMOTH,
  speed: 170,
  planner: (band, rng) => mammoths(band, rng),
  options: (plan) => plan.baskets.length,
  look,
});
