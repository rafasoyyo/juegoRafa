/**
 * Reto «La tarta del banquete» (`docs/MUNDO-8.md`, reto C): un carro con invitados sentados a la mesa. Los bloques
 * llevan maneras de cortar la tarta y, desde los 7 años, trozos sueltos. Con lo justo para todos, el carro cruza.
 */

import type Phaser from 'phaser';
import { sum, WHOLE, type Cut } from '../../../learning/challenges/fractions';
import { feastCakes, type FeastCakeChallenge } from '../../../learning/challenges/feast-cake';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { transporte, type RideLook, type RideStage } from '../../challenges/pieces/transporte';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { BlockTrial, type Landing } from './block-trial';
import { FEAST_CAKE } from './sizes';

const BOARD_W = 190;
const BOARD_H = 168;
const BOARD_LEFT = -149;
const BOARD_UP = 350;

/** Caballo: centro respecto al del carro, ancho y lo que se mete en el agua. */
const HORSE_X = 236;
const HORSE_W = 178;
const WADE = 62;
/** Parte del viaje en la que sube a la orilla. */
const CLIMB = { from: 0.66, to: 0.84 };

/** Tablero de la mesa sobre la cubierta, invitados y radio de los trozos según cuántos son. */
const TABLE_Y = -84;
const GUEST_H = 108;
const SEAT_DX: Readonly<Record<number, number>> = { 1: 0, 2: 138, 3: 94, 4: 72 };
const PIECE_R: Readonly<Record<number, number>> = { 1: 58, 2: 56, 3: 44, 4: 42 };

const FLY_MS = 560;
const LOOK_MS = 900;
const SHOW_MS = 560;

