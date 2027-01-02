/**
 * Reto «El tren de vapor» (`docs/MUNDO-10.md`, reto C): el tren espera en la estación y el cartel dice cuándo sale. Los
 * bloques llevan relojes; con el que dice lo mismo, suena el silbato y el tren cruza el viaducto con Rufo.
 */

import type Phaser from 'phaser';
import { skyOf, steamTrains, type ClockTime, type SteamTrainChallenge } from '../../../learning/challenges/steam-train';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { transporte, type RideLook, type RideStage } from '../../challenges/pieces/transporte';
import { TILE } from '../../levels/types';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { BlockTrial, type Landing } from './block-trial';
import { STEAM_TRAIN } from './sizes';

/** Cartel de salida: borde izquierdo respecto a la muestra, ancho, alto y altura de su centro. */
const BOARD_LEFT = -150;
const BOARD_W = 176;
const BOARD_H = 176;
const BOARD_UP = 356;
const SIGN_R = 68;
const BLOCK_R = 31;
/** El jefe de estación, a la izquierda del cartel. */
const CHIEF_X = -196;
const CHIEF_H = 196;

/** Vía: lo que queda por debajo del suelo. */
const RAIL = 48;
const LOCO_W = 330;
const LOCO_X = 302;
const PUFFS = 5;

const FLY_MS = 560;
const LOOK_MS = 1000;
const HAND_MS = 620;

