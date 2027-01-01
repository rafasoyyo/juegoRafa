/**
 * Reto «La legión en filas» (`docs/MUNDO-6.md`, reto A): una legión en gradas, en filas iguales, y a la última
 * le faltan soldados. El bloque que la completa abre la puerta de la muralla. Desde los 7 años las filas están
 * enteras y los bloques dicen cuántos soldados hay en total.
 */

import type Phaser from 'phaser';
import { legionRows, type LegionRowsChallenge } from '../../../learning/challenges/legion-rows';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { pared, type WallStage } from '../../challenges/pieces/pared';
import type { PieceLook } from '../../challenges/pieces/piece-view';
import { FONT } from '../../config';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { BlockTrial, type Landing } from './block-trial';
import { FRONT_END, FRONT_LEFT, LEGION_ROWS } from './legion-rows';

/** Gradas: borde izquierdo respecto a la muestra, línea del suelo de la última y alto de cada una. */
const STAND_LEFT = -196;
const STAND_W = 236;
const STAND_BOTTOM = 516;
const ROW_H = 84;
/** Primer soldado de cada fila, separación y alto. */
const FIRST_DX = 52;
const STEP = 36;
const SOLDIER_H = 76;
const ASPECT = 120 / 260;

const FLY_MS = 560;
const LOOK_MS = 900;
const DRUM_MS = 240;
const ROW_PAUSE_MS = 260;
const RISE_MS = 900;

const PLAQUE = 104;

