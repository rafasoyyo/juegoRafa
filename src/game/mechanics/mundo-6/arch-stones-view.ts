/**
 * Reto «Los arcos del acueducto» (`docs/MUNDO-6.md`, reto B): al puente le falta un arco y el cartel dice, por
 * grupos, cuántas piedras lleva. Las del bloque suben por los dos lados hasta la clave; si son justas, el arco se cierra.
 */

import type Phaser from 'phaser';
import { archStones, type ArchStonesChallenge } from '../../../learning/challenges/arch-stones';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { hueco, type GapStage } from '../../challenges/pieces/hueco';
import type { PieceLook } from '../../challenges/pieces/piece-view';
import { FONT } from '../../config';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { ARCH_STONES } from './arch-stones';
import { BlockTrial, type Landing } from './block-trial';

const PIT_H = 102;
const SPRING_Y = 104;
/** Alto del arco por fuera y por dentro, y del tablero que lo cubre. */
const OUTER = 88;
const INNER = 46;
const DECK_H = 18;

/** Cartel: borde izquierdo respecto a la muestra, ancho y altura de su centro sobre el suelo. */
const BOARD_LEFT = -196;
const BOARD_W = 236;
const BOARD_UP = 340;
/** Lado de cada piedra del cartel según el tamaño del grupo. */
const CELL: Readonly<Record<number, number>> = { 1: 44, 2: 30, 5: 20, 10: 15 };

const FLY_MS = 560;
const SPREAD_MS = 620;
const LOOK_MS = 850;
const GLOW_MS = 620;

