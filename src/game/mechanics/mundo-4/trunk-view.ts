/**
 * Dibujo del reto «El tronco del barranco» (`docs/MUNDO-4.md`, reto A) sobre la pieza `hueco`: el cartel de
 * piedra con el ancho, los bloques con su tronco, el barranco con nieve blanda en el fondo y la mano de ocre
 * que mide palmo a palmo.
 */

import type Phaser from 'phaser';
import { gapWidths, trunkChallenge, type TrunkChallenge } from '../../../learning/challenges/trunk';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { hueco, type GapStage } from '../../challenges/pieces/hueco';
import type { PieceLook } from '../../challenges/pieces/piece-view';
import { BLOCK_SIZE } from '../../level-course';
import { TILE } from '../../levels/types';
import { bakePiece, bakeShape, bakeShared } from '../../ui/bake';
import { HAND_TILES, TRUNK } from './trunk';

const HAND = HAND_TILES * TILE;
/** Una mano en los bloques y en el cartel: el tronco de 5 cabe en el bloque. */
const SMALL_HAND = 15;
/** Una mano del cartel de los mayores, a otra escala. */
const SIGN_HAND = 24;

const STONE = 0x9aa3b2;
const STONE_DARK = 0x737d8f;
const STONE_LIGHT = 0xb7bfcb;
const OCHRE = 0xb5482a;
const OCHRE_LIGHT = 0xe08a4a;
const WOOD = 0xa8703f;
const WOOD_DARK = 0x7a4d2a;
const WOOD_LIGHT = 0xd9ab74;
const PIT = 0x4c6485;
const PIT_DARK = 0x3d5270;
const SNOW = 0xf7fbff;
const SNOW_SHADE = 0xd3e1f0;

const TRUNK_H = 50;
/** Alto del tronco dentro del bloque: más grueso que a escala, para que se vea bien. */
const SMALL_TRUNK_H = 24;
/** Escala del tronco de verdad cuando está en su bloque. */
const SCALE_X = SMALL_HAND / HAND;
const SCALE_Y = SMALL_TRUNK_H / TRUNK_H;
const PIT_H = 110;
const SIGN_W = 128;
const SIGN_H = 84;
/** Centro del cartel, por encima de los bloques. */
const SIGN_UP = 310;
const FLAKES = 8;

const FLY_MS = 500;
const DROP_MS = 380;
const PALM_MS = 300;
const SMALL_PALM_MS = 170;
const PRINTS_STAY_MS = 900;

/** Tronco tumbado de `w` × `h`, con el origen en el centro de su lado izquierdo de arriba. */
function paintTrunk(g: Phaser.GameObjects.Graphics, w: number, h: number, hands: number, marks: boolean): void {
  const r = Math.min(h * 0.3, w / 4);
  g.fillStyle(WOOD_DARK).fillRoundedRect(0, 0, w, h, r);
  g.fillStyle(WOOD).fillRoundedRect(0, 0, w, h * 0.8, r);
  g.fillStyle(WOOD_LIGHT, 0.7).fillRoundedRect(w * 0.06, h * 0.14, w * 0.88, h * 0.13, h * 0.06);
  if (!marks) return;
  g.fillStyle(SNOW);
  for (let i = 0; i < hands; i++) g.fillCircle(((i + 0.5) * w) / hands, h * 0.53, h * 0.17);
}

/** Mano en ocre de `s` px de alto, centrada en (s / 2, s / 2). */
function paintHand(g: Phaser.GameObjects.Graphics, s: number): void {
  g.fillStyle(OCHRE_LIGHT).fillRoundedRect(s * 0.27, s * 0.44, s * 0.48, s * 0.48, s * 0.16);
  for (const [x, top] of [
    [0.27, 0.16],
    [0.395, 0.07],
    [0.52, 0.1],
    [0.645, 0.2],
  ] as const) {
    g.fillRoundedRect(s * x, s * top, s * 0.105, s * 0.5, s * 0.05);
  }
  g.fillPoints([{ x: s * 0.28, y: s * 0.78 }, { x: s * 0.07, y: s * 0.52 }, { x: s * 0.14, y: s * 0.44 }, { x: s * 0.36, y: s * 0.6 }] as Phaser.Math.Vector2[], true);
}

