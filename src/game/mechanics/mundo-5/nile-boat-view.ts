/**
 * Reto «La barca del Nilo» (`docs/MUNDO-5.md`, reto C): una barca de papiro espera en la orilla y un cartel
 * dice, con signos y palitos, qué hay que cargar. Cada bloque lleva una carga: la que pide el mensaje se
 * queda en la barca, se iza la vela y el barquero cruza con Rufo.
 */

import type Phaser from 'phaser';
import type { Sign } from '../../../learning/challenges/egypt-signs';
import { nileBoats, type NileBoatChallenge } from '../../../learning/challenges/nile-boat';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { transporte, type RideLook, type RideStage } from '../../challenges/pieces/transporte';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { NILE_BOAT } from './nile-boat';
import { CountableNumeral } from './numeral-art';

const FACE_Y = -3;
/** Los bloques con más de una cosa son más anchos. */
const WIDE = 116;

/** Cartel del mensaje: alto, centro sobre el suelo y lado de cada signo. */
const SLAB_H = 118;
const SLAB_UP = 352;
const SIGN = 84;
const SIGN_STEP = 84;
/** Borde izquierdo del cartel respecto a la muestra: donde empieza la zona del reto. */
const SLAB_LEFT = -126;
const STICKS_H = 66;
/** Los dibujos de la pista salen bajo el cartel. */
const MEANING = 78;
const MEANING_Y = SLAB_H / 2 + MEANING / 2 + 8;

/** Unidades del dibujo a px, y el punto de la barca que va a ras del suelo. */
const SCALE = 1.2;
const HULL = { w: 336, h: 126, x: 166, y: 95 };
const SAIL = { w: 150, h: 94 };
const MAST_X = -24;
const MAST_H = 262;
/** Altura de la verga con la vela recogida y con la vela izada. */
const YARD_LOW = -126;
const YARD_HIGH = -252;
const FURLED = 0.14;

const MAN = { w: 140, h: 300, x: 112, scale: 0.72 };
/** Cabeza: su sitio en el dibujo del barquero y el cuello, sobre el que gira. */
const HEAD = { x: 40, y: 6, w: 60, h: 76, neckX: 70, neckY: 74 };

/** Centro de la carga en la cubierta. */
const CARGO_X = -6;
const CARGO_SCALE = 1.2;

const FLY_MS = 620;
const LOOK_MS = 450;
const SHAKE_MS = 130;
const GLOW_MS = 1100;
const STICK_MS = 300;
const STAY_MS = 700;
const HOIST_MS = 800;

/** Sitio y lado de cada una de las `n` cosas de una carga, centrada en (0, 0): dos cosas, en fila; más, en filas. */
function places(n: number): { side: number; at: { x: number; y: number }[] } {
  if (n === 1) return { side: 72, at: [{ x: 0, y: 0 }] };
  const cols = n <= 3 ? n : n <= 4 ? 2 : n <= 6 ? 3 : 5;
  const side = n === 2 ? 52 : n === 3 ? 38 : n <= 4 ? 36 : n <= 6 ? 34 : 25;
  const dx = n === 2 ? 51 : n === 3 ? 34 : n <= 4 ? 40 : n <= 6 ? 34 : 20.5;
  const rows = Math.ceil(n / cols);
  return {
    side,
    at: Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / cols);
      const inRow = Math.min(cols, n - row * cols);
      return { x: ((i % cols) - (inRow - 1) / 2) * dx, y: (row - (rows - 1) / 2) * 34 };
    }),
  };
}

