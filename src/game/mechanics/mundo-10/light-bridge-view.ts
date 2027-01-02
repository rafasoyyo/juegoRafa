/**
 * Reto «El puente de la luz» (`docs/MUNDO-10.md`, reto B): al circuito de la pila a la bombilla le falta un trozo. Con el
 * bueno, la corriente llega, se encienden las farolas y el puente de luz se vuelve firme.
 */

import type Phaser from 'phaser';
import { lightBridges, PATH_CELLS, type LightBridgeChallenge, type Side, type Wire } from '../../../learning/challenges/light-bridge';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { hueco, type GapStage } from '../../challenges/pieces/hueco';
import type { PieceLook } from '../../challenges/pieces/piece-view';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { BlockTrial, type Landing } from './block-trial';
import { LIGHT_BRIDGE } from './sizes';

/** Cartel del circuito: borde izquierdo respecto a la muestra, ancho, alto y altura de su centro sobre el suelo. */
const BOARD_LEFT = -210;
const BOARD_W = 262;
const BOARD_H = 214;
const BOARD_UP = 348;
/** Casilla y grosor del cable en el cartel y en los bloques. */
const CELL = 55;
const THICK = 14;
const BLOCK_CELL = 54;
const BLOCK_THICK = 15;
const BRIDGE_H = 24;

const FLY_MS = 520;
const CELL_MS = 170;
const LOOK_MS = 650;
const BLINK_MS = 320;

export interface Cell extends Wire {
  col: number;
  row: number;
}

/** Casillas del cable, sin la del hueco: las de antes, las de después y las del camino cortado. También la usa la prueba «¿Se enciende?». */
export function circuit(plan: Pick<LightBridgeChallenge, 'need' | 'cut'>): { before: Cell[]; gap: { col: number; row: number }; after: Cell[]; dead: Cell[]; bulb: { col: number; row: number } } {
  const to = plan.need[1];
  const from = (side: 'u' | 'd', col: number): Cell[] => {
    const row = side === 'u' ? -1 : 1;
    const back: Side = side === 'u' ? 'd' : 'u';
    return [
      { a: back, b: 'r', col, row },
      { a: 'l', b: 'r', col: col + 1, row },
      { a: 'l', b: back, col: col + 2, row },
    ];
  };
  if (plan.cut) {
    const dead = from(plan.cut.side, 1).map((c, i): Cell => (i === Math.min(PATH_CELLS, plan.cut!.at) - 1 ? { ...c, flaw: 'roto' } : c));
    return { before: [], gap: { col: 1, row: 0 }, after: from(to as 'u' | 'd', 1), dead, bulb: { col: 3, row: 0 } };
  }
  const before: Cell[] = [{ a: 'l', b: 'r', col: 1, row: 0 }];
  if (to === 'r') return { before, gap: { col: 2, row: 0 }, after: [], dead: [], bulb: { col: 3, row: 0 } };
  const row = to === 'u' ? -1 : 1;
  return { before, gap: { col: 2, row: 0 }, after: [{ a: to === 'u' ? 'd' : 'u', b: 'r', col: 2, row }], dead: [], bulb: { col: 3, row } };
}

