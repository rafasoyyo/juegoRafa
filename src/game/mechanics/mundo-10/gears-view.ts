/**
 * Reto «Los engranajes» (`docs/MUNDO-10.md`, reto A): una fila de ruedas mueve la puerta del taller. Falta una o, desde
 * los 7 años, hay que decir hacia dónde gira la última. Al acertar giran todas, cada una al revés que su vecina.
 */

import type Phaser from 'phaser';
import { gearRows, spinOf, type GearsChallenge, type Spin } from '../../../learning/challenges/gears';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { pared, type WallStage } from '../../challenges/pieces/pared';
import type { PieceLook } from '../../challenges/pieces/piece-view';
import { bakePiece, bakeShared } from '../../ui/bake';
import * as art from './art';
import { BlockTrial, type Movable } from './block-trial';
import { FRONT_END, FRONT_LEFT, GEARS } from './sizes';

/** Tamaño de diente en la fachada y en los bloques: la más grande llena la cara. */
const MODULE = 4.7;
const BLOCK_MODULE = 3;
/** Cuadro de la fila: altura de su centro sobre el suelo y alto. */
const ROW_UP = 372;
const ROW_H = 150;
/** Alto del portón que se ve. */
const DOOR_H = 284;

const FLY_MS = 560;
const LOOK_MS = 900;
const TURN_MS = 620;
const SPIN_MS = 1300;
const RISE_MS = 900;

