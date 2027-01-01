/**
 * Reto «El puente de los escribas» (`docs/MUNDO-5.md`, reto B): a un puente de piedra le falta un tramo y la
 * losa que cuelga encima dice, con palitos y asas, cuántas piedras hacen falta. El mismo número está en un
 * poste antes de los bloques: en una pantalla estrecha, el hueco no se ve hasta el último.
 */

import type Phaser from 'phaser';
import { scribeBridges, TEN, type ScribeBridgeChallenge } from '../../../learning/challenges/scribe-bridge';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { hueco, type GapStage } from '../../challenges/pieces/hueco';
import type { PieceLook } from '../../challenges/pieces/piece-view';
import { FONT } from '../../config';
import { bakePiece, bakeShared } from '../../ui/bake';
import * as art from './art';
import { CountableNumeral, numeralImages } from './numeral-art';
import { SCRIBE_BRIDGE } from './scribe-bridge';

const FACE_Y = -3;
/** Los bloques con cesta son más anchos. */
const WIDE = 116;

const SLAB_H = 118;
const NUMBER_H = 72;
/** Centro de la losa de cada sitio, por encima del suelo. */
const POST_UP = 338;
const HANG_UP = 330;
const BEAM_UP = 446;
/** Borde izquierdo de la losa del poste respecto a la muestra. */
const POST_LEFT = -112;

const PIT_H = 110;
/** Ancho de una cesta en su bloque. */
const BASKET_W = 45;
/** Alto de las piedras del tramo. */
const DECK_H = 46;
/** Alto de cada capa de las que sobran. */
const PILE_H = 30;

const FLY_MS = 520;
const SPREAD_MS = 420;
const LOOK_MS = 900;
/** Contar todo dura más o menos esto, sin pasar de estos ritmos por palito. */
const COUNT_MS = 3800;
const STICK_MS = { min: 75, max: 280 };
const COUNT_STAY_MS = 900;

/** Piedra de `w` × `h` con el canto a la derecha y la luz arriba; (0, 0) es su centro. */
export function stone(scene: Phaser.Scene, w: number, h: number): Phaser.GameObjects.Image {
  const width = Math.max(4, Math.round(w));
  const edge = Math.min(4, Math.max(1, width * 0.12));
  const light = Math.min(9, h * 0.22);
  return bakeShared(scene, `sillar-${width}-${h}`, { x: -width / 2, y: -h / 2, width, height: h }, (g) => {
    g.fillStyle(0x9c7038).fillRect(-width / 2, -h / 2, width, h);
    g.fillStyle(0xe3bf85).fillRect(-width / 2, -h / 2, width - edge, h - edge);
    g.fillStyle(0xf7e3b8).fillRect(-width / 2, -h / 2, width - edge, light);
  });
}

/** Cesta de diez piedras de 52 px de ancho, con un asa pintada; el centro es (0, 0). */
function basket(scene: Phaser.Scene): Phaser.GameObjects.GameObject[] {
  const image = bakeShared(scene, 'cesta', { x: -26, y: -30, width: 52, height: 58 }, (g) => {
    for (const [x, y] of [[-20, -18], [-9, -24], [2, -24], [11, -18]] as const) {
      g.fillStyle(0x9c7038).fillRect(x, y, 11, 14);
      g.fillStyle(0xf0d3a0).fillRect(x, y, 9, 12);
    }
    g.fillStyle(0x83562a).fillPoints([{ x: -24, y: -8 }, { x: 24, y: -8 }, { x: 18, y: 26 }, { x: -18, y: 26 }] as Phaser.Math.Vector2[], true);
    g.fillStyle(0xdcae6a).fillPoints([{ x: -22, y: -8 }, { x: 17, y: -8 }, { x: 12, y: 24 }, { x: -17, y: 24 }] as Phaser.Math.Vector2[], true);
    g.fillStyle(0xc99350).fillRoundedRect(-26, -11, 52, 8, 4);
  });
  return [image, ...numeralImages(scene, TEN, 23).map((m) => m.setPosition(-2, 11))];
}

