/**
 * Reto «El escudo partido» (`docs/MUNDO-8.md`, reto A): una puerta con un escudo redondo al que le falta una parte.
 * El bloque que la llena justo la abre; los demás dejan un hueco o sobresalen.
 */

import type Phaser from 'phaser';
import { sum, WHOLE } from '../../../learning/challenges/fractions';
import { splitShields, type SplitShieldChallenge } from '../../../learning/challenges/split-shield';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { pared, type WallStage } from '../../challenges/pieces/pared';
import type { PieceLook } from '../../challenges/pieces/piece-view';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { BlockTrial, type Landing } from './block-trial';
import { FRONT_END, FRONT_LEFT, SPLIT_SHIELD } from './sizes';

/** Radio del escudo y altura de su centro bajo el dintel. */
const R = 79;
const SHIELD_DY = 128;
const CAVITY = 0x2b2026;

const FLY_MS = 560;
const LOOK_MS = 950;
const COUNT_MS = 480;
const SHINE_MS = 420;
const RISE_MS = 900;

class ShieldLook implements PieceLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly leaf: Phaser.GameObjects.Container;
  private readonly cx: number;
  private readonly cy: number;
  /** Radio de los trozos en los bloques: el mismo en todos, para compararlos. */
  private readonly r: number;
  private readonly wide: boolean;
  /** Parte en la que se divide el escudo en la segunda pista, en doceavos. */
  private readonly unit: number;
  private readonly lines: Phaser.GameObjects.Image;
  private readonly counts: Phaser.GameObjects.Image[];

  constructor(private readonly at: WallStage, private readonly plan: SplitShieldChallenge) {
    const { scene } = at;
    this.scene = scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(scene, (i) => at.block(i));
    this.cx = at.x + at.width / 2;
    this.cy = at.ground - at.height + SHIELD_DY;
    this.wide = plan.options.some((o) => o.length > 1);
    this.r = art.fitRadius(plan.options, this.wide ? art.FACE.wide : art.FACE.w, art.FACE.h);
    const good = plan.options[plan.correct]!;
    this.unit = good.length === 1 ? good[0]! : 3;
    this.drawWall();
    this.leaf = this.drawLeaf();
    const g = scene.add.graphics().setDepth(DEPTH + 3);
    g.lineStyle(5, art.LIGHT);
    for (let k = 0; k < WHOLE / this.unit; k++) {
      const a = ((plan.from + k * this.unit) / WHOLE) * Math.PI * 2 - Math.PI / 2;
      g.lineBetween(0, 0, Math.cos(a) * R, Math.sin(a) * R);
    }
    this.lines = bakePiece(scene, g, { x: -R - 3, y: -R - 3, width: 2 * R + 6, height: 2 * R + 6 }).setPosition(this.cx, this.cy).setAlpha(0);
    this.counts = Array.from({ length: plan.hole / this.unit }, (_, k) =>
      art.ghostSector(scene, this.unit, R - 4, art.LIGHT, 0).setAngle((plan.from + k * this.unit) * art.STEP_DEG).setPosition(this.cx, this.cy).setDepth(DEPTH + 2),
    );
  }

  private drawWall(): void {
    const { scene, at } = this;
    const top = at.ground - at.height;
    const left = at.x - FRONT_LEFT;
    const w = FRONT_LEFT + FRONT_END;
    const back = scene.add.graphics().setDepth(DEPTH - 2);
    art.paintWall(back, left, 60, w, at.ground - 60);
    back.fillStyle(art.STONE_DARK).fillRect(left, 60, 14, at.ground - 60);
    // Al subir la puerta se ve el patio del otro lado: el paso está libre.
    back.fillStyle(0xe9efd8).fillRect(at.x, top, at.width, at.height);
    bakePiece(scene, back, { x: left, y: 0, width: w, height: at.ground });

    const front = scene.add.graphics().setDepth(DEPTH + 1);
    for (let x = left - 8, k = 0; k < 5; x += 64, k++) front.fillStyle(art.STONE).fillRect(x, 20, 40, 44).fillStyle(art.STONE_LIGHT).fillRect(x, 20, 40, 7);
    front.fillStyle(art.STONE_LIGHT).fillRect(left - 10, 58, w + 20, 12);
    art.paintWall(front, left, 70, w, top - 70);
    front.fillStyle(art.STONE_DARK).fillRect(left, 70, 14, top - 70);
    // Dos gallardetes y el arco de dovelas de la puerta.
    for (const [fx, color] of [[at.x + 26, art.RED], [at.x + at.width - 26, art.BLUE]] as const) front.fillStyle(color).fillRect(fx - 13, 78, 26, 44).fillTriangle(fx - 13, 122, fx + 13, 122, fx, 142);
    front.fillStyle(art.STONE_LIGHT).fillRect(at.x - 16, top - 20, at.width + 32, 22);
    front.fillStyle(art.STONE_LINE);
    for (let x = at.x + 12; x < at.x + at.width; x += 30) front.fillRect(x, top - 20, 3, 22);
    front.fillStyle(art.STONE_LIGHT).fillRect(at.x - 16, top, 16, at.height).fillRect(at.x + at.width, top, 16, at.height);
    bakePiece(scene, front, { x: left - 10, y: 0, width: w + 20, height: at.ground });
  }

  /** Hoja de tablones con el escudo; donde falta, se ve el hueco oscuro con su borde. */
  private drawLeaf(): Phaser.GameObjects.Container {
    const { scene, at, plan, cx, cy } = this;
    const top = at.ground - at.height;
    const g = scene.add.graphics();
    g.fillStyle(art.WOOD).fillRect(at.x, top, at.width, at.height);
    g.fillStyle(art.WOOD_DARK);
    for (let x = at.x + 28; x < at.x + at.width; x += 28) g.fillRect(x, top, 4, at.height);
    for (const y of [top + 18, top + 250, top + 390]) {
      g.fillStyle(art.IRON_DARK).fillRect(at.x, y, at.width, 15);
      g.fillStyle(art.IRON_LIGHT);
      for (let x = at.x + 14; x < at.x + at.width; x += 28) g.fillCircle(x, y + 7, 4);
    }
    g.fillStyle(0x000000, 0.25).fillCircle(cx, cy + 6, R + 3);
    g.fillStyle(art.CREAM).fillCircle(cx, cy, R + 3);
    const leaf = scene.add.container(0, 0).setDepth(DEPTH - 1);
    leaf.add(bakePiece(scene, g, { x: at.x, y: top, width: at.width, height: at.height }));
    const whole = plan.from + plan.hole;
    leaf.add([
      art.ghostSector(scene, WHOLE, R, CAVITY).setPosition(cx, cy),
      art.sector(scene, 'escudo', WHOLE - plan.hole, R).setPosition(cx, cy).setAngle(whole * art.STEP_DEG),
    ]);
    return leaf;
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    return [art.drawBlock(this.scene, this.wide ? art.WIDE : undefined), this.trial.hold(i, art.sectorRow(this.scene, 'escudo', this.plan.options[i]!, this.r, art.FACE_Y))];
  }

  /** Los trozos del bloque `i`, uno detrás de otro desde el principio del hueco. */
  private lay(i: number): Landing[] {
    const { plan, scene } = this;
    let at = plan.from;
    return plan.options[i]!.map((n) => {
      const image = art.sector(scene, 'escudo', n, R).setAngle(at * art.STEP_DEG).setDepth(DEPTH + 2);
      at += n;
      return { image, x: this.cx, y: this.cy };
    });
  }

  private quiet(): void {
    this.trial.begin();
    this.scene.tweens.killTweensOf([this.lines, ...this.counts]);
    this.lines.setAlpha(0);
    for (const c of this.counts) c.setAlpha(0);
  }

  /** Primer fallo: los trozos se posan; lo que falta se enciende y, si sobra, tiemblan sin encajar. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    const pieces = this.lay(i);
    const landed = this.trial.send(i, pieces, FLY_MS, 160);
    const left = this.plan.hole - sum(this.plan.options[i]!);
    this.trial.later(landed, () => {
      audio.sfx('bump');
      if (left > 0) {
        const gap = art.ghostSector(this.scene, left, R - 2, art.LIGHT, 0.9).setAngle((this.plan.from + this.plan.hole - left) * art.STEP_DEG).setPosition(this.cx, this.cy).setDepth(DEPTH + 2);
        this.scene.tweens.add({ targets: gap, alpha: 0.2, duration: LOOK_MS / 4, yoyo: true, repeat: 1, onComplete: () => gap.destroy() });
      } else for (const { image } of pieces) this.scene.tweens.add({ targets: image, angle: image.angle + 7, duration: 90, yoyo: true, repeat: 3 });
    });
    this.trial.later(landed + LOOK_MS, () => this.trial.goHome(FLY_MS));
    return landed + LOOK_MS + FLY_MS;
  }

  /** Segundo fallo y demostración: el escudo se divide en partes iguales y se cuentan las del hueco. */
  hint2(): number {
    this.quiet();
    this.scene.tweens.add({ targets: this.lines, alpha: 1, duration: 260 });
    this.counts.forEach((c, k) => {
      this.trial.later(400 + k * COUNT_MS, () => {
        audio.sfx('caballeros-laud', { index: k * 2 });
        this.scene.tweens.add({ targets: c, alpha: 0.95, duration: 160 });
      });
    });
    const end = 400 + this.counts.length * COUNT_MS;
    this.trial.later(end + 900, () => this.quiet());
    return end + 300;
  }

  /** Acierto: el trozo encaja, el escudo da una vuelta brillando y la puerta sube. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    const { scene } = this;
    this.quiet();
    const pieces = this.lay(i);
    const landed = this.trial.send(i, pieces, FLY_MS, 160);
    this.trial.keep();
    scene.time.delayedCall(landed, () => {
      this.trial.settle(pieces);
      for (const { image } of pieces) this.leaf.add(image);
      audio.sfx('caballeros-trompeta');
      const glow = art.drawGlow(scene, this.cx, this.cy, R * 2.6).setDepth(DEPTH + 2);
      scene.tweens.add({ targets: glow, alpha: 0, duration: SHINE_MS * 1.6, onComplete: () => glow.destroy() });
    });
    const rise = landed + SHINE_MS;
    scene.time.delayedCall(rise, () => {
      audio.sfx('gate');
      scene.tweens.add({ targets: this.leaf, y: -this.at.height - 10, duration: RISE_MS, ease: 'Sine.easeInOut', onComplete: () => this.leaf.setVisible(false) });
    });
    return rise + RISE_MS * 0.7;
  }
}

export const splitShieldMechanic: ChallengeMechanic = pared<SplitShieldChallenge>({
  size: SPLIT_SHIELD,
  planner: (band, rng, grade) => {
    const next = splitShields(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new ShieldLook(stage, plan),
});
