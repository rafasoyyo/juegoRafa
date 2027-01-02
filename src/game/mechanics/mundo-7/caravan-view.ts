/**
 * Reto «La caravana» (`docs/MUNDO-7.md`, reto C): a la vista del niño llegan o se van camellos, y la caravana espera
 * saber cuántos quedan. Desde los 7 años entran y salen de una jaima con su número, en dos veces. En el castillo los
 * camellos son de madera, con ruedas: mismas reglas, otro dibujo.
 */

import type Phaser from 'phaser';
import { caravans, type CaravanChallenge } from '../../../learning/challenges/caravan';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { transporte, type RideLook, type RideStage } from '../../challenges/pieces/transporte';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { CARAVAN } from './caravan';
import { PipStrip } from './pip-strip';

/** Explanada de la manada: borde izquierdo respecto a la muestra, ancho y altura de su línea de arena. */
const LEFT = -200;
const W = 250;
const FIELD_UP = 172;
/** La jaima, desde los 7 años. */
const TENT_H = 205;

/** Lo que tarda un camello en llegar o irse, y la espera entre una función y otra. */
const WALK_MS = 1100;
const STEP_MS = 260;
const REST_MS = 1900;
const PIP_MS = 190;
/** Parte del viaje en la que suben a la orilla. */
const CLIMB = { from: 0.72, to: 0.9 };

interface Beast {
  image: Phaser.GameObjects.Image;
  x: number;
  y: number;
}

