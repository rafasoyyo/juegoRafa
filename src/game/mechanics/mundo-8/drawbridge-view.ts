/**
 * Reto «El puente levadizo» (`docs/MUNDO-8.md`, reto B): el cartel enseña una cadena y dos barras que dicen si la que
 * falta es igual, la mitad o el doble. Las del bloque se enganchan de la torre al puente: con pocas baja poco y con
 * muchas se pasa.
 */

import Phaser from 'phaser';
import { drawbridges, linksFor, type DrawbridgeChallenge } from '../../../learning/challenges/drawbridge';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { hueco, type GapStage } from '../../challenges/pieces/hueco';
import type { PieceLook } from '../../challenges/pieces/piece-view';
import { FONT } from '../../config';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { BlockTrial, type Landing } from './block-trial';
import { DRAWBRIDGE } from './sizes';

/** Torre de la otra orilla: lo que sube el enganche de la cadena sobre la bisagra. */
const MAST = 400;
const TOWER_W = 128;
const DECK_H = 22;
/** El puente levantado casi del todo, bajado, y hasta dónde se pasa, en grados desde la torre. */
const UP_DEG = 14;
const DOWN_DEG = 90;
const OVER_DEG = 102;

/** Cartel: borde izquierdo respecto a la muestra, ancho y altura de su centro sobre el suelo. */
const BOARD_LEFT = -196;
const BOARD_W = 236;
const BOARD_H = 214;
const BOARD_UP = 345;
/** Barra más larga del cartel, y eslabones por fila. */
const BAR = 190;
const PER_ROW = 10;

/** Tramo de cadena desde el que el eslabón va en un cable, en px: más largo no parecería un eslabón. */
const LONG = 96;

const FLY_MS = 520;
const SPREAD_MS = 420;
const LOWER_MS = 850;
const LOOK_MS = 650;
const COUNT_MS = 330;

