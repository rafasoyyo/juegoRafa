/**
 * Pruebas de los caballeros con vista propia: los sitios de la mesa, que se tocan en la misma mesa, y los trozos que
 * se ponen en orden en una escalera. En las demás edades de esa prueba se dibuja el modelo común.
 */

import Phaser from 'phaser';
import { sum } from '../../../learning/challenges/fractions';
import type { Question } from '../../../learning/quiz/types';
import type { Scene } from '../../../learning/quiz/worlds/mundo-8/kinds';
import { audio } from '../../audio/audio-engine';
import { session } from '../../state';
import { bakePiece } from '../../ui/bake';
import { drawFox } from '../../ui/characters';
import { drawExtraVisual } from '../../ui/quiz/art';
import { ViewBase, type DrawResult, type Point, type QuizView, type SceneSlot, type ViewHost } from '../../ui/quiz/view';
import * as art from './art';
import { bakeTable } from './table-view';

const MODEL_Y = 275;

/** Centro de la mesa, su radio y el de los sitios. */
const CY = 428;
const TABLE_R = 148;
const SEAT_R = 212;
const SLOT = 92;

class RoundSeatsView extends ViewBase implements QuizView {
  private seat: Extract<Scene, { kind: 'round-seats' }> | null = null;
  private readonly seated = new Set<number>();

  private get cx(): number {
    return this.host.width / 2;
  }

  /** Centro del sitio `n`; el 0, arriba. */
  private at(n: number, r = SEAT_R): Point {
    const a = (n / this.seat!.seats) * Math.PI * 2 - Math.PI / 2;
    return { x: this.cx + Math.cos(a) * r, y: CY + Math.sin(a) * r };
  }

  /** Sitio de la opción `id`: todos menos el de Rufo, en orden. */
  private seatOf(id: number): number {
    const v = this.question.options.find((o) => o.id === id)!.visual as { n: number };
    return v.n;
  }

  draw(q: Question): DrawResult {
    this.question = q;
    this.seat = q.prompt.scene as Extract<Scene, { kind: 'round-seats' }>;
    this.seated.clear();
    const { scene, host, seat } = this;
    const { layer } = host;
    layer.add(bakeTable(scene, TABLE_R).setPosition(this.cx, CY));
    const slots = new Map<number, SceneSlot>();
    for (let n = 0; n < seat.seats; n++) {
      const p = this.at(n);
      const g = scene.add.graphics();
      g.fillStyle(art.WOOD_DARK).fillCircle(0, 4, 37).fillStyle(art.WOOD_MID).fillCircle(0, 0, 37).fillStyle(0xfff3dc).fillCircle(0, 0, 29);
      layer.add(bakePiece(scene, g, { x: -38, y: -38, width: 76, height: 80 }).setPosition(p.x, p.y));
    }
    for (const n of seat.taken) this.sit(n, false);
    if (seat.fox !== undefined) {
      const p = this.at(seat.fox);
      const halo = scene.add.circle(p.x, p.y, 48, art.LIGHT, 0.75);
      layer.add([halo, drawFox(scene, p.x, p.y + 42, 'idle', session.outfit, 92)]);
    }
    for (const o of q.options) {
      const p = this.at(this.seatOf(o.id));
      slots.set(o.id, { x: p.x, y: p.y, w: SLOT, h: SLOT, radius: SLOT / 2, ghost: true });
    }
    for (const id of host.state().used) this.sit(this.seatOf(id), false);
    return { slots, anchor: { x: this.cx, y: CY } };
  }

  /** Alguien ocupa el sitio `n`. */
  private sit(n: number, animate: boolean): void {
    if (this.seated.has(n)) return;
    this.seated.add(n);
    const p = this.at(n);
    const guest = this.scene.add.image(p.x, p.y + 36, `caballeros-comensal-${(n % 4) + 1}`).setOrigin(0.5, 1);
    guest.setScale(84 / guest.height);
    this.host.layer.add(guest);
    if (!animate) return;
    const { scaleX, scaleY } = guest;
    guest.setScale(0);
    void this.tween({ targets: guest, scaleX, scaleY, duration: 260, ease: 'Back.easeOut' });
  }

  onProgress(id: number): void {
    this.sit(this.seatOf(id), true);
    this.buttons.get(id)?.disableInteractive();
  }

  /** Une con una cinta los sitios que están a la misma distancia, desde el de Rufo y cruzando la mesa. */
  private ribbon(stay: boolean): void {
    const { seats, fox = 0, gap } = this.seat!;
    if (!gap) return;
    const g = this.scene.add.graphics();
    const ends = Array.from({ length: seats / gap }, (_, k) => this.at((fox + k * gap) % seats, TABLE_R - 8));
    g.lineStyle(12, art.WOOD_DARK, 0.35).strokePoints(ends as Phaser.Math.Vector2[], true);
    g.lineStyle(8, art.LIGHT).strokePoints(ends as Phaser.Math.Vector2[], true);
    this.host.layer.add(stay ? g : this.temp(g));
    if (!stay) void this.sleep(2200).then(() => g.destroy());
  }

