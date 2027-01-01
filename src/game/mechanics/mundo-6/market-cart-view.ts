/**
 * Reto «El carro del mercado» (`docs/MUNDO-6.md`, reto C): un carro de bueyes lleva cajas que deben ir todas
 * iguales y a la última le falta fruta. Desde los 7 años, el cartel pide un número y los bloques llevan cajas de
 * 10 y fruta suelta. Con lo justo, las cajas se cierran y el carro cruza el vado. En el castillo es una barca:
 * mismas reglas, otro dibujo.
 */

import type Phaser from 'phaser';
import { marketCarts, type FruitLoad, type MarketCartChallenge } from '../../../learning/challenges/market-cart';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { transporte, type RideLook, type RideStage } from '../../challenges/pieces/transporte';
import { FONT } from '../../config';
import { bakePiece, bakeShared } from '../../ui/bake';
import * as art from './art';
import { BlockTrial, type Landing } from './block-trial';
import { MARKET_CART } from './market-cart';

const BOARD_W = 190;
const BOARD_H = 150;
const BOARD_LEFT = -149;
const BOARD_UP = 350;

/** Bueyes: centro respecto al del carro, alto y lo que se meten en el agua. */
const OX_X = 238;
const OX_H = 122;
const WADE = 62;
/** Parte del viaje en la que suben a la orilla. */
const CLIMB = { from: 0.66, to: 0.84 };

/** Caja de 10 en el carro: ancho, alto y separación. */
const TEN = { w: 66, h: 34, dx: 84, dy: 52 };
const LOOSE = 32;

const FLY_MS = 560;
const LOOK_MS = 850;
const SLOT_MS = 420;
const LID_MS = 260;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Centro de cada hueco. */
  slots: { x: number; y: number }[];
}

/** Caja cerrada de diez granadas, de `w` × `h` px. */
function tenCrate(scene: Phaser.Scene, w: number, h: number): Phaser.GameObjects.Image {
  return bakeShared(scene, `roma-decena-${w}`, { x: -w / 2, y: -h / 2, width: w, height: h }, (g) => {
    g.fillStyle(art.frameColor(10)).fillRoundedRect(-w / 2, -h / 2, w, h, 4);
    g.fillStyle(0xf3dfb8).fillRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 3);
    g.fillStyle(0xc2383a);
    const dx = (w - 8) / 5;
    for (let k = 0; k < 10; k++) g.fillCircle(((k % 5) - 2) * dx, (k < 5 ? -1 : 1) * (h / 4 - 1), Math.min(dx, h / 2 - 3) * 0.44);
  });
}