class GearsLook implements PieceLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly leaf: Phaser.GameObjects.Container;
  private readonly row: readonly number[];
  private readonly spots: { x: number; angle: number }[];
  /** Ruedas de la fila; en el hueco, nada. */
  private readonly wheels: (Phaser.GameObjects.Image | undefined)[];
  private readonly cy: number;
  /** Casilla que falta, o la última si se pregunta el giro. */
  private readonly ask: number;
  private readonly arrows: Phaser.GameObjects.Image[];
  private readonly mark: Phaser.GameObjects.Image;
  private readonly first: Spin;
  private readonly turn = { deg: 0 };

  constructor(private readonly at: WallStage, private readonly plan: GearsChallenge) {
    const { scene } = at;
    this.scene = scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(scene, (i) => at.block(i));
    this.row = plan.ask === 'hueco' ? [plan.sides[0], plan.hole, plan.sides[1]] : plan.row;
    this.first = plan.ask === 'giro' ? plan.first : 1;
    this.ask = plan.ask === 'hueco' ? 1 : this.row.length - 1;
    this.cy = at.ground - ROW_UP;
    const cx = at.x + (FRONT_END - FRONT_LEFT) / 2;
    this.spots = art.gearRow(this.row, MODULE).map((s) => ({ x: cx + s.x, angle: s.angle }));
    this.leaf = this.drawDoor();
    this.drawFront();
    this.wheels = this.row.map((t, i) => (plan.ask === 'hueco' && i === 1 ? undefined : this.wheel(t, i)));
    const radius = (i: number): number => art.gearRadius(this.row[i]!, MODULE);
    this.arrows = this.row.map((_, i) => art.spinArrow(scene, radius(i) + 13, spinOf(this.first, i), i === 0 ? art.SIGNAL : art.LIGHT).setPosition(this.spots[i]!.x, this.cy).setDepth(DEPTH + 4).setAlpha(0));
    // La flecha de la primera se ve siempre: por ahí empieza el movimiento.
    if (plan.ask === 'giro') this.arrows[0]!.setAlpha(1);
    this.mark = this.drawMark(radius(this.ask)).setPosition(this.spots[this.ask]!.x, this.cy).setDepth(DEPTH + 2);
  }

  private wheel(teeth: number, i: number): Phaser.GameObjects.Image {
    const color = i === this.ask && this.plan.ask === 'hueco' ? art.IRON_LIGHT : art.ROW_COLORS[i % art.ROW_COLORS.length]!;
    return art.gear(this.scene, teeth, MODULE, color).setPosition(this.spots[i]!.x, this.cy).setAngle(this.spots[i]!.angle).setDepth(DEPTH + 3);
  }

  /** El hueco, con su borde a trazos; o un aro punteado alrededor de la última. */
  private drawMark(r: number): Phaser.GameObjects.Image {
    const hole = this.plan.ask === 'hueco';
    const ring = hole ? r : r + 11;
    return bakeShared(this.scene, `inventos-marca-${Math.round(ring)}-${hole}`, { x: -ring - 5, y: -ring - 5, width: ring * 2 + 10, height: ring * 2 + 10 }, (g) => {
      if (hole) g.fillStyle(0xffffff, 0.16).fillCircle(0, 0, ring).fillStyle(0xffffff).fillCircle(0, 0, 5);
      g.lineStyle(4, 0xffffff, 0.95);
      for (let k = 0; k < 12; k++) g.beginPath().arc(0, 0, ring, (k / 12) * Math.PI * 2, ((k + 0.55) / 12) * Math.PI * 2).strokePath();
    });
  }

  private drawFront(): void {
    const { scene, at } = this;
    const left = at.x - FRONT_LEFT;
    const w = FRONT_LEFT + FRONT_END;
    const doorTop = at.ground - DOOR_H;
    const back = scene.add.graphics().setDepth(DEPTH - 2);
    art.paintBricks(back, left, doorTop, w, DOOR_H);
    // Al subir el portón se ve la luz del otro lado: el paso está libre.
    back.fillStyle(0xf7d9a0).fillRect(at.x, doorTop, at.width, DOOR_H);
    for (const px of [at.x - 14, at.x + at.width]) back.fillStyle(art.IRON).fillRect(px, doorTop, 14, DOOR_H);
    // Ventana con luz a la derecha de la puerta.
    back.fillStyle(art.IRON_DARK).fillRoundedRect(at.x + at.width + 34, at.ground - 190, 60, 88, { tl: 30, tr: 30, bl: 4, br: 4 });
    back.fillStyle(0xffd583).fillRoundedRect(at.x + at.width + 40, at.ground - 184, 48, 76, { tl: 24, tr: 24, bl: 2, br: 2 });
    bakePiece(scene, back, { x: left, y: doorTop, width: w, height: DOOR_H });

    const front = scene.add.graphics().setDepth(DEPTH + 1);
    art.paintBricks(front, left, 84, w, doorTop - 84);
    // Tejado de dientes de sierra y cornisa.
    front.fillStyle(art.IRON);
    for (let k = 0; k < 3; k++) front.fillTriangle(left + (k * w) / 3, 76, left + ((k + 1) * w) / 3, 76, left + ((k + 1) * w) / 3, 18);
    front.fillStyle(art.COPPER).fillRect(left - 8, 72, w + 16, 14);
    front.fillStyle(art.IRON).fillRect(at.x - 24, doorTop - 12, at.width + 48, 14);
    // El cuadro de la máquina.
    const panel = { x: left + 12, y: this.cy - ROW_H / 2, w: w - 24 };
    front.fillStyle(art.COPPER).fillRoundedRect(panel.x - 6, panel.y - 6, panel.w + 12, ROW_H + 12, 18);
    front.fillStyle(art.IRON_DARK).fillRoundedRect(panel.x, panel.y, panel.w, ROW_H, 14);
    front.fillStyle(art.BRASS);
    for (const px of [panel.x + 2, panel.x + panel.w - 2]) for (const py of [panel.y + 20, panel.y + ROW_H - 20]) front.fillCircle(px, py, 4);
    bakePiece(scene, front, { x: left - 8, y: 0, width: w + 16, height: doorTop + 4 });
  }

  /** Portón de lamas con su barra de latón. */
  private drawDoor(): Phaser.GameObjects.Container {
    const { scene, at } = this;
    const top = at.ground - DOOR_H;
    const g = scene.add.graphics();
    g.fillStyle(art.IRON_DARK).fillRect(at.x, top, at.width, DOOR_H);
    for (let y = top + 6, k = 0; y < at.ground - 30; y += 26, k++) g.fillStyle(art.IRON_LIGHT).fillRect(at.x + 8, y, at.width - 16, 19).fillStyle(art.IRON).fillRect(at.x + 8, y + 14, at.width - 16, 5);
    g.fillStyle(art.BRASS).fillRect(at.x + 4, at.ground - 26, at.width - 8, 22);
    g.fillStyle(art.NIGHT);
    for (let x = at.x + 10; x < at.x + at.width - 22; x += 34) g.fillPoints([{ x, y: at.ground - 4 }, { x: x + 14, y: at.ground - 26 }, { x: x + 28, y: at.ground - 26 }, { x: x + 14, y: at.ground - 4 }] as Phaser.Math.Vector2[], true);
    const leaf = scene.add.container(0, 0).setDepth(DEPTH - 1);
    leaf.add(bakePiece(scene, g, { x: at.x, y: top, width: at.width, height: DOOR_H }));
    return leaf;
  }

  /** Lo que lleva el bloque `i`, para volar: su rueda o su flecha. */
  private draw(i: number, block: boolean): Phaser.GameObjects.Image {
    const { plan, scene } = this;
    if (plan.ask === 'hueco') return art.gear(scene, plan.options[i]!, block ? BLOCK_MODULE : MODULE, art.IRON_LIGHT);
    return block ? art.spinArrow(scene, 21, plan.options[i]!, art.SIGNAL, 8) : art.spinArrow(scene, art.gearRadius(this.row[this.ask]!, MODULE) + 13, plan.options[i]!);
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    const face = this.draw(i, true).setY(art.FACE_Y + (this.plan.ask === 'giro' ? 4 : 0));
    return [art.drawBlock(this.scene), this.trial.hold(i, [face])];
  }

  /** Gira la fila `deg` grados de la primera rueda; las pequeñas dan más vuelta. */
  private pose(deg: number, upTo = this.row.length, extra?: Movable): void {
    this.row.forEach((t, i) => {
      const w = i === this.ask && extra ? extra : this.wheels[i];
      if (w && i < upTo) w.setAngle(this.spots[i]!.angle + (spinOf(this.first, i) * deg * this.row[0]!) / t);
    });
  }

  private spin(to: number, ms: number, { back = false, upTo = this.row.length, extra = undefined as Movable | undefined, ease = 'Sine.easeInOut' } = {}): void {
    this.turn.deg = 0;
    this.scene.tweens.add({ targets: this.turn, deg: to, duration: ms, ease, yoyo: back, onUpdate: () => this.pose(this.turn.deg, upTo, extra) });
  }

  private quiet(): void {
    this.trial.begin();
    this.scene.tweens.killTweensOf([this.turn, this.mark, ...this.arrows]);
    this.pose(0);
    this.arrows.forEach((a, i) => a.setAlpha(i === 0 && this.plan.ask === 'giro' ? 1 : 0));
    this.mark.setAlpha(1).setScale(1);
  }

  private land(i: number): { image: Phaser.GameObjects.Image; x: number; y: number } {
    const image = this.draw(i, false).setDepth(DEPTH + 5);
    if (this.plan.ask === 'hueco') image.setAngle(this.spots[this.ask]!.angle);
    return { image, x: this.spots[this.ask]!.x, y: this.cy };
  }

  /** Primer fallo: con la pequeña, la primera gira sola; con la grande, o con la flecha al revés, la fila se atasca. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    const { plan } = this;
    const landing = this.land(i);
    const landed = this.trial.send(i, [landing], FLY_MS);
    const loose = plan.ask === 'hueco' && plan.options[i]! < plan.hole;
    this.trial.later(landed, () => {
      this.trial.settle([landing]);
      audio.sfx(loose ? 'inventos-engranaje' : 'bump');
      if (loose) this.spin(70, LOOK_MS / 2, { back: true, upTo: 1 });
      else {
        this.spin(7, 90, { back: true });
        this.scene.tweens.add({ targets: landing.image, angle: landing.image.angle + 9, duration: 90, yoyo: true, repeat: 3 });
      }
    });
    this.trial.later(landed + LOOK_MS, () => this.trial.goHome(FLY_MS));
    return landed + LOOK_MS + FLY_MS;
  }

  /** Segundo fallo y demostración: cada rueda gira de una en una y enseña su sentido con una flecha. */
  hint2(): number {
    this.quiet();
    const { scene, plan } = this;
    this.row.forEach((t, i) => {
      this.trial.later(i * TURN_MS, () => {
        audio.sfx('inventos-engranaje', { index: i });
        scene.tweens.add({ targets: this.arrows[i], alpha: 1, duration: 160 });
        const w = this.wheels[i];
        if (w) scene.tweens.add({ targets: w, angle: this.spots[i]!.angle + (spinOf(this.first, i) * 45 * this.row[0]!) / t, duration: TURN_MS * 0.9, ease: 'Sine.easeInOut' });
        else {
          // En el hueco aparece la silueta de la que cabe.
          const ghost = art.gear(scene, t, MODULE, art.IRON_LIGHT).setPosition(this.spots[i]!.x, this.cy).setAngle(this.spots[i]!.angle).setDepth(DEPTH + 3).setAlpha(0);
          scene.tweens.add({ targets: ghost, alpha: 0.7, angle: ghost.angle - 40, duration: TURN_MS * 0.9, yoyo: true, hold: 500, onComplete: () => ghost.destroy() });
          scene.tweens.add({ targets: this.mark, scale: 1.12, duration: TURN_MS / 3, yoyo: true, repeat: 1 });
        }
      });
    });
    const end = this.row.length * TURN_MS;
    this.trial.later(end + 1100, () => this.quiet());
    return end + (plan.ask === 'giro' ? 700 : 400);
  }

  /** Acierto: la rueda encaja, la fila gira entera y el portón sube. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    const { scene, plan } = this;
    this.quiet();
    const landing = this.land(i);
    const landed = this.trial.send(i, [landing], FLY_MS);
    this.trial.keep();
    scene.time.delayedCall(landed, () => {
      this.trial.settle([landing]);
      this.mark.setVisible(false);
      audio.sfx('inventos-encaja');
      this.spin(300, SPIN_MS + RISE_MS, { extra: plan.ask === 'hueco' ? landing.image : undefined, ease: 'Sine.easeInOut' });
      for (let k = 0; k < 5; k++) scene.time.delayedCall(k * 260, () => audio.sfx('inventos-engranaje', { index: k }));
    });
    const rise = landed + SPIN_MS * 0.55;
    scene.time.delayedCall(rise, () => {
      audio.sfx('gate');
      scene.tweens.add({ targets: this.leaf, y: -DOOR_H - 10, duration: RISE_MS, ease: 'Sine.easeInOut', onComplete: () => this.leaf.setVisible(false) });
    });
    return rise + RISE_MS * 0.75;
  }
}

export const gearsMechanic: ChallengeMechanic = pared<GearsChallenge>({
  size: GEARS,
  planner: (band, rng, grade) => {
    const next = gearRows(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new GearsLook(stage, plan),
});
