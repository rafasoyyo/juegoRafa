/**
 * Pruebas del Renacimiento con vista propia: las telas que se tienden en orden, el camino con sus carros, el plano al
 * que le falta una pieza y el cuadro con sus cambios. En las demás edades se dibuja el modelo común.
 */

import type Phaser from 'phaser';
import type { Question } from '../../../learning/quiz/types';
import type { Detail, Scene, Spot } from '../../../learning/quiz/worlds/mundo-9/kinds';
import { audio } from '../../audio/audio-engine';
import { COLORS } from '../../config';
import { bakePiece } from '../../ui/bake';
import { drawExtraVisual } from '../../ui/quiz/art';
import { ViewBase, type DrawResult, type Point, type QuizView, type SceneSlot, type ViewHost } from '../../ui/quiz/view';
import * as art from './art';
import { DETAIL_AT, painted, PICTURE, pictureScene, ROAD, roadScene, roadSpot } from './quiz-pictures';

const MODEL_Y = 275;

abstract class SceneView extends ViewBase {
  /** El modelo común, para las edades y las preguntas sin escena. */
  protected common(q: Question): DrawResult {
    const { scene, host } = this;
    const cx = host.width / 2;
    const v = q.prompt.items[0]!;
    // Una cuenta o una frase va en su tarjeta blanca, como en las pruebas sin vista.
    const skill = v.type === 'operation' || v.type === 'word';
    const w = skill ? Math.min(host.usefulW, 860) : Math.min(host.usefulW * 0.5, 440);
    if (skill) host.layer.add(painted(scene, `tarjeta-${Math.round(w)}`, w, 270, (g) => g.fillStyle(COLORS.shadow).fillRoundedRect(-w / 2, -127, w, 262, 30).fillStyle(COLORS.white).fillRoundedRect(-w / 2, -135, w, 262, 30)).setPosition(cx, MODEL_Y));
    const model = drawExtraVisual(scene, v, skill ? w - 48 : w, skill ? 230 : 270);
    if (model) host.layer.add(model.setPosition(cx, MODEL_Y));
    return { slots: new Map(), anchor: { x: cx, y: MODEL_Y } };
  }

  protected ring(at: Point, side: number): Phaser.GameObjects.Image {
    const ring = art.drawRing(this.scene, at.x, at.y, side);
    this.host.top.add(ring);
    return ring;
  }
}

/** Cuerda con sus pinzas: cada tela vuela al sitio que le toca. */
const LINE = { step: 132, y: 178, cloth: 118 } as const;

class ClothesLineView extends SceneView implements QuizView {
  private placed = 0;
  private places: Point[] = [];

  draw(q: Question): DrawResult {
    this.question = q;
    this.placed = 0;
    this.places = [];
    const v = q.prompt.items[0]!;
    if (v.type !== 'renacimiento-line') return this.common(q);
    const { scene, host } = this;
    const cx = host.width / 2;
    const w = v.n * LINE.step;
    const g = scene.add.graphics();
    art.paintPanel(g, cx - w / 2 - 40, 138, w + 80, 262);
    g.fillStyle(art.WOOD_DARK).fillRoundedRect(cx - w / 2 - 8, LINE.y - 8, w + 16, 8, 4);
    for (let k = 0; k < v.n; k++) {
      const x = cx + (k - (v.n - 1) / 2) * LINE.step;
      this.places.push({ x, y: LINE.y + LINE.cloth * 0.42 });
      g.lineStyle(4, art.WOOD_LIGHT);
      for (const [a, b, c, d] of [[-46, 0, -46, 92], [46, 0, 46, 92], [-46, 92, 46, 92]] as const) art.dashes(g, x + a, LINE.y + b, x + c, LINE.y + d, 7);
    }
    // Debajo, la cuña que va de lo claro a lo oscuro: dice por dónde se empieza.
    const bars = 24;
    for (let k = 0; k < bars; k++) {
      const t = (k + 0.5) / bars;
      const shade = Math.round(246 - 200 * (v.dark ? 1 - t : t));
      g.fillStyle((shade << 16) | (shade << 8) | shade).fillRect(cx - w / 2 + (k * w) / bars, 318, w / bars + 1, 26);
    }
    g.fillStyle(art.INK);
    const end = cx + w / 2;
    g.fillRoundedRect(cx - w / 2, 358, w - 10, 6, 3).fillTriangle(end + 6, 361, end - 16, 349, end - 16, 373);
    host.layer.add(bakePiece(scene, g, { x: cx - w / 2 - 42, y: 136, width: w + 84, height: 274 }));
    return { slots: new Map(), anchor: { x: cx, y: 250 } };
  }

