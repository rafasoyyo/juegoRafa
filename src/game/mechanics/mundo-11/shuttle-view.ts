/**
 * Reto «La lanzadera» (`docs/MUNDO-11.md`, reto C): una lanzadera espera a su piloto sobre un cráter. Las pistas van
 * dibujadas en su ventanilla y los bloques llevan alienígenas; con el que las cumple todas, arranca y cruza con Rufo.
 */

import type Phaser from 'phaser';
import { meets, shuttles, type ShuttleChallenge } from '../../../learning/challenges/shuttle';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { transporte, type RideLook, type RideStage } from '../../challenges/pieces/transporte';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { BlockTrial, type Landing } from './block-trial';
import { SHUTTLE } from './sizes';

/** El dibujo de la lanzadera en sus unidades: la cubierta está a 92 de arriba y mide 326 de ancho. */
const UNITS = 334;
const DECK_Y = 92;
const LEFT = -18;
/** Ventanilla de las pistas y cabina del piloto, en esas unidades. */
const WINDOW = { x: 38, y: 11, h: 70, step: 68 };
/** Cuánto sube el letrero de las pistas sobre la ventanilla: así no lo tapa el botón de saltar. */
const RAISED = 118;
const CABIN = { x: 255, y: 36 };
const CLUE = 58;

const FLY_MS = 560;
const LOOK_MS = 1000;
const CLUE_MS = 560;

