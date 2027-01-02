/**
 * Vistas propias de las pruebas de los árabes: en unas, lo que llega o se va se ve moverse; en otras se toca dentro
 * del dibujo (los azulejos de la pared y el tablero). Qué es correcto lo decide `src/learning/quiz/`.
 */

import type Phaser from 'phaser';
import { revealQuestion } from '../../../learning/quiz/skills';
import type { HintKind, Question } from '../../../learning/quiz/types';
import type { Square } from '../../../learning/quiz/worlds/mundo-7/kinds';
import { audio } from '../../audio/audio-engine';
import { COLORS } from '../../config';
import { bakeShared } from '../../ui/bake';
import { drawExtraVisual } from '../../ui/quiz/art';
import type { Counted } from '../../ui/quiz/skills-art';
import { ViewBase, type DrawResult, type HintContext, type Point, type QuizView, type SceneSlot, type ViewHost } from '../../ui/quiz/view';
import { digits } from '../../ui/round-button';
import * as art from './art';
import { board, pathCards, storyOf, thingAt, tileImage, type Story } from './quiz-art';

/** Centro y alto del modelo, como en las pruebas que no llevan vista. */
const Y = 275;
const H = 270;
const STAY_MS = 900;
const COUNT_MS = 340;

/** Lo común: el modelo se dibuja igual que sin vista, también las cuentas y las palabras con su pista. */
class PictureView extends ViewBase implements QuizView {
  protected shown: Phaser.GameObjects.Container | null = null;
  private counted: Counted[] = [];

  protected get cx(): number {
    return this.host.width / 2;
  }

  draw(q: Question): DrawResult {
    this.question = q;
    this.paint(this.host.state().revealed);
    return { slots: new Map(), anchor: { x: this.cx, y: Y } };
  }

  protected paint(revealed: boolean): void {
    this.shown?.destroy();
    this.counted = [];
    const v = (revealed ? revealQuestion(this.question) : this.question).prompt.items[0]!;
    const w = Math.min(this.host.usefulW * 0.5, 440);
    // Una cuenta o una palabra ocupa todo el ancho; van sobre un panel, como los demás dibujos.
    const wide = v.type === 'operation' || v.type === 'word';
    const body = drawExtraVisual(this.scene, v, wide ? Math.min(this.host.usefulW * 0.86, 680) : w, wide ? 210 : H, this.counted)!;
    const parts: Phaser.GameObjects.GameObject[] = [body];
    if (wide) {
      const pw = Math.min(this.host.usefulW * 0.94, 760);
      parts.unshift(bakeShared(this.scene, `arabes-panel-cuenta-${Math.round(pw)}`, { x: -pw / 2, y: -H / 2, width: pw, height: H + 8 }, (g) => art.paintPanel(g, -pw / 2, -H / 2, pw, H)));
    }
    this.shown = this.scene.add.container(this.cx, Y, parts);
    if (!wide) this.shown.setData('story', storyOf(body));
    this.host.layer.addAt(this.shown, 0);
  }

  protected override afterAttach(): void {
    if (this.host.state().revealed) this.showPictures();
  }

  /** Con la pista, cada palabra de las respuestas lleva su dibujo encima. */
  private showPictures(): void {
    for (const o of this.question.options) {
      const v = o.visual;
      if (v.type !== 'word' || v.picture.type !== 'arabes-thing') continue;
      const button = this.buttons.get(o.id);
      if (!button || button.getData('picture')) continue;
      button.setData('picture', true);
      button.addContent(thingAt(this.scene, v.picture.thing, 0, -58, 90, 54));
    }
  }

  async hint(kind: HintKind, _ctx: HintContext): Promise<void> {
    if (kind !== 'reveal') return;
    this.paint(true);
    this.showPictures();
    await this.sleep(350);
    await this.countAll(this.counted.map((p) => ({ x: this.cx + p.x, y: Y + p.y })), (this.counted[0]?.size ?? 40) * 0.6);
  }

  /** Se iluminan uno a uno, con una nota cada vez más aguda. */
  protected async countAll(at: readonly Point[], radius: number): Promise<void> {
    const step = Math.min(COUNT_MS, 4600 / Math.max(1, at.length));
    for (const [i, p] of at.entries()) {
      audio.sfx('tick', { index: Math.min(20, i + 1) });
      this.glow(p.x, p.y, radius, (at.length - i) * step + STAY_MS);
      await this.sleep(step);
    }
    await this.sleep(STAY_MS);
  }
}

/** Uno más, los que se van, las cestas y el cuento del zoco: se ve llegar o irse lo que cambia, una y otra vez. */
class StoryView extends PictureView {
  private loop: Phaser.Tweens.TweenChain | null = null;