  protected override afterAttach(): void {
    for (const id of this.host.state().used) this.hang(id, false);
  }

  private hang(id: number, animate: boolean): void {
    const at = this.places[this.placed++];
    const v = this.question.options.find((o) => o.id === id)!.visual;
    const from = this.buttonPos(id);
    if (!at || !from || v.type !== 'renacimiento-art') return;
    const cloth = art.cell(this.scene, v.art, LINE.cloth, at.x, at.y);
    this.host.top.add(cloth);
    const button = this.buttons.get(id)!;
    button.disableInteractive();
    button.face.setAlpha(0.35);
    if (!animate) return;
    cloth.setPosition(from.x, from.y);
    void this.tween({ targets: cloth, x: at.x, y: at.y, duration: 380, ease: 'Back.easeOut' });
    audio.sfx('renacimiento-lona');
    audio.sfx('renacimiento-campana', { index: this.placed * 2 });
  }

  onProgress(id: number): void {
    this.hang(id, true);
  }

  /** Las telas que quedan se iluminan en su orden. */
  async hint(): Promise<void> {
    if (this.question.answer.form !== 'multi') return;
    const used = this.host.state().used;
    for (const id of this.question.answer.targets.filter((t) => !used.has(t))) {
      const p = this.buttonPos(id);
      if (!p) continue;
      this.glow(p.x, p.y, 74, 260);
      audio.sfx('renacimiento-campana', { index: id });
      await this.sleep(430);
    }
  }
}

/** El camino ocupa la pantalla; los carros se tocan en su sitio. */
const ROAD_Y = 444;

class NearFarView extends SceneView implements QuizView {
  private data: Extract<Scene, { kind: 'near-far' }> | null = null;
  private placed = 0;
  private k = 1;

  private at(n: number): Point & { size: number } {
    const s = roadSpot(this.data!.items[n]!);
    return { x: this.host.width / 2 + s.x * this.k, y: ROAD_Y + s.y * this.k, size: s.size * this.k };
  }

  draw(q: Question): DrawResult {
    this.question = q;
    this.placed = 0;
    const data = q.prompt.scene;
    if (data?.kind !== 'near-far') return this.common(q);
    this.data = data;
    const { scene, host } = this;
    const cx = host.width / 2;
    this.k = Math.min(1.28, (host.usefulW - 20) / ROAD.w);
    host.layer.add(roadScene(scene, data.items, 'camino-grande').setPosition(cx, ROAD_Y).setScale(this.k));
    // Rufo espera al principio del camino: cerca es cerca de Rufo.
    host.layer.add(art.cell(scene, 'fox', 108, cx - (ROAD.w / 2 - 46) * this.k, ROAD_Y + (ROAD.h / 2 - 46) * this.k));
    this.sign(cx, data.items[0]!.art, data.order);
    const slots = new Map<number, SceneSlot>();
    for (const o of q.options) {
      const p = this.at(o.id);
      const side = Math.max(96, p.size * 0.92);
      slots.set(o.id, { x: p.x, y: p.y, w: side, h: side, radius: 20, ghost: true });
    }
    for (const id of host.state().used) this.mark(id);
    return { slots, anchor: { x: cx, y: ROAD_Y } };
  }

  /** Cartel: el mismo carro de grande a pequeño, con el que se pide (o el primero) marcado y una flecha si van en orden. */
  private sign(cx: number, name: string, order?: 'acercar' | 'alejar'): void {
    const { scene, host } = this;
    const y = 166;
    host.layer.add(painted(scene, `cartel-${order ?? 'uno'}`, 300, 118, (g) => {
      art.paintPanel(g, -150, -58, 300, 108);
      if (order) g.fillStyle(art.INK).fillRoundedRect(-112, 30, 214, 5, 2).fillTriangle(116, 32, 98, 22, 98, 42);
    }).setPosition(cx, y));
    const sizes = order === 'acercar' ? [30, 50, 76] : [76, 50, 30];
    sizes.forEach((s, k) => host.layer.add(art.cell(scene, name, s, cx - 82 + k * 82, y + 16 - s * 0.42)));
    if (!order) host.layer.add(art.drawRing(scene, cx - 82, y - 14, 96));
  }

  private mark(id: number): void {
    const p = this.at(id);
    this.ring(p, Math.max(70, p.size));
    this.buttons.get(id)?.disableInteractive();
    this.placed++;
  }

  onProgress(id: number): void {
    audio.sfx('renacimiento-madera');
    audio.sfx('renacimiento-campana', { index: this.placed * 2 });
    this.mark(id);
  }

