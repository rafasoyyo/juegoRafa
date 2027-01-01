/**
 * Vistas propias de las pruebas de los niveles 8 a 11: el muro se toca, las casillas del mensaje se llenan, las
 * sílabas del código aparecen bajo sus signos y la cuenta de la pirámide se ve con piedras.
 */

import type Phaser from 'phaser';
import type { Sign } from '../../../learning/challenges/egypt-signs';
import type { HintKind, Question, Visual } from '../../../learning/quiz/types';
import type { Brick } from '../../../learning/quiz/worlds/mundo-5/kinds';
import { audio } from '../../audio/audio-engine';
import { COLORS } from '../../config';
import { drawExtraVisual } from '../../ui/quiz/art';
import type { Counted } from '../../ui/quiz/skills-art';
import type { DrawResult, QuizView, SceneSlot, ViewHost } from '../../ui/quiz/view';
import { digits } from '../../ui/round-button';
import { bakeShared } from '../../ui/bake';
import { LIMESTONE_SHADE, OCHRE, SAND, SAND_LIGHT, signImage } from './art';
import { drawAt, drawLegend, LEGEND_W, paintHole, signRows, slabAt } from './quiz-kit';
import { PromptView, STAY_MS, stepFor } from './quiz-views';
import { stone } from './scribe-bridge-view';

const INK = '#2B2440';

// --- Busca en el muro --------------------------------------------------------------------------

/** Columnas del muro, lado de cada casilla y separación, según cuántos signos tiene. */
const WALLS: Readonly<Record<number, { cols: number; cell: number; gap: number }>> = {
  6: { cols: 3, cell: 170, gap: 16 },
  12: { cols: 4, cell: 138, gap: 14 },
  15: { cols: 5, cell: 104, gap: 0 },
};
const WALL_TOP = 124;
const TARGET = 180;

class HuntView extends PromptView implements QuizView {
  /** Dónde está cada uno de los que hay que contar. */
  private found: { x: number; y: number }[] = [];
  private cell = 0;

  draw(q: Question): DrawResult {
    const v = q.prompt.items[0]!;
    this.found = [];
    const counting = v.type === 'egipto-wall';
    const target: Sign = counting ? v.target : v.type === 'egipto-signs' ? v.signs[0]! : 'pez';
    const n = counting ? v.signs.length : q.options.length;
    const { cols, cell, gap } = WALLS[n]!;
    this.cell = cell;
    const rows = Math.ceil(n / cols);
    const wallW = cols * cell + (cols - 1) * gap + 40;
    const wallH = rows * cell + (rows - 1) * gap + 40;
    const space = 36;
    const left = this.cx - (TARGET + space + wallW) / 2;
    const wallX = left + TARGET + space + wallW / 2;
    // El muro de tocar ocupa toda la pantalla; el de contar deja sitio a las cifras.
    const wallY = WALL_TOP + (counting ? wallH : Math.max(wallH, 560)) / 2;
    const at = (i: number): { x: number; y: number } => ({
      x: wallX + ((i % cols) - (cols - 1) / 2) * (cell + gap),
      y: wallY + (Math.floor(i / cols) - (rows - 1) / 2) * (cell + gap),
    });
    const g = this.scene.add.graphics();
    slabAt(g, left + TARGET / 2, wallY - 3, TARGET, TARGET);
    slabAt(g, wallX, wallY - 3, wallW, wallH);
    this.put(g, signImage(this.scene, target, 'sign', left + TARGET / 2, wallY - 3, TARGET * 0.8));
    const slots = new Map<number, SceneSlot>();
    if (counting) {
      v.signs.forEach((s, i) => {
        const p = at(i);
        this.put(signImage(this.scene, s, 'sign', p.x, p.y, cell * 0.86));
        if (s === target) this.found.push(p);
      });
    } else {
      for (const o of q.options) slots.set(o.id, { ...at(o.id), w: cell, h: cell, radius: 18, color: SAND_LIGHT, shadow: LIMESTONE_SHADE });
    }
    return { slots, anchor: { x: left + TARGET / 2, y: wallY - 40 } };
  }

  protected override afterAttach(): void {
    for (const id of this.host.state().used) this.mark(id);
  }

  onProgress(id: number): void {
    this.mark(id);
  }

  private mark(id: number): void {
    const s = this.cell - 10;
    const g = this.scene.add.graphics();
    g.lineStyle(8, COLORS.grassDark).strokeRoundedRect(-s / 2, -s / 2, s, s, 16);
    const button = this.buttons.get(id);
    button?.disableInteractive();
    button?.addContent(g);
  }