class ArchLook implements PieceLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly missing: Phaser.GameObjects.Image;
  private readonly groups: { container: Phaser.GameObjects.Container; glow: Phaser.GameObjects.Image }[] = [];

  constructor(private readonly at: GapStage, private readonly plan: ArchStonesChallenge) {
    this.scene = at.scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(at.scene, (i) => at.block(i));
    this.drawRiver();
    this.missing = this.drawOutline();
    this.drawBoard();
  }

  /** Piedras del arco: en los grupos de 5 y de 10, cada una es un grupo entero. */
  private units(stones: number): number {
    return this.plan.digits ? stones / this.plan.size : stones;
  }

  private drawRiver(): void {
    const { scene } = this;
    const { x, width, ground } = this.at;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    g.fillStyle(0xbfd9dc).fillRect(x, ground, width, PIT_H);
    g.fillStyle(art.WATER_DARK).fillRect(x, ground + 62, width, PIT_H - 62);
    g.fillStyle(art.WATER).fillRect(x, ground + 62, width, 16);
    g.fillStyle(art.WATER_LIGHT);
    for (let k = 0; k < 5; k++) g.fillRoundedRect(x + 36 + k * 68, ground + 72 + (k % 2) * 12, 34, 4, 2);
    // Los estribos del puente, a los dos lados.
    for (const px of [x - 22, x + width - 4]) {
      art.paintWall(g, px, ground, 26, PIT_H);
      g.fillStyle(art.STONE_LIGHT).fillRect(px - 4, ground, 34, 10);
    }
    bakePiece(scene, g, { x: x - 26, y: ground, width: width + 52, height: PIT_H });
  }

  /** Punto del arco en el ángulo `a`, a la parte `t` de su grosor (0, dentro; 1, fuera). */
  private point(a: number, t: number): { x: number; y: number } {
    const { x, width, ground } = this.at;
    const rx = width / 2 - (1 - t) * 44;
    return { x: x + width / 2 - Math.cos(a) * rx, y: ground + SPRING_Y - Math.sin(a) * (INNER + (OUTER - INNER) * t) };
  }

  /** Contorno a trazos del arco y del tablero que faltan. */
  private drawOutline(): Phaser.GameObjects.Image {
    const { scene } = this;
    const { x, width, ground } = this.at;
    const g = scene.add.graphics().setDepth(DEPTH - 1);
    g.fillStyle(art.CREAM);
    const steps = 22;
    for (let k = 0; k <= steps; k++) {
      const p = this.point((Math.PI * k) / steps, 1);
      const q = this.point((Math.PI * k) / steps, 0);
      g.fillCircle(p.x, p.y, 3.4).fillCircle(q.x, q.y, 2.8);
    }
    for (let dx = 4; dx < width - 10; dx += 27) g.fillRect(x + dx, ground, 15, 4);
    return bakePiece(scene, g, { x, y: ground, width, height: PIT_H });
  }

  /** Dovela `k` de las `n` del arco, dibujada alrededor de su centro. */
  private voussoir(k: number, n: number): Landing {
    const { scene, at, plan } = this;
    const a0 = (Math.PI * k) / n;
    const a1 = (Math.PI * (k + 1)) / n;
    const c = this.point((a0 + a1) / 2, 0.5);
    const g = scene.add.graphics().setDepth(DEPTH + 1);
    const shape = (from: number, to: number, inset: number): Phaser.Math.Vector2[] => {
      const pts: { x: number; y: number }[] = [];
      const cut = inset / 190;
      const steps = Math.max(2, Math.ceil(24 / n));
      for (let s = 0; s <= steps; s++) pts.push(this.point(a0 + cut + ((a1 - a0 - cut * 2) * s) / steps, to));
      for (let s = steps; s >= 0; s--) pts.push(this.point(a0 + cut + ((a1 - a0 - cut * 2) * s) / steps, from));
      return pts.map((p) => ({ x: p.x - c.x, y: p.y - c.y })) as Phaser.Math.Vector2[];
    };
    g.fillStyle(plan.digits || plan.size === 2 ? art.frameColor(plan.size) : art.STONE_SHADE).fillPoints(shape(0, 1, 0), true);
    g.fillStyle(art.STONE).fillPoints(shape(0.1, 0.92, 4), true);
    g.fillStyle(art.STONE_LIGHT).fillPoints(shape(0.72, 0.92, 4), true);
    const r = at.width * 0.55;
    return { image: bakePiece(scene, g, { x: -r, y: -PIT_H, width: 2 * r, height: PIT_H * 2 }), x: c.x, y: c.y };
  }

  private drawBoard(): void {
    const { scene, at, plan } = this;
    const cell = CELL[plan.size]!;
    const left = at.sampleX + BOARD_LEFT;
    const cx = left + BOARD_W / 2;
    const cy = at.ground - BOARD_UP;
    const parts = Array.from({ length: plan.groups }, () =>
      plan.size === 1
        ? { container: scene.add.container(0, 0, [art.stone(scene, cell * 0.92, cell * 0.72)]), width: cell, height: cell }
        : art.group(scene, plan.size, cell, () => art.stone(scene, cell * 0.9, cell * 0.74)),
    );
    const { width: w, height: h } = parts[0]!;
    const perRow = Math.max(1, Math.min(plan.groups <= 3 ? 3 : Math.ceil(plan.groups / 2), Math.floor((BOARD_W - 24) / (w + 8))));
    const rows = Math.ceil(plan.groups / perRow);
    const height = rows * (h + 10) + 26;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    for (const px of [left + 16, left + BOARD_W - 30]) g.fillStyle(art.WOOD_DARK).fillRect(px, cy, 14, BOARD_UP);
    art.paintSlab(g, left, cy - height / 2, BOARD_W, height);
    bakePiece(scene, g, { x: left, y: cy - height / 2, width: BOARD_W, height: BOARD_UP + height / 2 });
    parts.forEach(({ container }, k) => {
      const row = Math.floor(k / perRow);
      const inRow = Math.min(perRow, plan.groups - row * perRow);
      const x = cx + ((k % perRow) - (inRow - 1) / 2) * (w + 8);
      const y = cy + (row - (rows - 1) / 2) * (h + 10);
      const glow = art.drawGlow(scene, x, y, Math.max(w, h) * 1.45).setDepth(DEPTH - 2).setVisible(false);
      this.groups.push({ container: container.setPosition(x, y).setDepth(DEPTH - 1), glow });
    });
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    const { plan, scene } = this;
    const n = plan.options[i]!;
    if (plan.digits) {
      const text = scene.add.text(0, art.FACE_Y, String(n), { fontFamily: FONT, fontStyle: '800', fontSize: '50px', color: '#3b2a20' }).setOrigin(0.5);
      return [art.drawBlock(scene), this.trial.hold(i, [text])];
    }
    const wide = plan.size === 2;
    if (wide) {
      // Por parejas, una encima de otra: se cuentan de dos en dos.
      const pairs = n / 2;
      const stones = Array.from({ length: n }, (_, k) => art.stone(scene, 18, 24).setPosition((Math.floor(k / 2) - (pairs - 1) / 2) * 21, art.FACE_Y + (k % 2 ? 14 : -14)));
      return [art.drawBlock(scene, art.WIDE), this.trial.hold(i, stones)];
    }
    const { at } = art.spots(n);
    const s = n === 1 ? 40 : 23;
    const stones = at.map((p) => art.stone(scene, s, s * 0.84).setPosition(p.x * (s + 1), art.FACE_Y + p.y * (s + 1)));
    return [art.drawBlock(scene), this.trial.hold(i, stones)];
  }

  /** Las piedras del bloque `i`: por los dos lados hacia la clave, y las que sobran, encima. */
  private lay(i: number): Landing[] {
    const { at, plan } = this;
    const need = this.units(plan.size * plan.groups);
    const n = this.units(plan.options[i]!);
    const pieces: Landing[] = [];
    for (let k = 0; k < Math.min(n, need); k++) pieces.push(this.voussoir(k % 2 ? need - 1 - (k - 1) / 2 : k / 2, need));
    for (let k = need; k < n; k++) {
      const s = 44;
      pieces.push({ image: art.stone(this.scene, s, s * 0.8).setDepth(DEPTH + 2), x: at.x + at.width / 2 + (k - (need + n - 1) / 2) * (s + 4), y: at.ground - s * 0.4 });
    }
    return pieces;
  }

  /** Primer fallo: el arco se queda sin clave o le sobra una piedra, y se desmonta despacio. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    const landed = this.trial.send(i, this.lay(i), FLY_MS, SPREAD_MS);
    this.trial.later(landed, () => {
      audio.sfx('bump');
      this.scene.tweens.add({ targets: this.missing, alpha: 0.2, duration: 150, yoyo: true, repeat: 2, onComplete: () => this.missing.setAlpha(1) });
    });
    this.trial.later(landed + LOOK_MS, () => this.trial.goHome(FLY_MS * 1.5));
    return landed + LOOK_MS + FLY_MS * 1.5;
  }

  /** Segundo fallo y demostración: los grupos del cartel se encienden de uno en uno, con una nota que sube. */
  hint2(): number {
    this.quiet();
    this.groups.forEach(({ container, glow }, k) => {
      this.trial.later(k * GLOW_MS, () => {
        audio.sfx('roma-flauta', { index: k });
        glow.setVisible(true).setAlpha(1);
        this.scene.tweens.add({ targets: container, scale: 1.14, duration: GLOW_MS / 4, yoyo: true });
      });
    });
    const end = this.groups.length * GLOW_MS;
    this.trial.later(end + 900, () => this.quiet());
    return end + 300;
  }

  private quiet(): void {
    this.trial.begin();
    for (const { container, glow } of this.groups) {
      this.scene.tweens.killTweensOf(container);
      container.setScale(1);
      glow.setVisible(false);
    }
  }

  /** Acierto: las piedras suben grupo a grupo, cierran el arco y queda el tablero por encima. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    const { scene, at } = this;
    this.quiet();
    const pieces = this.lay(i);
    const landed = this.trial.send(i, pieces, FLY_MS, SPREAD_MS);
    this.trial.keep();
    for (let k = 0; k < this.plan.groups; k++) scene.time.delayedCall(FLY_MS + (k * SPREAD_MS) / this.plan.groups, () => audio.sfx('roma-flauta', { index: k }));
    scene.time.delayedCall(landed, () => {
      this.missing.setVisible(false);
      for (const { image } of pieces) image.setDepth(DEPTH);
      audio.sfx('stone');
      const g = scene.add.graphics().setDepth(DEPTH - 1).setAlpha(0);
      // Las enjutas: piedra entre el arco y el tablero.
      const top = Array.from({ length: 25 }, (_, k) => this.point((Math.PI * k) / 24, 0.9));
      for (let k = 0; k < 24; k++) {
        const [p, q] = [top[k]!, top[k + 1]!];
        g.fillStyle(art.STONE_LINE).fillPoints([{ x: p.x, y: at.ground }, { x: q.x + 1, y: at.ground }, { x: q.x + 1, y: q.y }, { x: p.x, y: p.y }] as Phaser.Math.Vector2[], true);
      }
      g.fillStyle(art.STONE_LIGHT).fillRect(at.x - 4, at.ground, at.width + 8, DECK_H);
      g.fillStyle(art.STONE_SHADE).fillRect(at.x - 4, at.ground + DECK_H - 4, at.width + 8, 4);
      const deck = bakePiece(scene, g, { x: at.x - 4, y: at.ground, width: at.width + 8, height: PIT_H });
      scene.tweens.add({ targets: deck, alpha: 1, duration: 200 });
    });
    return landed + 200;
  }
}

export const archStonesMechanic: ChallengeMechanic = hueco<ArchStonesChallenge>({
  size: ARCH_STONES,
  planner: (band, rng, grade) => {
    const next = archStones(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new ArchLook(stage, plan),
});
