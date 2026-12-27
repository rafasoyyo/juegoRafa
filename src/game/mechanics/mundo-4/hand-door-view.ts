/**
 * Reto «La puerta de las manos» (`docs/MUNDO-4.md`, reto B): una losa cierra un abrigo de roca y lleva una
 * fila de manos de pequeña a grande con uno o dos huecos. Los bloques llevan manos al mismo tamaño y apoyadas
 * a la misma altura que las de la fila.
 *
 * Es la puerta de las piezas, con una diferencia que pide el documento: con dos huecos, cada uno responde en
 * el momento y cuenta sus fallos por separado. El primero lo lleva esta vista; el último, la pieza.
 */

import type Phaser from 'phaser';
import { FAILS_UNTIL_LALO } from '../../../learning/challenges/ladder';
import { handDoors, neighbours, type HandDoorChallenge } from '../../../learning/challenges/hand-door';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH, FADED_ALPHA, type BlockView, type ChallengeHooks } from '../../challenges/challenge-view';
import { mechanic, type ChallengeMechanic, type WorldChallenge } from '../../challenges/mechanic';
import { WALL_HEIGHT, WALL_WIDTH } from '../../challenges/pieces/geometry';
import { PieceView, type Fox, type PieceLook } from '../../challenges/pieces/piece-view';
import { BLOCK_SIZE, GROUND_TOP } from '../../level-course';
import { ROW_BASE, TILE } from '../../levels/types';
import { bakePiece, bakeShape } from '../../ui/bake';
import { drawBlock, OCHRE, OCHRE_LIGHT, paintHand, SNOW, SNOW_SHADE, STONE, STONE_DARK, STONE_LIGHT } from './art';
import { ROCK_SIDE, SLAB_W } from './hand-door';

const ROCK = 0x6d7486;
const ROCK_DARK = 0x565d70;
const SHELTER = 0x2f3446;
/** Escalón vacío: brilla sobre el hueco oscuro. */
const EMPTY_STEP = 0xffd166;

/** La mano más pequeña y la más grande, en px de alto. */
const MIN_HAND = 24;
const MAX_HAND = 72;
/** Textura de la mano y qué parte ocupa: 0,68 de ancho y 0,85 de alto, apoyada en 0,92. */
const HAND_TEX = 96;
const HAND_W = 0.8;
const HAND_FILL = 0.85;
const HAND_FOOT = { x: 0.41, y: 0.92 };
/** Pie de la mano bajo el centro de su bloque. */
const FOOT = 34;
/** Línea en la que se apoyan las manos de la fila y las de los bloques. */
const BASE = GROUND_TOP - ROW_BASE.low - BLOCK_SIZE / 2 + FOOT;
const HOLE_H = MAX_HAND + 22;
const GAP = 12;
const TOP = GROUND_TOP - WALL_HEIGHT;

const FLY_MS = 520;
const LOOK_MS = 650;
const STAIR_MS = 190;
const STAIR_STAY_MS = 1300;
const NOTE_MS = 130;
const RISE_MS = 900;
const LALO_HIT_MS = 1400;
const PUFFS = 8;

function drawShelter(scene: Phaser.Scene, x: number): void {
  const back = scene.add.graphics().setDepth(DEPTH - 2);
  const left = x - ROCK_SIDE;
  const w = SLAB_W + 2 * ROCK_SIDE;
  back.fillStyle(ROCK_DARK).fillRect(left, 0, w, GROUND_TOP);
  back.fillStyle(ROCK).fillRect(left + 10, 0, w - 26, GROUND_TOP);
  back.fillStyle(SHELTER).fillRect(x, TOP, SLAB_W, WALL_HEIGHT);
  back.fillStyle(SNOW_SHADE).fillEllipse(left + 16, GROUND_TOP, 74, 26).fillEllipse(x + SLAB_W + 18, GROUND_TOP, 74, 26);
  bakePiece(scene, back, { x: left - 22, y: 0, width: w + 44, height: GROUND_TOP });

  // El dintel va por delante: la losa sube por detrás de él.
  const front = scene.add.graphics().setDepth(DEPTH + 1);
  front.fillStyle(ROCK_DARK).fillRect(left, 0, w, TOP + 12);
  front.fillStyle(ROCK).fillRect(left + 10, 0, w - 26, TOP);
  front.fillStyle(SNOW_SHADE).fillRoundedRect(left - 12, TOP - 18, w + 24, 24, 12);
  front.fillStyle(SNOW).fillRoundedRect(left - 12, TOP - 24, w + 24, 22, 11);
  bakePiece(scene, front, { x: left - 12, y: 0, width: w + 24, height: TOP + 12 });
}

