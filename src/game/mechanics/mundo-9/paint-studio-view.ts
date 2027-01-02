/**
 * Reto «El taller de pintura» (`docs/MUNDO-9.md`, reto A): la puerta de un taller con un cuadro y una paleta a la que
 * le falta un color. El bote que da el color del cuadro la abre; los demás hacen otra mezcla.
 */

import type Phaser from 'phaser';
import { paintOf, paintStudios, type Paint, type PaintStudioChallenge } from '../../../learning/challenges/paint-studio';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { pared, type WallStage } from '../../challenges/pieces/pared';
import type { PieceLook } from '../../challenges/pieces/piece-view';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { BlockTrial, type Landing } from './block-trial';
import { FRONT_END, FRONT_LEFT, PAINT_STUDIO } from './sizes';

/** Cuadro y paleta: altura bajo el dintel y ancho. */
const PICTURE = { y: 66, w: 124 } as const;
const PALETTE = { y: 186, w: 118 } as const;
/** Pintura que ya hay y hueco de la que falta, sobre la paleta. */
const BASE = { x: -33, y: -4 } as const;
const HOLE = { x: 14, y: -18 } as const;
const BLOB = 46;
const POT = 58;

const FLY_MS = 560;
const POUR_MS = 420;
const LOOK_MS = 1050;
const SHOW_MS = 620;
const RISE_MS = 900;