  /** La cinta sale del sitio de Rufo y cruza la mesa: se ve a qué distancia se sientan los demás. */
  async hint(): Promise<void> {
    const { seats, fox = 0, gap = seats / 2 } = this.seat!;
    for (let k = 0; k <= gap; k++) {
      const p = this.at((fox + k) % seats, TABLE_R - 24);
      this.glow(p.x, p.y, 20, 900);
      audio.sfx('caballeros-laud', { index: k });
      await this.sleep(220);
    }
    this.ribbon(false);
    await this.sleep(1900);
  }

  async onCorrect(id: number): Promise<void> {
    this.sit(this.seatOf(id), true);
    this.ribbon(true);
    audio.sfx('caballeros-trompeta');
    await this.sleep(700);
  }
}

export const roundSeatsView = (host: ViewHost): QuizView => new RoundSeatsView(host);

/** Escalera de los trozos: tres peldaños de colores en los que se van posando. */
const STEP = { w: 128, gap: 12, tall: 150, r: 56 } as const;

class OrderView extends ViewBase implements QuizView {
  private placed = 0;
  private steps: { x: number; top: number }[] = [];

  draw(q: Question): DrawResult {
    this.question = q;
    this.placed = 0;
    this.steps = [];
    const { scene, host } = this;
    const cx = host.width / 2;
    const v = q.prompt.items[0]!;
    if (v.type !== 'caballeros-stairs') {
      host.layer.add(drawExtraVisual(scene, v, Math.min(host.usefulW * 0.5, 440), 270)!.setPosition(cx, MODEL_Y));
      return { slots: new Map(), anchor: { x: cx, y: MODEL_Y } };
    }
    const g = scene.add.graphics();
    const w = 3 * STEP.w + 2 * STEP.gap;
    const base = 408;
    art.paintPanel(g, cx - w / 2 - 34, 138, w + 68, base - 138 + 18);
    const heights = v.order === 'baja' ? [104, 66, 28] : [28, 66, 104];
    heights.forEach((h, k) => {
      const x = cx + (k - 1) * (STEP.w + STEP.gap);
      g.fillStyle([art.BLUE, art.GOLD, art.RED][v.order === 'baja' ? 2 - k : k]!).fillRoundedRect(x - STEP.w / 2, base - h, STEP.w, h, 8);
      // El hueco en que se posa cada trozo.
      g.lineStyle(4, art.WOOD_LIGHT, 0.9).strokeRoundedRect(x - STEP.w / 2 + 6, base - h - 74, STEP.w - 12, 68, 12);
      this.steps.push({ x, top: base - h - 8 });
    });
    host.layer.add(bakePiece(scene, g, { x: cx - w / 2 - 34, y: 138, width: w + 68, height: base - 138 + 26 }));
    return { slots: new Map(), anchor: { x: cx, y: 260 } };
  }

  protected override afterAttach(): void {
    for (const id of this.host.state().used) this.place(id, false);
  }

  private sizeOf(id: number): number {
    const v = this.question.options.find((o) => o.id === id)!.visual;
    return v.type === 'caballeros-pieces' ? sum(v.sizes) : 0;
  }

  /** El trozo vuela al peldaño siguiente. */
  private place(id: number, animate: boolean): void {
    const step = this.steps[this.placed++];
    const v = this.question.options.find((o) => o.id === id)!.visual;
    const from = this.buttonPos(id);
    if (!step || !from || v.type !== 'caballeros-pieces') return;
    const [piece] = art.sectorRow(this.scene, v.look, v.sizes, STEP.r);
    this.host.top.add(piece!);
    const button = this.buttons.get(id)!;
    button.disableInteractive();
    button.face.setAlpha(0.35);
    if (!animate) {
      piece!.setPosition(step.x, step.top);
      return;
    }
    piece!.setPosition(from.x, from.y);
    void this.tween({ targets: piece, x: step.x, y: step.top, duration: 380, ease: 'Back.easeOut' });
    audio.sfx('caballeros-laud', { index: this.placed * 2 });
  }

  onProgress(id: number): void {
    this.place(id, true);
  }

  /** Los trozos se ponen uno sobre otro, con la misma punta: se ve cuál sobresale. */
  async hint(): Promise<void> {
    const shown = [...this.question.options].sort((a, b) => this.sizeOf(b.id) - this.sizeOf(a.id));
    const cx = this.host.width / 2;
    const flights = shown.map((o, k) => {
      const v = o.visual;
      const from = this.buttonPos(o.id);
      if (v.type !== 'caballeros-pieces' || !from) return Promise.resolve();
      const piece = this.temp(art.sector(this.scene, v.look, sum(v.sizes), 96).setAngle(0).setPosition(from.x, from.y).setAlpha(0.92));
      this.host.top.add(piece);
      return this.tween({ targets: piece, x: cx, y: 330, delay: k * 420, duration: 420, ease: 'Sine.easeInOut' })
        .then(() => this.sleep(2300 - k * 420))
        .then(() => this.tween({ targets: piece, alpha: 0, duration: 260 }))
        .then(() => piece.destroy());
    });
    await Promise.all(flights);
  }
}

export const orderView = (host: ViewHost): QuizView => new OrderView(host);