  /** Se iluminan uno a uno, de arriba abajo, los que hay que contar. */
  async hint(_kind: HintKind): Promise<void> {
    for (const [i, p] of this.found.entries()) {
      audio.sfx('tick', { index: i + 1 });
      const ring = this.temp(this.scene.add.circle(p.x, p.y, this.cell * 0.48).setStrokeStyle(7, COLORS.coral));
      this.host.top.add(ring);
      void this.tween({ targets: ring, alpha: 0, delay: this.found.length * 420 + STAY_MS, duration: 400 }).then(() => ring.destroy());
      await this.sleep(420);
    }
    await this.sleep(STAY_MS);
  }
}

// --- Escribe el mensaje ------------------------------------------------------------------------

const THING_Y = 205;
const SLOT_Y = 350;
const SLOT = 128;
const WRITE_Y = (THING_Y + SLOT_Y) / 2;

class WriteView extends PromptView implements QuizView {
  private slots: { x: number; y: number; size: number }[] = [];
  /** Lo que enseña la pista `reveal`. */
  private reveal: (() => void) | undefined;

  draw(q: Question): DrawResult {
    this.question = q;
    this.clear();
    const v = q.prompt.items[0]!;
    if (v.type === 'egipto-syllable') this.drawSyllable(q, v.rest);
    else if (v.type === 'egipto-write') this.drawMessage(v.legend, v.items);
    if (this.host.state().revealed) this.reveal?.();
    return { slots: new Map(), anchor: { x: this.slots[0]?.x ?? this.cx, y: THING_Y + 10 } };
  }

  private clear(): void {
    this.slots = [];
    this.reveal = undefined;
  }

  private drawMessage(legend: readonly Sign[], items: readonly Visual[]): void {
    const words = items.some((t) => t.type === 'word');
    const step = words ? 330 : 156;
    const legendW = legend.length > 0 ? LEGEND_W + 60 : 0;
    const left = this.cx - (legendW + items.length * step) / 2;
    if (legend.length > 0) this.put(drawLegend(this.scene, signRows(legend), 316).setPosition(left + LEGEND_W / 2, WRITE_Y + 6));
    items.forEach((t, i) => {
      const x = left + legendW + (i + 0.5) * step;
      if (words) this.wordSlab(x, THING_Y, step - 24, 120);
      this.put(drawAt(this.scene, t, x, THING_Y - 3, words ? step - 60 : 136, words ? 190 : 136), ...paintHole(this.scene, x, SLOT_Y, SLOT, false));
      this.slots.push({ x, y: SLOT_Y, size: SLOT });
    });
    if (words) {
      // El dibujo de cada palabra, junto a su casilla.
      this.reveal = () => items.forEach((t, i) => t.type === 'word' && this.put(drawAt(this.scene, t.picture, this.slots[i]!.x - SLOT * 0.95, SLOT_Y, 96, 96)));
    }
  }

  private wordSlab(x: number, y: number, w: number, h: number): void {
    const g = this.scene.add.graphics();
    slabAt(g, x, y - 3, w, h);
    this.put(g);
  }

  private drawSyllable(q: Question, rest: Extract<Visual, { type: 'word' }>): void {
    const s = 156;
    const y = WRITE_Y;
    const x = this.cx + 30;
    this.put(drawAt(this.scene, rest.picture, this.cx - 190, y - 20, 200, 200), ...paintHole(this.scene, x, y, s));
    this.wordSlab(x + s + 26, y + 3, s + 30, s);
    this.put(drawAt(this.scene, rest, x + s + 26, y, s + 20, 210));
    this.slots.push({ x, y, size: s });
    const first = q.options[q.answer.form === 'choice' ? q.answer.correct[0]! : 0]!.visual;
    // La palabra entera debajo del dibujo, con la sílaba que falta en color.
    this.reveal = () => {
      if (first.type !== 'word') return;
      const a = digits(this.scene, 0, y + 124, first.text, 58, '#E8503A').setOrigin(0, 0.5);
      const b = digits(this.scene, 0, y + 124, rest.text, 58, INK).setOrigin(0, 0.5);
      const from = this.cx - 190 - (a.width + b.width) / 2;
      const g = this.scene.add.graphics();
      g.fillStyle(COLORS.white, 0.92).fillRoundedRect(from - 18, y + 90, a.width + b.width + 36, 68, 20);
      this.put(g, a.setX(from), b.setX(from + a.width));
    };
  }

  protected override afterAttach(): void {
    const { answer } = this.question;
    const used = this.host.state().used;
    if (answer.form === 'multi') answer.targets.filter((id) => used.has(id)).forEach((id) => this.place(id, false));
  }

