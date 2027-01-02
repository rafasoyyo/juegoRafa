/**
 * Vista de las pruebas del robot: los modelos se mueven. Cada dibujo dice en `Act` (`quiz-kit.ts`) cómo espera,
 * cómo enseña la pista y qué pasa al acertar; aquí se coloca, se corta y se vuelve a dibujar. Qué es correcto lo
 * decide `src/learning/quiz/`.
 */

import type Phaser from 'phaser';
import { revealQuestion } from '../../../learning/quiz/skills';
import { resultOf } from '../../../learning/quiz/sums';
import type { HintKind, Question, Visual } from '../../../learning/quiz/types';
import { audio } from '../../audio/audio-engine';
import { COLORS } from '../../config';
import { bakeShared } from '../../ui/bake';
import { drawExtraVisual } from '../../ui/quiz/art';
import type { Counted } from '../../ui/quiz/skills-art';
import { ViewBase, type DrawResult, type HintContext, type Point, type QuizView, type SceneSlot, type ViewHost } from '../../ui/quiz/view';
import { CREAM_DARK, mark, PAINT, PAPER, plate } from './art';
import { actOf, scaleOf, type Act, type Play } from './quiz-kit';

/** Centro y alto del modelo con las respuestas debajo, y cuando se toca dentro de él. */
const ROW = { y: 275, h: 270 } as const;
const INSIDE = { y: 420, h: 460 } as const;
const STAY_MS = 900;
const COUNT_MS = 340;
/** Lado más corto de lo que se toca. */
const MIN_TOUCH = 96;

class LiveView extends ViewBase implements QuizView {
  private shown: Phaser.GameObjects.Container | null = null;
  private act: Act | undefined;
  private k = 1;
  private loops: Phaser.Tweens.Tween[] = [];
  private counted: Counted[] = [];

  private get inside(): boolean {
    return this.question.options.some((o) => o.place === 'scene');
  }

  private get center(): Point {
    return { x: this.host.width / 2, y: (this.inside ? INSIDE : ROW).y };
  }

  private at(p: Point): Point {
    const c = this.center;
    return { x: c.x + p.x * this.k, y: c.y + p.y * this.k };
  }

  draw(q: Question): DrawResult {
    this.question = q;
    this.paint();
    const slots = new Map<number, SceneSlot>();
    if (this.inside) this.act?.slots?.forEach((s, id) => slots.set(id, { ...this.at(s), w: Math.max(MIN_TOUCH, s.w * this.k), h: Math.max(MIN_TOUCH, s.h * this.k), ghost: true }));
    return { slots, anchor: slots.get(0) ?? this.center };
  }

  /** Dibuja el modelo desde el principio: también es como se deshace lo que movió una pista. */
  private paint(): void {
    for (const l of this.loops) l.remove();
    this.shown?.destroy();
    this.counted = [];
    const v = this.model();
    const { usefulW } = this.host;
    const { h } = this.inside ? INSIDE : ROW;
    // Una cuenta o una palabra ocupa todo el ancho; van sobre un panel, como los demás dibujos.
    const wide = v.type === 'operation' || v.type === 'word';
    const body = drawExtraVisual(this.scene, v, wide ? Math.min(usefulW * 0.86, 680) : this.inside ? (usefulW * 0.96) / 1.7 : Math.min(usefulW * 0.56, 540), wide ? 210 : h, this.counted)!;
    const parts: Phaser.GameObjects.GameObject[] = [body];
    if (wide) {
      const pw = Math.min(usefulW * 0.94, 760);
      parts.unshift(bakeShared(this.scene, `ia-panel-cuenta-${Math.round(pw)}`, { x: -pw / 2, y: -h / 2, width: pw, height: h + 8 }, (g) => g.fillStyle(CREAM_DARK).fillRoundedRect(-pw / 2, -h / 2, pw, h + 8, 22).fillStyle(PAPER).fillRoundedRect(-pw / 2 + 6, -h / 2 + 6, pw - 12, h - 8, 18)));
    }
    this.act = wide ? undefined : actOf(body);
    this.k = scaleOf(body);
    const c = this.center;
    this.shown = this.scene.add.container(c.x, c.y, parts);
    this.host.layer.addAt(this.shown, 0);
    this.loops = this.act?.idle?.() ?? [];
    for (const id of this.order.filter((o) => this.host.state().used.has(o))) this.place(id, false);
  }

  /** El modelo; con la ayuda, sus palabras llevan dibujo, y la cuenta que hay detrás de una lección ocupa su sitio. */
  private model(): Visual {
    const v = this.question.prompt.items[0]!;
    if (!this.host.state().revealed) return v;
    if (v.type !== 'ia-lesson') return revealQuestion(this.question).prompt.items[0]!;
    if (v.op) return { ...v.op, help: true };
    const show = (x: Visual | null | undefined): Visual | null | undefined => (x?.type === 'word' ? { ...x, show: true } : x);
    return { ...v, cells: v.cells.map((c) => ({ ...c, pic: show(c.pic) ?? null, ...(c.tag === undefined ? {} : { tag: show(c.tag) }) })) };
  }

  /** Lo que hay que tocar en una fila que se ordena, en su orden. */
  private get order(): readonly number[] {
    return this.question.answer.form === 'multi' && this.question.answer.ordered ? this.question.answer.targets : [];
  }

