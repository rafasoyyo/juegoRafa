/** Dibujo de los números de palitos y asas (`numeral.ts`), y la losa que los lleva. */

import type Phaser from 'phaser';
import { bakeShared } from '../../ui/bake';
import { INK_BLUE, OCHRE } from './art';
import { HANDLE_W, numeral, openHandle, type Mark } from './numeral';

/** Alto al que se hornea cada signo, y su grosor. */
const H = 100;
const THICK = 13;

/** Signo en blanco para teñirlo; su centro es (0, 0). `line`: el alto del número; los palitos de dos filas no adelgazan tanto como encogen. */
function drawMark(scene: Phaser.Scene, mark: Mark, tint: number, thin = 1, line = 0): Phaser.GameObjects.Image {
  const ten = mark.value === 10;
  const w = ten ? H * HANDLE_W : THICK;
  const image = bakeShared(scene, ten ? 'asa' : 'palito', { x: -w / 2, y: -H / 2, width: w, height: H }, (g) => {
    g.fillStyle(0xffffff);
    if (!ten) {
      g.fillRoundedRect(-w / 2, -H / 2, w, H, w / 2);
      return;
    }
    const r = w / 2;
    g.fillRoundedRect(-r, -H / 2 + r - 4, THICK, H - r + 4, { tl: 0, tr: 0, bl: THICK / 2, br: THICK / 2 });
    g.fillRoundedRect(r - THICK, -H / 2 + r - 4, THICK, H - r + 4, { tl: 0, tr: 0, bl: THICK / 2, br: THICK / 2 });
    g.lineStyle(THICK, 0xffffff).beginPath();
    g.arc(0, -H / 2 + r, r - THICK / 2, Math.PI, 0).strokePath();
  });
  // Un palito corto se tiene que seguir viendo.
  const scale = mark.h / H;
  return image.setPosition(mark.x, mark.y).setScale(ten ? scale : Math.max(scale, 0.5, (line / H) * 0.72) * thin, scale).setTint(tint);
}

/** El número `n` escrito, centrado en (0, 0). */
export function numeralImages(scene: Phaser.Scene, n: number, h: number, tint = INK_BLUE): Phaser.GameObjects.Image[] {
  return numeral(n, h).marks.map((m) => drawMark(scene, m, tint, 1, h));
}

/** Un número que se puede contar: las asas se abren en palitos y cada palito se enciende al contarlo. */
export class CountableNumeral {
  readonly container: Phaser.GameObjects.Container;
  readonly width: number;
  /** Cada signo escrito, en su orden, con los palitos en los que se abre (los de un palito, ninguno). */
  private readonly marks: { image: Phaser.GameObjects.Image; sticks: Phaser.GameObjects.Image[] }[];
  /** Los palitos en el orden en que se cuentan, y el signo del que salen. */
  private readonly steps: { image: Phaser.GameObjects.Image; mark: number; opens: boolean }[] = [];

  constructor(scene: Phaser.Scene, x: number, y: number, n: number, h: number) {
    const { marks, width } = numeral(n, h);
    this.width = width;
    this.marks = marks.map((m, k) => {
      const image = drawMark(scene, m, INK_BLUE, 1, h);
      const sticks = m.value === 10 ? openHandle(m).map((s) => drawMark(scene, s, OCHRE, 0.8).setVisible(false)) : [];
      if (sticks.length === 0) this.steps.push({ image, mark: k, opens: false });
      else sticks.forEach((s, i) => this.steps.push({ image: s, mark: k, opens: i === 0 }));
      return { image, sticks };
    });
    this.container = scene.add.container(x, y, this.marks.flatMap((m) => [m.image, ...m.sticks]));
  }

  /** Enciende el palito `i` (0, 1, 2…); el primero de un asa la abre. */
  count(i: number): void {
    const step = this.steps[i];
    if (!step) return;
    if (step.opens) this.marks[step.mark]!.image.setVisible(false);
    step.image.setVisible(true).setTint(OCHRE);
  }

  /** Vuelve a como estaba escrito. */
  reset(): void {
    for (const { image, sticks } of this.marks) {
      image.setVisible(true).setTint(INK_BLUE);
      for (const s of sticks) s.setVisible(false);
    }
  }
}
