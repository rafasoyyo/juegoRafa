/**
 * Reto «La balanza del zoco» (`docs/MUNDO-7.md`, reto A): una balanza gigante cruza la acequia y está torcida. La pesa
 * del bloque que iguala los platos la pone plana, los platos bajan y el brazo sirve de puente.
 */

import type Phaser from 'phaser';
import { soukScales, type SoukScaleChallenge } from '../../../learning/challenges/souk-scale';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { hueco, type GapStage } from '../../challenges/pieces/hueco';
import type { PieceLook } from '../../challenges/pieces/piece-view';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { BlockTrial, type Landing } from './block-trial';
import { PipStrip } from './pip-strip';
import { SOUK_SCALE } from './souk-scale';

const PIT_H = 102;
/** Brazo: grueso y lo que se inclina como mucho (grados). */
const BEAM_H = 20;
const MAX_TILT = 6.5;
/** Platos: distancia al centro, medio ancho y altura sobre el brazo. */
const PLATE_X = 98;
const PLATE_HALF = 80;
const PLATE_UP = 30;
/** Tamaño de la pesa sola y de las que van juntas. */
const ALONE = 1.55;
const SIDE = 1.3;

const FLY_MS = 560;
const LOOK_MS = 900;
const TILT_MS = 420;
const SINK_MS = 520;
const PIP_MS = 200;
/** Lo que se adelanta la cámara en las pistas y al acertar. */
const GLANCE = 280;