class HandDoorView extends PieceView {
  protected readonly look: PieceLook;
  private readonly wall: Phaser.GameObjects.Zone;
  private readonly slab: Phaser.GameObjects.Container;
  private readonly hand: string;
  /** Centro de cada mano de la fila. */
  private readonly xs: number[] = [];
  private readonly painted: Phaser.GameObjects.Image[] = [];
  private readonly rims: Phaser.GameObjects.Image[] = [];
  private readonly inBlock: Phaser.GameObjects.Image[] = [];
  private readonly treads: Phaser.GameObjects.Rectangle[];
  private readonly risers: Phaser.GameObjects.Rectangle[];
  private readonly between: Phaser.GameObjects.Rectangle;
  private readonly puffs: Phaser.GameObjects.Arc[];
  /** Hueco que toca llenar, por su puesto en `plan.holes`. */
  private at = 0;
  /** Bloques cuya mano ya está en la losa. */
  private readonly used = new Set<number>();
  /** Lalo está colocando la mano del primer hueco. */
  private laloBusy = false;
  /** Cambia al quitar la escalera: lo que faltaba por dibujar se descarta. */
  private stair = 0;

  constructor(scene: Phaser.Scene, fox: Fox, data: WorldChallenge, private readonly plan: HandDoorChallenge, hooks: ChallengeHooks) {
    super(scene, fox, data, hooks);
    const { x } = data;
    this.hand = bakeShape(scene, HAND_TEX, HAND_TEX, (g) => paintHand(g, HAND_TEX));
    drawShelter(scene, x);
    this.slab = this.drawSlab(x);
    this.treads = plan.row.map((n, k) => scene.add.rectangle(this.xs[k]!, this.topOf(n), this.width(n) + GAP, 6, SNOW).setDepth(DEPTH + 1).setVisible(false));
    this.risers = plan.row.slice(1).map((n, k) => {
      const low = this.topOf(plan.row[k]!);
      const high = this.topOf(n);
      return scene.add.rectangle(this.xs[k]! + (this.width(plan.row[k]!) + GAP) / 2, (low + high) / 2, 6, low - high + 6, SNOW).setDepth(DEPTH + 1).setVisible(false);
    });
    this.between = scene.add.rectangle(0, 0, 10, 10, SNOW, 0.5).setOrigin(0.5, 0).setDepth(DEPTH + 1).setVisible(false);
    this.puffs = Array.from({ length: PUFFS }, () => scene.add.circle(0, 0, 8, OCHRE_LIGHT).setDepth(DEPTH + 2).setVisible(false));

    this.look = this.makeLook();
    this.addOptions();
    const width = WALL_WIDTH * TILE;
    this.wall = scene.add.zone(x + width / 2, GROUND_TOP - WALL_HEIGHT / 2, width, WALL_HEIGHT);
    scene.physics.add.existing(this.wall, true);
    scene.physics.add.collider(fox, this.wall);
  }

  protected open(): void {
    (this.wall.body as Phaser.Physics.Arcade.StaticBody).enable = false;
  }

  private height(size: number): number {
    return MIN_HAND + ((MAX_HAND - MIN_HAND) * size) / this.plan.top;
  }

