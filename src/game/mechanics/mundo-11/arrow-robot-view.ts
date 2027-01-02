/**
 * Reto «El robot de las flechas» (`docs/MUNDO-11.md`, reto A): una pantalla con un robot en su cuadrícula. La flecha
 * elegida vuela al hueco de la tira y el robot la obedece: así se ve adónde lleva, también cuando no era.
 */

import type Phaser from 'phaser';
import { arrowRobots, programWith, runProgram, stepFrom, type ArrowRobotChallenge } from '../../../learning/challenges/arrow-robot';
import type { Dir, GridCell } from '../../../learning/quiz/types';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { pared, type WallStage } from '../../challenges/pieces/pared';
import type { PieceLook } from '../../challenges/pieces/piece-view';
import { bakeShared } from '../../ui/bake';
import * as art from './art';
import { BlockTrial, type Landing } from './block-trial';
import { ARROW_ROBOT } from './sizes';
import { StationDoor } from './station-door';

const CELL = 42;
const SLOT = 40;
const SLOT_STEP = 46;
/** Flechas del letrero sobre el bloque y su altura. */
const TAG = 27;
const TAG_Y = -72;
const FLY_MS = 480;
const STEP_MS = 330;
const SHRUG_MS = 620;
const BACK_MS = 420;
const LOOK_MS = 300;

