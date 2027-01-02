/**
 * Reto «El puente del espejo» (`docs/MUNDO-9.md`, reto B): un espejo enseña media pasarela y el sitio de la otra
 * mitad, o de su reflejo en el agua. Con la buena, el puente se despliega sobre el canal.
 */

import type Phaser from 'phaser';
import { mirrorBridges, reflected, type Half, type MirrorBridgeChallenge } from '../../../learning/challenges/mirror-bridge';
import { audio } from '../../audio/audio-engine';
import { CHALLENGE_DEPTH as DEPTH } from '../../challenges/challenge-view';
import type { ChallengeMechanic } from '../../challenges/mechanic';
import { hueco, type GapStage } from '../../challenges/pieces/hueco';
import type { PieceLook } from '../../challenges/pieces/piece-view';
import { bakePiece } from '../../ui/bake';
import * as art from './art';
import { BlockTrial, type Landing } from './block-trial';
import { MIRROR_BRIDGE } from './sizes';

/** Espejo: borde izquierdo respecto a la muestra, ancho y centro sobre el suelo. */
const BOARD_LEFT = -196;
const BOARD_W = 236;
const BOARD_UP = 345;
/** Alto del espejo y escala de las mitades, con la otra al lado o debajo. */
const LOOKS = { lado: { h: 158, k: 0.61 }, agua: { h: 246, k: 0.62 } } as const;

const FLY_MS = 560;
const LOOK_MS = 1000;
const LINK_MS = 520;
const OPEN_MS = 520;

class MirrorLook implements PieceLook {
  readonly rule;
  readonly options;
  private readonly scene: Phaser.Scene;
  private readonly trial: BlockTrial;
  private readonly k: number;
  /** Centro de la mitad hecha y del hueco, en el espejo. */
  private readonly done: { x: number; y: number };
  private readonly gap: { x: number; y: number };
  private readonly links: Phaser.GameObjects.Image[] = [];
  private readonly ghosts: Phaser.GameObjects.Image[] = [];

  constructor(private readonly at: GapStage, private readonly plan: MirrorBridgeChallenge) {
    const { scene } = at;
    this.scene = scene;
    this.rule = { mode: 'uno', correct: plan.correct } as const;
    this.options = plan.options.length;
    this.trial = new BlockTrial(scene, (i) => at.block(i));
    const { k } = LOOKS[plan.mirror];
    this.k = k;
    const cx = at.sampleX + BOARD_LEFT + BOARD_W / 2;
    const cy = at.ground - BOARD_UP;
    const half = ((plan.mirror === 'lado' ? art.HALF.w : art.HALF.up + art.HALF.down) * k) / 2;
    const [dx, dy] = plan.mirror === 'lado' ? [half, 0] : [0, half];
    this.done = { x: cx - dx, y: cy - dy };
    this.gap = { x: cx + dx, y: cy + dy };
    this.drawBanks();
    this.drawMirror(cx, cy);
    this.drawHelp();
  }

  private drawBanks(): void {
    const { scene, at } = this;
    const { x, width, ground } = at;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    art.paintCanal(g, x, width, ground);
    // Solo quedan los arranques de la pasarela, uno en cada orilla.
    for (const px of [x - 8, x + width - 14]) art.paintMasonry(g, px, ground, 22, 102);
    g.fillStyle(art.STONE_LIGHT).fillRect(x - 12, ground - 4, 30, 9).fillRect(x + width - 18, ground - 4, 30, 9);
    for (const px of [x - 10, x + width - 6]) g.fillStyle(art.STONE_DARK).fillRect(px, ground - 22, 16, 18).fillStyle(art.STONE_LIGHT).fillRect(px - 2, ground - 26, 20, 6);
    bakePiece(scene, g, { x: x - 14, y: ground - 28, width: width + 28, height: 130 });
  }