  /** Pone el dibujo `id` en su hueco de la fila. */
  private place(id: number, animate: boolean): void {
    const frame = this.act?.frames?.[this.order.indexOf(id)];
    if (!frame || !this.shown) return;
    const drawing = drawExtraVisual(this.scene, this.question.options[id]!.visual, frame.w * this.k * 0.92, frame.h * this.k * 0.92);
    if (!drawing) return;
    const picture = this.scene.add.container(0, 0, [plate(this.scene, frame.w * this.k * 1.18), drawing]);
    picture.setPosition(frame.x * this.k, frame.y * this.k);
    this.shown.add(picture);
    if (!animate) return;
    const from = this.buttonPos(id);
    const to = { x: picture.x, y: picture.y };
    if (from) picture.setPosition(from.x - this.shown.x, from.y - this.shown.y);
    audio.sfx('ia-tarjeta');
    void this.tween({ targets: picture, ...to, duration: 380, ease: 'Back.easeOut' });
  }

  private spend(id: number): void {
    const button = this.buttons.get(id);
    button?.disableInteractive();
    button?.setAlpha(0.35);
  }

  protected override afterAttach(): void {
    if (this.host.state().revealed) this.showPictures();
    for (const id of this.order) if (this.host.state().used.has(id)) this.spend(id);
    if (this.question.answer.form === 'multi' && !this.question.answer.ordered) for (const id of this.host.state().used) this.markFound(id);
  }

  /** Dentro del dibujo, cada una que se encuentra queda marcada. */
  private markFound(id: number): void {
    const p = this.inside ? this.buttonPos(id) : null;
    if (p) this.host.layer.add(mark(this.scene, false, 64).setPosition(p.x, p.y));
  }

  onProgress(id: number): void {
    this.place(id, true);
    this.markFound(id);
    this.spend(id);
  }

  /** Dentro del dibujo no hay botón que tiemble: se marca el sitio. */
  onWrong(id: number): boolean {
    const p = this.inside ? this.buttonPos(id) : null;
    if (!p) return false;
    const mark = this.scene.add.circle(p.x, p.y, 54).setStrokeStyle(7, COLORS.coral);
    this.host.top.add(mark);
    void this.wobbleObject(mark);
    void this.tween({ targets: mark, alpha: 0, delay: 300, duration: 400 }).then(() => mark.destroy());
    return true;
  }

  private play(): Play {
    return {
      question: this.question,
      tween: (config) => this.tween(config),
      sleep: (ms) => this.sleep(ms),
      glow: (x, y, r, holdMs) => {
        const p = this.at({ x, y });
        this.glow(p.x, p.y, r * this.k, holdMs);
      },
    };
  }

  private quiet(): void {
    for (const l of this.loops) l.remove();
    this.loops = [];
  }

  async onCorrect(id: number): Promise<void> {
    if (!this.act?.correct) return;
    this.quiet();
    await this.act.correct(this.play(), id);
  }

  async hint(kind: HintKind, _ctx: HintContext): Promise<void> {
    if (kind === 'reveal') return this.reveal();
    if (this.order.length > 0) return this.showOrder();
    if (!this.act?.hint) return;
    // Empieza siempre desde el principio, y al acabar vuelve a como estaba.
    this.paint();
    this.quiet();
    await this.act.hint(this.play());
    this.paint();
  }

  /** La fila, de hueco en hueco: se ilumina el sitio y, a la vez, lo que va en él. */
  private async showOrder(): Promise<void> {
    const frames = this.act?.frames ?? [];
    for (const [k, id] of this.order.entries()) {
      if (this.host.state().used.has(id)) continue;
      const frame = frames[k];
      const button = this.buttonPos(id);
      audio.sfx('tick', { index: k + 1 });
      if (frame) {
        const p = this.at(frame);
        this.glow(p.x, p.y, 62 * this.k, 700);
      }
      if (button) this.glow(button.x, button.y, 74, 700);
      await this.sleep(950);
    }
  }

  /** La cuenta con sus cosas, que se cuentan, y cada palabra con su dibujo. */
  private async reveal(): Promise<void> {
    this.paint();
    this.showPictures();
    await this.sleep(350);
    const c = this.center;
    const step = Math.min(COUNT_MS, 4600 / Math.max(1, this.counted.length));
    const radius = (this.counted[0]?.size ?? 40) * 0.6;
    for (const [i, p] of this.counted.entries()) {
      audio.sfx('tick', { index: Math.min(20, i + 1) });
      this.glow(c.x + p.x, c.y + p.y, radius, (this.counted.length - i) * step + STAY_MS);
      await this.sleep(step);
    }
    await this.sleep(STAY_MS);
  }

  /** Cada palabra, con su dibujo encima; cada cuenta, con los puntos que da debajo. */
  private showPictures(): void {
    for (const o of this.question.options) {
      const v = o.visual;
      const button = this.buttons.get(o.id);
      if (!button || button.getData('picture')) continue;
      const content = button.face.list.at(-1) as Phaser.GameObjects.Container;
      if (v.type === 'word') {
        const picture = drawExtraVisual(this.scene, v.picture, 110, 68);
        if (!picture) continue;
        content.setScale(0.82).setY(34);
        button.addContent(picture.setPosition(0, -50));
      } else if (v.type === 'operation') {
        content.setScale(0.8).setY(-22);
        button.addContent(this.dots(resultOf(v)).setPosition(0, 66));
      } else continue;
      button.setData('picture', true);
    }
  }

  private dots(n: number): Phaser.GameObjects.Image {
    const step = 24;
    return bakeShared(this.scene, `ia-puntos-${n}`, { x: (-n * step) / 2, y: -11, width: n * step, height: 22 }, (g) => {
      for (let k = 0; k < n; k++) g.fillStyle(PAINT.azul).fillCircle((k - (n - 1) / 2) * step, 0, 9);
    });
  }

  protected override restoreHelp(): void {
    if (this.alive) this.paint();
  }

  override destroy(): void {
    this.quiet();
    super.destroy();
  }
}

export const liveView = (host: ViewHost): QuizView => new LiveView(host);