  private width(size: number): number {
    return this.height(size) * HAND_W;
  }

  /** Altura de la punta de los dedos, con un poco de aire. */
  private topOf(size: number): number {
    return BASE - this.height(size) - 5;
  }

  /** Mano de tamaño `size` con el pie en (x, y). */
  private makeHand(x: number, y: number, size: number): Phaser.GameObjects.Image {
    const side = this.height(size) / HAND_FILL;
    return this.scene.add.image(x, y, this.hand).setOrigin(HAND_FOOT.x, HAND_FOOT.y).setDisplaySize(side, side);
  }

  private get hole(): number {
    return this.plan.holes[this.at]!;
  }

  private get answer(): number {
    return this.plan.answers[this.at]!;
  }

  private drawSlab(x: number): Phaser.GameObjects.Container {
    const { scene, plan } = this;
    const widths = plan.row.map((n) => this.width(n));
    let left = x + (SLAB_W - widths.reduce((a, b) => a + b, 0) - GAP * (widths.length - 1)) / 2;
    for (const w of widths) {
      this.xs.push(left + w / 2);
      left += w + GAP;
    }
    const g = scene.add.graphics();
    g.fillStyle(STONE_DARK).fillRoundedRect(x + 2, TOP + 6, SLAB_W - 4, WALL_HEIGHT - 6, 18);
    g.fillStyle(STONE).fillRoundedRect(x + 2, TOP + 6, SLAB_W - 4, WALL_HEIGHT - 14, 18);
    g.fillStyle(STONE_LIGHT).fillRoundedRect(x + 14, BASE - MAX_HAND - 34, SLAB_W - 28, MAX_HAND + 62, 16);
    g.fillStyle(OCHRE).fillRoundedRect(x + 26, BASE + 10, SLAB_W - 52, 6, 3);
    g.fillStyle(STONE_DARK).fillRoundedRect(x + 40, BASE + 74, 90, 6, 3).fillRoundedRect(x + 170, BASE + 104, 70, 6, 3).fillRoundedRect(x + 60, TOP + 110, 110, 6, 3);
    for (const h of plan.holes) {
      const w = widths[h]! + 8;
      g.fillStyle(STONE_DARK).fillRoundedRect(this.xs[h]! - w / 2, BASE - HOLE_H + 6, w, HOLE_H, 10);
    }
    const parts: Phaser.GameObjects.GameObject[] = [bakePiece(scene, g, { x, y: TOP, width: SLAB_W, height: WALL_HEIGHT })];
    plan.holes.forEach((h, k) => {
      const w = widths[h]! + 8;
      const rim = scene.add.graphics();
      rim.lineStyle(5, SNOW).strokeRoundedRect(this.xs[h]! - w / 2, BASE - HOLE_H + 6, w, HOLE_H, 10);
      const image = bakePiece(scene, rim, { x: this.xs[h]! - w / 2 - 3, y: BASE - HOLE_H + 3, width: w + 6, height: HOLE_H + 6 }).setVisible(k === 0);
      this.rims.push(image);
      parts.push(image);
    });
    plan.row.forEach((n, k) => {
      const image = this.makeHand(this.xs[k]!, BASE, n).setTint(0xc9684a).setVisible(!plan.holes.includes(k));
      this.painted.push(image);
      parts.push(image);
    });
    return scene.add.container(0, 0, parts).setDepth(DEPTH - 1);
  }