function drawPit(stage: GapStage): void {
  const { scene, x, ground, width } = stage;
  const g = scene.add.graphics().setDepth(DEPTH - 1);
  g.fillStyle(PIT).fillRect(x, ground, width, PIT_H);
  g.fillStyle(PIT_DARK).fillRect(x, ground, 16, PIT_H).fillRect(x + width - 16, ground, 16, PIT_H);
  // Nieve blanda y redonda en el fondo: no se confunde con lo que pincha.
  g.fillStyle(SNOW_SHADE);
  const step = width / Math.round(width / 80);
  for (let cx = x + step / 2; cx < x + width; cx += step) g.fillEllipse(cx, ground + PIT_H, step * 1.2, 76);
  g.fillStyle(SNOW);
  for (let cx = x + step / 2; cx < x + width; cx += step) g.fillEllipse(cx, ground + PIT_H + 8, step * 1.1, 70);
  // Muescas en las que encaja el tronco.
  g.fillStyle(STONE_DARK).fillRoundedRect(x - 6, ground + TRUNK_H, 34, 14, 5).fillRoundedRect(x + width - 28, ground + TRUNK_H, 34, 14, 5);
  bakePiece(scene, g, { x: x - 6, y: ground, width: width + 12, height: PIT_H });
}

/** Piedra con el ancho del barranco entre dos marcas: una línea o, para los mayores, una fila de manos. */
function drawSign(stage: GapStage, plan: TrunkChallenge, hand: string): void {
  const { scene, sampleX, ground } = stage;
  const g = scene.add.graphics().setPosition(sampleX, ground - SIGN_UP).setDepth(DEPTH - 1);
  g.fillStyle(WOOD_DARK).fillRoundedRect(-9, 0, 18, SIGN_UP, 6);
  g.fillStyle(STONE_DARK).fillRoundedRect(-SIGN_W / 2, -SIGN_H / 2 + 7, SIGN_W, SIGN_H, 20);
  g.fillStyle(STONE_LIGHT).fillRoundedRect(-SIGN_W / 2, -SIGN_H / 2, SIGN_W, SIGN_H, 20);
  const half = (plan.width * (plan.marks ? SIGN_HAND : SMALL_HAND)) / 2;
  // Las marcas quedan por fuera: entre ellas hay justo el ancho.
  g.fillStyle(OCHRE).fillRoundedRect(-half - 6, -22, 6, 44, 3).fillRoundedRect(half, -22, 6, 44, 3);
  if (!plan.marks) g.fillRect(-half, -4, half * 2, 8);
  bakePiece(scene, g, { x: -SIGN_W / 2, y: -SIGN_H / 2, width: SIGN_W, height: SIGN_UP + SIGN_H / 2 });
  if (!plan.marks) return;
  for (let i = 0; i < plan.width; i++) scene.add.image(sampleX - half + (i + 0.5) * SIGN_HAND, ground - SIGN_UP, hand).setDisplaySize(SIGN_HAND, SIGN_HAND).setTint(OCHRE).setDepth(DEPTH - 1);
}

function drawBlock(scene: Phaser.Scene): Phaser.GameObjects.Image {
  const s = BLOCK_SIZE;
  return bakeShared(scene, 'ocre', { x: -s / 2, y: -s / 2, width: s, height: s + 6 }, (g) => {
    g.fillStyle(STONE_DARK).fillRoundedRect(-s / 2, -s / 2 + 6, s, s, 18);
    g.fillStyle(STONE_LIGHT).fillRoundedRect(-s / 2, -s / 2, s, s, 18);
    g.fillStyle(STONE).fillRoundedRect(-s / 2 + 8, s / 2 - 20, s - 16, 12, 6);
    g.fillStyle(OCHRE).fillRoundedRect(-s / 2 + 12, s / 2 - 17, s - 24, 6, 3);
  });
}