  protected override paint(revealed: boolean): void {
    this.loop?.destroy();
    this.loop = null;
    super.paint(revealed);
    const story = this.shown?.getData('story') as Story | undefined;
    if (story) this.play(story);
  }

  private play({ mover, dx, dy, comes }: Story): void {
    const away = { x: dx, y: dy, alpha: 0 };
    const here = { x: 0, y: 0, alpha: 1 };
    const [from, to] = comes ? [away, here] : [here, away];
    mover.setPosition(from.x, from.y).setAlpha(from.alpha);
    // Lo que se ha ido vuelve a salir apagado: para contar hace falta ver cuántos eran.
    this.loop = this.scene.tweens.chain({
      targets: mover,
      loop: -1,
      loopDelay: comes ? 2600 : 500,
      tweens: [
        { ...to, delay: 700, duration: 900, ease: 'Sine.easeInOut' },
        ...(comes ? [] : [{ ...here, delay: 900, duration: 400 }, { alpha: 1, duration: 1400 }]),
        ...(comes ? [{ alpha: 1, duration: 2600 }, { alpha: 0, duration: 250 }, { x: away.x, y: away.y, duration: 1 }] : []),
      ],
    });
  }

  override destroy(): void {
    this.loop?.destroy();
    this.loop = null;
    super.destroy();
  }

  override async hint(kind: HintKind, ctx: HintContext): Promise<void> {
    if (kind === 'reveal') return super.hint(kind, ctx);
    const story = this.shown?.getData('story') as Story | undefined;
    if (!story) return;
    // Pasa una vez despacio y, ya quieto, se cuenta lo que queda.
    this.loop?.destroy();
    this.loop = null;
    const { mover, dx, dy, comes, counted } = story;
    mover.setPosition(comes ? dx : 0, comes ? dy : 0).setAlpha(comes ? 0 : 1);
    audio.sfx('rustle');
    await this.tween({ targets: mover, x: comes ? 0 : dx, y: comes ? 0 : dy, alpha: comes ? 1 : 0, duration: 1300, ease: 'Sine.easeInOut' });
    await this.countAll(counted.map((p) => ({ x: this.cx + p.x, y: Y + p.y })), 30);
    this.play(story);
  }

  protected override restoreHelp(): void {
    const story = this.shown?.getData('story') as Story | undefined;
    if (story && !this.loop) this.play(story);
  }
}

const TILE = 156;

/** La estrella que falta: de pequeños, se toca el azulejo distinto de la pared; después, es una prueba como las demás. */
class TilesView extends PictureView {
  private wall: Point[] = [];
  private images: Phaser.GameObjects.Image[] = [];

  override draw(q: Question): DrawResult {
    const v = q.prompt.items[0]!;
    this.wall = [];
    this.images = [];
    if (v.type !== 'arabes-tiles' || !v.tap) return super.draw(q);
    this.question = q;
    const n = v.tiles.length;
    const cols = n === 4 ? 4 : 3;
    const rows = Math.ceil(n / cols);
    const gap = 14;
    const step = Math.min(TILE + gap, (this.host.usefulW - 60) / cols);
    const size = step - gap;
    const cy = 415;
    const [w, h] = [cols * step + 44, rows * step + 44];
    this.host.layer.addAt(bakeShared(this.scene, `arabes-pared-${Math.round(w)}-${Math.round(h)}`, { x: -w / 2, y: -h / 2, width: w, height: h + 8 }, (g) => art.paintPanel(g, -w / 2, -h / 2, w, h)).setPosition(this.cx, cy), 0);
    const slots = new Map<number, SceneSlot>();
    v.tiles.forEach((look, i) => {
      const row = Math.floor(i / cols);
      const inRow = Math.min(cols, n - row * cols);
      const p = { x: this.cx + ((i % cols) - (inRow - 1) / 2) * step, y: cy + (row - (rows - 1) / 2) * step };
      this.wall.push(p);
      const img = tileImage(this.scene, look).setPosition(p.x, p.y).setDisplaySize(size, size);
      this.images.push(img);
      this.host.layer.add(img);
      slots.set(i, { ...p, w: size, h: size, ghost: true });
    });
    return { slots, anchor: this.wall[0]! };
  }

  onWrong(id: number): boolean {
    const img = this.images[id];
    if (!img) return false;
    void this.wobbleObject(img);
    return true;
  }

  async onCorrect(id: number): Promise<void> {
    const img = this.images[id];
    if (!img) return;
    audio.sfx('arabes-laud', { index: 7 });
    await this.tween({ targets: img, angle: 360, scale: img.scale * 1.18, duration: 480, ease: 'Back.easeOut' });
  }

