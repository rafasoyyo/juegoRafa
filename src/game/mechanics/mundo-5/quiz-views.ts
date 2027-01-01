/**
 * Vistas propias de «El número de los palitos» y «La carga del barco»: hacen falta porque su pista cuenta en
 * el propio dibujo (las asas se abren en palitos y la carga se baja de la barca). El resto es como en las demás.
 */

import type Phaser from 'phaser';
import type { Sign } from '../../../learning/challenges/egypt-signs';
import type { OperationVisual } from '../../../learning/quiz/sums';
import type { HintKind, Question } from '../../../learning/quiz/types';
import { audio } from '../../audio/audio-engine';
import { COLORS } from '../../config';
import { drawExtraVisual } from '../../ui/quiz/art';
import { ViewBase, type DrawResult, type QuizView, type ViewHost } from '../../ui/quiz/view';
import { digits } from '../../ui/round-button';
import { OCHRE, paintSlab, signImage } from './art';
import { CountableNumeral } from './numeral-art';

/** Centro y alto del modelo. */
const Y = 270;
const SLAB_H = 176;
const SIGN_CSS = '#B23F26';
/** Contar todo dura más o menos esto, sin pasar de estos ritmos por cosa. */
const COUNT_MS = 3800;
const STEP_MS = { min: 75, max: 300 };
export const STAY_MS = 900;

export const stepFor = (n: number): number => Math.min(STEP_MS.max, Math.max(STEP_MS.min, COUNT_MS / n));

export abstract class PromptView extends ViewBase {
  protected put(...objects: Phaser.GameObjects.GameObject[]): void {
    this.host.layer.add(objects);
  }

  protected get cx(): number {
    return this.host.width / 2;
  }

  protected result(): DrawResult {
    return { slots: new Map(), anchor: { x: this.cx, y: Y } };
  }

  protected slab(x: number, w: number): void {
    const g = this.scene.add.graphics();
    paintSlab(g, x - w / 2, Y - SLAB_H / 2, w, SLAB_H);
    this.put(g);
  }

  /** «= ?», con el signo en `x`. */
  protected equals(x: number): void {
    const s = 96;
    const g = this.scene.add.graphics();
    g.fillStyle(COLORS.white).fillRoundedRect(x + 36, Y - s / 2, s, s, 20);
    g.lineStyle(5, COLORS.coral).strokeRoundedRect(x + 36, Y - s / 2, s, s, 20);
    this.put(this.sign(x, '='), g, digits(this.scene, x + 36 + s / 2, Y, '?', 64, '#FF6B5E'));
  }

  protected sign(x: number, text: string): Phaser.GameObjects.Text {
    return digits(this.scene, x, Y, text, 84, SIGN_CSS);
  }
}

/** Lo que ocupa «= ?» desde el centro del signo. */
const EQUALS_W = 132;

class EgyptCountView extends PromptView implements QuizView {
  private numbers: { numeral: CountableNumeral; n: number }[] = [];
  private keep = false;

  draw(q: Question): DrawResult {
    const v = q.prompt.items[0]!;
    this.numbers = [];
    if (v.type === 'operation') {
      this.keep = true;
      const h = 104;
      const widths = [v.a, v.b].map((n) => Math.max(150, this.widthOf(n, h) + 60)) as [number, number];
      const signW = 74;
      const total = widths[0] + signW + widths[1] + signW / 2 + EQUALS_W;
      const left = this.cx - total / 2;
      this.number(left + widths[0] / 2, v.a, widths[0], h);
      this.put(this.sign(left + widths[0] + signW / 2, '+'));
      const second = left + widths[0] + signW;
      this.number(second + widths[1] / 2, v.b, widths[1], h);
      this.equals(second + widths[1] + signW / 2);
      if (this.host.state().revealed) this.countAll();
    } else if (v.type === 'egipto-number') {
      this.keep = false;
      this.number(this.cx, v.n, Math.max(200, this.widthOf(v.n, 116) + 70), 116);
    }
    return this.result();
  }

  private widthOf(n: number, h: number): number {
    const probe = new CountableNumeral(this.scene, 0, 0, n, h);
    probe.container.destroy();
    return probe.width;
  }

  private number(x: number, n: number, slabW: number, h: number): void {
    this.slab(x, slabW);
    const numeral = new CountableNumeral(this.scene, x, Y, n, h);
    this.put(numeral.container);
    this.numbers.push({ numeral, n });
  }

  private countAll(): void {
    for (const { numeral, n } of this.numbers) for (let i = 0; i < n; i++) numeral.count(i);
  }