function drawRiver({ scene, x, width, ground }: RideStage): void {
  const h = 720 - ground;
  const back = scene.add.graphics().setDepth(DEPTH - 2);
  back.fillStyle(0x1b7077).fillRect(x, ground, width, h);
  back.fillStyle(0x2ea3a5).fillRect(x, ground, width, 44);
  back.fillStyle(0x4fc0bb).fillRect(x, ground, width, 7);
  bakePiece(scene, back, { x, y: ground, width, height: h });

  // El agua por delante del casco: la barca va metida en ella.
  const front = scene.add.graphics().setDepth(DEPTH + 1);
  front.fillStyle(0x26888f, 0.85).fillRect(x, ground + 26, width, h);
  front.fillStyle(0xbfede6, 0.8);
  for (let k = 0, px = x + 24; px < x + width - 60; px += 92, k++) front.fillRoundedRect(px, ground + 42 + (k % 3) * 18, 40, 4, 2);
  bakePiece(scene, front, { x, y: ground, width, height: h });
}

class NileBoatLook implements RideLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly signs: Phaser.GameObjects.Image[] = [];
  private readonly glows: Phaser.GameObjects.Image[] = [];
  /** Qué significa cada signo: sale bajo el cartel en la segunda pista. */
  private readonly meanings: Phaser.GameObjects.Image[] = [];
  private sticks: CountableNumeral | undefined;
  private readonly boat: Phaser.GameObjects.Container;
  private readonly yard: Phaser.GameObjects.Image;
  private readonly man: Phaser.GameObjects.Container;
  private readonly head: Phaser.GameObjects.Image;
  private readonly headX = (HEAD.neckX - MAN.w / 2) * MAN.scale;
  private readonly inBlock: Phaser.GameObjects.Container[] = [];
  /** Carga que está fuera de su bloque, y el bloque del que salió. */
  private trial: { block: number; load: Phaser.GameObjects.Container } | undefined;
  /** Cambia con cada pista: lo que quedaba de la anterior se descarta. */
  private turn = 0;

  constructor(private readonly at: RideStage, private readonly plan: NileBoatChallenge) {
    const { scene } = at;
    this.scene = scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    drawRiver(at);
    this.drawMessage();

    const mast = scene.add.rectangle(MAST_X, 0, 10, MAST_H, 0x6b4428).setOrigin(0.5, 1);
    this.yard = scene.add.image(MAST_X + 14, YARD_LOW, 'egipto-vela').setOrigin(0.5, 0).setDisplaySize(SAIL.w * SCALE, SAIL.h * SCALE);
    this.yard.scaleY *= FURLED;
    const body = scene.add.image(0, 0, 'egipto-barquero').setOrigin(0.5, 1).setDisplaySize(MAN.w * MAN.scale, MAN.h * MAN.scale);
    this.head = scene.add
      .image(this.headX, (HEAD.neckY - MAN.h) * MAN.scale, 'egipto-barquero-cabeza')
      .setOrigin((HEAD.neckX - HEAD.x) / HEAD.w, (HEAD.neckY - HEAD.y) / HEAD.h)
      .setDisplaySize(HEAD.w * MAN.scale, HEAD.h * MAN.scale);
    this.man = scene.add.container(MAN.x, 2, [body, this.head]);
    const hull = scene.add.image(0, 0, 'egipto-barca').setOrigin(HULL.x / HULL.w, HULL.y / HULL.h).setDisplaySize(HULL.w * SCALE, HULL.h * SCALE);
    this.boat = scene.add.container(0, 0, [mast, this.yard, hull, this.man]);
    at.vehicle.add(this.boat);
  }

  private drawMessage(): void {
    const { scene, at, plan } = this;
    const { count } = plan;
    const y = at.ground - SLAB_UP;
    const sticks = count === undefined ? undefined : new CountableNumeral(scene, 0, y, count, STICKS_H);
    const parts = plan.message.length * SIGN_STEP + (sticks ? sticks.width + 20 : 0);
    const width = Math.max(150, parts + 24);
    const left = at.sampleX + SLAB_LEFT;
    const cx = left + width / 2;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    for (const px of [left + 6, left + width - 20]) g.fillStyle(art.WOOD).fillRect(px, y, 14, SLAB_UP);
    art.paintSlab(g, left, y - SLAB_H / 2, width, SLAB_H);
    bakePiece(scene, g, { x: left, y: y - SLAB_H / 2, width, height: SLAB_UP + SLAB_H / 2 });

    plan.message.forEach((sign, k) => {
      const x = cx - parts / 2 + SIGN_STEP * (k + 0.5);
      this.glows.push(art.drawGlow(scene, x, y, SIGN * 1.35).setDepth(DEPTH - 2).setVisible(false));
      this.signs.push(art.signImage(scene, sign, 'sign', x, y, SIGN).setDepth(DEPTH - 2));
      this.meanings.push(art.signImage(scene, sign, 'thing', x, y + MEANING_Y, MEANING).setDepth(DEPTH - 1).setVisible(false));
    });
    if (!sticks) return;
    sticks.container.setPosition(cx + parts / 2 - sticks.width / 2 - 10, y).setDepth(DEPTH - 1);
    this.sticks = sticks;
  }

  private load(things: readonly Sign[]): Phaser.GameObjects.Container {
    const { side, at } = places(things.length);
    return this.scene.add.container(0, 0, things.map((t, i) => art.signImage(this.scene, t, 'thing', at[i]!.x, at[i]!.y, side)));
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    const load = this.load(this.plan.options[i]!).setPosition(0, FACE_Y);
    this.inBlock[i] = load;
    return [art.drawBlock(this.scene, this.plan.options.some((o) => o.length > 1) ? WIDE : undefined), load];
  }

  /** Apaga las pistas y devuelve a su bloque, en el acto, la carga que estuviera fuera. */
  private clear(): void {
    this.turn++;
    for (const o of [...this.glows, ...this.meanings]) {
      this.scene.tweens.killTweensOf(o);
      o.setVisible(false);
    }
    this.sticks?.reset();
    this.takeBack();
  }

  private takeBack(): void {
    if (!this.trial) return;
    const { block, load } = this.trial;
    this.scene.tweens.killTweensOf(load);
    load.destroy();
    this.inBlock[block]!.setVisible(true);
    this.trial = undefined;
  }

  /** Altura del centro de la carga `i` cuando lo de abajo del todo se posa en la cubierta. */
  private restY(i: number): number {
    const { side, at } = places(this.plan.options[i]!.length);
    // Los dibujos dejan algo de aire en su cuadro.
    return -(Math.max(...at.map((s) => s.y)) + side * 0.42) * CARGO_SCALE;
  }

  /** La carga del bloque `i` va por el aire hasta la cubierta. */
  private send(i: number): Phaser.GameObjects.Container {
    const { at, scene } = this;
    const things = this.plan.options[i]!;
    const block = at.block(i);
    const load = this.load(things).setPosition(block.x, block.y + FACE_Y).setDepth(DEPTH + 2);
    this.inBlock[i]!.setVisible(false);
    this.trial = { block: i, load };
    scene.tweens.add({ targets: load, x: at.vehicle.x + CARGO_X, scale: CARGO_SCALE, duration: FLY_MS, ease: 'Sine.easeInOut' });
    scene.tweens.add({ targets: load, y: at.ground + this.restY(i), duration: FLY_MS, ease: 'Back.easeIn' });
    scene.time.delayedCall(FLY_MS, () => {
      audio.sfx('bump');
      this.bob();
    });
    return load;
  }

  /** La barca se hunde un poco con el peso. */
  private bob(): void {
    this.scene.tweens.killTweensOf(this.boat);
    this.boat.y = 0;
    this.scene.tweens.add({ targets: this.boat, y: 7, duration: 170, yoyo: true, ease: 'Sine.easeOut' });
  }

  /** Primer fallo: el barquero mira la carga, dice que no con la cabeza y la devuelve. */
  hint1([i = 0]: readonly number[]): number {
    this.clear();
    const id = this.turn;
    const load = this.send(i);
    const block = this.at.block(i);
    const shakes = SHAKE_MS * 8;
    const back = FLY_MS + LOOK_MS + shakes;
    this.scene.time.delayedCall(FLY_MS + LOOK_MS, () => {
      if (id !== this.turn) return;
      const x = this.headX;
      this.scene.tweens.killTweensOf(this.head);
      this.scene.tweens.add({ targets: this.head, x: { from: x - 4, to: x + 4 }, angle: { from: -9, to: 9 }, duration: SHAKE_MS, yoyo: true, repeat: 3, ease: 'Sine.easeInOut', onComplete: () => this.head.setPosition(x, this.head.y).setAngle(0) });
    });
    this.scene.tweens.add({ targets: load, x: block.x, y: block.y + FACE_Y, scale: 1, delay: back, duration: FLY_MS, ease: 'Sine.easeInOut', onComplete: () => this.takeBack() });
    return back + FLY_MS;
  }

  /** Segundo fallo y demostración: cada signo se enciende y sale su dibujo; después se cuentan los palitos. */
  hint2(): number {
    this.clear();
    const id = this.turn;
    const { scene } = this;
    const later = (ms: number, run: () => void): void => {
      scene.time.delayedCall(ms, () => {
        if (id === this.turn) run();
      });
    };
    this.plan.message.forEach((_, k) => {
      later(k * GLOW_MS, () => {
        audio.sfx('egipto-arpa', { index: k });
        const meaning = this.meanings[k]!.setVisible(true);
        const { scale } = this.signs[k]!;
        this.glows[k]!.setVisible(true).setAlpha(1);
        scene.tweens.add({ targets: this.signs[k]!, scale: scale * 1.12, duration: GLOW_MS / 4, yoyo: true });
        scene.tweens.add({ targets: meaning, y: { from: this.signs[k]!.y, to: this.signs[k]!.y + MEANING_Y }, duration: GLOW_MS / 2.5, ease: 'Back.easeOut' });
      });
    });
    const read = this.plan.message.length * GLOW_MS;
    const count = this.plan.count ?? 0;
    for (let k = 0; k < count; k++) {
      later(read + k * STICK_MS, () => {
        this.sticks!.count(k);
        audio.sfx('tick', { index: k + 1 });
      });
    }
    const end = read + count * STICK_MS;
    // Los dibujos se quedan un rato más, ya con los bloques libres.
    later(end + STAY_MS * 3, () => this.clear());
    return end + STAY_MS;
  }

  /** Acierto: la carga se queda en la barca, los signos se encienden y se iza la vela. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    const { scene } = this;
    this.clear();
    const load = this.send(i);
    scene.time.delayedCall(FLY_MS, () => {
      // Desde aquí viaja con la barca, por detrás de Rufo.
      scene.tweens.killTweensOf(load);
      load.setPosition(CARGO_X, this.restY(i)).setScale(CARGO_SCALE);
      this.boat.addAt(load, this.boat.getIndex(this.man));
      this.trial = undefined;
      this.glows.forEach((glow, k) => {
        glow.setVisible(true).setAlpha(1);
        scene.time.delayedCall(k * 170, () => audio.sfx('egipto-arpa', { index: k + 1 }));
      });
    });
    const hoist = FLY_MS + 550;
    scene.time.delayedCall(hoist, () => {
      audio.sfx('egipto-vela');
      scene.tweens.add({ targets: this.yard, y: YARD_HIGH, scaleY: this.yard.scaleY / FURLED, duration: HOIST_MS, ease: 'Sine.easeInOut' });
    });
    return hoist + HOIST_MS;
  }

  onRide(progress: number): void {
    const wave = progress * Math.PI * 6;
    this.boat.setPosition(0, Math.sin(wave) * 3).setAngle(Math.sin(wave / 2) * 0.8);
  }

  onArrive(): void {
    this.boat.setPosition(0, 0).setAngle(0);
  }
}

export const nileBoat: ChallengeMechanic = transporte<NileBoatChallenge>({
  size: NILE_BOAT,
  speed: 180,
  planner: (band, rng) => {
    const next = nileBoats(band, rng);
    // El que enseña Lalo, más fácil. Los demás grados llegan con `escalera-de-dificultad`.
    return ({ demo }) => next(demo ? 1 : 2);
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new NileBoatLook(stage, plan),
});