class ShuttleLook implements RideLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly unit: number;
  private readonly clues: Phaser.GameObjects.Image[];
  /** Marco de cada pista: rojo o verde según la cumpla el que se prueba. */
  private readonly marks: { good: Phaser.GameObjects.Image; bad: Phaser.GameObjects.Image }[];
  private readonly floats: Phaser.GameObjects.Image[];
  private readonly blockGlow: Phaser.GameObjects.Image[] = [];
  private readonly faces: Phaser.GameObjects.Container[] = [];
  private pilot: Phaser.GameObjects.Container | undefined;
  private hums = 0;

  constructor(private readonly at: RideStage, private readonly plan: ShuttleChallenge) {
    const { scene, vehicle } = at;
    this.scene = scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(scene, (i) => at.block(i));
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    art.paintCrater(g, at.x, at.width, at.ground);
    bakePiece(scene, g, { x: at.x, y: at.ground, width: at.width, height: 102 });
    this.unit = (at.deckWidth + 14) / UNITS;
    const u = this.unit;
    this.floats = [50, 250].map((x) => art.glow(scene, this.ux(x), (140 - DECK_Y) * u, 78, art.TEAL));
    const hull = scene.add.image(0, -DECK_Y * u, 'universo-lanzadera').setOrigin(0.5, 0);
    hull.setScale((UNITS * u) / hull.width);
    const n = plan.clues.length;
    const w = n * WINDOW.step + 8;
    const win = scene.add.graphics();
    const mid = (w / 2) * u;
    win.fillStyle(art.METAL_DARK).fillRect(mid - 5, WINDOW.h * u, 10, (RAISED - WINDOW.h + 16) * u);
    win.fillStyle(art.NIGHT).fillRoundedRect(0, RAISED * u, w * u, WINDOW.h * u, 14 * u);
    win.fillStyle(art.METAL).fillRoundedRect(-5, -5, w * u + 10, WINDOW.h * u + 10, 16 * u).fillStyle(art.NIGHT).fillRoundedRect(0, 0, w * u, WINDOW.h * u, 14 * u);
    const glass = bakePiece(scene, win, { x: -5, y: -5, width: w * u + 10, height: (RAISED + WINDOW.h) * u + 5 }).setPosition(this.ux(WINDOW.x), (WINDOW.y - RAISED - DECK_Y) * u);
    const cx = (k: number): number => this.ux(WINDOW.x + 4 + (k + 0.5) * WINDOW.step);
    const cy = (WINDOW.y - RAISED + WINDOW.h / 2 - DECK_Y) * u;
    const side = CLUE * u;
    const frame = (k: number, color: number): Phaser.GameObjects.Image => {
      const f = scene.add.graphics();
      f.lineStyle(6, color).strokeRoundedRect(-side / 2, -side / 2, side, side, 12);
      return bakePiece(scene, f, { x: -side / 2 - 4, y: -side / 2 - 4, width: side + 8, height: side + 8 }).setPosition(cx(k), cy).setVisible(false);
    };
    this.clues = plan.clues.map((c, k) => art.clue(scene, c, side).setPosition(cx(k), cy));
    this.marks = plan.clues.map((_, k) => ({ good: frame(k, art.GOOD), bad: frame(k, art.BAD) }));
    vehicle.add([...this.floats, hull, glass, ...this.clues, ...this.marks.flatMap((m) => [m.good, m.bad])]);
  }

  /** De las unidades del dibujo a px desde el centro de la cubierta. */
  private ux(x: number): number {
    return (x - LEFT - UNITS / 2) * this.unit;
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    const halo = art.glow(this.scene, 0, art.FACE_Y, 130, art.TEAL).setAlpha(0);
    this.blockGlow[i] = halo;
    this.faces[i] = this.trial.hold(i, [art.alien(this.scene, this.plan.options[i]!, 66).setPosition(0, art.FACE_Y + 2)]);
    return [halo, art.drawBlock(this.scene), this.faces[i]!];
  }

  private quiet(): void {
    this.trial.begin();
    this.scene.tweens.killTweensOf([...this.clues, ...this.blockGlow, ...this.faces]);
    for (const m of this.marks) for (const f of [m.good, m.bad]) f.setVisible(false);
    for (const c of this.clues) c.setScale((CLUE * this.unit) / c.width);
    for (const h of this.blockGlow) h.setAlpha(0);
    for (const f of this.faces) f.setAlpha(1).setX(0);
  }

  /** El alienígena `i` de camino a la ventanilla, para comparar. */
  private landing(i: number): Landing {
    const { vehicle, ground } = this.at;
    const image = art.alien(this.scene, this.plan.options[i]!, 92).setDepth(DEPTH + 3);
    return { image, x: vehicle.x + this.ux(WINDOW.x + 4 + (this.plan.clues.length * WINDOW.step) / 2), y: ground - 152 * this.unit };
  }

  /** Mira una por una las pistas; las que no cumple se ponen en rojo. Devuelve cuándo acaba. */
  private judge(i: number, start: number): number {
    const a = this.plan.options[i]!;
    this.plan.clues.forEach((c, k) =>
      this.trial.later(start + k * CLUE_MS, () => {
        const ok = meets(a, c);
        this.marks[k]![ok ? 'good' : 'bad'].setVisible(true);
        audio.sfx(ok ? 'universo-pista' : 'universo-apaga', { index: k });
      }),
    );
    return start + this.plan.clues.length * CLUE_MS;
  }

  /** Primer fallo: se acerca a la ventanilla, la pista que no cumple se pone roja y vuelve. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    const landing = this.landing(i);
    const flown = this.trial.send(i, [landing], FLY_MS);
    this.trial.later(flown, () => this.trial.settle([landing]));
    const judged = this.judge(i, flown + 60);
    this.trial.later(judged, () => this.scene.tweens.add({ targets: landing.image, angle: { from: -7, to: 7 }, duration: 120, yoyo: true, repeat: 1, onComplete: () => landing.image.setAngle(0) }));
    this.trial.later(judged + LOOK_MS * 0.6, () => this.trial.goHome(FLY_MS));
    return judged + LOOK_MS * 0.6 + FLY_MS;
  }

  /** Segundo fallo y demostración: las pistas saltan una a una y quien no las cumple se aparta: quedan dos. */
  hint2(): number {
    this.quiet();
    const { scene, plan } = this;
    this.clues.forEach((c, k) =>
      this.trial.later(k * CLUE_MS, () => {
        audio.sfx('universo-pista', { index: k });
        scene.tweens.add({ targets: c, scale: c.scale * 1.18, duration: 180, yoyo: true });
      }),
    );
    const at = plan.clues.length * CLUE_MS + 120;
    const out = plan.options.findIndex((_, i) => i !== plan.correct);
    this.trial.later(at, () => {
      audio.sfx('universo-apaga');
      scene.tweens.add({ targets: this.faces[out], alpha: 0.25, x: 6, duration: 260 });
      plan.options.forEach((_, i) => i !== out && scene.tweens.add({ targets: this.blockGlow[i], alpha: 0.9, duration: 260, yoyo: true, repeat: 1 }));
    });
    return at + 700;
  }

  /** Acierto: las pistas se ponen verdes, el alienígena salta a la cabina y saluda. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    this.quiet();
    const { scene, at, plan } = this;
    const landing = this.landing(i);
    const flown = this.trial.send(i, [landing], FLY_MS);
    this.trial.keep();
    const later = (ms: number, run: () => void): void => void scene.time.delayedCall(ms, run);
    later(flown, () => this.trial.settle([landing]));
    plan.clues.forEach((_, k) =>
      later(flown + 60 + k * 240, () => {
        this.marks[k]!.good.setVisible(true);
        audio.sfx('universo-pista', { index: k });
      }),
    );
    const jump = flown + 120 + plan.clues.length * 240;
    later(jump, () => {
      const u = this.unit;
      // Ya es de la lanzadera: viaja con ella.
      const pilot = landing.image as Phaser.GameObjects.Container;
      pilot.setPosition(pilot.x - at.vehicle.x, pilot.y - at.ground);
      at.vehicle.add(pilot);
      this.pilot = pilot;
      const size = (50 * u) / 92;
      const x = this.ux(CABIN.x);
      scene.tweens.add({ targets: pilot, x, scale: size, duration: 420, ease: 'Sine.easeInOut' });
      scene.tweens.chain({ targets: pilot, tweens: [{ y: pilot.y - 46, duration: 190, ease: 'Sine.easeOut' }, { y: (CABIN.y - DECK_Y) * u, duration: 230, ease: 'Sine.easeIn' }] });
    });
    later(jump + 440, () => {
      audio.sfx('universo-saludo');
      scene.tweens.add({ targets: this.pilot, angle: { from: -12, to: 12 }, duration: 130, yoyo: true, repeat: 1, onComplete: () => this.pilot?.setAngle(0) });
      scene.tweens.add({ targets: this.floats, alpha: 0.4, duration: 130, yoyo: true, repeat: 2 });
    });
    return jump + 900;
  }

  onRide(progress: number): void {
    const t = progress * 18;
    for (const f of this.floats) f.setAlpha(0.75 + 0.25 * Math.sin(t * 3));
    if (Math.floor(t / 4) !== this.hums) {
      this.hums = Math.floor(t / 4);
      audio.sfx('universo-motor');
    }
  }

  onArrive(): void {
    audio.sfx('universo-saludo');
    if (this.pilot) this.scene.tweens.add({ targets: this.pilot, y: this.pilot.y - 8, duration: 130, yoyo: true, repeat: 1 });
  }
}

export const shuttleMechanic: ChallengeMechanic = transporte<ShuttleChallenge>({
  size: SHUTTLE,
  speed: 260,
  planner: (band, rng, grade) => {
    const next = shuttles(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new ShuttleLook(stage, plan),
});