class StudioLook implements PieceLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly leaf: Phaser.GameObjects.Container;
  private readonly cx: number;
  private readonly top: number;
  /** Pintura de la paleta, la que se echa y la mezcla, que va a ponerse junto al cuadro. */
  private readonly base: Phaser.GameObjects.Image | undefined;
  private readonly drop: Phaser.GameObjects.Image;
  private readonly blend: Phaser.GameObjects.Image;

  constructor(private readonly at: WallStage, private readonly plan: PaintStudioChallenge) {
    const { scene } = at;
    this.scene = scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(scene, (i) => at.block(i));
    this.cx = at.x + at.width / 2;
    this.top = at.ground - at.height;
    this.drawFront();
    this.leaf = scene.add.container(0, 0).setDepth(DEPTH - 1);
    this.drawLeaf();
    if (plan.base) this.leaf.add((this.base = art.cell(scene, `mancha-${plan.base}`, BLOB, this.cx + BASE.x, this.top + PALETTE.y + BASE.y)));
    const hole = this.hole;
    this.drop = art.cell(scene, `mancha-${plan.target}`, BLOB, hole.x, hole.y).setVisible(false);
    this.blend = art.cell(scene, `mancha-${plan.target}`, BLOB, hole.x, hole.y).setVisible(false);
    this.leaf.add([this.drop, this.blend]);
  }

  private get hole(): { x: number; y: number } {
    return { x: this.cx + HOLE.x, y: this.top + PALETTE.y + HOLE.y };
  }

  /** Donde la mezcla se compara con el cuadro: en medio de él. */
  private get beside(): { x: number; y: number } {
    return { x: this.cx, y: this.top + PICTURE.y + 74 };
  }

  private drawFront(): void {
    const { scene, at, top } = this;
    const left = at.x - FRONT_LEFT;
    const w = FRONT_LEFT + FRONT_END;
    const back = scene.add.graphics().setDepth(DEPTH - 2);
    back.fillStyle(art.OCHRE_DARK).fillRect(left, 60, w, at.ground - 60);
    // Al subir la puerta se ve el patio del otro lado: el paso está libre.
    back.fillStyle(0xf4ecc9).fillRect(at.x, top, at.width, at.height);
    bakePiece(scene, back, { x: left, y: 0, width: w, height: at.ground });

    const front = scene.add.graphics().setDepth(DEPTH + 1);
    const end = at.x + at.width;
    front.fillStyle(art.OCHRE).fillRect(left, 62, w, top - 62).fillRect(left, top, FRONT_LEFT, at.height).fillRect(end, top, left + w - end, at.height);
    front.fillStyle(art.OCHRE_DARK).fillRect(left + w - 22, 62, 22, at.ground - 62);
    // Alero de tejas.
    front.fillStyle(art.TILE_DARK).fillRect(left - 16, 50, w + 32, 16);
    front.fillStyle(art.TILE_RED).fillRect(left - 16, 20, w + 32, 30);
    for (let x = left - 16; x < left + w + 10; x += 24) front.fillStyle(art.TILE_RED).fillCircle(x + 12, 52, 12).fillStyle(0xcf7350).fillRoundedRect(x + 8, 20, 6, 30, 3);
    // Dos ventanas con contraventanas y, al lado de la puerta, los pinceles en su tarro.
    for (const x of [left + 42, left + w - 92]) {
      front.fillStyle(art.SAGE).fillRect(x - 13, 82, 13, 54).fillRect(x + 38, 82, 13, 54);
      front.fillStyle(art.WOOD_DEEP).fillRoundedRect(x, 80, 38, 58, { tl: 19, tr: 19, bl: 0, br: 0 });
      front.fillStyle(art.CREAM).fillRect(x - 4, 136, 46, 7);
    }
    front.fillStyle(art.STONE_LIGHT).fillRect(at.x - 14, top - 18, at.width + 28, 20).fillRect(at.x - 14, top, 14, at.height).fillRect(end, top, 14, at.height);
    const jar = end + 46;
    front.fillStyle(art.WOOD_DARK).fillRect(jar - 24, at.ground - 74, 48, 8).fillRect(jar - 18, at.ground - 66, 7, 66).fillRect(jar + 11, at.ground - 66, 7, 66);
    for (const [dx, color] of [[-9, 0xc9473a], [0, 0xedbe42], [9, 0x3f7db3]] as const) front.fillStyle(art.WOOD).fillRect(jar + dx - 2, at.ground - 136, 4, 40).fillStyle(color).fillEllipse(jar + dx, at.ground - 140, 9, 17);
    front.fillStyle(art.SAGE_DARK).fillRoundedRect(jar - 16, at.ground - 106, 32, 32, 5);
    bakePiece(scene, front, { x: left - 18, y: 0, width: w + 36, height: at.ground });
  }

  /** Hoja de madera con el cuadro y la paleta, que tiene un hueco para el color que falta. */
  private drawLeaf(): void {
    const { scene, at, top, cx } = this;
    const g = scene.add.graphics();
    g.fillStyle(art.WOOD).fillRect(at.x, top, at.width, at.height);
    g.fillStyle(art.WOOD_DARK);
    for (let x = at.x + 31; x < at.x + at.width; x += 32) g.fillRect(x, top, 4, at.height);
    for (const y of [top + 244, top + 400]) g.fillStyle(art.BRASS_DARK).fillRect(at.x, y, at.width, 13).fillStyle(art.BRASS).fillRect(at.x, y, at.width, 5);
    g.fillStyle(art.BRASS_DARK).fillCircle(at.x + at.width - 20, top + 318, 11).fillStyle(art.WOOD).fillCircle(at.x + at.width - 20, top + 318, 5);
    this.leaf.add(bakePiece(scene, g, { x: at.x, y: top, width: at.width, height: at.height }));
    const palette = scene.add.image(cx, top + PALETTE.y, 'renacimiento-paleta');
    this.leaf.add([art.cell(scene, `cuadro-${this.plan.target}`, PICTURE.w, cx, top + PICTURE.y), palette.setScale(PALETTE.w / palette.width)]);
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    return [art.drawBlock(this.scene), this.trial.hold(i, [art.cell(this.scene, `bote-${this.plan.options[i]!}`, 78, 0, art.FACE_Y - 1)])];
  }

  private quiet(): void {
    this.trial.begin();
    this.scene.tweens.killTweensOf([this.drop, this.blend, ...(this.base ? [this.base] : [])]);
    for (const b of [this.drop, this.blend]) b.setVisible(false).setAlpha(1);
    this.base?.setScale(BLOB / this.base.width);
  }

  /** Una mancha de `paint` que brota en `at`. */
  private spread(blob: Phaser.GameObjects.Image, paint: Paint, { x, y }: { x: number; y: number }, size = BLOB): void {
    art.swapCell(blob, `mancha-${paint}`);
    const scale = size / blob.width;
    blob.setPosition(x, y).setScale(scale * 0.2).setVisible(true).setAlpha(1);
    this.scene.tweens.add({ targets: blob, scale, duration: 260, ease: 'Back.easeOut' });
  }

  /** El bote del bloque `i` vuela a la paleta y se vuelca. Devuelve cuándo está echada la pintura. */
  private pour(i: number): { pot: Landing; ms: number } {
    const { x, y } = this.hole;
    const image = art.cell(this.scene, `bote-${this.plan.options[i]!}`, POT).setDepth(DEPTH + 3);
    const pot = { image, x: x + 18, y: y - 36 };
    const landed = this.trial.send(i, [pot], FLY_MS);
    this.trial.later(landed, () => {
      audio.sfx('renacimiento-verter');
      this.scene.tweens.add({ targets: image, angle: -105, duration: POUR_MS * 0.6, yoyo: true, hold: POUR_MS * 0.5 });
    });
    this.trial.later(landed + POUR_MS * 0.5, () => this.spread(this.drop, this.plan.options[i]!, this.hole));
    return { pot, ms: landed + POUR_MS * 1.7 };
  }

  /** La pintura de la paleta y la echada se juntan, y la mezcla sube al cuadro. Devuelve lo que tarda. */
  private stir(paint: Paint): number {
    audio.sfx('renacimiento-pincel');
    this.spread(this.blend, paint, this.hole, BLOB * 1.2);
    const { x, y } = this.beside;
    this.scene.tweens.add({ targets: this.blend, x, y, scale: 62 / this.blend.width, delay: 360, duration: 420, ease: 'Sine.easeInOut' });
    return 800;
  }

  /** Primer fallo: la mezcla sale de otro color, se ve junto al cuadro y se limpia. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    const { ms } = this.pour(i);
    this.trial.later(ms, () => this.stir(paintOf(this.plan, this.plan.options[i]!)));
    this.trial.later(ms + 820, () => audio.sfx('bump'));
    this.trial.later(ms + 820 + LOOK_MS, () => {
      audio.sfx('renacimiento-pincel');
      this.scene.tweens.add({ targets: [this.drop, this.blend], alpha: 0, duration: 300 });
      this.trial.goHome(FLY_MS);
    });
    return ms + 820 + LOOK_MS + FLY_MS;
  }

  /** Segundo fallo y demostración: la paleta enseña los dos colores que hacen el del cuadro, uno detrás de otro. */
  hint2(): number {
    this.quiet();
    const { plan, scene } = this;
    let t = 0;
    if (this.base) {
      audio.sfx('renacimiento-campana', { index: 0 });
      scene.tweens.add({ targets: this.base, scale: this.base.scale * 1.35, duration: SHOW_MS / 2, yoyo: true });
      t = SHOW_MS;
    }
    this.trial.later(t, () => {
      audio.sfx('renacimiento-campana', { index: 2 });
      this.spread(this.drop, plan.options[plan.correct]!, this.hole, BLOB * 1.15);
    });
    t += SHOW_MS;
    this.trial.later(t, () => {
      audio.sfx('renacimiento-campana', { index: 4 });
      this.stir(plan.target);
    });
    this.trial.later(t + 2000, () => this.quiet());
    return t + 1100;
  }

  /** Acierto: los colores se mezclan, el cuadro brilla y la puerta sube. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    const { scene } = this;
    this.quiet();
    const { pot, ms } = this.pour(i);
    this.trial.keep();
    scene.time.delayedCall(ms, () => {
      pot.image.destroy();
      this.stir(this.plan.target);
    });
    scene.time.delayedCall(ms + 780, () => {
      audio.sfx('renacimiento-campana', { index: 6 });
      const glow = art.drawGlow(scene, this.cx, this.top + PICTURE.y, 230).setDepth(DEPTH + 2);
      scene.tweens.add({ targets: glow, alpha: 0, duration: 620, onComplete: () => glow.destroy() });
    });
    const rise = ms + 1120;
    scene.time.delayedCall(rise, () => {
      audio.sfx('gate');
      scene.tweens.add({ targets: this.leaf, y: -this.at.height - 10, duration: RISE_MS, ease: 'Sine.easeInOut', onComplete: () => this.leaf.setVisible(false) });
    });
    return rise + RISE_MS * 0.7;
  }
}

export const paintStudioMechanic: ChallengeMechanic = pared<PaintStudioChallenge>({
  size: PAINT_STUDIO,
  planner: (band, rng, grade) => {
    const next = paintStudios(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new StudioLook(stage, plan),
});