class RobotLook implements PieceLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly door: StationDoor;
  private readonly grid: art.Grid;
  /** Huecos de la tira, con su flecha si ya la tienen. */
  private readonly slots: { x: number; y: number }[];
  private readonly dots: Phaser.GameObjects.Image[];
  private readonly holes: Phaser.GameObjects.Image[] = [];
  private readonly home: { x: number; y: number };
  private readonly batterySize: number;

  constructor(private readonly at: WallStage, private readonly plan: ArrowRobotChallenge) {
    const { scene } = at;
    this.scene = scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(scene, (i) => at.block(i));
    this.door = new StationDoor(at);
    const { cx, cy } = this.door;
    const { board } = plan;
    const n = plan.strip.length || plan.options[0]!.length;
    this.grid = art.grid(scene, board, CELL, cx, cy - 30);
    for (const p of this.grid.parts) p.setDepth(DEPTH + 2);
    this.slots = Array.from({ length: n }, (_, i) => ({ x: cx + (i - (n - 1) / 2) * SLOT_STEP, y: cy + 70 }));
    this.slots.forEach((s, i) => {
      const d = plan.strip[i];
      if (d) art.arrow(scene, d, 32, art.TEAL).setPosition(s.x, s.y).setDepth(DEPTH + 2);
      else this.holes.push(art.slot(scene, SLOT).setPosition(s.x, s.y).setDepth(DEPTH + 2));
    });
    // El camino bueno, para la segunda ayuda.
    const path = runProgram(board, programWith(plan, plan.options[plan.correct]!)).cells;
    this.dots = path.slice(0, -1).flatMap((c, i) => {
      const [a, b] = [this.grid.at(c.row, c.col), this.grid.at(path[i + 1]!.row, path[i + 1]!.col)];
      return [0.34, 0.66, 1].map((t) => art.star(scene, 5, art.TEAL).setPosition(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t).setDepth(DEPTH + 2).setAlpha(0));
    });
    this.home = { x: this.grid.robot.x, y: this.grid.robot.y };
    this.grid.robot.setDepth(DEPTH + 3);
    this.batterySize = this.grid.battery!.scaleX;
    // El letrero del último bloque asoma por delante de la pared.
    if (n > 1 && plan.options[0]!.length > 1) scene.time.delayedCall(0, () => plan.options.forEach((_, i) => at.block(i).setDepth(DEPTH + 2)));
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    const dirs = this.plan.options[i]!;
    const n = dirs.length;
    if (n === 1) return [art.drawBlock(this.scene), this.trial.hold(i, [art.arrow(this.scene, dirs[0]!, 46).setPosition(0, art.FACE_Y)])];
    // Varias flechas no caben en la cara: van en un letrero sobre el bloque, y en la cara, el robot que las obedece.
    const w = n * (TAG + 2) + 14;
    const tag = bakeShared(this.scene, `universo-letrero-${n}`, { x: -w / 2, y: -25, width: w, height: 52 }, (g) => {
      g.fillStyle(art.METAL_DARK).fillRoundedRect(-w / 2, -21, w, 46, 12).fillStyle(art.PANEL).fillRoundedRect(-w / 2, -25, w, 46, 12);
      g.fillStyle(art.NIGHT).fillRoundedRect(-w / 2 + 4, -21, w - 8, 38, 9);
    }).setPosition(0, TAG_Y);
    const robot = this.scene.add.image(0, art.FACE_Y, 'universo-robot');
    robot.setScale(46 / robot.height);
    const faces = dirs.map((d, k) => art.arrow(this.scene, d, TAG, art.TEAL).setPosition((k - (n - 1) / 2) * (TAG + 2), TAG_Y - 2));
    return [tag, art.drawBlock(this.scene), robot, this.trial.hold(i, faces)];
  }

  private quiet(): void {
    this.trial.begin();
    const { robot, battery } = this.grid;
    this.scene.tweens.killTweensOf([robot, battery, ...this.dots]);
    robot.setPosition(this.home.x, this.home.y).setAngle(0);
    battery!.setScale(this.batterySize).setAlpha(1);
    for (const d of this.dots) d.setAlpha(0);
  }

  private landings(i: number): Landing[] {
    const gaps = this.slots.filter((_, k) => !this.plan.strip[k]);
    return this.plan.options[i]!.map((d, k) => ({ image: art.arrow(this.scene, d, 32, art.STAR).setDepth(DEPTH + 4), ...gaps[k]! }));
  }

  /** El robot anda por `cells` a partir de `start` ms; devuelve cuándo acaba. */
  private walk(cells: readonly GridCell[], start: number, later: (ms: number, run: () => void) => void): number {
    cells.slice(1).forEach((c, k) =>
      later(start + k * STEP_MS, () => {
        audio.sfx('universo-paso', { index: k });
        this.scene.tweens.add({ targets: this.grid.robot, ...this.grid.at(c.row, c.col), duration: STEP_MS * 0.8, ease: 'Sine.easeInOut' });
      }),
    );
    return start + (cells.length - 1) * STEP_MS;
  }

  /** Primer fallo: el robot va adonde dicen esas flechas, se para, se encoge de hombros y vuelve. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    const { scene, plan } = this;
    const later = (ms: number, run: () => void): void => this.trial.later(ms, run);
    const landings = this.landings(i);
    const flown = this.trial.send(i, landings, FLY_MS, landings.length > 1 ? 180 : 0);
    later(flown, () => this.trial.settle(landings));
    const program: Dir[] = programWith(plan, plan.options[i]!);
    const run = runProgram(plan.board, program);
    let end = this.walk(run.cells, flown + 80, later);
    if (run.end === 'edge') {
      // Choca con el borde de la pantalla: un empujón hacia fuera.
      const last = run.cells.at(-1)!;
      const out = stepFrom(last, program[run.cells.length - 1]!);
      const [a, b] = [this.grid.at(last.row, last.col), this.grid.at(out.row, out.col)];
      later(end, () => scene.tweens.add({ targets: this.grid.robot, x: a.x + (b.x - a.x) * 0.24, y: a.y + (b.y - a.y) * 0.24, duration: 110, yoyo: true }));
      end += 240;
    }
    later(end, () => {
      audio.sfx('bump');
      scene.tweens.add({ targets: this.grid.robot, angle: { from: -9, to: 9 }, duration: 110, yoyo: true, repeat: 2, onComplete: () => this.grid.robot.setAngle(0) });
    });
    later(end + SHRUG_MS, () => {
      scene.tweens.add({ targets: this.grid.robot, ...this.home, duration: BACK_MS, ease: 'Sine.easeInOut' });
      this.trial.goHome(BACK_MS);
    });
    return end + SHRUG_MS + BACK_MS;
  }

  /** Segundo fallo y demostración: la batería parpadea y el camino se enciende, casilla a casilla. */
  hint2(): number {
    this.quiet();
    const { scene } = this;
    audio.sfx('universo-bateria');
    scene.tweens.add({ targets: this.grid.battery, scale: this.batterySize * 1.25, duration: 220, yoyo: true, repeat: 2, ease: 'Sine.easeInOut' });
    this.dots.forEach((d, k) => scene.tweens.add({ targets: d, alpha: 1, delay: 700 + k * 110, duration: 140, onStart: () => k % 3 === 2 && audio.sfx('universo-paso', { index: k / 3 }) }));
    const end = 700 + this.dots.length * 110;
    this.trial.later(end + 2600, () => scene.tweens.add({ targets: this.dots, alpha: 0, duration: 300 }));
    return end + LOOK_MS;
  }

  /** Acierto: el robot llega a la batería, la coge y la compuerta se abre. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    this.quiet();
    const { scene, plan } = this;
    const landings = this.landings(i);
    const flown = this.trial.send(i, landings, FLY_MS, landings.length > 1 ? 180 : 0);
    this.trial.keep();
    const later = (ms: number, run: () => void): void => void scene.time.delayedCall(ms, run);
    later(flown, () => {
      this.trial.settle(landings);
      for (const h of this.holes) h.setVisible(false);
    });
    const there = this.walk(runProgram(plan.board, programWith(plan, plan.options[i]!)).cells, flown + 60, later);
    later(there, () => {
      const { robot, battery } = this.grid;
      audio.sfx('universo-bateria');
      art.burst(scene, robot.x, robot.y, DEPTH + 4, art.STAR);
      scene.tweens.add({ targets: battery, y: robot.y - CELL * 0.72, scale: this.batterySize * 0.8, duration: 200 });
      scene.tweens.add({ targets: robot, y: robot.y - 7, duration: 130, yoyo: true, repeat: 2 });
      this.door.open();
    });
    return there + 620;
  }
}

export const arrowRobotMechanic: ChallengeMechanic = pared<ArrowRobotChallenge>({
  size: ARROW_ROBOT,
  planner: (band, rng, grade) => {
    const next = arrowRobots(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new RobotLook(stage, plan),
});