class BridgeLook implements PieceLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly need: number;
  /** Bisagra, enganche de la torre y largo del puente. */
  private readonly hinge: { x: number; y: number };
  private readonly deck: Phaser.GameObjects.Image;
  private readonly tilt = { deg: UP_DEG };
  /** Cadena enganchada ahora. */
  private chain: Phaser.GameObjects.Image[] = [];
  private readonly sample: Phaser.GameObjects.Image[] = [];
  private readonly spots: { x: number; y: number }[] = [];
  private readonly answer: Phaser.GameObjects.Image[] = [];
  private bar: Phaser.GameObjects.Image | undefined;

  constructor(private readonly at: GapStage, private readonly plan: DrawbridgeChallenge) {
    const { scene } = at;
    this.scene = scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(scene, (i) => at.block(i));
    this.need = linksFor(plan);
    this.hinge = { x: at.x + at.width, y: at.ground };
    this.drawBanks();
    this.deck = this.drawDeck();
    this.drawBoard();
    this.pose();
  }

  private get length(): number {
    return this.at.width + 4;
  }

  /** Lo que mide cada eslabón ya enganchado: con los justos, el puente queda plano. */
  private get pitch(): number {
    return Math.hypot(this.length, MAST) / this.need;
  }

  private drawBanks(): void {
    const { scene, at } = this;
    const { x, width, ground } = at;
    const moat = scene.add.graphics().setDepth(DEPTH - 2);
    moat.fillStyle(0xbcd2d2).fillRect(x, ground, width, 102);
    art.paintMoat(moat, x, width, ground);
    for (const px of [x - 8, x + width - 14]) art.paintWall(moat, px, ground, 22, 102);
    bakePiece(scene, moat, { x: x - 10, y: ground, width: width + 20, height: 102 });
    // La torre, al otro lado, con la ventana de la que cuelga la cadena.
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    const left = x + width + 4;
    const top = ground - MAST - 50;
    art.paintWall(g, left, top, TOWER_W, ground - top);
    g.fillStyle(art.STONE_DARK).fillRect(left + TOWER_W - 16, top, 16, ground - top);
    for (let k = 0; k < 3; k++) g.fillStyle(art.STONE).fillRect(left - 8 + k * 54, top - 30, 36, 32).fillStyle(art.STONE_LIGHT).fillRect(left - 8 + k * 54, top - 30, 36, 6);
    g.fillStyle(art.STONE_LIGHT).fillRect(left - 10, top, TOWER_W + 20, 12);
    // El portal por el que se sale: oscuro arriba y claro al fondo.
    g.fillStyle(art.INK).fillRoundedRect(left + 22, ground - 178, 80, 178, { tl: 40, tr: 40, bl: 0, br: 0 });
    g.fillStyle(0xe9efd8).fillRoundedRect(left + 32, ground - 166, 60, 166, { tl: 30, tr: 30, bl: 0, br: 0 });
    g.fillStyle(art.RED).fillRect(left + 46, top + 60, 34, 82).fillTriangle(left + 46, top + 142, left + 80, top + 142, left + 63, top + 164);
    g.fillStyle(art.GOLD).fillCircle(left + 63, top + 98, 11);
    bakePiece(scene, g, { x: left - 12, y: top - 32, width: TOWER_W + 24, height: ground - top + 32 });
    const wheel = scene.add.graphics().setDepth(DEPTH + 3);
    wheel.fillStyle(art.IRON_DARK).fillCircle(0, 0, 13).fillStyle(art.IRON_LIGHT).fillCircle(0, 0, 6);
    bakePiece(scene, wheel, { x: -14, y: -14, width: 28, height: 28 }).setPosition(this.hinge.x, ground - MAST);
  }

  /** El puente bajado, dibujado hacia la izquierda desde su bisagra, el (0, 0). */
  private drawDeck(): Phaser.GameObjects.Image {
    const { scene, hinge, length } = this;
    const g = scene.add.graphics().setDepth(DEPTH + 1);
    g.fillStyle(art.WOOD_DARK).fillRoundedRect(-length, 0, length + 6, DECK_H, 4);
    g.fillStyle(art.WOOD_MID).fillRoundedRect(-length, 0, length + 6, DECK_H - 7, 4);
    g.fillStyle(art.WOOD_DARK);
    for (let x = -length + 38; x < 0; x += 38) g.fillRect(x, 0, 4, DECK_H - 7);
    for (const x of [-length + 4, -length / 2, -26]) g.fillStyle(art.IRON_DARK).fillRect(x, 0, 12, DECK_H);
    g.fillStyle(art.IRON_LIGHT).fillCircle(-length + 10, DECK_H / 2 - 3, 5);
    return bakePiece(scene, g, { x: -length, y: 0, width: length + 6, height: DECK_H }).setPosition(hinge.x, hinge.y);
  }

  /** Inclinación con `n` eslabones: el triángulo de torre, puente y cadena. */
  private angleFor(n: number): number {
    const d = n * this.pitch;
    const cos = (this.length ** 2 + MAST ** 2 - d * d) / (2 * this.length * MAST);
    return Phaser.Math.Clamp(Phaser.Math.RadToDeg(Math.acos(Phaser.Math.Clamp(cos, -1, 1))), UP_DEG + 8, OVER_DEG);
  }

  /** Coloca los eslabones entre la torre y la punta del puente: tirantes o, si sobra cadena, colgando. */
  private hang(links: readonly Phaser.GameObjects.Image[], deg: number): Landing[] {
    const a = Phaser.Math.DegToRad(deg);
    const from = { x: this.hinge.x, y: this.hinge.y - MAST };
    const to = { x: this.hinge.x - Math.sin(a) * (this.length - 10), y: this.hinge.y - Math.cos(a) * (this.length - 10) + 6 };
    const d = Math.hypot(to.x - from.x, to.y - from.y);
    const sag = Math.min(150, Math.sqrt(Math.max(0, 0.375 * d * (links.length * this.pitch - d))));
    return links.map((image, k) => {
      const t = (k + 0.5) / links.length;
      const x = from.x + (to.x - from.x) * t;
      const y = from.y + (to.y - from.y) * t + 4 * sag * t * (1 - t);
      image.setRotation(Math.atan2(to.y - from.y + 4 * sag * (1 - 2 * t), to.x - from.x));
      return { image, x, y };
    });
  }

  private pose(): void {
    this.deck.setAngle(DOWN_DEG - this.tilt.deg);
    for (const { image, x, y } of this.hang(this.chain, this.tilt.deg)) image.setPosition(x, y);
  }

  private chainOf(n: number, color: number): Phaser.GameObjects.Image[] {
    // Montados un poco unos en otros, para que la cadena no se vea cortada.
    const long = this.pitch > LONG;
    return Array.from({ length: n }, () => (long ? art.cableLink(this.scene, this.pitch + 6, color) : art.link(this.scene, this.pitch + 9, Math.min(26, 14 + this.pitch / 8), color)).setDepth(DEPTH + 2));
  }

  private drawBoard(): void {
    const { scene, at, plan } = this;
    const left = at.sampleX + BOARD_LEFT;
    const cx = left + BOARD_W / 2;
    const top = at.ground - BOARD_UP - BOARD_H / 2;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    for (const px of [left + 16, left + BOARD_W - 30]) g.fillStyle(art.WOOD_DARK).fillRect(px, top + 40, 14, at.ground - top - 40);
    art.paintPanel(g, left, top, BOARD_W, BOARD_H);
    const long = plan.ratio === 'doble' ? BAR / 2 : BAR;
    const short = plan.ratio === 'igual' ? long : plan.ratio === 'mitad' ? long / 2 : BAR;
    const x0 = cx - BAR / 2;
    // La gris es la muestra; la roja, la que hace falta.
    g.fillStyle(art.IRON).fillRoundedRect(x0, top + 24, long, 16, 7);
    g.fillStyle(art.CREAM_SHADE).fillRoundedRect(x0, top + BOARD_H - 88, BAR, 3, 1);
    bakePiece(scene, g, { x: left, y: top, width: BOARD_W, height: at.ground - top });
    const red = scene.add.graphics().setDepth(DEPTH - 1);
    red.fillStyle(art.RED).fillRoundedRect(0, -8, short, 16, 7);
    this.bar = bakePiece(scene, red, { x: 0, y: -8, width: short, height: 16 }).setPosition(x0, top + BOARD_H - 68);

    const row = plan.sample > PER_ROW ? PER_ROW : plan.sample;
    const pitch = Math.min(38, long / row);
    const h = Math.min(20, pitch * 0.9 + 3);
    for (let k = 0; k < plan.sample; k++) {
      const spot = { x: x0 + ((k % PER_ROW) + 0.5) * pitch, y: top + (plan.sample > PER_ROW ? 62 : 74) + Math.floor(k / PER_ROW) * 26 };
      this.spots.push(spot);
      // De cinco en cinco, otro tono: se cuentan sin perderse.
      this.sample.push(art.link(scene, pitch + 3, h, plan.digits && Math.floor(k / 5) % 2 ? art.IRON_DARK : art.IRON).setPosition(spot.x, spot.y).setDepth(DEPTH - 1));
    }
    const need = this.need;
    const fit = Math.min(38, short / (need > PER_ROW ? PER_ROW : need));
    for (let k = 0; k < need; k++) {
      const y = top + BOARD_H - 44 + Math.floor(k / PER_ROW) * 20;
      this.answer.push(art.link(scene, fit + 3, Math.min(18, fit * 0.9 + 3), Math.floor(k / 5) % 2 && plan.digits ? art.RED_DARK : art.RED).setPosition(x0 + ((k % PER_ROW) + 0.5) * fit, y).setDepth(DEPTH - 1).setVisible(false));
    }
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    const { plan, scene } = this;
    const n = plan.options[i]!;
    if (plan.digits) {
      const text = scene.add.text(0, art.FACE_Y - 8, String(n), { fontFamily: FONT, fontStyle: '800', fontSize: '46px', color: art.INK_TEXT }).setOrigin(0.5);
      const icon = [-1, 0, 1].map((k) => art.link(scene, 20, 13, art.RED).setPosition(k * 16, art.FACE_Y + 24));
      return [art.drawBlock(scene), this.trial.hold(i, [text, ...icon])];
    }
    const links = Array.from({ length: n }, (_, k) => art.link(scene, 23, 24, art.RED).setPosition((k - (n - 1) / 2) * 19.5, art.FACE_Y));
    return [art.drawBlock(scene, art.WIDE), this.trial.hold(i, links)];
  }

  private quiet(): void {
    this.trial.begin();
    this.scene.tweens.killTweensOf([this.tilt, ...this.sample, this.bar!]);
    this.chain = [];
    this.tilt.deg = UP_DEG;
    this.pose();
    this.sample.forEach((s, k) => s.setPosition(this.spots[k]!.x, this.spots[k]!.y).setScale(1).clearTint());
    this.bar!.setScale(1);
    for (const a of this.answer) a.setVisible(false);
  }

  private swing(deg: number, ms: number, ease: string): void {
    this.scene.tweens.add({ targets: this.tilt, deg, duration: ms, ease, onUpdate: () => this.pose(), onComplete: () => this.pose() });
  }

  /** Engancha la cadena del bloque `i` y devuelve cuándo está puesta. */
  private hook(i: number): { links: Landing[]; ms: number } {
    const n = this.plan.options[i]!;
    const links = this.hang(this.chainOf(n, art.RED), UP_DEG);
    const ms = this.trial.send(i, links, FLY_MS, SPREAD_MS);
    for (let k = 0; k < Math.min(n, 6); k++) this.trial.later(FLY_MS + (k * SPREAD_MS) / Math.min(n, 6), () => audio.sfx('caballeros-cadena', { index: k }));
    return { links, ms };
  }

  /** Primer fallo: el puente baja poco, o se pasa, y vuelve a subir. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    const { links, ms } = this.hook(i);
    this.trial.later(ms, () => {
      this.trial.settle(links);
      this.chain = links.map((l) => l.image as Phaser.GameObjects.Image);
      audio.sfx('scale');
      this.swing(this.angleFor(this.plan.options[i]!), LOWER_MS, 'Sine.easeInOut');
    });
    this.trial.later(ms + LOWER_MS, () => audio.sfx('bump'));
    this.trial.later(ms + LOWER_MS + LOOK_MS, () => this.swing(UP_DEG, LOWER_MS * 0.7, 'Sine.easeInOut'));
    const back = ms + LOWER_MS * 1.7 + LOOK_MS + 60;
    this.trial.later(back, () => {
      this.chain = [];
      this.trial.goHome(FLY_MS);
    });
    return back + FLY_MS;
  }

  /** Segundo fallo y demostración: bajo la barra roja sale la cadena que falta, eslabón a eslabón, desde la muestra. */
  hint2(): number {
    this.quiet();
    const { plan, scene } = this;
    const half = plan.sample / 2;
    const ms = this.need > 8 ? COUNT_MS * 0.6 : COUNT_MS;
    let start = 0;
    if (plan.ratio === 'mitad') {
      // La muestra se dobla por la mitad: una punta cae sobre la otra.
      start = 700;
      this.sample.forEach((s, k) => {
        if (k >= half) scene.tweens.add({ targets: s, x: this.spots[plan.sample - 1 - k]!.x, y: this.spots[plan.sample - 1 - k]!.y + 11, duration: start - 100, ease: 'Sine.easeInOut' });
      });
      audio.sfx('caballeros-cadena');
    }
    scene.tweens.add({ targets: this.bar, scaleY: 1.5, duration: 200, yoyo: true });
    this.answer.forEach((a, k) => {
      this.trial.later(start + k * ms, () => {
        audio.sfx('caballeros-laud', { index: k });
        a.setVisible(true);
        // Con el doble, al acabar la muestra se vuelve a empezar.
        const s = this.sample[k % plan.sample]!;
        scene.tweens.killTweensOf(s);
        scene.tweens.add({ targets: s, scale: 1.3, duration: ms / 3, yoyo: true });
      });
    });
    const end = start + this.need * ms;
    this.trial.later(end + 1100, () => this.quiet());
    return end + 300;
  }

  /** Acierto: la cadena se engancha y el puente baja con un golpe. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    const { scene, at } = this;
    this.quiet();
    const { links, ms } = this.hook(i);
    this.trial.keep();
    scene.time.delayedCall(ms, () => {
      this.trial.settle(links);
      this.chain = links.map((l) => l.image as Phaser.GameObjects.Image);
      audio.sfx('scale');
      this.swing(DOWN_DEG, LOWER_MS, 'Quad.easeIn');
    });
    scene.time.delayedCall(ms + LOWER_MS, () => {
      audio.sfx('stone');
      scene.cameras.main.shake(120, 0.003);
      // Ya no estorba: Rufo pasa por delante.
      this.deck.setDepth(DEPTH - 1);
      for (const l of this.chain) l.setDepth(DEPTH - 1);
      for (const k of [0, 1, 2, 3]) {
        const puff = scene.add.image(at.x + k * 26 - 30, at.ground - 4, 'dust').setDepth(DEPTH + 2).setScale(0.5);
        scene.tweens.add({ targets: puff, y: at.ground - 36, scale: 1.2, alpha: 0, duration: 420, delay: k * 30, onComplete: () => puff.destroy() });
      }
    });
    return ms + LOWER_MS + 120;
  }
}

export const drawbridgeMechanic: ChallengeMechanic = hueco<DrawbridgeChallenge>({
  size: DRAWBRIDGE,
  planner: (band, rng, grade) => {
    const next = drawbridges(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new BridgeLook(stage, plan),
});