class CaravanLook implements RideLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly key: string;
  private readonly herd: Beast[];
  private readonly bearers: Phaser.GameObjects.Image[] = [];
  private readonly deck: Phaser.GameObjects.Container;
  private sign: Phaser.GameObjects.Text | undefined;
  private strip: PipStrip | undefined;
  private turn = 0;
  private done = false;

  constructor(private readonly at: RideStage, private readonly plan: CaravanChallenge, private readonly wooden: boolean) {
    const { scene } = at;
    this.scene = scene;
    this.key = wooden ? 'arabes-camello-madera' : 'arabes-camello';
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.drawValley();
    this.drawField();
    this.deck = scene.add.container(0, 0);
    at.vehicle.add(this.deck);
    this.drawLitter();
    this.herd = this.hidden ? this.walkers() : this.grid();
    this.reset();
    this.loop();
  }

  /** Dos cambios: la manada está dentro de la jaima. */
  private get hidden(): boolean {
    return this.plan.changes.length > 1;
  }
  private get total(): number {
    return this.plan.options[this.plan.correct]!;
  }
  private get left(): number {
    return this.at.sampleX + LEFT;
  }
  private get field(): number {
    return this.at.ground - FIELD_UP;
  }

  private drawValley(): void {
    const { scene, x, width, ground } = this.at;
    const h = 720 - ground;
    const back = scene.add.graphics().setDepth(DEPTH - 2);
    const [deep, mid, top] = this.wooden ? [0x5b2e20, 0x8a5e38, 0xb07e4e] : [0xb97c4c, 0xd9a767, 0xf0d19c];
    back.fillStyle(deep).fillRect(x, ground, width, h);
    back.fillStyle(mid).fillRect(x, ground + 34, width, h - 34);
    for (let k = 0; k < 6; k++) back.fillStyle(mid).fillEllipse(x + (k + 0.5) * (width / 6), ground + 36, width / 5, 26);
    bakePiece(scene, back, { x, y: ground, width, height: h });
    const front = scene.add.graphics().setDepth(DEPTH + 1);
    front.fillStyle(mid).fillRect(x, ground + 82, width, h - 82);
    for (let k = 0; k < 9; k++) {
      front.fillStyle(mid).fillEllipse(x + (k + 0.5) * (width / 9), ground + 84, width / 8, 18);
      front.fillStyle(top, 0.8).fillRoundedRect(x + 24 + k * (width / 9), ground + 84 + (k % 2) * 8, 44, 4, 2);
    }
    bakePiece(scene, front, { x, y: ground + 60, width, height: h - 60 });
  }

  /** Donde está la manada: una duna y el guía; con dos cambios, la jaima y su número. */
  private drawField(): void {
    const { scene, at, left, field } = this;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    if (this.wooden) {
      g.fillStyle(art.WOOD_DARK).fillRoundedRect(left, field, W, FIELD_UP + 4, 8);
      g.fillStyle(art.WOOD).fillRoundedRect(left + 6, field + 14, W - 12, FIELD_UP - 20, 6);
      g.fillStyle(art.WOOD_LIGHT).fillRect(left - 6, field, W + 12, 14);
      for (let k = 0; k < 3; k++) art.paintStar(g, left + W * ((k + 0.5) / 3), field + 92, 26, art.GOLD);
    } else {
      g.fillStyle(0xc98f5e).fillEllipse(left + W / 2, field + 70, W + 70, 150);
      g.fillStyle(art.SAND).fillEllipse(left + W / 2, field + 62, W + 60, 140);
      g.fillStyle(0xdcb984).fillRect(left - 30, field + 74, W + 60, FIELD_UP - 74);
      g.fillStyle(0xf3e0b8).fillRoundedRect(left + 20, field + 12, W - 70, 5, 2).fillRoundedRect(left + 70, field + 40, 90, 5, 2);
    }
    bakePiece(scene, g, { x: left - 36, y: field - 12, width: W + 72, height: FIELD_UP + 16 });
    if (!this.hidden) return;
    const cx = left + W / 2 + 14;
    art.stand(scene, 'arabes-jaima', cx, field + 20, TENT_H).setDepth(DEPTH + 1);
    const plate = scene.add.graphics().setDepth(DEPTH + 1);
    art.paintPanel(plate, cx - 48, field - TENT_H - 46, 96, 74);
    bakePiece(scene, plate, { x: cx - 48, y: field - TENT_H - 46, width: 96, height: 82 });
    this.sign = art.digits(scene, this.plan.start, 54).setPosition(cx, field - TENT_H - 10).setDepth(DEPTH + 2);
  }

  /** La litera: dos camellos llevan la cubierta a la altura del suelo. */
  private drawLitter(): void {
    const { scene } = this.at;
    const w = this.at.deckWidth;
    for (const bx of [-70, 92]) {
      const c = scene.add.image(bx, 112, this.key).setOrigin(0.5, 1).setDisplaySize(190, 160);
      this.bearers.push(c);
      this.deck.add(c);
    }
    const g = scene.add.graphics();
    g.fillStyle(art.WOOD_DARK).fillRoundedRect(-w / 2, 0, w, 16, 6);
    art.paintFrieze(g, -w / 2 + 4, 4, w - 8, 18);
    g.fillStyle(art.CLAY).fillRect(-w / 2 + 4, 24, w - 8, 12);
    for (let x = -w / 2 + 12; x < w / 2 - 6; x += 18) g.fillStyle(art.GOLD).fillTriangle(x - 7, 36, x + 7, 36, x, 48);
    this.deck.add(bakePiece(scene, g, { x: -w / 2, y: 0, width: w, height: 50 }));
  }

  private beast(x: number, y: number, w: number): Beast {
    const image = this.scene.add.image(x, y, this.key).setOrigin(0.5, 1).setDepth(DEPTH - 1);
    image.setScale(w / image.width);
    return { image, x, y };
  }

  /** Los camellos a la vista, en filas: los que están y, detrás, los que llegan. */
  private grid(): Beast[] {
    const { plan, left, field } = this;
    const most = Math.max(plan.start, this.total);
    const per = most <= 3 ? most : most <= 6 ? 3 : most <= 8 ? 4 : 5;
    const rows = Math.ceil(most / per);
    const w = Math.min(104, (W + 10) / per, rows > 1 ? 82 : 200);
    return art.range(most).map((k) => {
      const row = Math.floor(k / per);
      const inRow = Math.min(per, most - row * per);
      return this.beast(left + W / 2 + 10 + ((k % per) - (inRow - 1) / 2) * w, field + 46 - (rows - 1 - row) * w * 0.9, w * 0.98);
    });
  }

  /** Los que entran o salen de la jaima. */
  private walkers(): Beast[] {
    const most = Math.max(...this.plan.changes.map(Math.abs));
    return art.range(most).map(() => this.beast(this.left + W / 2, this.field + 44, 74));
  }

  private place(): void {
    for (const b of this.herd) {
      this.scene.tweens.killTweensOf(b.image);
      b.image.setPosition(b.x, b.y).setAlpha(1).setFlipX(false);
    }
  }

  /** Como al principio: antes de que llegue o se vaya nadie. */
  private reset(): void {
    this.place();
    if (this.hidden) {
      this.herd.forEach((b) => b.image.setVisible(false));
      this.sign?.setText(String(this.plan.start));
    } else this.herd.forEach((b, k) => b.image.setVisible(k < this.plan.start));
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
  }

  /** Cuenta el cambio; `slow` veces más despacio. Devuelve lo que dura (ms). */
  private play(slow: number, loud: boolean): number {
    const { plan } = this;
    this.reset();
    let at = 700;
    if (this.hidden) {
      for (const d of plan.changes) at += this.visit(d, at, slow, loud) + 500 * slow;
      // El número tapado: lo que queda es la pregunta.
      return at;
    }
    const d = plan.changes[0]!;
    const moving = d > 0 ? this.herd.slice(plan.start, plan.start + d) : this.herd.slice(plan.start + d, plan.start).reverse();
    moving.forEach((b, k) => {
      this.later(at + k * STEP_MS * slow, () => {
        if (loud) audio.sfx('arabes-cascabel', { index: k });
        const out = this.left - 130;
        b.image.setVisible(true).setFlipX(d < 0);
        // Llegan por la izquierda, como Rufo, y por ahí se van.
        this.scene.tweens.add({ targets: b.image, x: d > 0 ? { from: out, to: b.x } : { from: b.x, to: out }, alpha: d > 0 ? { from: 0, to: 1 } : { from: 1, to: 0 }, duration: WALK_MS * slow, ease: 'Sine.easeInOut' });
      });
    });
    return at + moving.length * STEP_MS * slow + WALK_MS * slow;
  }

  /** `d` camellos entran en la jaima, o salen de ella. */
  private visit(d: number, from: number, slow: number, loud: boolean): number {
    const n = Math.abs(d);
    const door = this.left + W / 2 + 14;
    const out = this.left - 120;
    this.later(from, () => this.sign?.setText('?'));
    art.range(n).forEach((k) => {
      this.later(from + k * STEP_MS * 1.5 * slow, () => {
        const { image } = this.herd[k]!;
        if (loud) audio.sfx('arabes-cascabel', { index: k });
        image.setVisible(true).setFlipX(d < 0);
        this.scene.tweens.add({ targets: image, x: d > 0 ? { from: out, to: door } : { from: door, to: out }, duration: WALK_MS * slow, ease: 'Linear', onComplete: () => image.setVisible(false) });
      });
    });
    return n * STEP_MS * 1.5 * slow + WALK_MS * slow;
  }

  /** Mientras no se responde, se repite; con sonido solo la primera vez que se ve entera. */
  private loop(): void {
    let heard = false;
    const again = (): void => {
      if (this.done) return;
      const view = this.scene.cameras.main.worldView;
      const seen = view.width > 0 && this.left > view.x - 40 && this.left + W < view.right + 40;
      if (!seen) {
        this.later(400, again);
        return;
      }
      const ms = this.play(1, !heard);
      heard = true;
      this.later(ms + REST_MS, again);
    };
    this.later(300, again);
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    const { scene, plan } = this;
    const n = plan.options[i]!;
    if (this.hidden) return [art.drawBlock(scene), art.digits(scene, n, 50).setY(art.FACE_Y)];
    return [art.drawBlock(scene), art.dots(scene, n, n <= 2 ? 11 : n <= 6 ? 9 : 7).setY(art.FACE_Y)];
  }

  /** Dos filas: los camellos que quedan y los que dice el bloque, uno debajo de otro. */
  private compare(chosen: number, slow = 1): number {
    const { total } = this;
    // Empieza a la derecha de Lalo, que tapa la muestra justo encima.
    const most = Math.max(total, chosen);
    const strip = new PipStrip(this.scene, this.at.sampleX + 76 + (Math.min(32, Math.floor(368 / most)) * most) / 2, this.at.ground - 400, 400, [{ n: total, color: art.GOLD_DARK }, { n: chosen, color: art.COBALT }], DEPTH + 3);
    this.strip = strip;
    const ms = (most > 10 ? PIP_MS * 0.6 : PIP_MS) * slow;
    for (let k = 0; k < most; k++) {
      this.later(k * ms, () => {
        if (k < total) audio.sfx('arabes-cascabel', { index: k });
        strip.show(0, k);
        strip.show(1, k);
      });
    }
    this.later(most * ms, () => (chosen > total ? strip.blink(1, total) : strip.blink(0, chosen)));
    return most * ms;
  }

  /** Los camellos como quedan al final. */
  private settled(): void {
    this.place();
    if (this.hidden) this.herd.forEach((b) => b.image.setVisible(false));
    else this.herd.forEach((b, k) => b.image.setVisible(k < this.total));
  }

  /** Primer fallo: los que quedan se cuentan con cascabeles, al lado de lo que dice el bloque. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    this.settled();
    const ms = this.compare(this.plan.options[i]!);
    if (!this.hidden) art.range(this.total).forEach((k) => this.later((k * ms) / this.total, () => this.hop(k)));
    this.later(ms + 1800, () => {
      this.quiet();
      this.reset();
      this.loop();
    });
    return ms + 1300;
  }

  /** Segundo fallo y demostración: se repite despacio quién llega y quién se va. */
  hint2(): number {
    this.quiet();
    const ms = this.play(1.6, true);
    this.later(ms + REST_MS * 1.3, () => this.loop());
    return ms + 300;
  }

  private hop(k: number): void {
    const b = this.herd[k];
    if (b) this.scene.tweens.add({ targets: b.image, y: { from: b.y, to: b.y - 12 }, duration: 120, yoyo: true });
  }

  /** Acierto: la manada saluda y la litera espera a Rufo. */
  onCorrect(): number {
    this.quiet();
    this.done = true;
    this.settled();
    this.sign?.setText(String(this.total));
    if (this.sign) this.scene.tweens.add({ targets: this.sign, scale: 1.25, duration: 160, yoyo: true });
    if (!this.hidden) art.range(this.total).forEach((k) => this.scene.time.delayedCall(k * 60, () => this.hop(k)));
    audio.sfx('scale');
    for (let k = 0; k < 4; k++) this.scene.time.delayedCall(k * 120, () => audio.sfx('arabes-cascabel', { index: k * 2 }));
    this.scene.tweens.add({ targets: this.deck, y: -6, duration: 160, yoyo: true, repeat: 1 });
    return 560;
  }

  onRide(progress: number): void {
    const step = progress * Math.PI * 16;
    const climb = Math.min(1, Math.max(0, (progress - CLIMB.from) / (CLIMB.to - CLIMB.from)));
    for (let k = 0; k < this.bearers.length; k++) {
      const c = this.bearers[k]!;
      c.y = 112 - Math.abs(Math.sin(step + k)) * (this.wooden ? 2 : 5);
      // El de delante sube a la orilla; el otro se queda en el valle hasta el final.
      if (k === 1) c.y -= climb * 8;
    }
    if (Math.floor(progress * 9) !== this.rung) {
      this.rung = Math.floor(progress * 9);
      audio.sfx(this.wooden ? 'bump' : 'arabes-cascabel', { index: this.rung % 3 });
    }
  }
  private rung = 0;

  onArrive(): void {
    for (const c of this.bearers) c.y = 112;
  }
}

const mechanicOf = (wooden: boolean): ChallengeMechanic =>
  transporte<CaravanChallenge>({
    size: CARAVAN,
    speed: 190,
    planner: (band, rng, grade) => {
      const next = caravans(band, rng);
      return ({ demo }) => next(grade ?? (demo ? 1 : 2));
    },
    options: (plan) => plan.options.length,
    look: (stage, plan) => new CaravanLook(stage, plan, wooden),
  });

export const caravan = mechanicOf(false);
/** La del castillo: en una biblioteca no caben camellos. */
export const woodenCaravan = mechanicOf(true);