  /** Una luz sale de Rufo y recorre el camino: llega antes a lo que está cerca. */
  async hint(): Promise<void> {
    if (!this.data) return;
    for (let n = 0; n < 3; n++) {
      const p = this.at(n);
      this.glow(p.x, p.y, p.size * 0.5, 700);
      audio.sfx('renacimiento-campana', { index: 6 - n * 2 });
      await this.sleep(560);
    }
    await this.sleep(500);
  }

  async onCorrect(id: number): Promise<void> {
    if (!this.data) return;
    const p = this.at(id);
    this.ring(p, Math.max(70, p.size));
    await this.sleep(450);
  }
}

/** Plano grande a la izquierda y la pieza a la derecha; se toca dónde va. */
const SHEET_W = 560;
const SPOT_AT: Readonly<Record<Spot, { x: number; y: number; w: number; h: number }>> = {
  ala: { x: 0, y: -0.2, w: 200, h: 92 },
  rueda: { x: -0.01, y: 0.265, w: 230, h: 104 },
  cola: { x: 0.32, y: -0.1, w: 128, h: 146 },
};

class BlueprintView extends SceneView implements QuizView {
  private data: Extract<Scene, { kind: 'blueprint' }> | null = null;
  private cx = 0;
  private readonly cy = 420;
  private k = 1;
  private piece: Phaser.GameObjects.Image | null = null;

  private at(spot: Spot): Point {
    const s = SPOT_AT[spot];
    const w = SHEET_W * this.k;
    return { x: this.cx + s.x * w * (this.data!.flip ? -1 : 1), y: this.cy + (s.y * w) / art.artRatio('hoja') };
  }

  draw(q: Question): DrawResult {
    this.question = q;
    const data = q.prompt.scene;
    if (data?.kind !== 'blueprint') return this.common(q);
    this.data = data;
    const { scene, host } = this;
    this.k = Math.min(1.25, (host.usefulW - 250) / SHEET_W);
    this.cx = host.width / 2 - 110;
    const w = SHEET_W * this.k;
    host.layer.add(art.cell(scene, `sin-${data.missing}`, w, this.cx, this.cy).setFlipX(data.flip));
    const px = this.cx + w / 2 + 120;
    host.layer.add(painted(scene, 'pieza-panel', 190, 200, (g) => {
      art.paintPanel(g, -95, -95, 190, 184);
    }).setPosition(px, this.cy));
    host.layer.add(painted(scene, 'pieza-flecha', 60, 44, (g) => g.fillStyle(art.INK).fillRoundedRect(-8, -5, 32, 10, 4).fillTriangle(-26, 0, -4, -18, -4, 18)).setPosition(px - 124 + 8, this.cy + 62 * this.k));
    this.piece = art.cell(scene, `pieza-${data.missing}`, 136, px, this.cy).setFlipX(data.flip);
    host.top.add(this.piece);
    const slots = new Map<number, SceneSlot>();
    const marks = scene.add.graphics();
    marks.lineStyle(5, art.TILE_RED);
    for (const o of q.options) {
      if (o.visual.type !== 'renacimiento-spot') continue;
      const p = this.at(o.visual.spot);
      const s = SPOT_AT[o.visual.spot];
      const [sw, sh] = [s.w * this.k, s.h * this.k];
      for (const d of [-1, 1]) {
        art.dashes(marks, p.x - sw / 2, p.y + (d * sh) / 2, p.x + sw / 2, p.y + (d * sh) / 2, 9);
        art.dashes(marks, p.x + (d * sw) / 2, p.y - sh / 2, p.x + (d * sw) / 2, p.y + sh / 2, 9);
      }
      slots.set(o.id, { x: p.x, y: p.y, w: Math.max(96, sw), h: Math.max(96, sh), radius: 16, ghost: true });
    }
    host.layer.add(bakePiece(scene, marks, { x: this.cx - w / 2, y: this.cy - w / 2, width: w, height: w }));
    return { slots, anchor: { x: this.cx, y: this.cy } };
  }

  private fly(to: Point, ms: number): Promise<void> {
    return this.tween({ targets: this.piece, x: to.x, y: to.y, duration: ms, ease: 'Sine.easeInOut' });
  }

  /** La pieza se asoma a cada sitio y vuelve. */
  async hint(): Promise<void> {
    if (!this.data || !this.piece) return;
    const home = { x: this.piece.x, y: this.piece.y };
    const right = this.at(this.data.missing);
    await this.fly({ x: (home.x + right.x) / 2, y: (home.y + right.y) / 2 }, 520);
    this.glow(right.x, right.y, 78, 700);
    await this.sleep(700);
    await this.fly(home, 420);
  }