  onProgress(id: number): void {
    this.place(id, true);
  }

  async onCorrect(id: number): Promise<void> {
    // Con una sola casilla no hay `onProgress`.
    if (this.question.answer.form === 'choice') this.place(id, true);
    await this.sleep(500);
  }

  /** La respuesta vuela a su casilla. */
  private place(id: number, animate: boolean): void {
    const { answer, options } = this.question;
    const k = answer.form === 'multi' ? answer.targets.indexOf(id) : 0;
    const slot = this.slots[k];
    const button = this.buttons.get(id);
    if (!slot || !button) return;
    button.disableInteractive();
    button.face.setAlpha(0.35);
    const visual = options.find((o) => o.id === id)!.visual;
    const copy = drawExtraVisual(this.scene, visual, slot.size * 0.88, visual.type === 'word' ? 210 : slot.size * 0.88)!;
    const back = paintHole(this.scene, 0, 0, slot.size, false);
    copy.addAt(back[0]!, 0);
    this.host.top.add(copy.setPosition(slot.x, slot.y));
    if (!animate) return;
    copy.setPosition(button.x, button.y).setScale(0.8);
    void this.tween({ targets: copy, x: slot.x, y: slot.y, scale: 1, duration: 380, ease: 'Back.easeOut' });
  }

  async hint(_kind: HintKind): Promise<void> {
    this.reveal?.();
    await this.sleep(STAY_MS);
  }
}

// --- El código secreto -------------------------------------------------------------------------

const CODE_Y = 300;

class CodeView extends PromptView implements QuizView {
  private syllables: Phaser.GameObjects.Text[] = [];

  draw(q: Question): DrawResult {
    const v = q.prompt.items[0]!;
    this.syllables = [];
    if (v.type !== 'egipto-code') return this.result();
    const side = v.engraved ? 120 : 140;
    const askW = v.ask.length * side + 44;
    const left = this.cx - (LEGEND_W + 60 + askW) / 2;
    const ax = left + LEGEND_W + 60 + askW / 2;
    this.put(drawLegend(this.scene, v.rows, 322).setPosition(left + LEGEND_W / 2, CODE_Y));
    const g = this.scene.add.graphics();
    if (v.engraved) slabAt(g, ax, CODE_Y - 3, askW, side + 44);
    else g.fillStyle(COLORS.shadow).fillRoundedRect(ax - askW / 2, CODE_Y - side / 2 - 14, askW, side + 36, 26).fillStyle(COLORS.white).fillRoundedRect(ax - askW / 2, CODE_Y - side / 2 - 22, askW, side + 36, 26);
    this.put(g);
    v.ask.forEach((t, i) => {
      const x = ax + (i - (v.ask.length - 1) / 2) * side;
      this.put(drawAt(this.scene, t, x, CODE_Y - 3, side * 0.92, side * 0.92));
      const means = v.rows.find((r) => r.from.type === 'egipto-signs' && t.type === 'egipto-signs' && r.from.signs[0] === t.signs[0])?.to;
      if (means?.type === 'word') this.syllables.push(digits(this.scene, x, CODE_Y + side / 2 + 62, means.text, 64, INK).setVisible(this.host.state().revealed));
    });
    this.put(...this.syllables);
    return { slots: new Map(), anchor: { x: ax, y: CODE_Y - 50 } };
  }

  /** La sílaba de cada signo sale debajo de él, de izquierda a derecha, y se queda. */
  async hint(_kind: HintKind): Promise<void> {
    for (const [i, t] of this.syllables.entries()) {
      t.setVisible(true);
      audio.sfx('egipto-arpa', { index: i });
      await this.sleep(700);
    }
    await this.sleep(STAY_MS);
  }

  protected override restoreHelp(): void {
    for (const t of this.syllables) t.setVisible(true);
  }
}

// --- La pirámide de bloques --------------------------------------------------------------------

/** Pirámide de `h` de alto centrada en (0, 0), con cada fila encima de la mitad de dos bloques. */
export function paintPyramid(scene: Phaser.Scene, rows: readonly (readonly Brick[])[], h: number): Phaser.GameObjects.Container {
  const s = Math.min(112, h / rows.length);
  const c = scene.add.container(0, 0);
  rows.forEach((row, r) => {
    const y = (r - (rows.length - 1) / 2) * s;
    row.forEach((b, i) => {
      const x = (i - (row.length - 1) / 2) * s;
      if (b === 'hole') {
        c.add(paintHole(scene, x, y, s * 0.94));
        return;
      }
      c.add(brick(scene, s).setPosition(x, y));
      c.add(typeof b === 'number' ? digits(scene, x, y - 2, String(b), s * 0.6, INK) : signImage(scene, b, 'sign', x, y - 2, s * 0.78));
    });
  });
  return c;
}

