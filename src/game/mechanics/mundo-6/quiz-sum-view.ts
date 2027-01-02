/**
 * Las sumas de Roma que llevan su propio dibujo: 2 + 2 + 2 con las parejas de sandalias, 5 + 3 con una mano y los
 * dedos sueltos, y X + V con la cifra de cada signo. Su pista cuenta las cosas una a una; por eso llevan vista propia.
 */

import type Phaser from 'phaser';
import type { RomanSign } from '../../../learning/challenges/road-slabs';
import type { HintKind, Question } from '../../../learning/quiz/types';
import type { Visual } from '../../../learning/quiz/worlds/mundo-6/kinds';
import { signsOf } from '../../../learning/quiz/worlds/mundo-6/building';
import { audio } from '../../audio/audio-engine';
import { COLORS } from '../../config';
import { bakeShared } from '../../ui/bake';
import { drawExtraVisual } from '../../ui/quiz/art';
import { ViewBase, type DrawResult, type QuizView, type ViewHost } from '../../ui/quiz/view';
import { digits } from '../../ui/round-button';
import { frame, frameColor, INK, signImages, spots } from './art';

type SumVisual = Extract<Visual, { type: 'roma-sum' }>;
interface Spot {
  x: number;
  y: number;
}

const SIZE = { w: 560, h: 200 };
const FIGURES_Y = 66;
const THINGS_Y = -30;

/** La suma de 560 × 200 px centrada en (0, 0), y el centro de cada cosa que se cuenta. `help`: con los puntos de cada signo. */
export function drawSum(scene: Phaser.Scene, v: SumVisual, help: boolean): { container: Phaser.GameObjects.Container; counted: Spot[] } {
  const { a, b } = v.sum;
  const terms = v.look === 'twos' ? Array<number>((a + b) / 2).fill(2) : [a, b];
  const counted: Spot[] = [];
  const c = scene.add.container(0, 0);
  const right = SIZE.w / 2 - 150;
  const step = (right + SIZE.w / 2) / terms.length;
  terms.forEach((n, i) => {
    const x = -SIZE.w / 2 + step * (i + 0.5);
    if (v.look === 'twos') {
      c.add(frame(scene, 76, 96, 2).setPosition(x, THINGS_Y));
      for (const dx of [-17, 17]) {
        c.add(scene.add.image(x + dx, THINGS_Y, 'roma-sandalia').setDisplaySize(36, 72));
        counted.push({ x: x + dx, y: THINGS_Y });
      }
    } else if (v.look === 'hand') {
      if (i === 0) {
        c.add([frame(scene, 104, 116, 5).setPosition(x, THINGS_Y - 4), scene.add.image(x, THINGS_Y - 4, 'roma-mano').setDisplaySize(84, 98)]);
        for (const [dx, dy] of [[-34, 2], [-17, -36], [0, -44], [17, -36], [33, -16]] as const) counted.push({ x: x + dx, y: THINGS_Y + dy });
      } else {
        for (let k = 0; k < n; k++) {
          const fx = x + (k - (n - 1) / 2) * 32;
          c.add(finger(scene, fx, THINGS_Y));
          counted.push({ x: fx, y: THINGS_Y });
        }
      }
    } else {
      const signs: RomanSign[] = signsOf(n);
      const h = help ? 58 : 84;
      const y = help ? -66 : THINGS_Y - 10;
      c.add(signImages(scene, signs, h).map((s) => s.setPosition(x + s.x, y)));
      if (help) c.add(dotsOf(scene, x, 4, n, counted));
    }
    c.add(digits(scene, x, FIGURES_Y + 4, String(n), 58));
    if (i < terms.length - 1) c.add(digits(scene, x + step / 2, FIGURES_Y + 4, '+', 52, '#B5432E'));
  });
  const g = bakeShared(scene, 'roma-hueco-suma', { x: -36, y: -36, width: 72, height: 72 }, (p) => p.fillStyle(COLORS.white).fillRoundedRect(-33, -33, 66, 66, 15).lineStyle(5, COLORS.coral).strokeRoundedRect(-33, -33, 66, 66, 15));
  c.add([digits(scene, right + 24, FIGURES_Y + 4, '=', 52), g.setPosition(right + 100, FIGURES_Y), digits(scene, right + 100, FIGURES_Y + 2, '?', 48, '#FF6B5E')]);
  return { container: c, counted };
}