/** Las piedras de un bloque: las decenas en cestas y el resto, sueltas en filas de tres. */
export function amount(scene: Phaser.Scene, n: number): Phaser.GameObjects.GameObject[] {
  const baskets = Math.floor(n / TEN);
  const loose = n % TEN;
  const side = baskets ? 16 : 20;
  const step = side + 2;
  const cols = Math.min(loose, 3);
  const basketsW = baskets * BASKET_W;
  const width = basketsW + (baskets && loose ? 4 : 0) + cols * step;
  const parts: Phaser.GameObjects.GameObject[] = [];
  for (let i = 0; i < baskets; i++) {
    const c = scene.add.container(-width / 2 + BASKET_W * (i + 0.5), FACE_Y, basket(scene)).setScale(BASKET_W / 52);
    parts.push(c);
  }
  const rows = Math.ceil(loose / 3);
  for (let i = 0; i < loose; i++) {
    const x = width / 2 - cols * step + step * ((i % 3) + 0.5);
    const y = FACE_Y + (Math.floor(i / 3) - (rows - 1) / 2) * step;
    parts.push(stone(scene, side, side).setPosition(x, y));
  }
  return parts;
}

/** Una pieza del tramo: una piedra, o diez juntas con su asa. */
interface Laid {
  image: Phaser.GameObjects.Container;
  x: number;
  y: number;
}

function drawPit({ scene, x, ground, width }: GapStage): void {
  const g = scene.add.graphics().setDepth(DEPTH - 1);
  g.fillStyle(0x6b4520).fillRect(x, ground, width, PIT_H);
  g.fillStyle(0x4a2f18).fillRect(x, ground, 14, PIT_H).fillRect(x + width - 14, ground, 14, PIT_H);
  g.fillStyle(0x26888f).fillRect(x, ground + 66, width, PIT_H - 66);
  g.fillStyle(0xbfede6);
  for (let k = 0; k < 5; k++) g.fillRoundedRect(x + 30 + k * 70, ground + 74 + (k % 2) * 10, 34, 4, 2);
  bakePiece(scene, g, { x, y: ground, width, height: PIT_H });
}

/** Contorno a trazos del tramo que falta: es lo que hay que llenar. */
function drawMissing({ scene, x, ground, width }: GapStage): Phaser.GameObjects.Image {
  const g = scene.add.graphics().setDepth(DEPTH);
  g.fillStyle(art.CREAM);
  const dash = 15;
  const step = (width - dash) / Math.round(width / 27);
  for (let dx = 0; dx <= width - dash + 1; dx += step) g.fillRect(x + dx, ground, dash, 4).fillRect(x + dx, ground + DECK_H - 4, dash, 4);
  g.fillRect(x, ground, 4, DECK_H).fillRect(x + width - 4, ground, 4, DECK_H);
  return bakePiece(scene, g, { x, y: ground, width, height: DECK_H });
}