class LegionLook implements PieceLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly soldiers: Phaser.GameObjects.Image[][];
  private readonly leaf: Phaser.GameObjects.Container;
  private readonly trial: BlockTrial;

  constructor(private readonly at: WallStage, private readonly plan: LegionRowsChallenge) {
    this.scene = at.scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(at.scene, (i) => at.block(i));
    this.drawWall();
    this.drawStand();
    this.soldiers = plan.rows.map((n, r) => Array.from({ length: n }, (_, k) => this.soldier(SOLDIER_H).setPosition(this.slotX(k), this.rowY(r)).setDepth(DEPTH - 1)));
    this.leaf = this.drawLeaf();
  }

  private soldier(h: number): Phaser.GameObjects.Image {
    return this.scene.add.image(0, 0, 'roma-soldado').setDisplaySize(h * ASPECT, h);
  }

  /** Centro del soldado `k` de una fila. */
  private slotX(k: number): number {
    return this.at.sampleX + STAND_LEFT + FIRST_DX + k * STEP;
  }

  /** Centro de los soldados de la fila `r`; la última es la de abajo. */
  private rowY(r: number): number {
    return STAND_BOTTOM - (this.plan.rows.length - 1 - r) * ROW_H - SOLDIER_H / 2;
  }

  private get middle(): number {
    return this.at.x + this.at.width / 2;
  }

  private get top(): number {
    return this.at.ground - this.at.height;
  }

  private drawStand(): void {
    const { scene, at, plan } = this;
    const left = at.sampleX + STAND_LEFT;
    const n = plan.rows.length;
    const top = STAND_BOTTOM - n * ROW_H;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    // Un telón claro por detrás: los soldados se distinguen del paisaje.
    g.fillStyle(art.STONE_SHADE).fillRoundedRect(left, top - 6, STAND_W, at.ground - top + 6, 14);
    g.fillStyle(art.CREAM).fillRoundedRect(left + 5, top, STAND_W - 10, STAND_BOTTOM - top, 10);
    for (let r = 0; r < n; r++) {
      const y = STAND_BOTTOM - (n - 1 - r) * ROW_H;
      // Cada grada lleva el color del tamaño de sus filas y el estandarte de su fila.
      g.fillStyle(art.STONE_SHADE).fillRect(left + 5, y - 3, STAND_W - 10, 9);
      g.fillStyle(art.frameColor(plan.size)).fillRect(left + 5, y - 3, STAND_W - 10, 5);
      g.fillStyle(art.WOOD_DARK).fillRect(left + 18, y - 70, 4, 68);
      g.fillStyle(art.TERRACOTTA).fillRect(left + 10, y - 66, 20, 26).fillTriangle(left + 10, y - 40, left + 30, y - 40, left + 20, y - 32);
      g.fillStyle(art.GOLD).fillCircle(left + 20, y - 72, 5).fillCircle(left + 20, y - 54, 4);
    }
    art.paintWall(g, left + 5, STAND_BOTTOM + 6, STAND_W - 10, at.ground - STAND_BOTTOM - 6);
    bakePiece(scene, g, { x: left, y: top - 6, width: STAND_W, height: at.ground - top + 6 });
  }

  private drawWall(): void {
    const { scene, at, top } = this;
    const left = at.x - FRONT_LEFT;
    const w = FRONT_LEFT + FRONT_END;
    const back = scene.add.graphics().setDepth(DEPTH - 2);
    art.paintWall(back, left, 60, w, at.ground - 60);
    back.fillStyle(art.STONE_SHADE).fillRect(left, 60, 14, at.ground - 60);
    // Al subir la reja se ve la calle del otro lado: el paso está libre.
    back.fillStyle(0xfff0cc).fillRect(at.x, top, at.width, at.height);
    bakePiece(scene, back, { x: left, y: 0, width: w, height: at.ground });

    // La muralla por delante de la hoja, que sube por detrás.
    const front = scene.add.graphics().setDepth(DEPTH + 1);
    for (let x = left - 8, k = 0; k < 5; x += 64, k++) front.fillStyle(art.STONE).fillRect(x, 20, 40, 44).fillStyle(art.STONE_LIGHT).fillRect(x, 20, 40, 7);
    front.fillStyle(art.STONE_LIGHT).fillRect(left - 10, 58, w + 20, 14);
    art.paintWall(front, left, 72, w, top - 72);
    front.fillStyle(art.STONE_SHADE).fillRect(left, 72, 14, top - 72);
    front.fillStyle(art.TERRACOTTA).fillRect(left, top - 34, w, 12);
    front.fillStyle(art.STONE_LIGHT).fillRect(at.x - 16, top - 22, at.width + 32, 24);
    front.fillStyle(art.STONE_LINE);
    for (let x = at.x + 18; x < at.x + at.width; x += 34) front.fillRect(x, top - 22, 3, 24);
    front.fillStyle(art.STONE_LIGHT).fillRect(at.x - 16, top, 16, at.height).fillRect(at.x + at.width, top, 16, at.height);
    bakePiece(scene, front, { x: left - 10, y: 0, width: w + 20, height: at.ground });
  }

  /** La puerta de madera, con un escudo en medio; en el total, el escudo espera la cifra. */
  private drawLeaf(): Phaser.GameObjects.Container {
    const { scene, at, top, middle } = this;
    const g = scene.add.graphics();
    g.fillStyle(art.WOOD).fillRect(at.x, top, at.width, at.height);
    g.fillStyle(art.WOOD_DARK);
    for (let x = at.x + 28; x < at.x + at.width; x += 28) g.fillRect(x, top, 4, at.height);
    for (const y of [top + 50, top + 290, top + 400]) {
      g.fillStyle(0x4a4038).fillRect(at.x, y, at.width, 16);
      g.fillStyle(0x8a7d70);
      for (let x = at.x + 14; x < at.x + at.width; x += 28) g.fillCircle(x, y + 8, 4);
    }
    const y = top + 170;
    g.fillStyle(art.TERRACOTTA_DARK).fillRoundedRect(middle - 62, y - 82, 124, 168, 26);
    g.fillStyle(art.TERRACOTTA).fillRoundedRect(middle - 62, y - 86, 124, 166, 26);
    g.fillStyle(art.GOLD).fillCircle(middle, y - 3, PLAQUE / 2 + 5);
    g.fillStyle(art.CREAM).fillCircle(middle, y - 3, PLAQUE / 2);
    if (this.plan.ask === 'grupo') {
      g.fillStyle(art.GOLD).fillCircle(middle, y - 3, 26);
      for (let k = 0; k < 8; k++) g.fillCircle(middle + Math.cos((k * Math.PI) / 4) * 38, y - 3 + Math.sin((k * Math.PI) / 4) * 38, 6);
    }
    const leaf = scene.add.container(0, 0).setDepth(DEPTH - 1);
    leaf.add(bakePiece(scene, g, { x: at.x, y: top, width: at.width, height: at.height }));
    return leaf;
  }

  private digits(n: number, size: number): Phaser.GameObjects.Text {
    return this.scene.add.text(0, 0, String(n), { fontFamily: FONT, fontStyle: '800', fontSize: `${size}px`, color: '#3b2a20' }).setOrigin(0.5);
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    const { plan, scene } = this;
    const n = plan.options[i]!;
    if (plan.ask === 'total') return [art.drawBlock(scene), this.trial.hold(i, [this.digits(n, 50).setY(art.FACE_Y)])];
    const wide = Math.max(...plan.options) > 2;
    const h = n <= 2 ? 66 : 54;
    const step = Math.min(30, (wide ? 102 : 66) / n);
    const men = Array.from({ length: n }, (_, k) => this.soldier(h).setPosition((k - (n - 1) / 2) * step, art.FACE_Y));
    return [art.drawBlock(scene, wide ? art.WIDE : undefined), this.trial.hold(i, men)];
  }

  /** Los soldados, o la cifra, del bloque `i` y el sitio al que van. */
  private landings(i: number): Landing[] {
    const { plan } = this;
    const n = plan.options[i]!;
    if (plan.ask === 'total') return [{ image: this.digits(n, 64).setDepth(DEPTH + 2), x: this.middle, y: this.top + 167 }];
    const last = plan.rows.length - 1;
    const have = plan.rows[last]!;
    return Array.from({ length: n }, (_, k) => ({ image: this.soldier(SOLDIER_H).setDepth(DEPTH + 2), x: this.slotX(have + k), y: this.rowY(last) }));
  }

  /** Primer fallo: se colocan, la fila queda corta o sobresale, y vuelven a su bloque. */
  hint1([i = 0]: readonly number[]): number {
    this.rest();
    const landed = this.trial.send(i, this.landings(i), FLY_MS, 200);
    this.trial.later(landed, () => {
      audio.sfx('bump');
      // Las filas completas se estiran: se ve dónde acaba la suya.
      for (const s of this.plan.ask === 'grupo' ? this.soldiers.slice(0, -1).map((r) => r[r.length - 1]!) : this.soldiers.flat()) this.hop(s, 10);
    });
    this.trial.later(landed + LOOK_MS, () => this.trial.goHome(FLY_MS));
    return landed + LOOK_MS + FLY_MS;
  }

  /** Segundo fallo y demostración: cada fila da un paso, con un golpe de tambor por soldado. */
  hint2(): number {
    this.rest();
    let at = 0;
    let count = 0;
    for (const row of this.soldiers) {
      // En el total se sigue contando; en los grupos, cada fila empieza de nuevo.
      if (this.plan.ask === 'grupo') count = 0;
      for (const s of row) {
        const index = count++;
        this.trial.later(at, () => {
          audio.sfx('roma-tambor', { index });
          this.hop(s, 14);
        });
        at += DRUM_MS;
      }
      at += ROW_PAUSE_MS;
    }
    return at;
  }

  private hop(s: Phaser.GameObjects.Image, up: number): void {
    this.scene.tweens.add({ targets: s, y: s.y - up, duration: DRUM_MS / 2.5, yoyo: true, ease: 'Sine.easeOut' });
  }

  /** Cada soldado vuelve a su sitio y lo que estuviera fuera, a su bloque. */
  private rest(): void {
    this.trial.begin();
    this.soldiers.forEach((row, r) => {
      for (const s of row) {
        this.scene.tweens.killTweensOf(s);
        s.y = this.rowY(r);
      }
    });
  }

  /** Acierto: la fila se completa, la legión saluda a la vez y la puerta sube. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    this.rest();
    const pieces = this.landings(i);
    const landed = this.trial.send(i, pieces, FLY_MS, 200);
    this.trial.keep();
    this.scene.time.delayedCall(landed, () => {
      this.trial.settle(pieces);
      for (const { image } of pieces) {
        if (this.plan.ask === 'total') this.leaf.add(image);
        else this.soldiers[this.soldiers.length - 1]!.push(image as Phaser.GameObjects.Image);
      }
      audio.sfx('scale');
      for (const row of this.soldiers) for (const s of row) this.scene.tweens.add({ targets: s, y: s.y - 20, duration: 170, yoyo: true, repeat: 1, ease: 'Sine.easeOut' });
    });
    const rise = landed + 620;
    this.scene.time.delayedCall(rise, () => {
      audio.sfx('gate');
      this.scene.tweens.add({ targets: this.leaf, y: -this.at.height - 10, duration: RISE_MS, ease: 'Sine.easeInOut', onComplete: () => this.leaf.setVisible(false) });
    });
    return rise + RISE_MS * 0.7;
  }
}

export const legionRowsMechanic: ChallengeMechanic = pared<LegionRowsChallenge>({
  size: LEGION_ROWS,
  planner: (band, rng, grade) => {
    const next = legionRows(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new LegionLook(stage, plan),
});