  protected override restoreHelp(): void {
    this.piece?.setPosition(this.cx + (SHEET_W * this.k) / 2 + 120, this.cy);
  }

  async onCorrect(): Promise<void> {
    if (!this.data || !this.piece) return;
    audio.sfx('renacimiento-madera');
    await this.fly(this.at(this.data.missing), 380);
    audio.sfx('renacimiento-cuerda');
    await this.sleep(450);
  }
}

/** Dos cuadros iguales menos en los cambios, que se tocan en el segundo. */
class SpotDifferenceView extends SceneView implements QuizView {
  private data: Extract<Scene, { kind: 'spot-difference' }> | null = null;
  private k = 1;
  private xs: [number, number] = [0, 0];
  private readonly cy = 440;
  /** Las lupas de arriba, una por cambio; se llenan al encontrarlo. */
  private tally: Phaser.GameObjects.Image[] = [];
  private finds = 0;

  private at(detail: Detail, side: 0 | 1): Point & { size: number } {
    const d = DETAIL_AT[detail];
    return { x: this.xs[side] + d.x * this.k, y: this.cy + d.y * this.k, size: Math.min(120, d.size) * this.k };
  }

  private detailOf(id: number): Detail {
    return (this.question.options.find((o) => o.id === id)!.visual as { detail: Detail }).detail;
  }

  draw(q: Question): DrawResult {
    this.question = q;
    const data = q.prompt.scene;
    if (data?.kind !== 'spot-difference') return this.common(q);
    this.data = data;
    const { scene, host } = this;
    const cx = host.width / 2;
    this.k = Math.min(1.34, (host.usefulW - 90) / (2 * (PICTURE.w + 28)));
    const gap = (PICTURE.w / 2 + 14) * this.k + 16;
    this.xs = [cx - gap, cx + gap];
    host.layer.add([
      pictureScene(scene).setPosition(this.xs[0], this.cy).setScale(this.k),
      pictureScene(scene, data.gone, data.changed).setPosition(this.xs[1], this.cy).setScale(this.k),
    ]);
    const slots = new Map<number, SceneSlot>();
    for (const o of q.options) {
      const p = this.at(this.detailOf(o.id), 1);
      slots.set(o.id, { x: p.x, y: p.y, w: 96, h: 96, radius: 48, ghost: true });
    }
    const n = data.gone.length + data.changed.length;
    this.tally = Array.from({ length: n }, (_, i) => art.drawRing(scene, cx + (i - (n - 1) / 2) * 58, 166, 54));
    host.layer.add(this.tally);
    for (const id of host.state().used) this.found(id);
    return { slots, anchor: { x: this.xs[1], y: this.cy } };
  }

  private found(id: number): void {
    for (const side of [0, 1] as const) {
      const p = this.at(this.detailOf(id), side);
      this.ring(p, Math.max(64, p.size));
    }
    const at = this.tally[this.finds++];
    if (at) this.host.layer.add(painted(this.scene, 'lupa-llena', 40, 40, (g) => g.fillStyle(art.LIGHT).fillCircle(0, 0, 17)).setPosition(at.x, at.y));
    this.buttons.get(id)?.disableInteractive();
  }

  onProgress(id: number): void {
    audio.sfx('renacimiento-pincel');
    audio.sfx('renacimiento-campana', { index: id });
    this.found(id);
  }

  /** La luz va del primer cuadro al segundo por uno de los cambios que faltan. */
  async hint(): Promise<void> {
    const { answer } = this.question;
    const used = this.host.state().used;
    const ids = answer.form === 'multi' ? answer.targets : answer.form === 'choice' ? answer.correct : [];
    const id = ids.find((t) => !used.has(t));
    if (id === undefined || !this.data) return;
    for (const side of [0, 1, 0, 1] as const) {
      const p = this.at(this.detailOf(id), side);
      this.glow(p.x, p.y, 56, 420);
      audio.sfx('renacimiento-campana', { index: side * 3 });
      await this.sleep(620);
    }
  }

  async onCorrect(id: number): Promise<void> {
    if (!this.data) return;
    if (this.question.answer.form === 'choice') this.found(id);
    audio.sfx('renacimiento-pincel');
    await this.sleep(650);
  }
}

export const clothesLineView = (host: ViewHost): QuizView => new ClothesLineView(host);
export const nearFarView = (host: ViewHost): QuizView => new NearFarView(host);
export const blueprintView = (host: ViewHost): QuizView => new BlueprintView(host);
export const spotDifferenceView = (host: ViewHost): QuizView => new SpotDifferenceView(host);