  private makeLook(): PieceLook {
    const { scene, plan } = this;
    const current = (): number => this.answer;
    return {
      // La pieza pregunta en cada golpe: la respuesta es la del hueco que toca.
      rule: {
        mode: 'uno',
        get correct() {
          return current();
        },
      },
      options: plan.options.length,
      option: (i) => {
        this.inBlock[i] = this.makeHand(0, FOOT, plan.options[i]!);
        return [drawBlock(scene), this.inBlock[i]];
      },
      hint1: ([i = 0]) => this.tryOut(i),
      hint2: () => this.drawStair(),
      onCorrect: ([i = this.answer]) => {
        const stamped = this.fill(i);
        plan.row.forEach((_, k) => {
          scene.time.delayedCall(stamped + 150 + k * NOTE_MS, () => {
            const hand = this.painted[k]!;
            audio.sfx('prehistoria-palmo', { index: k });
            scene.tweens.add({ targets: hand, scale: hand.scale * 1.18, duration: NOTE_MS, yoyo: true });
          });
        });
        const notes = stamped + 300 + plan.row.length * NOTE_MS;
        scene.time.delayedCall(notes, () => {
          audio.sfx('gate');
          scene.tweens.add({ targets: this.slab, y: -WALL_HEIGHT - 10, duration: RISE_MS, ease: 'Sine.easeInOut', onComplete: () => this.slab.setVisible(false) });
        });
        return notes + RISE_MS * 0.7;
      },
    };
  }

  /** Lalo vuela a la fila (y no a la muestra de las piezas, que aquí no hay), dibuja la escalera y señala. */
  protected override startDemo(): void {
    this.hooks.lalo.flyTo(this.data.x + SLAB_W / 2, BASE - MAX_HAND - 90);
    this.scene.time.delayedCall(this.drawStair(), () => {
      if (!this.laloBusy) this.point(this.answer);
    });
  }

  private point(i: number): void {
    if (this.run.solved) return;
    const block = this.blocks[i]!.zone;
    this.hooks.lalo.point(block.x, block.y - BLOCK_SIZE / 2 - 14);
  }

  protected override strike(i: number, block: BlockView): void {
    if (this.run.solved || this.laloBusy || this.used.has(i)) return;
    // El último hueco, y las dos primeras pistas de cualquiera, son los de la pieza.
    const last = this.at === this.plan.holes.length - 1;
    const right = i === this.answer;
    if (last || (!right && this.run.fails + 1 < FAILS_UNTIL_LALO)) {
      super.strike(i, block);
      return;
    }
    this.knock(i);
    if (right) {
      this.next(i);
      return;
    }
    audio.sfx('nope');
    this.wobble(block.visual);
    this.laloBusy = true;
    this.point(this.answer);
    this.scene.time.delayedCall(LALO_HIT_MS, () => {
      this.laloBusy = false;
      this.knock(this.answer);
      this.next(this.answer);
    });
  }

  private knock(i: number): void {
    audio.sfx('block');
    const { visual, zone } = this.blocks[i]!;
    this.scene.tweens.add({ targets: visual, y: { from: zone.y, to: zone.y - 14 }, duration: 80, yoyo: true });
  }

  /** Llena el hueco con la mano del bloque `i` y pasa al siguiente, que empieza sin fallos. */
  private next(i: number): void {
    this.fill(i);
    this.blocks[i]!.visual.setAlpha(FADED_ALPHA);
    this.at++;
    this.run.fails = 0;
    this.rims[this.at]!.setVisible(true);
    if (this.demo && this.demoStarted) this.point(this.answer);
    else if (this.hooks.lalo.flying) this.scene.time.delayedCall(500, () => this.hooks.lalo.home());
  }