class ScaleLook implements PieceLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly beam: Phaser.GameObjects.Image;
  private readonly plates: readonly [Phaser.GameObjects.Container, Phaser.GameObjects.Container];
  private readonly ghost: Phaser.GameObjects.Image;
  private readonly tilt = { deg: 0 };
  private strip: PipStrip | undefined;

  constructor(private readonly at: GapStage, private readonly plan: SoukScaleChallenge) {
    const { scene } = at;
    this.scene = scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(scene, (i) => at.block(i));
    this.drawStall();
    this.drawDitch();
    this.beam = this.drawBeam();
    const full = art.weight(scene, plan.full, ALONE, plan.digits);
    this.ghost = art.ghostWeight(scene, this.size).setPosition(this.missingX, 0);
    const right = plan.have > 0 ? [art.weight(scene, plan.have, SIDE, plan.digits).setX(-38), this.ghost] : [this.ghost];
    this.plates = [this.drawPlate([full]), this.drawPlate(right)];
    this.setTilt(this.lean(plan.have));
  }

  private get size(): number {
    return this.plan.have > 0 ? SIDE : ALONE;
  }
  /** Sitio de la pesa que falta en su plato. */
  private get missingX(): number {
    return this.plan.have > 0 ? 38 : 0;
  }
  private get middle(): number {
    return this.at.x + this.at.width / 2;
  }

  /** Inclinación con `right` en el plato de la derecha: baja el lado que pesa más, y más cuanto mayor es la diferencia. */
  private lean(right: number): number {
    const d = right - this.plan.full;
    return d === 0 ? 0 : Math.sign(d) * (3.2 + Math.min(1, Math.abs(d) / 5) * (MAX_TILT - 3.2));
  }

  private setTilt(deg: number): void {
    this.tilt.deg = deg;
    this.beam.angle = deg;
    const dy = Math.sin((deg * Math.PI) / 180) * PLATE_X;
    // Los platos no se inclinan: suben y bajan, como en las balanzas de verdad.
    this.plates[0].setPosition(this.middle - PLATE_X, this.at.ground - PLATE_UP - dy);
    this.plates[1].setPosition(this.middle + PLATE_X, this.at.ground - PLATE_UP + dy);
  }

  private tiltTo(deg: number): void {
    const from = this.tilt.deg;
    this.scene.tweens.killTweensOf(this.tilt);
    this.scene.tweens.add({ targets: this.tilt, deg: { from, to: deg }, duration: TILT_MS, ease: 'Back.easeOut', onUpdate: () => this.setTilt(this.tilt.deg), onComplete: () => this.setTilt(deg) });
  }

  /** El mercader, junto a su puesto de pesas. */
  private drawStall(): void {
    const { scene, at } = this;
    art.stand(scene, this.plan.full % 2 ? 'arabes-puesto' : 'arabes-puesto-azul', at.sampleX - 70, at.ground + 4, 230).setDepth(DEPTH - 3);
    art.stand(scene, 'arabes-mercader', at.sampleX + 50, at.ground + 4, 196).setDepth(DEPTH - 2);
  }

  private drawDitch(): void {
    const { scene, at } = this;
    const { x, width, ground } = at;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    g.fillStyle(0x7a4a34).fillRect(x, ground, width, PIT_H);
    g.fillStyle(art.WATER_DARK).fillRect(x, ground + 58, width, PIT_H - 58);
    g.fillStyle(art.WATER).fillRect(x, ground + 58, width, 16);
    g.fillStyle(art.WATER_LIGHT);
    for (let k = 0; k < 5; k++) g.fillRoundedRect(x + 30 + k * 70, ground + 68 + (k % 2) * 12, 34, 4, 2);
    art.paintFrieze(g, x - 30, ground + 4, 26, 18);
    art.paintFrieze(g, x + width + 4, ground + 4, 26, 18);
    // El pie de la balanza.
    const cx = x + width / 2;
    g.fillStyle(art.WOOD_DARK);
    art.poly(g, [{ x: cx - 12, y: ground + 8 }, { x: cx + 12, y: ground + 8 }, { x: cx + 46, y: ground + PIT_H }, { x: cx - 46, y: ground + PIT_H }]);
    bakePiece(scene, g, { x: x - 32, y: ground, width: width + 64, height: PIT_H });
  }

  private drawBeam(): Phaser.GameObjects.Image {
    const { scene, at } = this;
    const half = at.width / 2 - 2;
    const g = scene.add.graphics();
    g.fillStyle(art.WOOD_DARK).fillRoundedRect(-half, 0, half * 2, BEAM_H, 8);
    g.fillStyle(art.WOOD).fillRoundedRect(-half, 0, half * 2, BEAM_H - 5, 8);
    g.fillStyle(art.WOOD_LIGHT).fillRoundedRect(-half, 0, half * 2, 6, 3);
    for (const sx of [-half + 22, half - 22, -PLATE_X, PLATE_X]) art.paintStar(g, sx, BEAM_H / 2, 7, art.GOLD);
    g.fillStyle(art.GOLD_DARK).fillCircle(0, BEAM_H / 2, 15);
    g.fillStyle(art.GOLD).fillCircle(0, BEAM_H / 2, 12);
    return bakePiece(scene, g, { x: -half, y: -6, width: half * 2, height: 34 }).setPosition(this.middle, at.ground).setDepth(DEPTH);
  }

  private drawPlate(things: Phaser.GameObjects.GameObject[]): Phaser.GameObjects.Container {
    const { scene } = this;
    const g = scene.add.graphics();
    const w = PLATE_HALF;
    g.fillStyle(art.GOLD_DARK).fillRect(-5, 8, 10, PLATE_UP);
    art.poly(g, [{ x: -w, y: 0 }, { x: w, y: 0 }, { x: w - 18, y: 13 }, { x: 18 - w, y: 13 }]);
    g.fillStyle(art.GOLD).fillRoundedRect(-w - 2, -4, w * 2 + 4, 8, 4);
    return scene.add.container(0, 0, [bakePiece(scene, g, { x: -w - 2, y: -4, width: w * 2 + 4, height: PLATE_UP + 14 }), ...things]).setDepth(DEPTH);
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    const { scene, plan } = this;
    return [art.drawBlock(scene), this.trial.hold(i, [art.weight(scene, plan.options[i]!, 1.1, plan.digits).setY(art.FACE_Y + 31)])];
  }

  private landing(i: number): Landing {
    const image = art.weight(this.scene, this.plan.options[i]!, this.size, this.plan.digits).setDepth(DEPTH + 2);
    return { image, x: this.middle + PLATE_X + this.missingX, y: this.plates[1].y };
  }

  /** La cámara se adelanta `ms` para que la balanza no quede detrás del botón de saltar, y vuelve. */
  private glance(ms: number): void {
    const { followOffset } = this.scene.cameras.main;
    this.scene.tweens.killTweensOf(followOffset);
    this.scene.tweens.chain({
      targets: followOffset,
      tweens: [{ x: -GLANCE, duration: 420, ease: 'Sine.easeInOut' }, { x: 0, delay: Math.max(0, ms - 420), duration: 500, ease: 'Sine.easeInOut' }],
    });
  }

  private quiet(): void {
    this.trial.begin();
    this.strip?.destroy();
    this.strip = undefined;
    this.ghost.setVisible(true);
    this.scene.tweens.killTweensOf(this.tilt);
    this.setTilt(this.lean(this.plan.have));
  }

  /** Primer fallo: la pesa llega a su plato, baja el lado que pesa más y vuelve a su bloque. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    const { plan } = this;
    const piece = this.landing(i);
    const landed = this.trial.send(i, [piece], FLY_MS);
    this.trial.later(landed, () => {
      this.ghost.setVisible(false);
      this.trial.settle([piece]);
      audio.sfx('bump');
      const deg = this.lean(plan.have + plan.options[i]!);
      this.tiltTo(deg);
      this.scene.tweens.add({ targets: piece.image, y: this.at.ground - PLATE_UP + Math.sin((deg * Math.PI) / 180) * PLATE_X, duration: TILT_MS, ease: 'Back.easeOut' });
    });
    this.trial.later(landed + TILT_MS + LOOK_MS, () => {
      this.trial.goHome(FLY_MS);
      this.ghost.setVisible(true);
      this.tiltTo(this.lean(plan.have));
    });
    this.glance(landed + TILT_MS + LOOK_MS);
    return landed + TILT_MS + LOOK_MS + FLY_MS;
  }

  /** Segundo fallo y demostración: los puntos de los dos platos se emparejan y los que faltan parpadean. */
  hint2(): number {
    this.quiet();
    const { plan } = this;
    const strip = new PipStrip(this.scene, this.middle, this.at.ground - 250, 380, [{ n: plan.full, color: art.COBALT }, { n: plan.have, color: art.CLAY }], DEPTH + 3);
    this.strip = strip;
    const ms = plan.full > 10 ? PIP_MS * 0.6 : PIP_MS;
    for (let k = 0; k < plan.full; k++) {
      this.trial.later(k * ms, () => {
        audio.sfx('arabes-laud', { index: k < plan.have ? 0 : Math.min(5, k - plan.have + 1) });
        strip.show(0, k);
        strip.show(1, k);
      });
    }
    const end = plan.full * ms;
    this.trial.later(end + 100, () => strip.blink(0, plan.have));
    this.trial.later(end + 2600, () => this.quiet());
    this.glance(end + 1700);
    return end + 1500;
  }

  /** Acierto: los platos se igualan, bajan con sus pesas y el brazo queda libre. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    const { scene } = this;
    this.quiet();
    const piece = this.landing(i);
    const landed = this.trial.send(i, [piece], FLY_MS);
    this.trial.keep();
    scene.time.delayedCall(landed, () => {
      this.trial.settle([piece]);
      this.ghost.setVisible(false);
      this.plates[1].add(piece.image.setPosition(this.missingX, 0));
      audio.sfx('scale');
      this.tiltTo(0);
      scene.time.delayedCall(TILT_MS + 260, () => {
        audio.sfx('arabes-agua');
        for (const p of this.plates) p.setDepth(DEPTH - 1);
        scene.tweens.add({ targets: [...this.plates], y: this.at.ground + 210, duration: SINK_MS, ease: 'Quad.easeIn', onComplete: () => this.plates.forEach((p) => p.setVisible(false)) });
      });
    });
    this.glance(landed + TILT_MS + 500);
    return landed + TILT_MS + 300;
  }
}

export const soukScaleMechanic: ChallengeMechanic = hueco<SoukScaleChallenge>({
  size: SOUK_SCALE,
  planner: (band, rng, grade) => {
    const next = soukScales(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new ScaleLook(stage, plan),
});