function look(stage: GapStage, plan: TrunkChallenge): PieceLook {
  const { scene, x, ground } = stage;
  const hand = bakeShape(scene, 96, 96, (g) => paintHand(g, 96));
  drawPit(stage);
  drawSign(stage, plan, hand);

  /** Borde izquierdo del tronco `i` respecto al centro de su bloque. */
  const left = (i: number): number => (plan.offsets[i]! - TRUNK.maxHands / 2) * SMALL_HAND;

  /** El tronco dibujado en cada bloque: no está mientras anda por el barranco. */
  const inBlock: Phaser.GameObjects.Image[] = [];

  // Reserva de huellas: las del barranco, las del cartel y una por mano de cada tronco.
  const prints = Array.from({ length: 2 * plan.width + plan.lengths.reduce((a, b) => a + b, 0) }, () => scene.add.image(0, 0, hand).setDepth(DEPTH + 1).setVisible(false));
  const palm = scene.add.image(0, 0, hand).setDepth(DEPTH + 3).setVisible(false);
  const flakes = Array.from({ length: FLAKES }, () => scene.add.circle(0, 0, 7, SNOW).setDepth(DEPTH + 1).setVisible(false));
  let failed = false;
  /** Cambia al parar de medir: los palmos pendientes se descartan. */
  let measure = 0;

  const stopMeasuring = (): void => {
    measure++;
    scene.tweens.killTweensOf(palm);
    palm.setVisible(false);
    for (const p of prints) p.setVisible(false);
  };

  const stamp = (n: number, px: number, y: number, size: number): void => {
    prints[n]!.setPosition(px, y).setDisplaySize(size, size).setVisible(true);
  };
  const signHand = plan.marks ? SIGN_HAND : SMALL_HAND;
  /** El mismo palmo en el cartel, que se ve siempre aunque el barranco quede fuera de la pantalla. */
  const stampSign = (i: number): void => stamp(plan.width + i, stage.sampleX + (i + 0.5 - plan.width / 2) * signHand, ground - SIGN_UP - (plan.marks ? 0 : 16), signHand);

  /** La mano recorre `hands` palmos desde `from` y deja una huella en cada uno. Devuelve cuándo acaba. */
  const measureSpan = (start: number, first: number, from: number, y: number, hands: number, size: number, ms: number, onPalm?: (i: number) => void): number => {
    const id = measure;
    for (let i = 0; i < hands; i++) {
      scene.time.delayedCall(start + i * ms, () => {
        if (id !== measure) return;
        const px = from + (i + 0.5) * size;
        const print = Math.min(size, 84);
        palm.setVisible(true).setPosition(px, y - print * 0.5).setDisplaySize(print, print);
        scene.tweens.add({ targets: palm, y, duration: ms * 0.45, ease: 'Quad.easeIn' });
        stamp(first + i, px, y, print);
        onPalm?.(i);
        audio.sfx('prehistoria-palmo', { index: i });
      });
    }
    return start + hands * ms;
  };

  /** Tronco a tamaño real, que sale del bloque `i`. Su punto es el extremo izquierdo de arriba. */
  const takeOut = (i: number): Phaser.GameObjects.Image => {
    const hands = plan.lengths[i]!;
    const g = scene.add.graphics().setDepth(DEPTH + 2);
    paintTrunk(g, hands * HAND, TRUNK_H, hands, plan.marks);
    const block = stage.block(i);
    inBlock[i]!.setVisible(false);
    return bakePiece(scene, g, { x: 0, y: 0, width: hands * HAND, height: TRUNK_H }).setPosition(block.x + left(i), block.y - 8 - SMALL_TRUNK_H / 2).setScale(SCALE_X, SCALE_Y);
  };

  const flyTo = (trunk: Phaser.GameObjects.Image, y: number, then: () => void): void => {
    scene.tweens.add({ targets: trunk, x, y, scaleX: 1, scaleY: 1, duration: FLY_MS, ease: 'Sine.easeInOut', onComplete: then });
  };

  return {
    rule: { mode: 'uno', correct: plan.correct },
    options: plan.lengths.length,
    option(i) {
      const hands = plan.lengths[i]!;
      const g = scene.add.graphics().setPosition(left(i), -8 - SMALL_TRUNK_H / 2);
      paintTrunk(g, hands * SMALL_HAND, SMALL_TRUNK_H, hands, plan.marks);
      inBlock[i] = bakePiece(scene, g, { x: 0, y: 0, width: hands * SMALL_HAND, height: SMALL_TRUNK_H });
      return [drawBlock(scene), inBlock[i]];
    },
    hint1([i = 0]) {
      failed = true;
      const trunk = takeOut(i);
      const home = { x: trunk.x, y: trunk.y };
      const back = (): void => {
        scene.tweens.add({ targets: trunk, ...home, angle: 0, scaleX: SCALE_X, scaleY: SCALE_Y, duration: FLY_MS, delay: 350, ease: 'Sine.easeInOut', onComplete: () => {
          trunk.destroy();
          inBlock[i]!.setVisible(true);
        } });
      };
      const short = plan.lengths[i]! < plan.width;
      flyTo(trunk, ground - 70, () => {
        // Corto: no llega y cae a la nieve. Largo: un lado entra y el otro choca con la pared.
        const fall = short ? { y: ground + PIT_H - TRUNK_H - 24, angle: 0 } : { y: ground + 26, angle: -7 };
        scene.tweens.add({
          targets: trunk,
          ...fall,
          duration: DROP_MS,
          ease: short ? 'Quad.easeIn' : 'Bounce.easeOut',
          onComplete: () => {
            if (!short) audio.sfx('bump');
            back();
          },
        });
      });
      return FLY_MS * 2 + DROP_MS + 400;
    },
    hint2() {
      stopMeasuring();
      let end = measureSpan(0, 0, x, ground + 44, plan.width, HAND, PALM_MS, stampSign);
      // En la demostración basta con el barranco y el cartel; tras dos fallos, también los troncos.
      if (failed) {
        let first = 2 * plan.width;
        plan.lengths.forEach((hands, i) => {
          const block = stage.block(i);
          end = measureSpan(end + 150, first, block.x + left(i), block.y - 32, hands, SMALL_HAND, SMALL_PALM_MS);
          first += hands;
        });
      }
      const id = measure;
      scene.time.delayedCall(end, () => {
        if (id === measure) palm.setVisible(false);
      });
      scene.time.delayedCall(end + PRINTS_STAY_MS, () => {
        if (id === measure) stopMeasuring();
      });
      return end + 200;
    },
    onCorrect([i = plan.correct]) {
      stopMeasuring();
      const trunk = takeOut(i);
      flyTo(trunk, ground - 90, () => {
        scene.tweens.add({ targets: trunk, y: ground, duration: DROP_MS, ease: 'Quad.easeIn', onComplete: () => land(trunk) });
      });
      return FLY_MS + DROP_MS;
    },
  };

  /** Encaja en las muescas: golpe de madera y la nieve que salta. */
  function land(trunk: Phaser.GameObjects.Image): void {
    trunk.setDepth(DEPTH);
    audio.sfx('prehistoria-madera');
    audio.sfx('scale');
    flakes.forEach((f, k) => {
      const fx = x + ((k + 0.5) * stage.width) / FLAKES;
      f.setPosition(fx, ground).setVisible(true);
      scene.tweens.add({ targets: f, y: ground - 34 - (k % 3) * 16, x: fx + (k % 2 ? 14 : -14), alpha: 0, duration: 520, ease: 'Quad.easeOut', onComplete: () => f.destroy() });
    });
  }
}

export const trunk: ChallengeMechanic = hueco<TrunkChallenge>({
  size: TRUNK.size,
  planner: (band, rng) => {
    const next = gapWidths(rng);
    return () => trunkChallenge(band, rng, next());
  },
  options: (plan) => plan.lengths.length,
  width: (plan) => plan.width * HAND_TILES,
  look,
});