const finger = (scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Image =>
  bakeShared(scene, 'roma-dedo', { x: -13, y: -36, width: 26, height: 72 }, (g) => {
    g.fillStyle(0xc98a63).fillRoundedRect(-12, -35, 24, 70, 12);
    g.fillStyle(0xe2ab83).fillRoundedRect(-12, -35, 20, 68, 11);
    g.fillStyle(0xf6d3b8).fillRoundedRect(-7, -31, 12, 15, 6);
  }).setPosition(x, y);

/** `n` puntos: los de un signo de cinco o de diez, en su marco. */
function dotsOf(scene: Phaser.Scene, x: number, y: number, n: number, counted: Spot[]): Phaser.GameObjects.Image {
  const { at, rows } = spots(n);
  const s = 20;
  const w = n === 5 ? 76 : Math.max(...at.map((p) => p.x)) * 2 * s + 34;
  const h = rows * s + 16;
  counted.push(...at.map((p) => ({ x: x + p.x * s, y: y + p.y * s })));
  return bakeShared(scene, `roma-suma-puntos-${n}`, { x: -w / 2, y: -h / 2, width: w, height: h }, (g) => {
    g.fillStyle(frameColor(n)).fillRoundedRect(-w / 2, -h / 2, w, h, 9);
    g.fillStyle(0xfff5e0).fillRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 6);
    g.fillStyle(INK);
    for (const p of at) g.fillCircle(p.x * s, p.y * s, 7);
  }).setPosition(x, y);
}

const Y = 275;

class RomanSumView extends ViewBase implements QuizView {
  private sum: SumVisual | null = null;
  private drawn: Phaser.GameObjects.GameObject | null = null;
  private counted: Spot[] = [];

  draw(q: Question): DrawResult {
    const v = q.prompt.items[0]!;
    this.sum = v.type === 'roma-sum' ? v : null;
    this.drawn = null;
    if (this.sum) this.paint(v.type === 'roma-sum' && (v.look !== 'signs' || this.host.state().revealed));
    else this.host.layer.add(v.type === 'digit' ? digits(this.scene, this.host.width / 2, Y, String(v.value), 190) : drawExtraVisual(this.scene, v, Math.min(this.host.usefulW * 0.5, 440), 270)!.setPosition(this.host.width / 2, Y));
    return { slots: new Map(), anchor: { x: this.host.width / 2, y: Y } };
  }

  private paint(help: boolean): void {
    if (!this.sum) return;
    this.drawn?.destroy();
    const w = SIZE.w + 50;
    const h = SIZE.h + 46;
    const k = Math.min(1.1, (this.host.usefulW * 0.94) / w);
    const { container, counted } = drawSum(this.scene, this.sum, help);
    const back = bakeShared(this.scene, 'roma-losa-suma', { x: -w / 2, y: -h / 2, width: w, height: h + 8 }, (g) => {
      g.fillStyle(0xb99f78).fillRoundedRect(-w / 2, -h / 2 + 6, w, h, 20);
      g.fillStyle(0xfff5e0).fillRoundedRect(-w / 2, -h / 2, w, h, 20);
    });
    const cx = this.host.width / 2;
    this.drawn = this.scene.add.container(cx, Y, [back, container]).setScale(k);
    this.host.layer.addAt(this.drawn as Phaser.GameObjects.Container, 0);
    this.counted = counted.map((p) => ({ x: cx + p.x * k, y: Y + p.y * k }));
  }

  /** Salen los puntos de cada signo y se cuenta todo, de una en una. Los dibujos se quedan. */
  async hint(_kind: HintKind): Promise<void> {
    this.paint(true);
    await this.sleep(300);
    for (const [i, p] of this.counted.entries()) {
      this.glow(p.x, p.y, 20, 1400);
      audio.sfx('tick', { index: Math.min(20, i + 1) });
      await this.sleep(Math.max(130, 300 - this.counted.length * 9));
    }
    await this.sleep(900);
  }
}

export const romanSumView = (host: ViewHost): QuizView => new RomanSumView(host);
