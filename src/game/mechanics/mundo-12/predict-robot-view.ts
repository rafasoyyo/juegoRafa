/**
 * Reto «¿Qué dirá el robot?» (`docs/MUNDO-12.md`, reto C): en el cartel, a qué cesto fue cada ejemplo; en la pantalla del
 * robot, uno nuevo. Con el cesto que dirá el robot, el dron arranca y cruza con Rufo.
 */

import type Phaser from 'phaser';
import { predictions, type PredictChallenge } from '../../../learning/challenges/predict-robot';
import { traitOf, type Trait } from '../../../learning/challenges/robot-cards';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { transporte, type RideLook, type RideStage } from '../../challenges/pieces/transporte';
import { bakePiece, bakeShared } from '../../ui/bake';
import * as art from './art';
import { BlockTrial, type Landing } from './block-trial';
import { PREDICT } from './sizes';

/** Cartel: borde derecho respecto a la muestra, ancho de cada columna, alto y altura de su centro. */
const BOARD_RIGHT = 52;
const COL = 72;
const BOARD_H = 168;
const BOARD_UP = 352;
const CARD = 62;
const BASKET = 54;
const CARD_Y = -38;
const BASKET_Y = 48;
const ROBOT_H = 176;

const DRONE_W = 300;
/** Hélices del dron respecto al centro de la cubierta. */
const ROTOR = { x: 112, y: 30 };

const FLY_MS = 540;
const LOOK_MS = 1100;
const SHOW_MS = 520;

