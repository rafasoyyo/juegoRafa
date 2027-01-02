/**
 * Reto «¿Dónde se ha equivocado?» (`docs/MUNDO-12.md`, reto B): cuatro tarjetas colgadas sobre un barranco. Una no va
 * con las demás y el puente no se forma. Al cambiarla, las cuatro bajan y se pisan.
 */

import type Phaser from 'phaser';
import { FIX_ROW, fixings, type FixChallenge } from '../../../learning/challenges/fix-robot';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { hueco, type GapStage } from '../../challenges/pieces/hueco';
import type { PieceLook } from '../../challenges/pieces/piece-view';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { BlockTrial } from './block-trial';
import { FIX } from './sizes';

const CARD = 86;
/** Altura del centro de las tarjetas colgadas sobre el suelo, y de su cable. */
const HANG_UP = 322;
const WIRE_UP = 412;
const ROBOT_H = 172;

const PASS_MS = 420;
const LOOK_MS = 1000;
const FALL_MS = 620;

class FixLook implements PieceLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly cards: Phaser.GameObjects.Container[];
  private readonly glows: Phaser.GameObjects.Image[];
  private readonly strings: Phaser.GameObjects.Rectangle[];
  private readonly robot: art.Robot;
  private readonly cy: number;
  private readonly step: number;

  constructor(private readonly at: GapStage, private readonly plan: FixChallenge) {
    const { scene } = at;
    this.scene = scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(scene, (i) => at.block(i));
    this.cy = at.ground - HANG_UP;
    this.step = at.width / FIX_ROW;
    this.drawPit();
    this.strings = plan.row.map((_, i) => scene.add.rectangle(this.spot(i), at.ground - WIRE_UP, 4, WIRE_UP - HANG_UP - CARD / 2 + 4, art.STEEL_DARK).setOrigin(0.5, 0).setDepth(DEPTH));
    this.glows = plan.row.map((_, i) => art.drawGlow(scene, this.spot(i), this.cy, CARD * 1.6).setDepth(DEPTH).setAlpha(0));
    this.cards = plan.row.map((c, i) => this.card(c).setPosition(this.spot(i), this.cy));
    this.robot = new art.Robot(scene, at.sampleX - 30, at.ground + 3, ROBOT_H, 'point');
    this.robot.root.setDepth(DEPTH - 1);
  }

  private spot(i: number): number {
    return this.at.x + (i + 0.5) * this.step;
  }

  private card(c: FixChallenge['fix']): Phaser.GameObjects.Container {
    return art.card(this.scene, c, CARD).setDepth(DEPTH + 1);
  }

  private drawPit(): void {
    const { scene, at } = this;
    const { x, width, ground } = at;
    const pit = scene.add.graphics().setDepth(DEPTH - 2);
    art.paintPit(pit, x, width, ground);
    bakePiece(scene, pit, { x, y: ground, width, height: 102 });
    // Un poste a cada lado y el cable del que cuelgan.
    const g = scene.add.graphics().setDepth(DEPTH - 1);
    const top = ground - WIRE_UP;
    for (const px of [x - 22, x + width + 22]) {
      g.fillStyle(art.CREAM_DARK).fillRect(px - 7, top, 14, WIRE_UP).fillStyle(art.CREAM).fillRect(px - 7, top, 6, WIRE_UP);
      g.fillStyle(art.BRASS).fillCircle(px, top, 13).fillRoundedRect(px - 18, ground - 12, 36, 14, 5).fillStyle(art.GLOW).fillCircle(px, top, 6);
    }
    g.fillStyle(art.STEEL_DARK).fillRect(x - 22, top - 2, width + 44, 5);
    bakePiece(scene, g, { x: x - 42, y: top - 14, width: width + 84, height: WIRE_UP + 18 });
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    const c = this.plan.row[this.plan.options[i]!]!;
    return [art.drawBlock(this.scene), this.trial.hold(i, [art.cardFigure(this.scene, c, art.FACE).setY(art.FACE_Y)])];
  }

  private quiet(): void {
    this.trial.begin();
    this.scene.tweens.killTweensOf([...this.cards, ...this.glows]);
    this.cards.forEach((c, i) => c.setPosition(this.spot(i), this.cy).setAngle(0).setScale(1));
    for (const g of this.glows) g.setAlpha(0);
    this.robot.show().project().face('on').pose('point');
  }

  private stamp(i: number, ok: boolean, ms: number): void {
    const m = art.mark(this.scene, ok, 36).setPosition(this.spot(i) + CARD / 2 - 8, this.cy - CARD / 2 + 6).setDepth(DEPTH + 4).setScale(0);
    this.scene.tweens.add({ targets: m, scale: 1, duration: 180, ease: 'Back.easeOut' });
    this.scene.time.delayedCall(ms, () => m.destroy());
  }

  /** Primer fallo: la tarjeta señalada enseña que cumple la regla y vuelve a su sitio. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    const { scene, plan } = this;
    const spot = plan.options[i]!;
    audio.sfx('ia-pitido', { index: 3 });
    this.robot.face('doubt');
    scene.tweens.add({ targets: this.cards[spot], y: this.cy - 24, scale: 1.14, duration: 240, yoyo: true, hold: 700, ease: 'Sine.easeInOut' });
    scene.tweens.add({ targets: this.glows[spot], alpha: 1, duration: 240, yoyo: true, hold: 700 });
    this.trial.later(260, () => this.stamp(spot, true, LOOK_MS));
    this.trial.later(1300, () => this.robot.face('on'));
    return 1350;
  }

  /** Segundo fallo y demostración: la regla sale de la pantalla del robot y las tarjetas la pasan de una en una. */
  hint2(): number {
    this.quiet();
    const { scene, plan } = this;
    this.robot.project(art.ruleIcon(scene, plan.rule, 44), plan.rule.length * 52 + 26, 64);
    audio.sfx('ia-luz', { index: 0 });
    plan.row.forEach((_, i) =>
      this.trial.later(500 + i * PASS_MS, () => {
        const ok = i !== plan.bad;
        audio.sfx(ok ? 'ia-pitido' : 'ia-duda', { index: i });
        this.stamp(i, ok, 1800);
        if (ok) scene.tweens.add({ targets: this.glows[i], alpha: 0.9, duration: 200, yoyo: true, hold: 200 });
        else scene.tweens.add({ targets: this.cards[i], angle: { from: -8, to: 8 }, duration: 100, yoyo: true, repeat: 4, onComplete: () => this.cards[i]!.setAngle(0) });
      }),
    );
    const end = 500 + plan.row.length * PASS_MS;
    this.trial.later(end + 1300, () => this.quiet());
    return end + 300;
  }

  /** Acierto: la mala sale, entra la buena y las cuatro bajan a formar el puente. */
  onCorrect(): number {
    const { scene, plan, at } = this;
    this.quiet();
    const out = this.cards[plan.bad]!;
    audio.sfx('ia-pitido', { index: 4 });
    scene.tweens.add({ targets: out, y: this.cy - 130, angle: 40, alpha: 0, duration: 420, ease: 'Sine.easeIn', onComplete: () => out.destroy() });
    const fresh = this.card(plan.fix).setPosition(this.spot(plan.bad), this.cy + 70).setAlpha(0);
    this.cards[plan.bad] = fresh;
    scene.tweens.add({ targets: fresh, y: this.cy, alpha: 1, delay: 320, duration: 340, ease: 'Back.easeOut' });
    scene.time.delayedCall(640, () => {
      audio.sfx('ia-tarjeta');
      art.sparks(scene, this.spot(plan.bad), this.cy, DEPTH + 4);
      this.robot.pose('up').show(art.ruleIcon(scene, plan.rule, 40), plan.rule.length * 44, 40);
      this.robot.hop();
    });
    const down = 950;
    const wide = this.step / CARD;
    this.cards.forEach((c, i) => {
      scene.tweens.add({ targets: c, y: at.ground + CARD / 2 - 1, scaleX: wide, delay: down + i * 110, duration: FALL_MS, ease: 'Bounce.easeOut', onStart: () => audio.sfx('ia-recuerdo', { index: i }) });
      scene.tweens.add({ targets: this.strings[i], alpha: 0, delay: down + i * 110, duration: 160 });
    });
    const end = down + 3 * 110 + FALL_MS;
    scene.time.delayedCall(end + 900, () => this.robot.show().face('thanks'));
    return end;
  }
}

export const fixRobotMechanic: ChallengeMechanic = hueco<FixChallenge>({
  size: FIX,
  planner: (band, rng, grade) => {
    const next = fixings(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new FixLook(stage, plan),
});