class ScribeBridgeLook implements PieceLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly numbers: CountableNumeral[] = [];
  private readonly missing: Phaser.GameObjects.Image;
  private readonly inBlock: Phaser.GameObjects.Container[] = [];
  /** Piedras de un intento que aún no han vuelto, y su bloque. */
  private trial: { block: number; pieces: Laid[] } | undefined;
  /** Cambia al parar de contar: los palitos pendientes se descartan. */
  private counting = 0;

  constructor(private readonly at: GapStage, private readonly plan: ScribeBridgeChallenge) {
    this.scene = at.scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    drawPit(at);
    this.missing = drawMissing(at);
    this.drawPost();
    this.drawHanging();
  }

  /** La losa con su número, centrada en (x, y), dibujada en `g`. */
  private slab(g: Phaser.GameObjects.Graphics, x: number, y: number, width: number): void {
    art.paintSlab(g, x - width / 2, y - SLAB_H / 2, width, SLAB_H);
  }

  private number(x: number, y: number): CountableNumeral {
    const n = new CountableNumeral(this.scene, x, y, this.plan.target, NUMBER_H);
    n.container.setDepth(DEPTH - 1);
    this.numbers.push(n);
    return n;
  }

  private drawPost(): void {
    const { at, scene } = this;
    const y = at.ground - POST_UP;
    const n = this.number(0, y);
    const width = Math.max(168, n.width + 56);
    const x = at.sampleX + POST_LEFT + width / 2;
    n.container.x = x;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    g.fillStyle(art.LIMESTONE_SHADE).fillRect(at.sampleX - 48, y, 40, POST_UP).fillRect(at.sampleX - 62, at.ground - 16, 68, 16);
    g.fillStyle(art.LIMESTONE).fillRect(at.sampleX - 38, y, 30, POST_UP - 16);
    this.slab(g, x, y, width);
    bakePiece(scene, g, { x: x - width / 2, y: y - SLAB_H / 2, width, height: POST_UP + SLAB_H / 2 });
  }

  /** La losa cuelga sobre el hueco de una viga con un poste en cada orilla. */
  private drawHanging(): void {
    const { at, scene } = this;
    const x = at.x + at.width / 2;
    const y = at.ground - HANG_UP;
    const n = this.number(x, y);
    const width = Math.max(168, n.width + 56);
    const beam = at.ground - BEAM_UP;
    const left = at.x - 26;
    const w = at.width + 52;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    g.fillStyle(art.WOOD).fillRect(left + 8, beam, 16, BEAM_UP).fillRect(left + w - 24, beam, 16, BEAM_UP);
    g.fillStyle(art.WOOD).fillRoundedRect(left, beam - 8, w, 18, 8);
    g.fillStyle(art.LIMESTONE_LINE).fillRect(x - width / 2 + 24, beam + 10, 6, y - beam).fillRect(x + width / 2 - 30, beam + 10, 6, y - beam);
    this.slab(g, x, y, width);
    bakePiece(scene, g, { x: left, y: beam - 8, width: w, height: BEAM_UP + 8 });
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    const { plan, scene } = this;
    const n = plan.options[i]!;
    const content = plan.digits
      ? [scene.add.text(0, FACE_Y, String(n), { fontFamily: FONT, fontSize: '52px', color: '#2b2622' }).setOrigin(0.5)]
      : amount(scene, n);
    const load = scene.add.container(0, 0, content);
    this.inBlock[i] = load;
    return [art.drawBlock(scene, plan.options.some((o) => o >= TEN) && !plan.digits ? WIDE : undefined), load];
  }

  /**
   * Reparte `n` piedras en el hueco, a la escala en que `target` lo llenan justo: las decenas primero, en
   * piezas de diez. Empiezan por la orilla de allá: lo que falta por llenar, o el montón de las que sobran,
   * queda del lado de Rufo, donde no lo tapa el botón de saltar.
   */
  private lay(n: number): Laid[] {
    const { at, plan, scene } = this;
    const unit = at.width / plan.target;
    const pieces: Laid[] = [];
    const add = (value: number, x: number, y: number, h: number): void => {
      const image = scene.add.container(0, 0, [stone(scene, unit * value, h)]).setDepth(DEPTH + 2);
      if (value === TEN) image.add(numeralImages(scene, TEN, 28));
      pieces.push({ image, x, y });
    };
    const inside = Math.min(n, plan.target);
    let done = 0;
    while (done < inside) {
      const value = inside - done >= TEN ? TEN : 1;
      add(value, at.x + at.width - (done + value / 2) * unit, at.ground + DECK_H / 2, DECK_H);
      done += value;
    }
    // Cuántas sobran caben en cada capa del montón.
    const perLayer = Math.max(1, Math.floor((at.width * 0.45) / unit));
    for (let k = 0; k < n - inside; k++) {
      add(1, at.x + ((k % perLayer) + 0.5) * unit, at.ground - (Math.floor(k / perLayer) + 0.5) * PILE_H, PILE_H);
    }
    return pieces;
  }

  /** Las piedras del bloque `i` salen de él y se colocan una tras otra. */
  private send(i: number): Laid[] {
    this.takeBack();
    const block = this.at.block(i);
    const pieces = this.lay(this.plan.options[i]!);
    this.inBlock[i]!.setVisible(false);
    this.trial = { block: i, pieces };
    pieces.forEach(({ image, x, y }, k) => {
      image.setPosition(block.x, block.y + FACE_Y).setScale(0.3);
      this.scene.tweens.add({ targets: image, x, y, scale: 1, delay: (k * SPREAD_MS) / pieces.length, duration: FLY_MS, ease: 'Sine.easeInOut' });
    });
    return pieces;
  }

  private takeBack(): void {
    if (!this.trial) return;
    for (const { image } of this.trial.pieces) {
      this.scene.tweens.killTweensOf(image);
      image.destroy();
    }
    this.inBlock[this.trial.block]!.setVisible(true);
    this.trial = undefined;
  }

  /** Primer fallo: se ve el trozo que queda sin llenar o las piedras que no caben, y vuelven a su bloque. */
  hint1([i = 0]: readonly number[]): number {
    this.stopCounting();
    const pieces = this.send(i);
    const trial = this.trial;
    const landed = FLY_MS + SPREAD_MS;
    const home = this.at.block(i);
    const current = (then: () => void) => (): void => {
      if (this.trial === trial) then();
    };
    this.scene.time.delayedCall(landed, current(() => {
      audio.sfx('bump');
      this.scene.tweens.add({ targets: this.missing, alpha: 0.2, duration: 150, yoyo: true, repeat: 2 });
    }));
    this.scene.time.delayedCall(landed + LOOK_MS, current(() => {
      this.scene.tweens.add({ targets: pieces.map((p) => p.image), x: home.x, y: home.y + FACE_Y, scale: 0.3, duration: FLY_MS, ease: 'Sine.easeInOut' });
    }));
    this.scene.time.delayedCall(landed + LOOK_MS + FLY_MS, current(() => this.takeBack()));
    return landed + LOOK_MS + FLY_MS;
  }

  /** Segundo fallo y demostración: cada asa se abre en diez palitos y todos suenan de uno en uno. */
  hint2(): number {
    this.stopCounting();
    const id = this.counting;
    const { target } = this.plan;
    const ms = Math.min(Math.max(COUNT_MS / target, STICK_MS.min), STICK_MS.max);
    for (let k = 0; k < target; k++) {
      this.scene.time.delayedCall(k * ms, () => {
        if (id !== this.counting) return;
        audio.sfx('tick', { index: (k % TEN) + 1 });
        for (const n of this.numbers) n.count(k);
      });
    }
    const end = target * ms;
    this.scene.time.delayedCall(end + COUNT_STAY_MS, () => {
      if (id === this.counting) this.stopCounting();
    });
    return end + COUNT_STAY_MS / 2;
  }

  private stopCounting(): void {
    this.counting++;
    for (const n of this.numbers) n.reset();
  }

  /** Acierto: las piedras llenan el hueco justo y hacen el tramo que faltaba. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    this.stopCounting();
    const pieces = this.send(i);
    // Ya no vuelven: son el puente.
    this.trial = undefined;
    const landed = FLY_MS + SPREAD_MS;
    this.scene.time.delayedCall(landed, () => {
      this.missing.setVisible(false);
      audio.sfx('stone');
      audio.sfx('scale');
      for (const { image } of pieces) image.setDepth(DEPTH);
    });
    return landed;
  }
}

export const scribeBridge: ChallengeMechanic = hueco<ScribeBridgeChallenge>({
  size: SCRIBE_BRIDGE,
  planner: (band, rng, grade) => scribeBridges(band, rng, grade),
  options: (plan) => plan.options.length,
  look: (stage, plan) => new ScribeBridgeLook(stage, plan),
});
