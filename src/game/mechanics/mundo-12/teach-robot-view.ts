/**
 * Reto «Enséñale al robot» (`docs/MUNDO-12.md`, reto A): sobre la puerta, las tarjetas de ejemplo y un hueco; junto a
 * ella, el robot. Con la tarjeta que tiene lo mismo que todas, el robot dibuja la regla en su pantalla y abre.
 */

import type Phaser from 'phaser';
import { teachings, type TeachChallenge } from '../../../learning/challenges/teach-robot';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { pared, type WallStage } from '../../challenges/pieces/pared';
import type { PieceLook } from '../../challenges/pieces/piece-view';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { BlockTrial, type Landing } from './block-trial';
import { FRONT_END, FRONT_LEFT, TEACH } from './sizes';

/** Panel de los ejemplos: altura de su centro sobre el suelo, alto y separación de las tarjetas. */
const PANEL_UP = 374;
const PANEL_H = 122;
const STEP = 92;
const CARD = 82;
/** Alto de la puerta que se ve. */
const DOOR_H = 284;
const ROBOT_H = 168;

const FLY_MS = 540;
const LOOK_MS = 1000;
const RISE_MS = 800;

class TeachLook implements PieceLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly leaf: Phaser.GameObjects.Container;
  private readonly cards: Phaser.GameObjects.Container[];
  private readonly glows: Phaser.GameObjects.Image[];
  private readonly slot: Phaser.GameObjects.Image;
  private readonly robot: art.Robot;
  private readonly cy: number;

  constructor(private readonly at: WallStage, private readonly plan: TeachChallenge) {
    const { scene } = at;
    this.scene = scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(scene, (i) => at.block(i));
    this.cy = at.ground - PANEL_UP;
    this.leaf = this.drawDoor();
    this.drawFront();
    const n = plan.examples.length;
    this.glows = [...plan.examples, 0].map((_, i) => art.drawGlow(scene, this.spot(i), this.cy, CARD * 1.7).setDepth(DEPTH + 2).setAlpha(0));
    this.cards = plan.examples.map((c, i) => art.card(scene, c, CARD).setPosition(this.spot(i), this.cy).setDepth(DEPTH + 3));
    this.slot = art.slot(scene, CARD).setPosition(this.spot(n), this.cy).setDepth(DEPTH + 2);
    this.robot = new art.Robot(scene, at.x + at.width + 76, at.ground + 3, ROBOT_H, 'tray');
    this.robot.root.setDepth(DEPTH - 1);
  }

  /** Centro de la tarjeta `i` del panel; la última es el hueco. */
  private spot(i: number): number {
    return this.at.x + (FRONT_END - FRONT_LEFT) / 2 + (i - this.plan.examples.length / 2) * STEP;
  }

  private drawFront(): void {
    const { scene, at } = this;
    const left = at.x - FRONT_LEFT;
    const w = FRONT_LEFT + FRONT_END;
    const top = at.ground - DOOR_H;
    const back = scene.add.graphics().setDepth(DEPTH - 3);
    back.fillStyle(art.STEEL_DARK).fillRect(left, top, w, DOOR_H);
    back.fillStyle(art.STEEL).fillRect(left, top, 16, DOOR_H).fillRect(left + w - 16, top, 16, DOOR_H);
    // Estantes con recuerdos guardados, a la izquierda.
    for (let k = 0; k < 4; k++) back.fillStyle(art.NIGHT_LIGHT).fillRoundedRect(left + 24, top + 20 + k * 64, 46, 50, 6).fillStyle(k % 2 ? art.MINT_DARK : art.BRASS).fillCircle(left + 47, top + 45 + k * 64, 8);
    // Al abrir se ve la luz del otro lado: el paso está libre.
    back.fillStyle(0xf7e3b0).fillRect(at.x, top, at.width, DOOR_H);
    for (const px of [at.x - 14, at.x + at.width]) back.fillStyle(art.CREAM_DARK).fillRect(px, top, 14, DOOR_H);
    bakePiece(scene, back, { x: left, y: top, width: w, height: DOOR_H });
    const front = scene.add.graphics().setDepth(DEPTH + 1);
    // Cúpula de observatorio y cornisa.
    front.fillStyle(art.BRASS).fillEllipse(left + w / 2, 110, w * 0.86, 190);
    front.fillStyle(art.BRASS_DARK).fillRect(left + w * 0.6, 40, 26, 60);
    front.fillStyle(art.STEEL).fillRect(left, 104, w, top - 104).fillStyle(art.STEEL_DARK).fillRect(left, top - 12, w, 12);
    front.fillStyle(art.CREAM).fillRoundedRect(left - 8, 96, w + 16, 16, 6);
    art.paintPanel(front, left + 16, this.cy - PANEL_H / 2, w - 32, PANEL_H);
    bakePiece(scene, front, { x: left - 8, y: 0, width: w + 16, height: top + 2 });
  }

  /** Puerta de dos láminas con su luz. */
  private drawDoor(): Phaser.GameObjects.Container {
    const { scene, at } = this;
    const top = at.ground - DOOR_H;
    const cx = at.x + at.width / 2;
    const g = scene.add.graphics();
    g.fillStyle(art.CREAM_DARK).fillRect(at.x, top, at.width, DOOR_H);
    g.fillStyle(art.CREAM).fillRoundedRect(at.x + 8, top + 8, at.width - 16, DOOR_H - 16, 12);
    g.fillStyle(art.CREAM_DARK).fillRect(cx - 2, top + 8, 4, DOOR_H - 16);
    g.fillStyle(art.BRASS).fillCircle(cx, at.ground - 150, 34).fillStyle(art.NIGHT).fillCircle(cx, at.ground - 150, 26).fillStyle(art.BAD).fillCircle(cx, at.ground - 150, 10);
    for (const y of [top + 34, at.ground - 40]) g.fillStyle(art.BRASS).fillRect(at.x + 18, y, at.width - 36, 8);
    const leaf = scene.add.container(0, 0).setDepth(DEPTH - 2);
    leaf.add(bakePiece(scene, g, { x: at.x, y: top, width: at.width, height: DOOR_H }));
    return leaf;
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    return [art.drawBlock(this.scene), this.trial.hold(i, [art.cardFigure(this.scene, this.plan.options[i]!, art.FACE).setY(art.FACE_Y)])];
  }

  private quiet(): void {
    this.trial.begin();
    this.scene.tweens.killTweensOf([...this.glows, ...this.cards]);
    for (const g of this.glows) g.setAlpha(0);
    for (const c of this.cards) c.setY(this.cy).setScale(1);
    this.slot.setVisible(true);
    this.robot.show().project().face('on').pose('tray');
  }

  private fly(i: number): { landing: Landing; ms: number } {
    const landing = { image: art.card(this.scene, this.plan.options[i]!, CARD).setDepth(DEPTH + 4), x: this.spot(this.plan.examples.length), y: this.cy };
    return { landing, ms: this.trial.send(i, [landing], FLY_MS) };
  }

  /** Primer fallo: el robot compara la tarjeta con las demás, duda y la devuelve. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    const { scene } = this;
    const { landing, ms } = this.fly(i);
    this.trial.later(ms, () => {
      this.trial.settle([landing]);
      audio.sfx('ia-duda');
      this.robot.face('doubt').shake();
      const no = art.mark(scene, false, 34).setPosition(landing.x + CARD / 2 - 4, this.cy - CARD / 2 + 4).setDepth(DEPTH + 6);
      scene.tweens.add({ targets: landing.image, angle: { from: -7, to: 7 }, duration: 110, yoyo: true, repeat: 3, onComplete: () => (landing.image as Phaser.GameObjects.Container).setAngle(0) });
      scene.time.delayedCall(LOOK_MS, () => no.destroy());
    });
    this.trial.later(ms + LOOK_MS, () => {
      this.trial.goHome(FLY_MS);
      this.robot.face('on');
    });
    return ms + LOOK_MS + FLY_MS;
  }

  /** Segundo fallo y demostración: lo que tienen en común se ilumina en todos a la vez, y el robot lo proyecta. */
  hint2(): number {
    this.quiet();
    const { scene, plan } = this;
    audio.sfx('ia-luz', { index: 1 });
    scene.tweens.add({ targets: this.glows, alpha: 1, duration: 260, yoyo: true, repeat: 2, hold: 200 });
    scene.tweens.add({ targets: this.cards, scale: 1.1, duration: 260, yoyo: true, repeat: 2, hold: 200 });
    this.robot.project(art.ruleIcon(scene, plan.rule, 42), plan.rule.length * 50 + 24, 60);
    this.trial.later(3300, () => this.quiet());
    return 1900;
  }

  /** Acierto: las tarjetas se juntan, la regla sale en la pantalla del robot y la puerta sube. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    const { scene, plan } = this;
    this.quiet();
    const { landing, ms } = this.fly(i);
    this.trial.keep();
    scene.time.delayedCall(ms, () => {
      this.trial.settle([landing]);
      this.slot.setVisible(false);
      audio.sfx('ia-tarjeta');
      const all = [...this.cards, landing.image];
      all.forEach((c, k) => scene.tweens.add({ targets: c, y: this.cy - 14, delay: k * 90, duration: 150, yoyo: true, ease: 'Sine.easeOut' }));
      scene.tweens.add({ targets: this.glows, alpha: 0.9, duration: 300 });
      this.robot.pose('up').show(art.ruleIcon(scene, plan.rule, 40), plan.rule.length * 44, 40);
      this.robot.hop();
    });
    const rise = ms + 560;
    scene.time.delayedCall(rise, () => {
      audio.sfx('ia-recuerdo', { index: plan.correct });
      audio.sfx('gate');
      scene.tweens.add({ targets: this.leaf, y: -DOOR_H - 10, duration: RISE_MS, ease: 'Sine.easeInOut', onComplete: () => this.leaf.setVisible(false) });
      scene.time.delayedCall(1300, () => this.robot.show().face('thanks'));
    });
    return rise + RISE_MS * 0.75;
  }
}

export const teachRobotMechanic: ChallengeMechanic = pared<TeachChallenge>({
  size: TEACH,
  planner: (band, rng, grade) => {
    const next = teachings(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new TeachLook(stage, plan),
});

