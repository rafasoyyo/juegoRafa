/**
 * Reto «La puerta de las monedas» (`docs/MUNDO-7.md`, reto B): el mercader vende algo por tantos puntos. Cada golpe
 * echa en el mostrador la moneda de su bloque, y pagar justo abre la puerta. Desde los 7 años el mostrador tiene los
 * huecos contados, y a veces una moneda ya puesta: hay que pagar de la forma que pide.
 */

import type Phaser from 'phaser';
import { COINS, coinGates, payRule, type CoinGateChallenge } from '../../../learning/challenges/coin-gate';
import { solution } from '../../../learning/challenges/ladder';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { pared, type WallStage } from '../../challenges/pieces/pared';
import type { PieceLook } from '../../challenges/pieces/piece-view';
import { bakePiece, bakeShared } from '../../ui/bake';
import * as art from './art';
import { COIN_GATE, FRONT_END, FRONT_LEFT } from './coin-gate';
import { PipStrip } from './pip-strip';

/** Mostrador y cartel: borde izquierdo respecto a la muestra y ancho. */
const LEFT = -196;
const W = 236;
const COUNTER_H = 132;
const SIGN_H = 150;
const SIGN_UP = 448;
const COIN_R = 17;

const FLY_MS = 380;
const PRICE_MS = 900;
const PIP_MS = 190;
const OPEN_MS = 620;

/** Lo que se vende, con su alto en el cartel. */
const GOODS = [
  ['jarra', 84],
  ['naranja', 66],
  ['farol', 92],
  ['cesta', 62],
  ['saco', 80],
  ['estrella8', 76],
] as const;

const COIN_COLOR: Readonly<Record<number, number>> = { 1: art.CLAY, 2: 0x76829a, 5: art.GOLD_DARK };