  private drawMirror(cx: number, cy: number): void {
    const { scene, at, plan, gap } = this;
    const { h, k } = LOOKS[plan.mirror];
    const left = cx - BOARD_W / 2;
    const top = cy - h / 2;
    const g = scene.add.graphics().setDepth(DEPTH - 2);
    art.paintLegs(g, left, top + h - 10, BOARD_W, at.ground);
    art.paintPanel(g, left, top, BOARD_W, h);
    // Cristal o agua en la mitad que falta, con su hueco a trazos.
    const wet = plan.mirror === 'agua';
    g.fillStyle(wet ? 0xb9dde0 : 0xdcebea);
    if (wet) g.fillRect(left + 12, cy, BOARD_W - 24, h / 2 - 12);
    else g.fillRect(cx, top + 12, BOARD_W / 2 - 12, h - 24);
    g.fillStyle(0xffffff, 0.55);
    if (wet) for (const [x, y] of [[-88, 20], [52, 34], [-70, 84], [60, 98]] as const) g.fillRoundedRect(cx + x, cy + y, 30, 4, 2);
    else g.fillPoints([{ x: cx + 72, y: top + 12 }, { x: cx + 92, y: top + 12 }, { x: cx + 40, y: top + h - 12 }, { x: cx + 20, y: top + h - 12 }] as Phaser.Math.Vector2[], true);
    const [w2, h2] = [(art.HALF.w * k) / 2 - 3, ((art.HALF.up + art.HALF.down) * k) / 2 - 3];
    g.lineStyle(3, art.TILE_DARK);
    for (const s of [-1, 1]) {
      art.dashes(g, gap.x - w2, gap.y + s * h2, gap.x + w2, gap.y + s * h2);
      art.dashes(g, gap.x + s * w2, gap.y - h2, gap.x + s * w2, gap.y + h2);
    }
    // La línea del espejo.
    g.fillStyle(art.CLOTH_DARK);
    if (wet) g.fillRoundedRect(left + 12, cy - 2, BOARD_W - 24, 5, 2);
    else g.fillRoundedRect(cx - 2, top + 12, 5, h - 24, 2);
    bakePiece(scene, g, { x: left - 24, y: top, width: BOARD_W + 48, height: at.ground - top });
    art.bridgeHalf(scene, plan.sample, k).setPosition(this.done.x, this.done.y).setDepth(DEPTH - 2);
  }

  /** Las líneas de luz de la segunda pista: cada adorno, unido a su reflejo. */
  private drawHelp(): void {
    const { scene, plan, k } = this;
    const right = reflected(plan);
    plan.sample.slots.forEach((d, i) => {
      if (!d) return;
      const a = art.slotAt(plan.sample, i, k);
      const b = art.slotAt(right, i, k);
      const [from, to] = [{ x: this.done.x + a.x, y: this.done.y + a.y }, { x: this.gap.x + b.x, y: this.gap.y + b.y }];
      const g = scene.add.graphics().setDepth(DEPTH + 1);
      g.lineStyle(6, art.LIGHT).lineBetween(from.x, from.y, to.x, to.y);
      const pad = 8;
      this.links.push(bakePiece(scene, g, { x: Math.min(from.x, to.x) - pad, y: Math.min(from.y, to.y) - pad, width: Math.abs(to.x - from.x) + 2 * pad, height: Math.abs(to.y - from.y) + 2 * pad }).setAlpha(0));
      const ghost = scene.add.image(to.x, to.y, `renacimiento-detalle-${d}`).setDepth(DEPTH + 2).setAlpha(0);
      this.ghosts.push(ghost.setDisplaySize(64 * k, 78 * k).setFlip(right.flipX, right.flipY));
    });
  }

  option(i: number): Phaser.GameObjects.GameObject[] {
    return [art.drawBlock(this.scene), this.trial.hold(i, [art.bridgeHalf(this.scene, this.plan.options[i]!, 0.4).setY(art.FACE_Y)])];
  }

  private lay(i: number): Landing {
    return { image: art.bridgeHalf(this.scene, this.plan.options[i]!, this.k).setDepth(DEPTH), x: this.gap.x, y: this.gap.y };
  }

  private quiet(): void {
    this.trial.begin();
    this.scene.tweens.killTweensOf([...this.links, ...this.ghosts]);
    for (const o of [...this.links, ...this.ghosts]) o.setAlpha(0);
  }