  /** La mano del bloque `i` vuela al hueco que toca y se estampa. Devuelve cuándo. */
  private fill(i: number): number {
    const { scene, hole, at } = this;
    this.used.add(i);
    this.clearStair();
    const hand = this.takeOut(i);
    scene.tweens.add({
      targets: hand,
      x: this.xs[hole]!,
      y: BASE,
      duration: FLY_MS,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        hand.destroy();
        this.rims[at]!.setVisible(false);
        this.painted[hole]!.setVisible(true);
        audio.sfx('prehistoria-soplo');
        this.puff(this.xs[hole]!, BASE - this.height(this.plan.row[hole]!) / 2);
      },
    });
    return FLY_MS;
  }

  private puff(x: number, y: number): void {
    this.puffs.forEach((p, k) => {
      const a = (k * 2 * Math.PI) / PUFFS;
      p.setPosition(x, y).setAlpha(0.8).setScale(0.6).setVisible(true);
      this.scene.tweens.add({ targets: p, x: x + Math.cos(a) * 52, y: y + Math.sin(a) * 52, alpha: 0, scale: 1.7, duration: 460, ease: 'Quad.easeOut', onComplete: () => p.setVisible(false) });
    });
  }

  /** La mano del bloque `i`, fuera de él y al mismo tamaño. */
  private takeOut(i: number): Phaser.GameObjects.Image {
    const block = this.blocks[i]!.zone;
    this.inBlock[i]!.setVisible(false);
    return this.makeHand(block.x, block.y + FOOT, this.plan.options[i]!).setDepth(DEPTH + 2);
  }

  /** Primer fallo: la mano se posa en el hueco, se ve si se pasa o no llega a la franja de luz, y vuelve. */
  private tryOut(i: number): number {
    const { scene, hole } = this;
    const { row, options } = this.plan;
    const hand = this.takeOut(i);
    const home = { x: hand.x, y: hand.y };
    scene.tweens.add({
      targets: hand,
      x: this.xs[hole]!,
      y: BASE,
      duration: FLY_MS,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        // Entre la punta de la vecina menor y la de la mayor: ahí tendría que llegar.
        const { below, above } = neighbours(row, hole);
        const low = below === -Infinity ? BASE : this.topOf(below);
        const high = above === Infinity ? BASE - HOLE_H + 6 : this.topOf(above);
        this.between.setPosition(this.xs[hole]!, high).setSize(this.width(row[hole]!) + GAP * 2, low - high).setVisible(true);
        audio.sfx('bump');
        const short = options[i]! < row[hole]!;
        scene.tweens.add({ targets: hand, y: BASE - (short ? 9 : 5), duration: 110, yoyo: true, repeat: 1 });
      },
    });
    scene.tweens.add({
      targets: hand,
      ...home,
      delay: FLY_MS + LOOK_MS,
      duration: FLY_MS,
      ease: 'Sine.easeInOut',
      onStart: () => this.between.setVisible(false),
      onComplete: () => {
        hand.destroy();
        if (!this.used.has(i)) this.inBlock[i]!.setVisible(true);
      },
    });
    return FLY_MS * 2 + LOOK_MS;
  }

  /** Segundo fallo y demostración: una línea une las puntas de los dedos; el escalón de los huecos, vacío. */
  private drawStair(): number {
    this.clearStair();
    const id = this.stair;
    const { row, holes } = this.plan;
    row.forEach((_, k) => {
      this.scene.time.delayedCall(k * STAIR_MS, () => {
        if (id !== this.stair) return;
        const empty = holes.indexOf(k) >= this.at;
        this.treads[k]!.setVisible(true).setFillStyle(empty ? EMPTY_STEP : SNOW);
        if (k > 0) this.risers[k - 1]!.setVisible(true);
        if (k === this.hole) this.scene.tweens.add({ targets: this.treads[k]!, alpha: 0.2, duration: 220, yoyo: true, repeat: 3 });
        audio.sfx('prehistoria-palmo', { index: k });
      });
    });
    const drawn = row.length * STAIR_MS;
    this.scene.time.delayedCall(drawn + STAIR_STAY_MS, () => {
      if (id === this.stair) this.clearStair();
    });
    return drawn + 400;
  }

  private clearStair(): void {
    this.stair++;
    for (const t of this.treads) {
      this.scene.tweens.killTweensOf(t);
      t.setVisible(false).setAlpha(1);
    }
    for (const r of this.risers) r.setVisible(false);
  }
}

export const handDoor: ChallengeMechanic = mechanic<HandDoorChallenge>({
  planner: (band, rng) => handDoors(band, rng),
  holes: () => [],
  view: (scene, fox, data, plan, hooks) => new HandDoorView(scene, fox, data, plan, hooks),
});