class FeastLook implements RideLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly body: Phaser.GameObjects.Container;
  private readonly guests: Phaser.GameObjects.Image[] = [];
  private readonly wheels: Phaser.GameObjects.Image[] = [];
  /** Lo que cada uno debería tener en el plato, para la segunda pista. */
  private readonly ghosts: Phaser.GameObjects.Image[] = [];
  private horse!: Phaser.GameObjects.Image;
  private readonly r: number;
  private readonly blockR: number;

  constructor(private readonly at: RideStage, private readonly plan: FeastCakeChallenge) {
    const { scene } = at;
    this.scene = scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(scene, (i) => at.block(i));
    this.r = PIECE_R[plan.guests]!;
    this.blockR = plan.ask === 'repartir' ? 31 : art.fitRadius(plan.options, art.FACE.wide, art.FACE.h);
    this.drawWater();
    this.body = scene.add.container(0, 0);
    at.vehicle.add(this.body);
    this.drawCart();
    this.drawBoard();
  }

  private seatX(k: number): number {
    return (k - (this.plan.guests - 1) / 2) * SEAT_DX[this.plan.guests]!;
  }

  private drawWater(): void {
    const { scene, x, width, ground } = this.at;
    const back = scene.add.graphics().setDepth(DEPTH - 2);
    back.fillStyle(0xbcd2d2).fillRect(x, ground, width, 102);
    back.fillStyle(art.WATER_DARK).fillRect(x, ground + 6, width, 96);
    back.fillStyle(art.WATER).fillRect(x, ground + 6, width, 40);
    back.fillStyle(art.WATER_LIGHT).fillRect(x, ground + 6, width, 6);
    bakePiece(scene, back, { x, y: ground, width, height: 102 });
    const front = scene.add.graphics().setDepth(DEPTH + 1);
    front.fillStyle(art.WATER_DARK, 0.8).fillRect(x, ground + 46, width, 56);
    front.fillStyle(art.WATER_LIGHT, 0.85);
    for (let k = 0, px = x + 24; px < x + width - 60; px += 92, k++) front.fillRoundedRect(px, ground + 54 + (k % 3) * 14, 40, 4, 2);
    bakePiece(scene, front, { x, y: ground, width, height: 102 });
  }

  private drawCart(): void {
    const { at, plan, scene } = this;
    const w = at.deckWidth;
    this.horse = scene.add.image(HORSE_X, WADE, 'caballeros-caballo').setOrigin(0.5, 1);
    this.horse.setScale(HORSE_W / this.horse.width);
    const pole = scene.add.graphics();
    // Palos del toldo de tela a rayas, por detrás de los invitados.
    for (const px of [-w / 2 + 6, w / 2 - 14]) pole.fillStyle(art.WOOD_DARK).fillRect(px, -258, 9, 262);
    for (let k = 0; k < 8; k++) pole.fillStyle(k % 2 ? art.CREAM : art.RED).fillRect(-w / 2 - 6 + (k * (w + 12)) / 8, -272, (w + 12) / 8 + 1, 26).fillCircle(-w / 2 - 6 + ((k + 0.5) * (w + 12)) / 8, -247, (w + 12) / 16);
    this.body.add([this.horse, bakePiece(scene, pole, { x: -w / 2 - 8, y: -274, width: w + 16, height: 280 })]);
    for (let k = 0; k < plan.guests; k++) {
      const g = scene.add.image(this.seatX(k), TABLE_Y + 6, `caballeros-comensal-${k + 1}`).setOrigin(0.5, 1);
      g.setScale(GUEST_H / g.height);
      this.guests.push(g);
    }
    this.body.add(this.guests);
    for (const x of [-92, 88]) {
      const wheel = scene.add.graphics();
      wheel.fillStyle(art.WOOD_DARK).fillCircle(0, 0, 41).fillStyle(art.WOOD_LIGHT).fillCircle(0, 0, 32).fillStyle(art.WOOD_DARK);
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 4;
        wheel.lineStyle(7, art.WOOD_DARK).lineBetween(-Math.cos(a) * 36, -Math.sin(a) * 36, Math.cos(a) * 36, Math.sin(a) * 36);
      }
      wheel.fillCircle(0, 0, 10);
      this.wheels.push(bakePiece(scene, wheel, { x: -42, y: -42, width: 84, height: 84 }).setPosition(x, 42));
    }
    const g = scene.add.graphics();
    g.fillStyle(art.WOOD_DARK).fillRect(w / 2 - 10, 18, 66, 9);
    g.fillStyle(art.WOOD_DARK).fillRoundedRect(-w / 2, 0, w, 30, 6);
    g.fillStyle(art.WOOD_MID).fillRoundedRect(-w / 2, 0, w, 22, 6);
    g.fillStyle(art.WOOD_LIGHT).fillRoundedRect(-w / 2, 0, w, 7, 4);
    // La mesa, con su mantel y un plato por invitado.
    g.fillStyle(art.CREAM_SHADE).fillRect(-w / 2 + 8, TABLE_Y, w - 16, -TABLE_Y);
    g.fillStyle(art.CREAM).fillRect(-w / 2 + 8, TABLE_Y, w - 16, 30);
    for (let k = 0; k < 7; k++) g.fillTriangle(-w / 2 + 8 + (k * (w - 16)) / 7, TABLE_Y + 30, -w / 2 + 8 + ((k + 1) * (w - 16)) / 7, TABLE_Y + 30, -w / 2 + 8 + ((k + 0.5) * (w - 16)) / 7, TABLE_Y + 48);
    g.fillStyle(art.BLUE).fillRect(-w / 2 + 8, TABLE_Y + 22, w - 16, 5);
    for (let k = 0; k < plan.guests; k++) {
      g.fillStyle(art.IRON).fillEllipse(this.seatX(k), TABLE_Y + 3, this.r * 1.55, 13);
      g.fillStyle(0xffffff).fillEllipse(this.seatX(k), TABLE_Y, this.r * 1.5, 11);
    }
    this.body.add([...this.wheels, bakePiece(scene, g, { x: -w / 2, y: TABLE_Y - 8, width: w + 60, height: 42 - TABLE_Y })]);

    if (plan.ask === 'igual') this.body.add(this.onPlate(plan.sample!, 0));
    // Las siluetas de la segunda pista: todos lo mismo.
    const need = plan.ask === 'repartir' ? WHOLE / plan.guests : sum(plan.options[plan.correct]!);
    for (let k = plan.ask === 'igual' ? 1 : 0; k < plan.guests; k++) {
      const at = this.onPlate(need, k);
      const ghost = art.ghostSector(scene, need, this.r, art.LIGHT, 0).setPosition(at.x, at.y).setAngle(at.angle);
      at.destroy();
      this.ghosts.push(ghost);
      this.body.add(ghost);
    }
  }

  /** Trozo de `n` doceavos de pie en el plato `k`, con coordenadas de la cubierta. */
  private onPlate(n: number, k: number, from = -n / 2): Phaser.GameObjects.Image {
    const { down } = art.sectorBox(n);
    return art.sector(this.scene, 'tarta', n, this.r).setAngle(from * art.STEP_DEG).setPosition(this.seatX(k), TABLE_Y - 3 - down * this.r);
  }

  private drawBoard(): void {
    const { scene, at, plan } = this;
    const left = at.sampleX + BOARD_LEFT;
    const cx = left + BOARD_W / 2;
    const top = at.ground - BOARD_UP - BOARD_H / 2;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    for (const px of [left + 14, left + BOARD_W - 28]) g.fillStyle(art.WOOD_DARK).fillRect(px, top + 40, 14, at.ground - top - 40);
    art.paintPanel(g, left, top, BOARD_W, BOARD_H);
    if (plan.ask === 'mayor') {
      // Tres barras: se pide la más alta.
      [44, 74, 112].forEach((h, k) => g.fillStyle(k === 2 ? art.RED : art.CREAM_SHADE).fillRoundedRect(cx - 66 + k * 46, top + BOARD_H - 26 - h, 36, h, 6));
    } else if (plan.ask === 'igual') {
      // Dos barras iguales: lo mismo para los dos.
      for (const [k, color] of [[0, art.IRON], [1, art.RED]] as const) g.fillStyle(color).fillRoundedRect(cx - 48 + k * 54, top + 40, 42, 92, 6);
    }
    bakePiece(scene, g, { x: left, y: top, width: BOARD_W, height: at.ground - top });
    if (plan.ask !== 'repartir') return;
    // La tarta entera y, debajo, un plato por invitado: hay que repartirla.
    art.sector(scene, 'tarta', WHOLE, 40).setPosition(cx, top + 62).setDepth(DEPTH - 1);
    for (let k = 0; k < plan.guests; k++) {
      const plate = scene.add.graphics().setDepth(DEPTH - 1);
      plate.fillStyle(art.IRON).fillEllipse(0, 2, 34, 15).fillStyle(0xffffff).fillEllipse(0, 0, 32, 13);
      bakePiece(scene, plate, { x: -18, y: -8, width: 36, height: 20 }).setPosition(cx + (k - (plan.guests - 1) / 2) * 38, top + 130);
    }
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    const { plan, scene, blockR } = this;
    const cut = plan.options[i]!;
    if (plan.ask === 'repartir') {
      const cake = art.roundCut(scene, 'tarta', cut, blockR, 0, 3);
      for (const c of cake) c.y += art.FACE_Y;
      return [art.drawBlock(scene), this.trial.hold(i, cake)];
    }
    return [art.drawBlock(scene, art.WIDE), this.trial.hold(i, art.sectorRow(scene, 'tarta', cut, blockR, art.FACE_Y))];
  }

  /** Lo del bloque `i` ya en los platos, en coordenadas del mundo. */
  private landings(i: number): Landing[] {
    const { at, plan } = this;
    const cut: Cut = plan.options[i]!;
    let pieces: Phaser.GameObjects.Image[];
    if (plan.ask !== 'repartir') {
      // Todos en el plato vacío, uno al lado de otro, como si fueran uno solo.
      let from = -sum(cut) / 2;
      const { down } = art.sectorBox(sum(cut));
      pieces = cut.map((n) => {
        const p = this.onPlate(n, plan.guests - 1, from);
        from += n;
        return p.setY(TABLE_Y - 3 - down * this.r);
      });
    } else if (cut.length === 1) {
      pieces = [this.onPlate(WHOLE, 0).setX(0)];
    } else {
      // Un trozo por plato; los que sobran se amontonan en medio de la mesa.
      pieces = cut.map((n, k) => (k < plan.guests ? this.onPlate(n, k) : this.onPlate(n, 0).setX((k - (plan.guests + cut.length - 1) / 2) * this.r * 0.8).setY(TABLE_Y - this.r - 14)));
    }
    return pieces.map((image) => ({ image, x: at.vehicle.x + image.x, y: at.ground + image.y })).map((l) => {
      l.image.setDepth(DEPTH + 2);
      return l;
    });
  }

  /** A quién no le ha tocado lo suyo con el corte `cut`. */
  private unhappy(cut: Cut): number[] {
    const { plan } = this;
    if (plan.ask !== 'repartir') return [plan.guests - 1];
    const fairShare = WHOLE / plan.guests;
    const wrong = this.guests.map((_, k) => k).filter((k) => cut.length === 1 || cut[k] !== fairShare);
    return wrong.length > 0 ? wrong : this.guests.map((_, k) => k);
  }

  private quiet(): void {
    this.trial.begin();
    this.scene.tweens.killTweensOf([...this.ghosts, ...this.guests]);
    for (const g of this.ghosts) g.setAlpha(0);
    for (const [k, g] of this.guests.entries()) g.setPosition(this.seatX(k), TABLE_Y + 6).setAngle(0);
  }

  /** Primer fallo: se reparte, y quien no tiene lo suyo dice que no con la cabeza. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    const landed = this.trial.send(i, this.landings(i), FLY_MS, 260);
    this.trial.later(landed, () => {
      audio.sfx('bump');
      for (const k of this.unhappy(this.plan.options[i]!)) this.scene.tweens.add({ targets: this.guests[k], x: this.seatX(k) + 7, duration: 90, yoyo: true, repeat: 3, ease: 'Sine.easeInOut' });
    });
    this.trial.later(landed + LOOK_MS, () => this.trial.goHome(FLY_MS));
    return landed + LOOK_MS + FLY_MS;
  }

  /** Segundo fallo y demostración: en cada plato se enciende la silueta de lo que le toca, todas iguales. */
  hint2(): number {
    this.quiet();
    const { plan } = this;
    if (plan.ask === 'igual') {
      // La muestra se pone sobre el plato vacío: así se ve cuánto es.
      const [ghost] = this.ghosts;
      const to = ghost!.x;
      ghost!.setX(this.seatX(0)).setAlpha(0.95);
      audio.sfx('caballeros-tela');
      this.scene.tweens.add({ targets: ghost, x: to, delay: 300, duration: 700, ease: 'Sine.easeInOut', onComplete: () => audio.sfx('caballeros-laud', { index: 4 }) });
      this.trial.later(2300, () => {
        ghost!.setX(to);
        this.quiet();
      });
      return 1500;
    }
    this.ghosts.forEach((g, k) => {
      this.trial.later(k * SHOW_MS, () => {
        audio.sfx('caballeros-laud', { index: k * 2 });
        this.scene.tweens.add({ targets: g, alpha: 0.95, duration: 180 });
      });
    });
    const end = this.ghosts.length * SHOW_MS;
    this.trial.later(end + 1100, () => this.quiet());
    return end + 400;
  }

  /** Acierto: cada uno recibe su trozo, brindan y el carro queda listo. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    const { scene, at } = this;
    this.quiet();
    const pieces = this.landings(i);
    const landed = this.trial.send(i, pieces, FLY_MS, 260);
    this.trial.keep();
    scene.time.delayedCall(landed, () => {
      // Desde aquí viaja con el carro.
      this.trial.settle(pieces);
      for (const { image, x, y } of pieces) this.body.add(image.setPosition(x - at.vehicle.x, y - at.ground));
      audio.sfx('caballeros-trompeta');
      this.guests.forEach((g, k) => scene.tweens.add({ targets: g, y: g.y - 14, delay: k * 80, duration: 160, yoyo: true, repeat: 1, ease: 'Sine.easeOut' }));
    });
    return landed + 620;
  }

  onRide(progress: number): void {
    for (const w of this.wheels) w.angle = progress * 746;
    const climb = Math.min(1, Math.max(0, (progress - CLIMB.from) / (CLIMB.to - CLIMB.from)));
    const step = progress * Math.PI * 16;
    this.horse.y = WADE * (1 - climb) - Math.abs(Math.sin(step)) * 5;
    this.horse.angle = Math.sin(step) * 1.2;
  }

  onArrive(): void {
    this.horse.setAngle(0).setY(4);
  }
}

export const feastCakeMechanic: ChallengeMechanic = transporte<FeastCakeChallenge>({
  size: FEAST_CAKE,
  speed: 180,
  planner: (band, rng, grade) => {
    const next = feastCakes(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new FeastLook(stage, plan),
});