  /** Lo que no coincide de la mitad `h` con el reflejo bueno, desde el centro del hueco. */
  private wrongSpots(h: Half): { x: number; y: number }[] {
    const right = reflected(this.plan);
    if (h.shape !== right.shape) return [{ x: 0, y: (h.flipY ? -1 : 1) * 46 * this.k }];
    const turned = h.flipX !== right.flipX || h.flipY !== right.flipY;
    return h.slots.flatMap((d, i) => (d && (turned || d !== right.slots[i]) ? [art.slotAt(h, i, this.k)] : []));
  }

  /** Primer fallo: la mitad se coloca, un aro señala lo que no coincide y se retira. */
  hint1([i = 0]: readonly number[]): number {
    this.quiet();
    const landed = this.trial.send(i, [this.lay(i)], FLY_MS);
    this.trial.later(landed, () => {
      audio.sfx('bump');
      for (const { x, y } of this.wrongSpots(this.plan.options[i]!)) {
        const ring = art.drawRing(this.scene, this.gap.x + x, this.gap.y + y, 50).setDepth(DEPTH + 2);
        this.scene.tweens.add({ targets: ring, alpha: 0.25, duration: LOOK_MS / 4, yoyo: true, repeat: 1, onComplete: () => ring.destroy() });
      }
    });
    this.trial.later(landed + LOOK_MS, () => this.trial.goHome(FLY_MS));
    return landed + LOOK_MS + FLY_MS;
  }

  /** Segundo fallo y demostración: una línea de luz va de cada adorno a su reflejo. */
  hint2(): number {
    this.quiet();
    this.links.forEach((link, n) => {
      this.trial.later(n * LINK_MS, () => {
        audio.sfx('renacimiento-campana', { index: n * 2 });
        this.scene.tweens.add({ targets: link, alpha: 1, duration: 180 });
        this.scene.tweens.add({ targets: this.ghosts[n], alpha: 0.85, delay: 160, duration: 200 });
      });
    });
    const end = this.links.length * LINK_MS;
    this.trial.later(end + 1300, () => this.quiet());
    return end + 600;
  }

  /** Acierto: la mitad encaja y el puente se despliega sobre el canal, primero un lado y luego su reflejo. */
  onCorrect([i = this.plan.correct]: readonly number[]): number {
    const { scene, at, plan } = this;
    this.quiet();
    const piece = this.lay(i);
    const landed = this.trial.send(i, [piece], FLY_MS);
    this.trial.keep();
    const k = at.width / 2 / art.HALF.w;
    const cy = at.ground + ((art.HALF.down - art.HALF.up) / 2) * k;
    const open = (half: Half, edge: number, dir: 1 | -1): void => {
      const side = art.bridgeHalf(scene, half, k).setPosition(edge, cy).setDepth(DEPTH - 1).setScale(0.05, 1);
      audio.sfx('renacimiento-madera');
      scene.tweens.add({ targets: side, scaleX: 1, x: edge + (dir * at.width) / 4, duration: OPEN_MS, ease: 'Sine.easeOut' });
    };
    scene.time.delayedCall(landed, () => {
      this.trial.settle([piece]);
      audio.sfx('renacimiento-campana', { index: 6 });
      const glow = art.drawGlow(scene, (this.done.x + this.gap.x) / 2, (this.done.y + this.gap.y) / 2, 260).setDepth(DEPTH + 1);
      scene.tweens.add({ targets: glow, alpha: 0, duration: 620, onComplete: () => glow.destroy() });
      open(plan.sample, at.x, 1);
    });
    scene.time.delayedCall(landed + OPEN_MS, () => open({ ...plan.sample, flipX: true }, at.x + at.width / 2, 1));
    scene.time.delayedCall(landed + OPEN_MS * 2, () => audio.sfx('stone'));
    return landed + OPEN_MS * 2 + 80;
  }
}

export const mirrorBridgeMechanic: ChallengeMechanic = hueco<MirrorBridgeChallenge>({
  size: MIRROR_BRIDGE,
  planner: (band, rng, grade) => {
    const next = mirrorBridges(band, rng);
    return ({ demo }) => next(grade ?? (demo ? 1 : 2));
  },
  options: (plan) => plan.options.length,
  look: (stage, plan) => new MirrorLook(stage, plan),
});