  /** Todos los que son iguales se iluminan a la vez; el distinto, no. */
  override async hint(kind: HintKind, ctx: HintContext): Promise<void> {
    if (this.wall.length === 0) return super.hint(kind, ctx);
    const good = this.question.answer.form === 'choice' ? this.question.answer.correct[0] : -1;
    this.wall.forEach((p, i) => i !== good && this.glow(p.x, p.y, TILE * 0.56, 1500));
    audio.sfx('tick', { index: 3 });
    await this.sleep(1700);
  }
}

const CELL = 100;
const BOARD_Y = 510;
const CARDS_Y = 250;

/** El tablero: se toca la casilla a la que llega el caballo, y el caballo va saltando hasta ella. */
class BoardView extends PictureView {
  private start = 0;
  private moves: readonly number[] = [];
  private cell = CELL;
  private horse: Phaser.GameObjects.Image | null = null;

  private at(k: number): Point {
    return { x: this.cx + (k - 3.5) * this.cell, y: BOARD_Y };
  }

  override draw(q: Question): DrawResult {
    const v = q.prompt.items[0]!;
    this.horse = null;
    if (v.type !== 'arabes-path') return super.draw(q);
    this.question = q;
    this.start = v.start;
    this.moves = v.moves;
    this.cell = Math.min(CELL + 20, (this.host.usefulW - 40) / 8);
    const cells = art.range(8).map((k) => (k % 2) as Square);
    const bed = board(this.scene, cells, CELL).setPosition(this.cx, BOARD_Y);
    bed.setScale(this.cell / CELL);
    this.host.layer.add([...[bed], this.scene.add.container(this.cx, CARDS_Y, pathCards(this.scene, v.moves, v.digits)).setScale(1.15)]);
    const slots = new Map<number, SceneSlot>();
    cells.forEach((c, k) => {
      const p = this.at(k);
      slots.set(k, { ...p, w: this.cell, h: this.cell + 50, ghost: true });
      if (k !== v.start) this.host.layer.add(this.scene.add.circle(p.x, p.y, 11, c ? 0xffffff : art.SAND_DARK, 0.85));
    });
    this.horse = thingAt(this.scene, 'caballo-barro' as 'caballo', this.at(v.start).x, this.at(v.start).y - 8, this.cell * 0.8, this.cell * 0.94);
    this.horse.setDisplaySize(this.cell * 0.66, this.cell * 0.91);
    return { slots, anchor: this.at(v.start) };
  }

  protected override afterAttach(): void {
    super.afterAttach();
    if (this.horse) this.host.top.add(this.horse);
  }

  /** Salta casilla a casilla; `count` ilumina y cuenta cada una. */
  private async walk(count: boolean): Promise<void> {
    const { horse } = this;
    if (!horse) return;
    let k = this.start;
    horse.setPosition(this.at(k).x, this.at(k).y - 8);
    for (const m of this.moves) {
      horse.setFlipX(m < 0);
      for (let i = 1; i <= Math.abs(m); i++) {
        k += Math.sign(m);
        const p = this.at(k);
        void this.tween({ targets: horse, y: p.y - 54, duration: 130, yoyo: true, ease: 'Quad.easeOut' });
        await this.tween({ targets: horse, x: p.x, duration: 265 });
        horse.y = p.y - 8;
        audio.sfx('tick', { index: i });
        if (count) {
          const n = this.temp(digits(this.scene, p.x, p.y - this.cell * 0.9, String(i), 48));
          this.host.top.add(n);
          void this.tween({ targets: n, alpha: 0, delay: 1500, duration: 400 }).then(() => n.destroy());
        }
        await this.sleep(count ? 260 : 60);
      }
    }
  }

  private home(): void {
    const p = this.at(this.start);
    this.horse?.setPosition(p.x, p.y - 8).setFlipX(false);
  }

  onWrong(id: number): boolean {
    if (!this.horse) return false;
    const p = this.at(id);
    const mark = this.scene.add.circle(p.x, p.y, this.cell * 0.44).setStrokeStyle(7, COLORS.coral);
    this.host.top.add(mark);
    void this.tween({ targets: mark, alpha: 0, scale: 0.7, duration: 500 }).then(() => mark.destroy());
    void this.wobbleObject(this.horse);
    return true;
  }

  async onCorrect(): Promise<void> {
    if (!this.horse) return;
    await this.walk(false);
    audio.sfx('arabes-laud', { index: 7 });
  }

  /** El caballo lo hace despacio, contando, y vuelve a su sitio. */
  override async hint(kind: HintKind, ctx: HintContext): Promise<void> {
    if (!this.horse) return super.hint(kind, ctx);
    await this.walk(true);
    await this.sleep(STAY_MS);
    this.home();
  }

  protected override restoreHelp(): void {
    if (this.horse) this.home();
  }
}

export const storyView = (host: ViewHost): QuizView => new StoryView(host);
export const tilesView = (host: ViewHost): QuizView => new TilesView(host);
export const boardView = (host: ViewHost): QuizView => new BoardView(host);