  /** Se cuentan los palitos uno a uno; cada asa se abre en diez. Las cuentas se quedan contadas. */
  async hint(_kind: HintKind): Promise<void> {
    const total = this.numbers.reduce((sum, { n }) => sum + n, 0);
    const step = stepFor(total);
    let k = 0;
    for (const { numeral, n } of this.numbers) {
      for (let i = 0; i < n; i++) {
        numeral.count(i);
        audio.sfx('tick', { index: Math.min(20, ++k) });
        await this.sleep(step);
      }
    }
    await this.sleep(STAY_MS);
    this.restoreHelp();
  }

  protected override restoreHelp(): void {
    if (this.keep) this.countAll();
    else for (const { numeral } of this.numbers) numeral.reset();
  }
}

/** Lado de cada cosa de la carga y cuántas caben en cada fila de la barca y de la losa. */
const LOAD = { side: 37, boat: 10, slab: 5 };
const BOAT_W = 420;

class BoatLoadView extends PromptView implements QuizView {
  /** La carga de la barca, en el orden en que se cuenta; las últimas `off` son las que bajan. */
  private load: Phaser.GameObjects.Image[] = [];
  private off = 0;

  draw(q: Question): DrawResult {
    const v = q.prompt.items[0]!;
    this.load = [];
    if (v.type === 'operation') this.drawUnload(v);
    else this.put(drawExtraVisual(this.scene, v, 440, 270)!.setPosition(this.cx, Y));
    return this.result();
  }

  private drawUnload(v: OperationVisual): void {
    const thing: Sign = v.thing.type === 'egipto-signs' ? v.thing.signs[0]! : 'pan';
    this.off = v.b;
    const signW = 60;
    const slabW = LOAD.slab * LOAD.side + 40;
    const total = BOAT_W + signW + slabW + signW / 2 + EQUALS_W;
    const left = this.cx - total / 2;
    const bx = left + BOAT_W / 2;
    // La carga se apoya en el fondo y la barca la tapa por delante.
    this.load = Array.from({ length: v.a }, (_, i) => {
      // De abajo arriba, con cada fila centrada.
      const row = Math.floor(i / LOAD.boat);
      const inRow = Math.min(LOAD.boat, v.a - row * LOAD.boat);
      return signImage(this.scene, thing, 'thing', bx + ((i % LOAD.boat) - (inRow - 1) / 2) * LOAD.side, Y + 32 - row * LOAD.side, LOAD.side + 4);
    });
    this.put(...this.load, this.scene.add.image(bx, Y + 50, 'egipto-barca').setDisplaySize(BOAT_W, (BOAT_W * 126) / 336));
    const sx = left + BOAT_W + signW + slabW / 2;
    this.put(this.sign(left + BOAT_W + signW / 2, '−'));
    this.slab(sx, slabW);
    const slabRows = Math.ceil(v.b / LOAD.slab);
    for (let i = 0; i < v.b; i++) {
      const row = Math.floor(i / LOAD.slab);
      const inRow = Math.min(LOAD.slab, v.b - row * LOAD.slab);
      this.put(signImage(this.scene, thing, 'thing', sx + ((i % LOAD.slab) - (inRow - 1) / 2) * LOAD.side, Y + (row - (slabRows - 1) / 2) * LOAD.side, LOAD.side + 4));
    }
    this.equals(sx + slabW / 2 + signW / 2);
    if (this.host.state().revealed) this.restoreHelp();
  }

  /** Bajan las que pide la losa, una a una, y se cuentan las que quedan. */
  async hint(_kind: HintKind): Promise<void> {
    const stay = this.load.length - this.off;
    const step = stepFor(this.load.length);
    for (const image of this.load.slice(stay).reverse()) {
      void this.tween({ targets: image, y: image.y - 26, alpha: 0, duration: 260 });
      await this.sleep(step);
    }
    await this.sleep(300);
    for (let i = 0; i < stay; i++) {
      const image = this.load[i]!;
      const ring = this.temp(this.scene.add.circle(image.x, image.y, LOAD.side * 0.54).setStrokeStyle(4, OCHRE));
      this.host.top.add(ring);
      audio.sfx('tick', { index: Math.min(20, i + 1) });
      void this.tween({ targets: ring, alpha: 0, delay: STAY_MS, duration: 400 }).then(() => ring.destroy());
      await this.sleep(step);
    }
    await this.sleep(STAY_MS);
  }

  /** Las que han bajado ya no están en la barca. */
  protected override restoreHelp(): void {
    for (const image of this.load.slice(this.load.length - this.off)) image.setAlpha(0);
  }
}

export const egyptCountView = (host: ViewHost): QuizView => new EgyptCountView(host);
export const boatLoadView = (host: ViewHost): QuizView => new BoatLoadView(host);