class GateLook implements PieceLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly seller: Phaser.GameObjects.Image;
  private readonly leaves: Phaser.GameObjects.Image[];
  private readonly price: Phaser.GameObjects.Container;
  /** Monedas echadas, con el golpe que las echó. */
  private coins: { image: Phaser.GameObjects.Image; block: number }[] = [];
  private paidHits = 0;
  private strip: PipStrip | undefined;
  private turn = 0;

  constructor(private readonly at: WallStage, private readonly plan: CoinGateChallenge) {
    const { scene } = at;
    this.scene = scene;
    this.rule = payRule(plan);
    this.options = plan.amounts.length;
    this.leaves = this.drawGate();
    this.seller = art.stand(scene, 'arabes-mercader', this.cx + 56, at.ground - 12, 214).setDepth(DEPTH - 2);
    this.drawCounter();
    this.price = this.drawSign();
  }

  private get cx(): number {
    return this.at.sampleX + LEFT + W / 2;
  }
  private get digits(): boolean {
    return this.plan.holes !== undefined;
  }

  private drawGate(): Phaser.GameObjects.Image[] {
    const { scene, at } = this;
    const { x, width, ground } = at;
    const left = x - FRONT_LEFT;
    const w = FRONT_LEFT + FRONT_END;
    const cx = x + width / 2;
    const [aw, ah] = [width - 44, at.height - 70];
    // Detrás de la puerta, el patio del otro lado.
    const back = scene.add.graphics().setDepth(DEPTH - 2);
    back.fillStyle(0xfff0cc).fillRect(x, ground - at.height, width, at.height);
    back.fillStyle(0xbcd8c8).fillRect(x, ground - 130, width, 130);
    bakePiece(scene, back, { x, y: ground - at.height, width, height: at.height });

    const leaf = (side: 1 | -1): Phaser.GameObjects.Image => {
      const half = width / 2 - 10;
      const g = scene.add.graphics();
      const from = side < 0 ? 0 : -half;
      g.fillStyle(art.WOOD_DARK).fillRect(from, -ah - 8, half, ah + 8);
      g.fillStyle(art.WOOD);
      for (let k = 0; k < 3; k++) g.fillRect(from + 4 + (k * half) / 3, -ah - 8, half / 3 - 4, ah + 8);
      for (const y of [-ah * 0.72, -ah * 0.45, -ah * 0.18]) art.paintStar(g, from + half / 2, y, 17, art.GOLD);
      g.fillStyle(art.GOLD_DARK).fillCircle(side < 0 ? half - 12 : -half + 12, -ah * 0.32, 7);
      return bakePiece(scene, g, { x: from, y: -ah - 8, width: half, height: ah + 8 }).setPosition(side < 0 ? x + 10 : x + width - 10, ground).setDepth(DEPTH - 1);
    };
    const leaves = [leaf(-1), leaf(1)];

    // El muro por delante, con el arco recortado: son trozos a los lados y por encima.
    const front = scene.add.graphics().setDepth(DEPTH + 1);
    const top = 66;
    front.fillStyle(0xd98f63).fillRect(left, top, w, ground - ah - 6 - top);
    front.fillRect(left, top, x + 20 - left, ground - top).fillRect(x + width - 20, top, left + w - x - width + 20, ground - top);
    front.fillStyle(0xe9a97f).fillRect(left, top, 12, ground - top);
    art.paintMerlons(front, left, top, w, 30, 0xd98f63);
    art.paintFrieze(front, left, top + 16, w, 26);
    this.paintSpandrels(front, cx, ground, aw, ah);
    for (const sx of [x - 2, x + width + 2]) art.paintFrieze(front, sx - 9, ground - 60, 18, 18);
    bakePiece(scene, front, { x: left - 6, y: 20, width: w + 12, height: ground - 20 });
    return leaves;
  }

  /** Lo que queda entre el arco de herradura y su marco, y las dovelas. */
  private paintSpandrels(g: Phaser.GameObjects.Graphics, cx: number, base: number, w: number, h: number): void {
    const r = w * 0.58;
    const cy = base - h + r;
    const edge = w / 2 + 24;
    const ring = 15;
    const steps = 30;
    g.fillStyle(0xd98f63);
    for (let k = 0; k < steps; k++) {
      const [x0, x1] = [-edge + (2 * edge * k) / steps, -edge + (2 * edge * (k + 1)) / steps];
      const y = (x: number): number => cy - Math.sqrt(Math.max(0, r * r - x * x));
      const low = Math.min(y(x0), y(x1));
      if (Math.abs(x0) < r || Math.abs(x1) < r) g.fillRect(cx + x0, cy - r - ring - 30, x1 - x0 + 1, low - cy + r + ring + 30);
      else g.fillRect(cx + x0, cy - r - ring - 30, x1 - x0 + 1, r + ring + 60);
    }
    const [a0, a1] = [Math.PI * 0.92, Math.PI * 2.08];
    const n = 13;
    for (let k = 0; k < n; k++) {
      const [s, e] = [a0 + ((a1 - a0) * k) / n, a0 + ((a1 - a0) * (k + 1)) / n];
      const p = (d: number, t: number): { x: number; y: number } => ({ x: cx + Math.cos(t) * d, y: cy + Math.sin(t) * d });
      g.fillStyle(k % 2 ? art.WHITE : art.COBALT);
      art.poly(g, [p(r - 2, s), p(r + ring, s), p(r + ring, e), p(r - 2, e)]);
    }
  }

  private drawCounter(): void {
    const { scene, at, plan } = this;
    const left = at.sampleX + LEFT;
    const top = at.ground - COUNTER_H;
    const g = scene.add.graphics().setDepth(DEPTH - 1);
    g.fillStyle(art.WOOD_DARK).fillRoundedRect(left, top, W, COUNTER_H, 8);
    g.fillStyle(art.WOOD).fillRoundedRect(left + 4, top + 12, W - 8, COUNTER_H - 12, 6);
    g.fillStyle(art.WOOD_LIGHT).fillRoundedRect(left - 6, top, W + 12, 14, 5);
    g.fillStyle(0xf3e3c4).fillRoundedRect(left + 10, top + 24, W - 20, COUNTER_H - 38, 10);
    bakePiece(scene, g, { x: left - 6, y: top, width: W + 12, height: COUNTER_H });
    if (plan.paid > 0) {
      const p = this.slot(0);
      art.coin(scene, plan.paid, COIN_R).setPosition(p.x, p.y).setDepth(DEPTH);
    }
    for (let k = 0; k < (plan.holes ?? 0); k++) {
      const p = this.slot(k + (plan.paid > 0 ? 1 : 0));
      bakeShared(scene, 'arabes-moneda-hueco', { x: -20, y: -20, width: 40, height: 40 }, (h) => {
        h.fillStyle(0xcfae7c).fillCircle(0, 0, COIN_R + 2);
        h.fillStyle(0xe6cf9f).fillCircle(0, 1, COIN_R - 2);
      }).setPosition(p.x, p.y).setDepth(DEPTH - 1);
    }
  }

  /** Sitio de la moneda `k`: en dos filas si pueden ser muchas; si los huecos están contados, en una. */
  private slot(k: number): { x: number; y: number } {
    const y = this.at.ground - COUNTER_H + 71;
    if (this.digits) {
      const n = this.plan.holes! + (this.plan.paid > 0 ? 1 : 0);
      return { x: this.cx + (k - (n - 1) / 2) * 42, y };
    }
    return { x: this.cx + ((k % 5) - 2) * 40, y: y + (k < 5 ? -21 : 21) };
  }

  /** Cartel con lo que se vende y su precio: puntos, o la cifra desde los 7 años. */
  private drawSign(): Phaser.GameObjects.Container {
    const { scene, at, plan, cx } = this;
    const left = at.sampleX + LEFT;
    const top = at.ground - SIGN_UP;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    for (const px of [left + 8, left + W - 20]) g.fillStyle(art.WOOD_DARK).fillRect(px, top + 20, 12, SIGN_UP - COUNTER_H);
    art.paintPanel(g, left, top, W, SIGN_H);
    for (let k = 0; k < 7; k++) {
      const s = (W + 16) / 7;
      g.fillStyle(k % 2 ? art.WHITE : art.GREEN).fillRect(left - 8 + k * s, top - 18, s, 22).fillCircle(left - 8 + (k + 0.5) * s, top + 4, s / 2);
    }
    bakePiece(scene, g, { x: left - 8, y: top - 18, width: W + 16, height: SIGN_UP - COUNTER_H + 20 });
    const y = top + SIGN_H / 2 + 10;
    const [key, h] = GOODS[Math.floor(plan.price + at.x) % GOODS.length] ?? GOODS[0];
    // El precio, a la izquierda: a la derecha se posa Lalo en las pistas.
    const thing = scene.add.image(cx + 66, y, `arabes-${key}`).setDepth(DEPTH - 1);
    thing.setScale(h / thing.height);
    const dots = this.digits ? art.digits(scene, plan.price, 78) : art.dots(scene, plan.price, plan.price > 6 ? 9 : 12, art.CLAY, plan.price > 4 ? 4 : plan.price === 4 ? 2 : undefined);
    return scene.add.container(cx - 46, y, [dots]).setDepth(DEPTH - 1);
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    const { scene, plan } = this;
    const n = plan.amounts[i]!;
    // Con 3-4 años, el 2 son dos monedas de 1.
    if (this.onlyOnes) return [art.drawBlock(scene), ...art.range(n).map((k) => art.coin(scene, 1, n === 1 ? 27 : 19).setPosition((k - (n - 1) / 2) * 36, art.FACE_Y + (n === 1 ? 0 : k ? 10 : -10)))];
    return [art.drawBlock(scene), art.coin(scene, n, 30).setY(art.FACE_Y)];
  }

  private get onlyOnes(): boolean {
    return this.plan.amounts.length < COINS.length;
  }

  progress(hits: readonly number[]): void {
    const { scene } = this;
    if (hits.length <= this.paidHits) {
      // Las monedas vuelven a su bloque.
      this.paidHits = hits.length;
      for (const { image, block } of this.coins.splice(0)) {
        const home = this.at.block(block);
        scene.tweens.killTweensOf(image);
        scene.tweens.add({ targets: image, x: home.x, y: home.y, scale: 0.5, duration: FLY_MS, ease: 'Sine.easeInOut', onComplete: () => image.destroy() });
      }
      return;
    }
    for (const block of hits.slice(this.paidHits)) {
      const from = this.at.block(block);
      const values = this.onlyOnes ? Array<number>(this.plan.amounts[block]!).fill(1) : [this.plan.amounts[block]!];
      for (const v of values) {
        const p = this.slot(this.coins.length + (this.plan.paid > 0 ? 1 : 0));
        const image = art.coin(scene, v, COIN_R).setPosition(from.x, from.y).setDepth(DEPTH + 2);
        this.coins.push({ image, block });
        scene.tweens.add({ targets: image, x: p.x, y: p.y, duration: FLY_MS, ease: 'Quad.easeIn', onComplete: () => audio.sfx('arabes-moneda', { index: this.coins.length }) });
      }
    }
    this.paidHits = hits.length;
  }

  private later(ms: number, run: () => void): void {
    const { turn } = this;
    this.scene.time.delayedCall(ms, () => {
      if (turn === this.turn) run();
    });
  }

  private quiet(): void {
    this.turn++;
    this.strip?.destroy();
    this.strip = undefined;
    this.scene.tweens.killTweensOf(this.price);
    this.price.setScale(1);
  }

  /** Primer fallo: el precio late; las monedas vuelven después (`progress`). */
  hint1(): number {
    this.quiet();
    this.scene.tweens.add({ targets: this.price, scale: 1.2, delay: FLY_MS, duration: 170, yoyo: true, repeat: 2, ease: 'Sine.easeInOut' });
    this.later(FLY_MS, () => audio.sfx('bump'));
    return FLY_MS + PRICE_MS;
  }

  /** Segundo fallo y demostración: los puntos del precio, y debajo los de las monedas que lo tapan justo. */
  hint2(): number {
    this.quiet();
    const { plan } = this;
    const way = [...(plan.paid > 0 ? [plan.paid] : []), ...solution(this.rule).map((i) => plan.amounts[i]!)];
    const colors = way.flatMap((v) => Array<number>(v).fill(COIN_COLOR[this.onlyOnes ? 1 : v] ?? art.CLAY));
    const strip = new PipStrip(this.scene, this.at.sampleX + 110, this.at.ground - 250, 380, [{ n: plan.price, color: art.COBALT }, { n: plan.price, color: (k) => colors[k] ?? art.CLAY }], DEPTH + 3);
    this.strip = strip;
    for (let k = 0; k < plan.price; k++) strip.show(0, k);
    let at = 420;
    let k = 0;
    way.forEach((v, c) => {
      const from = k;
      this.later(at, () => {
        audio.sfx('arabes-moneda', { index: c + 1 });
        for (let p = from; p < from + v; p++) strip.show(1, p);
      });
      k += v;
      at += PIP_MS + 260;
    });
    this.later(at + 1700, () => this.quiet());
    return at + 700;
  }

  /** Acierto: el mercader asiente y las dos hojas se abren. */
  onCorrect(): number {
    const { scene } = this;
    this.quiet();
    scene.time.delayedCall(FLY_MS, () => {
      audio.sfx('arabes-monedas');
      scene.tweens.add({ targets: this.seller, y: this.seller.y + 9, duration: 150, yoyo: true, repeat: 1, ease: 'Sine.easeInOut' });
      audio.sfx('gate');
      scene.tweens.add({ targets: this.leaves, scaleX: 0.12, duration: OPEN_MS, ease: 'Sine.easeInOut' });
    });
    return FLY_MS + OPEN_MS;
  }
}

export const coinGateMechanic: ChallengeMechanic = pared<CoinGateChallenge>({
  size: COIN_GATE,
  planner: (band, rng, grade) => {
    const next = coinGates(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.amounts.length,
  look: (stage, plan) => new GateLook(stage, plan),
});