class LightBridgeLook implements PieceLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly path: ReturnType<typeof circuit>;
  private readonly cx: number;
  private readonly cy: number;
  /** Copia encendida de cada casilla. */
  private readonly live = new Map<Cell, Phaser.GameObjects.Image>();
  private readonly spark: Phaser.GameObjects.Image;
  private readonly bulbs: { off: Phaser.GameObjects.Image; on: Phaser.GameObjects.Image; glow: Phaser.GameObjects.Image }[] = [];
  private readonly ends: Phaser.GameObjects.Image[];
  private readonly bridge: Phaser.GameObjects.Image;

  constructor(private readonly at: GapStage, private readonly plan: LightBridgeChallenge) {
    const { scene } = at;
    this.scene = scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(scene, (i) => at.block(i));
    this.path = circuit(plan);
    // El circuito, centrado en el cartel.
    const { gap, after, bulb } = this.path;
    const rows = plan.cut ? [-1, 1] : [0, ...after.map((c) => c.row), bulb.row];
    this.cx = at.sampleX + BOARD_LEFT + BOARD_W / 2 - 1.5 * CELL;
    this.cy = at.ground - BOARD_UP - ((Math.min(...rows) + Math.max(...rows)) / 2) * CELL;
    this.drawPit();
    this.drawBoard();
    const g = this.spot(gap);
    this.ends = [plan.need[0], plan.need[1]].map((s) => {
      const p = art.wirePoint(s, s === 'l' ? 'r' : 'l', 0);
      return art.drawGlow(scene, g.x + p.x * CELL, g.y + p.y * CELL, 44).setDepth(DEPTH + 1).setAlpha(0);
    });
    this.spark = art.drawGlow(scene, 0, 0, 40).setDepth(DEPTH + 3).setVisible(false);
    this.bridge = this.drawBridge();
  }

  private spot({ col, row }: { col: number; row: number }): { x: number; y: number } {
    return { x: this.cx + col * CELL, y: this.cy + row * CELL };
  }

  private drawPit(): void {
    const { scene, at } = this;
    const { x, width, ground } = at;
    const pit = scene.add.graphics().setDepth(DEPTH - 2);
    pit.fillStyle(0x141824).fillRect(x, ground, width, 102);
    pit.fillStyle(0x2f3547);
    for (let k = 0; k < 6; k++) pit.fillTriangle(x + (k * width) / 6, ground + 102, x + ((k + 0.5) * width) / 6, ground + 62, x + ((k + 1) * width) / 6, ground + 102);
    for (const px of [x - 8, x + width - 14]) art.paintBricks(pit, px, ground, 22, 102);
    bakePiece(scene, pit, { x: x - 10, y: ground, width: width + 20, height: 102 });
    // Una farola a cada lado: se encienden con el puente.
    for (const px of [x - 20, x + width + 26]) {
      const post = scene.add.graphics().setDepth(DEPTH - 2);
      post.fillStyle(art.IRON_DARK).fillRect(px - 5, ground - 168, 10, 168).fillRoundedRect(px - 17, ground - 14, 34, 14, 4).fillStyle(art.IRON).fillRect(px - 11, ground - 92, 22, 8);
      bakePiece(scene, post, { x: px - 18, y: ground - 168, width: 36, height: 168 });
      this.addBulb(px, ground - 202, 62);
    }
  }

  private addBulb(x: number, y: number, h: number): void {
    const { scene } = this;
    const glow = art.drawGlow(scene, x, y, h * 3.2).setDepth(DEPTH - 2).setAlpha(0);
    const off = art.bulb(scene, h, false).setPosition(x, y).setDepth(DEPTH - 1);
    const on = art.bulb(scene, h, true).setPosition(x, y).setDepth(DEPTH - 1).setAlpha(0);
    this.bulbs.push({ off, on, glow });
  }

  private drawBoard(): void {
    const { scene, at, plan, path } = this;
    const left = at.sampleX + BOARD_LEFT;
    const top = at.ground - BOARD_UP - BOARD_H / 2;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    for (const px of [left + 16, left + BOARD_W - 30]) g.fillStyle(art.WOOD).fillRect(px, top + 40, 14, at.ground - top - 40);
    art.paintPanel(g, left, top, BOARD_W, BOARD_H);
    const gap = this.spot(path.gap);
    g.fillStyle(0xfff3ee).fillRoundedRect(gap.x - CELL / 2 + 1, gap.y - CELL / 2 + 1, CELL - 2, CELL - 2, 8);
    g.lineStyle(3.5, art.SIGNAL);
    // Borde a trazos del hueco.
    const h = CELL / 2 - 1;
    for (let k = -2; k <= 2; k++) {
      const d = (k * CELL) / 5.6;
      for (const s of [-h, h]) g.lineBetween(gap.x + d - 2.6, gap.y + s, gap.x + d + 2.6, gap.y + s).lineBetween(gap.x + s, gap.y + d - 2.6, gap.x + s, gap.y + d + 2.6);
    }
    bakePiece(scene, g, { x: left, y: top, width: BOARD_W, height: at.ground - top });
    for (const c of [...path.before, ...path.after, ...path.dead]) {
      const { x, y } = this.spot(c);
      art.wire(scene, c, CELL, THICK).setPosition(x, y).setDepth(DEPTH - 1);
      this.live.set(c, art.wire(scene, c, CELL, THICK, true).setPosition(x, y).setDepth(DEPTH - 1).setAlpha(0));
    }
    const b = this.spot({ col: 0, row: 0 });
    art.battery(scene, 44).setPosition(b.x, b.y).setDepth(DEPTH);
    const end = this.spot(path.bulb);
    // Con dos caminos, la bombilla los recoge por arriba y por abajo.
    this.addBulb(end.x + (plan.cut ? 0 : 4), end.y - (plan.cut ? 0 : 6), plan.cut ? 42 : 50);
  }

  private drawBridge(): Phaser.GameObjects.Image {
    const { scene, at } = this;
    const { x, width, ground } = at;
    const ghost = scene.add.graphics().setDepth(DEPTH - 1);
    ghost.lineStyle(4, art.LIGHT, 0.65);
    for (let px = x + 8; px < x + width - 20; px += 32) for (const y of [ground + 3, ground + BRIDGE_H - 2]) ghost.lineBetween(px, y, px + 17, y);
    ghost.fillStyle(art.LIVE, 0.12).fillRect(x, ground + 2, width, BRIDGE_H - 2);
    bakePiece(scene, ghost, { x, y: ground - 4, width, height: BRIDGE_H + 10 });
    const g = scene.add.graphics().setDepth(DEPTH).setAlpha(0);
    g.fillStyle(art.LIVE, 0.3).fillRect(x, ground + BRIDGE_H, width, 26);
    g.fillStyle(art.BRASS_DARK).fillRoundedRect(x - 6, ground, width + 12, BRIDGE_H, 8);
    g.fillStyle(art.LIVE).fillRoundedRect(x - 6, ground, width + 12, BRIDGE_H - 5, 8);
    g.fillStyle(0xfff3c4).fillRoundedRect(x - 2, ground + 2, width + 4, 7, 4);
    g.fillStyle(0xffffff);
    for (let px = x + 16; px < x + width; px += 42) g.fillCircle(px, ground + 13, 3.5);
    return bakePiece(scene, g, { x: x - 8, y: ground - 2, width: width + 16, height: BRIDGE_H + 30 });
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    return [art.drawBlock(this.scene), this.trial.hold(i, [art.wire(this.scene, this.plan.options[i]!, BLOCK_CELL, BLOCK_THICK).setY(art.FACE_Y)])];
  }

  private quiet(): void {
    this.trial.begin();
    const lights = [...this.live.values()];
    this.scene.tweens.killTweensOf([this.spark, ...lights, ...this.ends, ...this.bulbs.flatMap((b) => [b.on, b.glow])]);
    for (const o of [...lights, ...this.ends, ...this.bulbs.flatMap((b) => [b.on, b.glow])]) o.setAlpha(0);
    this.spark.setVisible(false);
  }

  private fly(i: number): { landing: Landing; ms: number } {
    const { x, y } = this.spot(this.path.gap);
    const landing = { image: art.wire(this.scene, this.plan.options[i]!, CELL, THICK).setDepth(DEPTH + 2), x, y };
    return { landing, ms: this.trial.send(i, [landing], FLY_MS) };
  }

  /** La chispa recorre una casilla y la deja encendida. */
  private light(c: Cell, ms: number): void {
    const { x, y } = this.spot(c);
    const t = { k: 0 };
    this.spark.setVisible(true);
    audio.sfx('inventos-corriente', { index: c.col });
    this.scene.tweens.add({
      targets: t,
      k: 1,
      duration: ms,
      onUpdate: () => {
        const p = art.wirePoint(c.a, c.b, t.k);
        this.spark.setPosition(x + p.x * CELL, y + p.y * CELL);
      },
    });
    this.scene.tweens.add({ targets: this.live.get(c), alpha: 1, duration: ms });
  }

  /** Manda la corriente por `cells` desde `start` ms y devuelve cuándo llega al final. */
  private run(cells: readonly Cell[], start: number): number {
    cells.forEach((c, k) => this.trial.later(start + k * CELL_MS, () => this.light(c, CELL_MS)));
    return start + cells.length * CELL_MS;
  }

  /** Primer fallo: la corriente llega hasta donde puede, chisporrotea y vuelve a la pila. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    const { plan, path, scene } = this;
    const w = plan.options[i]!;
    const { landing, ms } = this.fly(i);
    this.trial.later(ms, () => this.trial.settle([landing]));
    let end = this.run(path.before, ms + 60);
    let stop = this.spot(path.gap);
    if (plan.cut && !w.flaw && w.b === plan.cut.side) {
      // Por el camino cortado: se ve dónde se corta.
      const until = path.dead.slice(0, plan.cut.at - 1);
      end = this.run(until, end + CELL_MS);
      stop = this.spot(path.dead[plan.cut.at - 1]!);
    }
    this.trial.later(end, () => {
      audio.sfx('inventos-chispa');
      art.sparks(scene, stop.x, stop.y, DEPTH + 4);
      this.spark.setVisible(false);
    });
    this.trial.later(end + LOOK_MS, () => {
      for (const l of this.live.values()) scene.tweens.add({ targets: l, alpha: 0, duration: 260 });
      this.trial.goHome(FLY_MS);
    });
    return end + LOOK_MS + FLY_MS;
  }

  /** Segundo fallo y demostración: parpadean los dos extremos del hueco y la luz enseña por dónde quiere seguir. */
  hint2(): number {
    this.quiet();
    const { scene, path, plan } = this;
    this.ends.forEach((e, k) => this.trial.later(k * BLINK_MS, () => scene.tweens.add({ targets: e, alpha: 1, duration: BLINK_MS / 2, yoyo: true, repeat: 2 })));
    audio.sfx('tick', { index: 1 });
    const start = BLINK_MS * 4;
    if (plan.cut) {
      const { x, y } = this.spot(path.dead[plan.cut.at - 1]!);
      this.trial.later(BLINK_MS * 2, () => art.sparks(scene, x, y, DEPTH + 4, art.SIGNAL));
    }
    const end = this.run(path.after, start);
    this.trial.later(end, () => {
      this.spark.setVisible(false);
      const b = this.bulbs[this.bulbs.length - 1]!;
      scene.tweens.add({ targets: [b.on, b.glow], alpha: 0.9, duration: 220, yoyo: true, hold: 200 });
    });
    this.trial.later(end + 900, () => this.quiet());
    return end + 500;
  }

  /** Acierto: la corriente recorre el cable, todo se enciende y el puente aparece. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    const { scene, path, plan } = this;
    this.quiet();
    const { landing, ms } = this.fly(i);
    this.trial.keep();
    scene.time.delayedCall(ms, () => this.trial.settle([landing]));
    const inGap = this.run(path.before, ms + 40);
    this.trial.later(inGap, () => {
      const { x, y } = landing;
      const on = art.wire(scene, plan.options[plan.correct]!, CELL, THICK, true).setPosition(x, y).setDepth(DEPTH + 2).setAlpha(0);
      scene.tweens.add({ targets: on, alpha: 1, duration: CELL_MS });
    });
    const end = this.run(path.after, inGap + CELL_MS);
    scene.time.delayedCall(end, () => {
      this.spark.setVisible(false);
      audio.sfx('inventos-luz');
      for (const b of this.bulbs) scene.tweens.add({ targets: [b.on, b.glow], alpha: 1, duration: 240 });
      scene.tweens.add({ targets: this.bridge, alpha: 1, duration: 420, ease: 'Sine.easeOut' });
    });
    return end + 460;
  }
}

export const lightBridgeMechanic: ChallengeMechanic = hueco<LightBridgeChallenge>({
  size: LIGHT_BRIDGE,
  planner: (band, rng, grade) => {
    const next = lightBridges(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new LightBridgeLook(stage, plan),
});