class TrainLook implements RideLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly chief: Phaser.GameObjects.Image;
  private readonly loco: Phaser.GameObjects.Image;
  private readonly puffs: Phaser.GameObjects.Image[];
  private readonly sign: Phaser.GameObjects.Container;
  private readonly signAt: { x: number; y: number };
  private readonly glow: Phaser.GameObjects.Image;
  private chuffs = 0;

  constructor(private readonly at: RideStage, private readonly plan: SteamTrainChallenge) {
    const { scene } = at;
    this.scene = scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(scene, (i) => at.block(i));
    this.signAt = { x: at.sampleX + BOARD_LEFT + BOARD_W / 2, y: at.ground - BOARD_UP };
    this.drawViaduct();
    this.chief = art.stand(scene, 'inventos-jefe', at.sampleX + CHIEF_X, at.ground + 4, CHIEF_H).setDepth(DEPTH - 1);
    this.glow = art.drawGlow(scene, this.signAt.x, this.signAt.y, 210).setDepth(DEPTH - 1).setAlpha(0);
    this.sign = this.drawBoard();
    this.puffs = Array.from({ length: PUFFS }, () => art.steam(scene).setVisible(false));
    this.loco = this.drawTrain();
  }

  private drawBoard(): Phaser.GameObjects.Container {
    const { scene, at, plan, signAt } = this;
    const left = signAt.x - BOARD_W / 2;
    const top = signAt.y - BOARD_H / 2;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    g.fillStyle(art.IRON_DARK).fillRect(signAt.x - 8, top + 60, 16, at.ground - top - 60).fillRoundedRect(signAt.x - 26, at.ground - 14, 52, 14, 5);
    g.fillStyle(art.IRON).fillRect(signAt.x - 15, at.ground - 130, 30, 9);
    // Tejadillo de la estación.
    g.fillStyle(art.IRON).fillPoints([{ x: left - 4, y: top - 22 }, { x: left + BOARD_W + 4, y: top - 22 }, { x: left + BOARD_W + 18, y: top + 2 }, { x: left - 18, y: top + 2 }] as Phaser.Math.Vector2[], true);
    art.paintPanel(g, left, top, BOARD_W, BOARD_H);
    bakePiece(scene, g, { x: left - 20, y: top - 24, width: BOARD_W + 40, height: at.ground - top + 24 });
    const what =
      plan.ask === 'cielo' ? scene.add.image(0, 0, `inventos-cielo-${plan.sign}`).setDisplaySize(150, 112) : art.clock(scene, SIGN_R, plan.sign, { numbers: true, rim: art.BRASS });
    return scene.add.container(signAt.x, signAt.y, [what]).setDepth(DEPTH - 1);
  }

  /** Viaducto de hierro sobre el río, con la vía más baja que el suelo, y los andenes de las dos orillas. */
  private drawViaduct(): void {
    const { scene, x, width, ground } = this.at;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    g.fillStyle(0xa9c3c0).fillRect(x, ground, width, RAIL);
    art.paintCanal(g, x, width, ground + RAIL + 26);
    g.lineStyle(8, art.IRON);
    for (let px = x; px < x + width; px += 64) g.lineBetween(px, ground + RAIL + 10, px + 32, ground + 102).lineBetween(px + 64, ground + RAIL + 10, px + 32, ground + 102);
    bakePiece(scene, g, { x, y: ground, width, height: 102 });
    const rail = scene.add.graphics().setDepth(DEPTH - 1);
    const end = x + width + (STEAM_TRAIN.after ?? 1) * TILE;
    rail.fillStyle(art.IRON_DARK).fillRect(x, ground + RAIL + 6, width, 12);
    rail.fillStyle(art.WOOD);
    for (let px = x + 6; px < x + width; px += 30) rail.fillRect(px, ground + RAIL + 3, 16, 7);
    rail.fillStyle(art.STEEL_LIGHT).fillRect(x, ground + RAIL - 2, width, 6);
    bakePiece(scene, rail, { x, y: ground + RAIL - 4, width, height: 24 });
    // Andén de llegada: por delante del tren, que queda más bajo.
    const dock = scene.add.graphics().setDepth(DEPTH + 2);
    art.paintBricks(dock, x + width, ground, end - x - width, 102);
    dock.fillStyle(art.STEEL).fillRect(x + width, ground, end - x - width, 16).fillStyle(art.STEEL_LIGHT).fillRect(x + width, ground, end - x - width, 5);
    dock.fillStyle(art.BRASS);
    for (let px = x + width + 10; px < end - 30; px += 46) dock.fillRect(px, ground + 22, 26, 5);
    bakePiece(scene, dock, { x: x + width, y: ground, width: end - x - width, height: 102 });
  }

  /** Vagón plano, con la cubierta a ras del suelo, y delante la locomotora. */
  private drawTrain(): Phaser.GameObjects.Image {
    const { scene, at } = this;
    const w = at.deckWidth;
    const loco = scene.add.image(LOCO_X, RAIL, 'inventos-locomotora').setOrigin(0.5, 1);
    loco.setScale(LOCO_W / loco.width);
    const g = scene.add.graphics();
    g.fillStyle(art.STEEL_DARK).fillRect(w / 2 - 6, 22, 34, 8);
    for (const x of [-w / 2 + 44, w / 2 - 44]) {
      g.fillStyle(art.NIGHT).fillCircle(x, RAIL - 17, 17).fillStyle(art.BRICK).fillCircle(x, RAIL - 17, 13).fillStyle(art.BRASS).fillCircle(x, RAIL - 17, 4);
    }
    g.fillStyle(art.NIGHT).fillRoundedRect(-w / 2, 14, w, 14, 4);
    g.fillStyle(art.COPPER_DARK).fillRoundedRect(-w / 2, 0, w, 18, 4).fillStyle(art.COPPER).fillRoundedRect(-w / 2, 0, w, 11, 4);
    g.fillStyle(art.COPPER_DARK);
    for (let x = -w / 2 + 34; x < w / 2; x += 34) g.fillRect(x, 0, 3, 11);
    // Barandilla de atrás.
    g.fillStyle(art.IRON);
    for (const x of [-w / 2 + 4, -w / 6, w / 6, w / 2 - 12]) g.fillRect(x, -52, 7, 54);
    g.fillRoundedRect(-w / 2, -56, w, 8, 4);
    const car = bakePiece(scene, g, { x: -w / 2, y: -58, width: w + 32, height: 58 + RAIL + 2 });
    at.vehicle.add([...this.puffs, loco, car]);
    return loco;
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    return [art.drawBlock(this.scene), this.trial.hold(i, [this.dial(i, BLOCK_R).setPosition(0, art.FACE_Y)])];
  }

  /** El reloj del bloque `i`; de 3 a 4 años, con su sol o su luna. */
  private dial(i: number, r: number): Phaser.GameObjects.Container {
    const { plan, scene } = this;
    if (plan.ask === 'hora') return art.clock(scene, r, plan.options[i]!);
    const night = plan.options[i] === 'noche';
    const t: ClockTime = { h: plan.hour, m: 0 };
    const c = art.clock(scene, r * 0.86, t).setPosition(-r * 0.16, -r * 0.16);
    const g = scene.add.graphics();
    g.fillStyle(0xffffff).fillCircle(0, 0, r * 0.6).fillStyle(night ? 0x1e2c46 : 0x9fd0e6).fillCircle(0, 0, r * 0.53);
    const badge = bakePiece(scene, g, { x: -r, y: -r, width: 2 * r, height: 2 * r }).setPosition(r * 0.48, r * 0.46);
    const icon = scene.add.image(badge.x, badge.y, night ? 'inventos-obj-luna' : 'inventos-obj-sol');
    icon.setScale((r * (night ? 1.5 : 1.35)) / icon.width);
    return scene.add.container(0, 0, [c, badge, icon]);
  }

  private quiet(): void {
    this.trial.begin();
    this.scene.tweens.killTweensOf([this.chief, this.glow, this.sign, ...this.hands()]);
    this.chief.setAngle(0);
    this.glow.setAlpha(0);
    this.sign.setScale(1);
    for (const h of this.hands()) h.setScale(1);
  }

  private hands(): Phaser.GameObjects.Image[] {
    const what = this.sign.list[0] as art.ClockFace;
    return this.plan.ask === 'hora' ? [what.hour, what.minute] : [];
  }

  /** Junto al cartel, para compararlos, o sobre él cuando es el bueno. */
  private landing(i: number, over: boolean): Landing {
    const image = this.dial(i, over ? 40 : 50).setDepth(DEPTH + 3);
    return { image, x: this.signAt.x + (over ? 0 : BOARD_W / 2 + 46), y: this.signAt.y + (over ? BOARD_H / 2 + 34 : 0) };
  }

  /** Primer fallo: el reloj elegido se pone al lado del cartel y el jefe de estación dice que no. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    const landing = this.landing(i, false);
    const ms = this.trial.send(i, [landing], FLY_MS);
    this.trial.later(ms, () => {
      this.trial.settle([landing]);
      audio.sfx('inventos-tictac');
      this.scene.tweens.add({ targets: [this.sign, landing.image], scale: 1.1, duration: 200, yoyo: true, repeat: 1 });
      this.scene.tweens.add({ targets: this.chief, angle: { from: -5, to: 5 }, duration: 130, yoyo: true, repeat: 3, ease: 'Sine.easeInOut', onComplete: () => this.chief.setAngle(0) });
    });
    this.trial.later(ms + LOOK_MS, () => this.trial.goHome(FLY_MS));
    return ms + LOOK_MS + FLY_MS;
  }

  /** Segundo fallo y demostración: se ilumina la aguja corta y después la larga; con el cielo, el cartel entero. */
  hint2(): number {
    this.quiet();
    const { scene } = this;
    scene.tweens.add({ targets: this.glow, alpha: 0.9, duration: 260 });
    const hands = this.hands();
    if (hands.length === 0) {
      audio.sfx('inventos-campana', { index: this.plan.ask === 'cielo' && skyOf(this.plan.sign) === 'noche' ? 0 : 4 });
      scene.tweens.add({ targets: this.sign, scale: 1.16, duration: 260, yoyo: true, repeat: 1, ease: 'Sine.easeInOut' });
      this.trial.later(1500, () => this.quiet());
      return 1100;
    }
    hands.forEach((h, k) =>
      this.trial.later(200 + k * HAND_MS, () => {
        audio.sfx('inventos-campana', { index: k * 3 });
        scene.tweens.add({ targets: h, scaleX: 1.9, scaleY: 1.18, duration: HAND_MS / 4, yoyo: true, repeat: 1 });
      }),
    );
    const end = 200 + hands.length * HAND_MS;
    this.trial.later(end + 900, () => this.quiet());
    return end + 300;
  }

  /** Acierto: el reloj se cuelga bajo el cartel, suena el silbato y el tren echa vapor. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    const { scene, at } = this;
    this.quiet();
    const landing = this.landing(i, true);
    const ms = this.trial.send(i, [landing], FLY_MS);
    this.trial.keep();
    scene.time.delayedCall(ms, () => {
      this.trial.settle([landing]);
      audio.sfx('inventos-silbato');
      scene.tweens.add({ targets: this.glow, alpha: 0.8, duration: 200, yoyo: true, hold: 400 });
      const chimney = at.vehicle.x + LOCO_X + LOCO_W * 0.28;
      for (let k = 0; k < 3; k++) scene.time.delayedCall(k * 180, () => art.puff(scene, chimney, at.ground - 110, DEPTH + 1, 0.9));
    });
    return ms + 520;
  }

  onRide(progress: number): void {
    const t = progress * 22;
    this.loco.y = RAIL - Math.abs(Math.sin(t * 1.6)) * 2.5;
    if (Math.floor(t / 2) !== this.chuffs) {
      this.chuffs = Math.floor(t / 2);
      audio.sfx('inventos-vapor', { index: this.chuffs });
    }
    // El humo sale de la chimenea y se queda atrás.
    this.puffs.forEach((p, k) => {
      const age = (t / 5 + k / PUFFS) % 1;
      p.setVisible(true).setPosition(LOCO_X + LOCO_W * 0.28 - age * 190, -118 - age * 90).setScale(0.35 + age * 0.75).setAlpha(0.9 * (1 - age));
    });
  }

  onArrive(): void {
    for (const p of this.puffs) this.scene.tweens.add({ targets: p, alpha: 0, duration: 400 });
    audio.sfx('inventos-silbato');
  }
}

export const steamTrainMechanic: ChallengeMechanic = transporte<SteamTrainChallenge>({
  size: STEAM_TRAIN,
  speed: 200,
  planner: (band, rng, grade) => {
    const next = steamTrains(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new TrainLook(stage, plan),
});
