/**
 * Reto «Las luces de la nave» (`docs/MUNDO-11.md`, reto B): la pantalla enciende una melodía de luces y los bloques la
 * repiten, del derecho o, con la flecha naranja, del revés. Debajo, un hueco por luz dice cuántas van.
 */

import type Phaser from 'phaser';
import { shipLights, type ShipLightsChallenge } from '../../../learning/challenges/ship-lights';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { pared, type WallStage } from '../../challenges/pieces/pared';
import type { PieceLook } from '../../challenges/pieces/piece-view';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { BlockTrial } from './block-trial';
import { SHIP_LIGHTS } from './sizes';
import { StationDoor } from './station-door';

const R = 24;
const STEP = 64;
const HOLE_R = 15;
const BEAT_MS = 430;
const SLOW_MS = 620;
/** Entre una vuelta y la siguiente mientras Rufo mira. */
const REST_MS = 2600;

class LightsLook implements PieceLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly door: StationDoor;
  private readonly lit: Phaser.GameObjects.Image[];
  private readonly halos: Phaser.GameObjects.Image[];
  private readonly filled: Phaser.GameObjects.Image[];
  private readonly blockGlow: Phaser.GameObjects.Image[] = [];
  /** Sitio de la luz que se golpea en cada turno: del revés, el último hueco es el primero. */
  private readonly turnAt: number[];
  private done = false;
  private busy = false;

  constructor(private readonly at: WallStage, private readonly plan: ShipLightsChallenge) {
    const { scene } = at;
    this.scene = scene;
    this.rule = { mode: 'orden', sequence: plan.sequence } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(scene, (i) => at.block(i));
    this.door = new StationDoor(at);
    const { cx, cy } = this.door;
    const n = plan.shown.length;
    const x = (i: number): number => cx + (i - (n - 1) / 2) * STEP;
    const top = cy - 40;
    plan.shown.forEach((_, i) => art.lamp(scene, undefined, R).setPosition(x(i), top).setDepth(DEPTH + 2));
    this.halos = plan.shown.map((l, i) => art.glow(scene, x(i), top, R * 4, art.LIGHT_COLOR[l]).setDepth(DEPTH + 2).setAlpha(0));
    this.lit = plan.shown.map((l, i) => art.lamp(scene, l, R).setPosition(x(i), top).setDepth(DEPTH + 3));
    plan.shown.forEach((_, i) => art.lamp(scene, undefined, HOLE_R).setPosition(x(i), cy + 52).setDepth(DEPTH + 2));
    this.filled = plan.shown.map((l, i) => art.lamp(scene, l, HOLE_R).setPosition(x(i), cy + 52).setDepth(DEPTH + 3).setVisible(false));
    this.turnAt = plan.shown.map((_, k) => (plan.reversed ? n - 1 - k : k));
    this.drawWay(x(0), x(n - 1), cy + 8);
    this.idle(1200);
  }

  /** Flecha de por dónde se empieza: fina hacia delante, gruesa y naranja hacia atrás. */
  private drawWay(from: number, to: number, y: number): void {
    const { reversed } = this.plan;
    const g = this.scene.add.graphics().setDepth(DEPTH + 2);
    const dir = reversed ? -1 : 1;
    const [a, b] = reversed ? [to + 14, from - 4] : [from - 14, to + 4];
    const size = reversed ? 15 : 8;
    g.fillStyle(reversed ? art.ORANGE : art.METAL).fillRoundedRect(Math.min(a, b), y - size / 4, Math.abs(b - a), size / 2, size / 4);
    g.fillTriangle(b + dir * size * 1.2, y, b - dir * size * 0.3, y - size, b - dir * size * 0.3, y + size);
    bakePiece(this.scene, g, { x: from - 40, y: y - 18, width: to - from + 80, height: 36 });
  }

  /** La melodía se repite mientras nadie golpea, sin sonar: solo la primera vez y en las ayudas. */
  private idle(wait: number): void {
    this.trial.later(wait, () => {
      if (this.done) return;
      const ms = this.play(BEAT_MS, false);
      this.idle(ms + REST_MS);
    });
  }

  /** Enciende las luces de una en una; devuelve lo que dura (ms). */
  private play(beat: number, sound: boolean): number {
    this.plan.shown.forEach((l, i) =>
      this.trial.later(i * beat, () => {
        if (sound) audio.sfx('universo-luz', { index: art.LIGHT_NOTE[l] });
        this.flash(i, beat);
      }),
    );
    return this.plan.shown.length * beat;
  }

  private flash(i: number, beat: number): void {
    const { scene } = this;
    scene.tweens.killTweensOf([this.lit[i], this.halos[i]]);
    this.lit[i]!.setScale(1);
    this.halos[i]!.setAlpha(0);
    scene.tweens.add({ targets: this.lit[i], scale: 1.2, duration: beat * 0.3, yoyo: true, hold: beat * 0.25 });
    scene.tweens.add({ targets: this.halos[i], alpha: 1, duration: beat * 0.3, yoyo: true, hold: beat * 0.25 });
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    const l = this.plan.options[i]!;
    const halo = art.glow(this.scene, 0, art.FACE_Y, 130, art.LIGHT_COLOR[l]).setAlpha(0);
    this.blockGlow[i] = halo;
    return [halo, art.drawBlock(this.scene), this.trial.hold(i, [art.lamp(this.scene, l, 24).setPosition(0, art.FACE_Y)])];
  }

  /** Lo acertado hasta ahora llena sus huecos y suena: los golpes tocan la melodía. */
  progress(hits: readonly number[]): void {
    const good = hits.filter((h, turn) => h === this.plan.sequence[turn]).length;
    this.filled.forEach((f, k) => f.setVisible(this.turnAt.indexOf(k) < good));
    const last = hits.at(-1);
    if (last === undefined || this.busy) return;
    audio.sfx('universo-luz', { index: art.LIGHT_NOTE[this.plan.options[last]!] });
    // La equivocada no enseña cuál iba ahí.
    if (good < hits.length) return;
    const k = this.turnAt[hits.length - 1]!;
    this.scene.tweens.add({ targets: this.filled[k]!.setScale(1.6), scale: 1, duration: 220, ease: 'Back.easeOut' });
  }

  private quiet(): void {
    this.trial.begin();
    this.scene.tweens.killTweensOf([...this.lit, ...this.halos, ...this.blockGlow]);
    for (const l of this.lit) l.setScale(1);
    for (const h of [...this.halos, ...this.blockGlow]) h.setAlpha(0);
  }

  /** Primer fallo: la luz equivocada se apaga con un pitido grave y el panel repite, más despacio. */
  hint1(hits: readonly number[]): number {
    this.quiet();
    const { scene } = this;
    const wrong = hits.at(-1) ?? 0;
    const k = this.turnAt[Math.max(0, hits.length - 1)]!;
    const off = art.lamp(scene, this.plan.options[wrong], HOLE_R).setPosition(this.filled[k]!.x, this.filled[k]!.y).setDepth(DEPTH + 4);
    audio.sfx('universo-apaga');
    scene.tweens.add({ targets: off, alpha: 0, scale: 0.4, delay: 260, duration: 320, onComplete: () => off.destroy() });
    for (const f of this.filled) f.setVisible(false);
    this.busy = true;
    let ms = 0;
    this.trial.later(650, () => {
      this.busy = false;
      this.play(SLOW_MS, true);
    });
    ms = 650 + this.plan.shown.length * SLOW_MS;
    this.idle(ms + REST_MS);
    return ms;
  }

  /** Segundo fallo y demostración: cada bloque brilla con su luz, en el orden en que se golpean. */
  hint2(): number {
    this.quiet();
    const { scene, plan } = this;
    plan.sequence.forEach((block, turn) =>
      this.trial.later(turn * SLOW_MS, () => {
        const l = plan.options[block]!;
        audio.sfx('universo-luz', { index: art.LIGHT_NOTE[l] });
        this.flash(this.turnAt[turn]!, SLOW_MS);
        scene.tweens.add({ targets: this.blockGlow[block], alpha: 1, duration: SLOW_MS * 0.25, yoyo: true, hold: SLOW_MS * 0.3 });
      }),
    );
    const ms = plan.sequence.length * SLOW_MS;
    this.idle(ms + REST_MS);
    return ms;
  }

  /** Acierto: la melodía entera, todas las luces y la compuerta. */
  onCorrect(): number {
    this.quiet();
    this.done = true;
    const { scene, plan } = this;
    for (const f of this.filled) f.setVisible(true);
    this.turnAt.forEach((k, turn) =>
      scene.time.delayedCall(250 + turn * 170, () => {
        audio.sfx('universo-luz', { index: art.LIGHT_NOTE[plan.shown[k]!] });
        scene.tweens.add({ targets: this.halos[k], alpha: 1, duration: 120 });
        scene.tweens.add({ targets: [this.lit[k], this.filled[k]], scale: 1.18, duration: 130, yoyo: true });
      }),
    );
    const sung = 300 + this.turnAt.length * 170;
    scene.time.delayedCall(sung, () => {
      art.burst(scene, this.door.cx, this.door.cy, DEPTH + 4, art.STAR, 10, 90);
      this.door.open();
    });
    return sung + 640;
  }
}

export const shipLightsMechanic: ChallengeMechanic = pared<ShipLightsChallenge>({
  size: SHIP_LIGHTS,
  planner: (band, rng, grade) => {
    const next = shipLights(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new LightsLook(stage, plan),
});