class CartLook implements RideLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly body: Phaser.GameObjects.Container;
  private readonly oxen: Phaser.GameObjects.Image[] = [];
  private readonly wheels: Phaser.GameObjects.Image[] = [];
  private readonly boxes: Box[];
  /** Huecos por llenar, o sombras de lo que pide el cartel, para la segunda pista. */
  private readonly empty: Phaser.GameObjects.Image[] = [];
  private order: Phaser.GameObjects.Text | undefined;

  constructor(private readonly at: RideStage, private readonly plan: MarketCartChallenge, private readonly boat: boolean) {
    const { scene } = at;
    this.scene = scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(scene, (i) => at.block(i));
    this.drawFord();
    this.body = scene.add.container(0, 0);
    at.vehicle.add(this.body);
    if (boat) this.drawBoat();
    else this.drawCart();
    this.boxes = this.place();
    this.drawBoxes();
    this.drawBoard();
  }

  private drawFord(): void {
    const { scene, x, width, ground } = this.at;
    const h = 720 - ground;
    const back = scene.add.graphics().setDepth(DEPTH - 2);
    back.fillStyle(art.WATER_DARK).fillRect(x, ground, width, h);
    back.fillStyle(art.WATER).fillRect(x, ground, width, 46);
    back.fillStyle(art.WATER_LIGHT).fillRect(x, ground, width, 7);
    bakePiece(scene, back, { x, y: ground, width, height: h });
    const front = scene.add.graphics().setDepth(DEPTH + 1);
    front.fillStyle(art.WATER_DARK, 0.8).fillRect(x, ground + 44, width, h);
    front.fillStyle(art.WATER_LIGHT, 0.85);
    for (let k = 0, px = x + 24; px < x + width - 60; px += 92, k++) front.fillRoundedRect(px, ground + 52 + (k % 3) * 15, 40, 4, 2);
    bakePiece(scene, front, { x, y: ground, width, height: h });
  }

  private drawCart(): void {
    const { scene } = this.at;
    const w = this.at.deckWidth;
    for (const [dx, tint] of [[10, 0xd8c8b8], [0, 0xffffff]] as const) {
      const ox = scene.add.image(OX_X + dx * 2, WADE - dx, 'roma-buey').setOrigin(0.5, 1).setDisplaySize(OX_H * 1.5, OX_H).setTint(tint);
      this.oxen.push(ox);
      this.body.add(ox);
    }
    for (const x of [-88, 82]) {
      const wheel = scene.add.image(x, 42, 'roma-rueda').setDisplaySize(84, 84);
      this.wheels.push(wheel);
    }
    const g = scene.add.graphics();
    g.fillStyle(art.WOOD_DARK).fillRect(w / 2 - 10, 20, 60, 9);
    g.fillStyle(art.WOOD_DARK).fillRoundedRect(-w / 2, 0, w, 32, 6);
    g.fillStyle(art.WOOD).fillRoundedRect(-w / 2, 0, w, 24, 6);
    g.fillStyle(art.WOOD_LIGHT).fillRoundedRect(-w / 2, 0, w, 8, 4);
    this.body.add(bakePiece(scene, g, { x: -w / 2, y: 0, width: w + 56, height: 34 }));
    this.body.add(this.wheels);
  }

  private drawBoat(): void {
    const { scene } = this.at;
    const w = this.at.deckWidth;
    const g = scene.add.graphics();
    // Mástil y vela recogida por detrás de las cajas.
    g.fillStyle(art.WOOD_DARK).fillRect(104, -286, 10, 290).fillRect(36, -276, 146, 8);
    for (let k = 0; k < 6; k++) g.fillStyle(k % 2 ? art.TERRACOTTA : art.CREAM).fillRoundedRect(40 + k * 23, -270, 24, 74 + (k === 0 || k === 5 ? -8 : 0), 5);
    g.fillStyle(art.WOOD_DARK).fillPoints([{ x: -w / 2, y: 6 }, { x: w / 2 + 62, y: -34 }, { x: w / 2 + 44, y: 20 }, { x: w / 2 - 6, y: 66 }, { x: -w / 2 + 34, y: 66 }, { x: -w / 2 + 2, y: 34 }] as Phaser.Math.Vector2[], true);
    g.fillStyle(art.WOOD).fillPoints([{ x: -w / 2, y: 0 }, { x: w / 2 + 4, y: 0 }, { x: w / 2 + 62, y: -38 }, { x: w / 2 + 38, y: 14 }, { x: w / 2, y: 46 }, { x: -w / 2 + 24, y: 46 }] as Phaser.Math.Vector2[], true);
    g.fillStyle(art.GOLD).fillRect(-w / 2 + 12, 20, w + 14, 6);
    g.fillStyle(art.WOOD_LIGHT).fillRoundedRect(-w / 2, 0, w, 8, 4);
    this.body.add(bakePiece(scene, g, { x: -w / 2, y: -290, width: w + 66, height: 360 }));
  }

  /** Sitio de las cajas en la cubierta y de sus huecos. */
  private place(): Box[] {
    const { plan } = this;
    const cell = plan.size <= 3 ? 46 : 38;
    const { at, cols, rows } = art.spots(plan.size);
    const w = Math.max(64, cols * cell + 6);
    const h = rows * cell + 6;
    return plan.boxes.map((_, k) => {
      const x = (k - (plan.boxes.length - 1) / 2) * (w + 26);
      const y = -h / 2 - 8;
      return { x, y, w, h, slots: at.map((p) => ({ x: x + p.x * cell, y: y - 1 + p.y * cell })) };
    });
  }

  private get fruitSize(): number {
    return this.plan.size <= 3 ? 42 : 35;
  }

  private drawBoxes(): void {
    const { scene, plan } = this;
    this.boxes.forEach((b, k) => {
      this.body.add(art.crate(scene, b.w, b.h, art.frameColor(plan.size)).setPosition(b.x, b.y));
      b.slots.forEach((s, n) => {
        if (n < plan.boxes[k]!) {
          this.body.add(art.fruit(scene, this.fruitSize).setPosition(s.x, s.y));
          return;
        }
        const r = this.fruitSize * 0.42;
        const hole = bakeShared(scene, `roma-hueco-${Math.round(r)}`, { x: -r, y: -r, width: 2 * r, height: 2 * r }, (g) => {
          g.fillStyle(0xb98a5a).fillCircle(0, 0, r);
          g.fillStyle(0xdcbf8f).fillCircle(0, 0, r - 3);
        }).setPosition(s.x, s.y + 2);
        this.empty.push(hole);
        this.body.add(hole);
      });
    });
    if (plan.order === undefined) return;
    // Lo que pide el cartel, en sombra: solo se ve en la segunda pista.
    for (const { image, x, y } of this.onDeck(plan.options[plan.correct]!)) {
      const shadow = (image as Phaser.GameObjects.Image).setPosition(x, y).setVisible(false);
      this.empty.push(shadow);
      this.body.add(shadow);
    }
  }

  /** Cajas de 10 y fruta suelta colocadas en la cubierta, con coordenadas de la cubierta. */
  private onDeck(load: FruitLoad): Landing[] {
    const { scene } = this;
    const cols = Math.ceil(load.tens / 2);
    const looseCols = Math.ceil(load.ones / 3);
    const width = cols * TEN.dx + looseCols * LOOSE;
    const left = -width / 2;
    const tens = Array.from({ length: load.tens }, (_, k) => ({
      image: tenCrate(scene, TEN.w + 12, TEN.h + 12),
      x: left + (Math.floor(k / 2) + 0.5) * TEN.dx,
      y: -26 - (k % 2) * (TEN.dy - 2),
    }));
    const ones = Array.from({ length: load.ones }, (_, k) => ({
      image: art.fruit(scene, LOOSE),
      x: left + cols * TEN.dx + (Math.floor(k / 3) + 0.5) * LOOSE,
      y: -LOOSE / 2 - (k % 3) * LOOSE,
    }));
    return [...tens, ...ones];
  }

  private drawBoard(): void {
    const { scene, at, plan } = this;
    const left = at.sampleX + BOARD_LEFT;
    const cx = left + BOARD_W / 2;
    const cy = at.ground - BOARD_UP;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    for (const px of [left + 14, left + BOARD_W - 28]) g.fillStyle(art.WOOD_DARK).fillRect(px, cy, 14, BOARD_UP);
    art.paintSlab(g, left, cy - BOARD_H / 2, BOARD_W, BOARD_H);
    // Un toldo de puesto de mercado.
    for (let k = 0; k < 6; k++) {
      const w = (BOARD_W + 16) / 6;
      g.fillStyle(k % 2 ? art.CREAM : art.TERRACOTTA).fillRect(left - 8 + k * w, cy - BOARD_H / 2 - 22, w, 22).fillCircle(left - 8 + (k + 0.5) * w, cy - BOARD_H / 2, w / 2);
    }
    bakePiece(scene, g, { x: left - 8, y: cy - BOARD_H / 2 - 22, width: BOARD_W + 16, height: BOARD_UP + BOARD_H / 2 + 22 });
    if (plan.order !== undefined) {
      this.order = scene.add.text(cx, cy + 16, String(plan.order), { fontFamily: FONT, fontStyle: '800', fontSize: '76px', color: '#3b2a20' }).setOrigin(0.5).setDepth(DEPTH - 1);
      return;
    }
    // Así va una caja llena.
    const [b] = this.boxes;
    const model = scene.add.container(cx, cy + 14, [art.crate(scene, b!.w, b!.h, art.frameColor(plan.size))]).setDepth(DEPTH - 1);
    for (const s of b!.slots) model.add(art.fruit(scene, this.fruitSize).setPosition(s.x - b!.x, s.y - b!.y));
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    const { plan, scene } = this;
    const load = plan.options[i]!;
    const wide = plan.order !== undefined || plan.options.some((o) => o.ones > 2);
    const things: Phaser.GameObjects.Image[] = [];
    if (plan.order === undefined) {
      const cell = load.ones === 1 ? 60 : load.ones === 2 ? (wide ? 42 : 34) : load.ones === 5 ? 31 : 33;
      for (const p of art.spots(load.ones).at) things.push(art.fruit(scene, cell).setPosition(p.x * cell, art.FACE_Y + p.y * cell));
    } else {
      const two = load.tens > 3;
      const w = two ? 32 : 46;
      const rows = Math.min(3, two ? Math.ceil(load.tens / 2) : load.tens);
      const tensW = two ? 68 : 50;
      const looseCols = Math.ceil(load.ones / 3);
      const left = -(tensW + looseCols * 19) / 2;
      for (let k = 0; k < load.tens; k++) {
        const col = two ? k % 2 : 0;
        const row = two ? Math.floor(k / 2) : k;
        things.push(tenCrate(scene, w, 20).setPosition(left + w / 2 + col * 34, art.FACE_Y + (row - (rows - 1) / 2) * 23));
      }
      for (let k = 0; k < load.ones; k++) {
        const inCol = Math.min(3, load.ones - Math.floor(k / 3) * 3);
        things.push(art.fruit(scene, 20).setPosition(left + tensW + 10 + Math.floor(k / 3) * 19, art.FACE_Y + ((k % 3) - (inCol - 1) / 2) * 21));
      }
    }
    return [art.drawBlock(scene, wide ? art.WIDE : undefined), this.trial.hold(i, things)];
  }

  /** Lo del bloque `i` y su sitio, en coordenadas del mundo. */
  private landings(i: number): Landing[] {
    const { at, plan, scene } = this;
    const load = plan.options[i]!;
    let pieces: Landing[];
    if (plan.order !== undefined) pieces = this.onDeck(load);
    else {
      const last = this.boxes.length - 1;
      const box = this.boxes[last]!;
      const have = plan.boxes[last]!;
      pieces = Array.from({ length: load.ones }, (_, k) => {
        const slot = box.slots[have + k];
        // Lo que no cabe se amontona por encima del borde.
        const over = have + k - box.slots.length;
        return { image: art.fruit(scene, this.fruitSize), x: slot?.x ?? box.x + (over - 0.5) * 34, y: slot?.y ?? box.y - box.h / 2 - 24 };
      });
    }
    return pieces.map(({ image, x, y }) => ({ image: image.setDepth(DEPTH + 2), x: at.vehicle.x + x, y: at.ground + y }));
  }

  private bob(): void {
    this.scene.tweens.killTweensOf(this.body);
    this.body.y = 0;
    this.scene.tweens.add({ targets: this.body, y: 6, duration: 150, yoyo: true, ease: 'Sine.easeOut' });
  }

  private quiet(): void {
    this.trial.begin();
    for (const o of this.empty) {
      this.scene.tweens.killTweensOf(o);
      o.setAlpha(1).clearTint();
      if (this.plan.order !== undefined) o.setVisible(false);
    }
  }

  /** Primer fallo: la fruta no llena la caja, o no cabe, y vuelve a su bloque. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    const landed = this.trial.send(i, this.landings(i), FLY_MS, 240);
    this.trial.later(landed, () => {
      audio.sfx('bump');
      this.bob();
      if (this.order) this.scene.tweens.add({ targets: this.order, angle: { from: -7, to: 7 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => this.order!.setAngle(0) });
    });
    this.trial.later(landed + LOOK_MS, () => this.trial.goHome(FLY_MS));
    return landed + LOOK_MS + FLY_MS;
  }

  /** Segundo fallo y demostración: los huecos parpadean de uno en uno. */
  hint2(): number {
    this.quiet();
    const ms = this.empty.length > 5 ? SLOT_MS * 0.8 : SLOT_MS;
    this.empty.forEach((o, k) => {
      this.trial.later(k * ms, () => {
        audio.sfx('roma-flauta', { index: k });
        o.setVisible(true).setAlpha(1).setTint(0xffe28a);
        this.scene.tweens.add({ targets: o, alpha: 0.35, duration: ms / 3, yoyo: true, repeat: 1 });
      });
    });
    const end = this.empty.length * ms;
    this.trial.later(end + 900, () => this.quiet());
    return end + 300;
  }

  /** Acierto: la fruta llena la caja, las cajas se cierran y el carro queda listo. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    const { scene, at } = this;
    this.quiet();
    const pieces = this.landings(i);
    const landed = this.trial.send(i, pieces, FLY_MS, 240);
    this.trial.keep();
    scene.time.delayedCall(landed, () => {
      // Desde aquí viaja con el carro.
      this.trial.settle(pieces);
      for (const { image, x, y } of pieces) this.body.add(image.setPosition(x - at.vehicle.x, y - at.ground));
      audio.sfx('scale');
      this.bob();
      this.boxes.forEach((b, k) => {
        const w = b.w + 20;
        const lid = bakeShared(scene, `roma-tapa-${Math.round(w)}`, { x: -w / 2, y: -7, width: w, height: 14 }, (g) => {
          g.fillStyle(art.WOOD_DARK).fillRoundedRect(-w / 2, -7, w, 14, 5);
          g.fillStyle(art.WOOD_LIGHT).fillRoundedRect(-w / 2, -7, w, 9, 5);
        });
        lid.setPosition(b.x, b.y - b.h / 2 - 60).setAlpha(0);
        this.body.add(lid);
        scene.tweens.add({ targets: lid, y: b.y - b.h / 2 - 10, alpha: 1, delay: k * 140, duration: LID_MS, ease: 'Quad.easeIn', onComplete: () => audio.sfx('bump') });
      });
    });
    return landed + LID_MS + 200;
  }

  onRide(progress: number): void {
    if (this.boat) {
      // Solo sube y baja: inclinada, algunos motores recortan la fruta y el casco.
      this.body.y = Math.sin(progress * Math.PI * 6) * 4;
      return;
    }
    const step = progress * Math.PI * 14;
    for (const w of this.wheels) w.angle = progress * 746;
    const climb = Math.min(1, Math.max(0, (progress - CLIMB.from) / (CLIMB.to - CLIMB.from)));
    for (let k = 0; k < this.oxen.length; k++) {
      const ox = this.oxen[k]!;
      ox.y = WADE * (1 - climb) - (k ? 0 : 10) - Math.abs(Math.sin(step + k)) * 5;
      ox.angle = Math.sin(step + k) * 1.2;
    }
  }

  onArrive(): void {
    this.body.y = 0;
    this.oxen.forEach((ox, k) => {
      ox.setAngle(0);
      if (!this.boat) ox.y = k ? 0 : -10;
    });
  }
}

const mechanicOf = (boat: boolean): ChallengeMechanic =>
  transporte<MarketCartChallenge>({
    size: MARKET_CART,
    speed: 180,
    planner: (band, rng, grade) => {
      const next = marketCarts(band, rng);
      return ({ demo }) => next(grade ?? (demo ? 1 : 2));
    },
    options: (plan) => plan.options.length,
    look: (stage, plan) => new CartLook(stage, plan, boat),
  });

export const marketCart = mechanicOf(false);
/** La del castillo: el depósito se cruza en barca. */
export const marketBoat = mechanicOf(true);