class PredictLook implements RideLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly left: number;
  private readonly cy: number;
  private readonly columns: Phaser.GameObjects.Container[];
  private readonly glows: Phaser.GameObjects.Image[];
  private readonly slot: Phaser.GameObjects.Image;
  private readonly robot: art.Robot;
  private readonly rotors: Phaser.GameObjects.Image[];
  private spun = 0;

  constructor(private readonly at: RideStage, private readonly plan: PredictChallenge) {
    const { scene } = at;
    this.scene = scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(scene, (i) => at.block(i));
    const n = plan.examples.length;
    const w = (n + 1) * COL + 22;
    this.left = at.sampleX + BOARD_RIGHT - w;
    this.cy = at.ground - BOARD_UP;
    this.drawBoard(w);
    this.glows = Array.from({ length: n + 1 }, (_, i) => art.drawGlow(scene, this.spot(i), this.cy, 150).setDepth(DEPTH - 1).setAlpha(0));
    this.columns = plan.examples.map((e, i) => {
      const parts: Phaser.GameObjects.GameObject[] = [art.card(scene, e.card, CARD).setY(CARD_Y), this.arrow(), art.basket(scene, e.basket, BASKET).setY(BASKET_Y)];
      // El robot probó ese cesto y le dijeron que no.
      if (e.no) parts.push(art.mark(scene, false, 34).setPosition(BASKET * 0.34, BASKET_Y - 12));
      return scene.add.container(this.spot(i), this.cy, parts).setDepth(DEPTH);
    });
    this.columns.push(scene.add.container(this.spot(n), this.cy, [art.card(scene, plan.fresh, CARD).setY(CARD_Y), this.arrow()]).setDepth(DEPTH));
    this.slot = art.slot(scene, BASKET).setPosition(this.spot(n), this.cy + BASKET_Y).setDepth(DEPTH);
    this.robot = new art.Robot(scene, at.sampleX - 70, at.ground + 3, ROBOT_H, 'down');
    this.robot.root.setDepth(DEPTH - 1);
    this.look();
    this.drawPit();
    this.rotors = this.drawDrone();
  }

  /** Centro de la columna `i`; la última es la nueva. */
  private spot(i: number): number {
    return this.left + 11 + (i + 0.5) * COL + (i === this.plan.examples.length ? 5 : -3);
  }

  private arrow(): Phaser.GameObjects.Image {
    return bakeShared(this.scene, 'ia-flecha-baja', { x: -12, y: -3, width: 24, height: 20 }, (g) => g.fillStyle(art.GLOW).fillTriangle(-10, 0, 10, 0, 0, 13));
  }

  /** El robot mira el nuevo. */
  private look(): void {
    this.robot.show(art.cardFigure(this.scene, this.plan.fresh, 46), 46);
  }

  private drawBoard(w: number): void {
    const { scene, at, left, cy } = this;
    const top = cy - BOARD_H / 2;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    for (const px of [left + 18, left + w - 30]) g.fillStyle(art.CREAM_DARK).fillRect(px, top + 20, 12, at.ground - top - 20);
    art.paintPanel(g, left, top, w, BOARD_H);
    // La nueva, en su propia casilla.
    g.fillStyle(art.NIGHT_LIGHT).fillRoundedRect(left + w - COL - 14, top + 6, COL + 8, BOARD_H - 12, 11);
    bakePiece(scene, g, { x: left - 8, y: top - 8, width: w + 16, height: at.ground - top + 8 });
  }

  private drawPit(): void {
    const { scene, x, width, ground } = this.at;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    art.paintPit(g, x, width, ground);
    bakePiece(scene, g, { x, y: ground, width, height: 102 });
  }

  private drawDrone(): Phaser.GameObjects.Image[] {
    const { scene, at } = this;
    const body = scene.add.image(0, 0, 'ia-dron').setOrigin(0.5, 2 / 72);
    body.setScale(DRONE_W / body.width);
    const rotors = [-1, 1].map((s) =>
      bakeShared(scene, 'ia-helice', { x: -46, y: -8, width: 92, height: 16 }, (g) => g.fillStyle(0xe8f1fb, 0.75).fillEllipse(0, 0, 90, 12).fillStyle(art.STEEL).fillCircle(0, 0, 5)).setPosition(s * ROTOR.x, ROTOR.y),
    );
    at.vehicle.add([...rotors, body]);
    return rotors;
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    return [art.drawBlock(this.scene), this.trial.hold(i, [art.basket(this.scene, this.plan.options[i]!, 60).setY(art.FACE_Y)])];
  }

  private quiet(): void {
    this.trial.begin();
    this.scene.tweens.killTweensOf([...this.columns, ...this.glows]);
    for (const c of this.columns) c.setScale(1);
    for (const g of this.glows) g.setAlpha(0);
    this.slot.setVisible(true);
    this.robot.project().face('on').pose('down');
    this.look();
  }

  private landing(i: number): Landing {
    return { image: art.basket(this.scene, this.plan.options[i]!, BASKET).setDepth(DEPTH + 3), x: this.slot.x, y: this.slot.y };
  }

  /** El rasgo del nuevo en que se fija el robot. */
  private trait(): Trait {
    return { is: this.plan.by, v: traitOf(this.plan.fresh, this.plan.by) } as Trait;
  }

  /** Ejemplos que dicen a dónde va el nuevo. */
  private like(): number[] {
    const { examples, by, fresh } = this.plan;
    return examples.flatMap((e, k) => (!e.no && traitOf(e.card, by) === traitOf(fresh, by) ? [k] : []));
  }

  private lightUp(i: number, ms = SHOW_MS): void {
    this.scene.tweens.add({ targets: this.columns[i], scale: 1.1, duration: ms / 2, yoyo: true, ease: 'Sine.easeInOut' });
    this.scene.tweens.add({ targets: this.glows[i], alpha: 1, duration: ms / 2, yoyo: true, hold: ms / 3 });
  }

  /** Primer fallo: el robot no dice ese cesto; señala el ejemplo en que se fija. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    const landing = this.landing(i);
    const ms = this.trial.send(i, [landing], FLY_MS);
    this.trial.later(ms, () => {
      this.trial.settle([landing]);
      audio.sfx('ia-duda');
      this.robot.show().face('doubt').shake();
    });
    this.trial.later(ms + 500, () => this.lightUp(this.like()[0]!, 700));
    this.trial.later(ms + LOOK_MS, () => {
      this.trial.goHome(FLY_MS);
      this.robot.face('on');
      this.look();
    });
    return ms + LOOK_MS + FLY_MS;
  }

  /** Segundo fallo y demostración: los ejemplos se repiten uno a uno, el robot enseña en qué se fija y lo busca en el nuevo. */
  hint2(): number {
    this.quiet();
    const { scene, plan } = this;
    const like = this.like();
    const n = plan.examples.length;
    plan.examples.forEach((_, i) =>
      this.trial.later(i * SHOW_MS, () => {
        audio.sfx('ia-pitido', { index: i });
        this.lightUp(i);
      }),
    );
    this.trial.later(n * SHOW_MS, () => {
      audio.sfx('ia-luz', { index: 2 });
      this.robot.show(art.ruleIcon(scene, [this.trait()], 40), 40);
      for (const k of [...like, n]) this.lightUp(k, 900);
    });
    this.trial.later(n * SHOW_MS + 2200, () => this.quiet());
    return n * SHOW_MS + 1100;
  }

  /** Acierto: el robot dice lo mismo, el cesto se queda y el dron enciende sus hélices. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    const { scene, at, plan } = this;
    this.quiet();
    const landing = this.landing(i);
    const ms = this.trial.send(i, [landing], FLY_MS);
    this.trial.keep();
    scene.time.delayedCall(ms, () => {
      this.trial.settle([landing]);
      this.slot.setVisible(false);
      audio.sfx('ia-gracias');
      this.lightUp(plan.examples.length, 800);
      this.robot.show(art.basket(scene, plan.options[plan.correct]!, 44), 44, 36).pose('up');
      this.robot.hop();
      scene.time.delayedCall(1800, () => this.robot.show().face('thanks'));
    });
    scene.time.delayedCall(ms + 320, () => {
      audio.sfx('ia-dron');
      for (const r of this.rotors) scene.tweens.add({ targets: r, scaleX: 0.25, duration: 70, yoyo: true, repeat: 6 });
      art.sparks(scene, at.vehicle.x, at.ground + 20, DEPTH + 2, art.MINT, 90);
    });
    return ms + 760;
  }

  onRide(progress: number): void {
    const t = progress * 40;
    for (const r of this.rotors) r.scaleX = 0.3 + 0.7 * Math.abs(Math.sin(t * 2.3));
    if (Math.floor(t / 4) !== this.spun) {
      this.spun = Math.floor(t / 4);
      audio.sfx('ia-dron', { index: this.spun });
    }
  }

  onArrive(): void {
    for (const r of this.rotors) r.scaleX = 1;
    audio.sfx('ia-pitido', { index: 4 });
  }
}

export const predictRobotMechanic: ChallengeMechanic = transporte<PredictChallenge>({
  size: PREDICT,
  speed: 210,
  planner: (band, rng, grade) => {
    const next = predictions(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new PredictLook(stage, plan),
});