function brick(scene: Phaser.Scene, s: number): Phaser.GameObjects.Image {
  const w = Math.round(s * 0.96);
  return bakeShared(scene, `egipto-ladrillo-${w}`, { x: -w / 2, y: -w / 2, width: w, height: w }, (g) => {
    g.fillStyle(LIMESTONE_SHADE).fillRoundedRect(-w / 2, -w / 2, w, w, w * 0.1);
    g.fillStyle(SAND_LIGHT).fillRoundedRect(-w / 2, -w / 2, w, w * 0.94, w * 0.1);
    g.fillStyle(SAND).fillRoundedRect(-w / 2 + w * 0.06, -w / 2 + w * 0.06, w * 0.88, w * 0.82, w * 0.07);
  });
}

const PYRAMID = { y: 290, h: 318 };
const CARD_W = 430;

class PyramidView extends PromptView implements QuizView {
  private counted: Counted[] = [];
  /** Saca la cuenta a un lado, con sus piedras. */
  private reveal: (() => void) | undefined;

  draw(q: Question): DrawResult {
    const v = q.prompt.items[0]!;
    this.counted = [];
    this.reveal = undefined;
    if (v.type !== 'egipto-pyramid') return this.result();
    const { sum } = v;
    const pyramid = paintPyramid(this.scene, v.rows, PYRAMID.h).setPosition(this.cx, PYRAMID.y);
    this.put(pyramid);
    if (sum?.show === 'both') {
      // Los medianos cuentan las piedras de cada bloque, a su lado.
      this.pile(sum.a, -1);
      this.pile(sum.b, 1);
    } else if (sum) {
      this.reveal = () => {
        if (this.counted.length > 0) return;
        pyramid.setX(this.cx - CARD_W / 2);
        const x = this.cx + CARD_W / 2 + 10;
        const g = this.scene.add.graphics();
        g.fillStyle(COLORS.shadow).fillRoundedRect(x - CARD_W / 2, PYRAMID.y - 122, CARD_W, 252, 28);
        g.fillStyle(COLORS.white).fillRoundedRect(x - CARD_W / 2, PYRAMID.y - 130, CARD_W, 252, 28);
        const list: Counted[] = [];
        this.put(g, drawExtraVisual(this.scene, { ...sum, help: true }, CARD_W - 40, 216, list)!.setPosition(x, PYRAMID.y - 4));
        this.counted = list.map((p) => ({ ...p, x: p.x + x, y: p.y + PYRAMID.y - 4 }));
      };
      if (this.host.state().revealed) this.reveal();
    }
    return { slots: new Map(), anchor: { x: this.cx, y: PYRAMID.y - PYRAMID.h / 2 + 80 } };
  }

  /** `n` piedras a un lado del bloque de abajo, en filas de tres. */
  private pile(n: number, side: -1 | 1): void {
    const s = 44;
    const cols = Math.min(3, n);
    const rows = Math.ceil(n / 3);
    const x0 = this.cx + side * 128 + (side === 1 ? 0 : -cols * (s + 5));
    // Apoyadas en el suelo de la pirámide.
    const floor = PYRAMID.y + 112;
    for (let i = 0; i < n; i++) {
      const p = { x: x0 + ((i % 3) + 0.5) * (s + 5), y: floor - (rows - 1 - Math.floor(i / 3) + 0.5) * (s + 5), size: s };
      this.put(stone(this.scene, s, s).setPosition(p.x, p.y));
      this.counted.push(p);
    }
  }

  async hint(_kind: HintKind): Promise<void> {
    this.reveal?.();
    const step = stepFor(this.counted.length);
    for (const [i, p] of this.counted.entries()) {
      const ring = this.temp(this.scene.add.circle(p.x, p.y, p.size * 0.56).setStrokeStyle(5, OCHRE));
      this.host.top.add(ring);
      audio.sfx('tick', { index: Math.min(20, i + 1) });
      void this.tween({ targets: ring, alpha: 0, delay: (this.counted.length - i) * step + STAY_MS, duration: 400 }).then(() => ring.destroy());
      await this.sleep(step);
    }
    await this.sleep(STAY_MS);
  }
}

export const huntView = (host: ViewHost): QuizView => new HuntView(host);
export const writeView = (host: ViewHost): QuizView => new WriteView(host);
export const codeView = (host: ViewHost): QuizView => new CodeView(host);
export const pyramidView = (host: ViewHost): QuizView => new PyramidView(host);
