/**
 * Base de las piezas que se responden con bloques (`pared`, `hueco` y `transporte`; spec
 * `course-challenges`). La pieza pone los bloques, los tres modos de responder, la escalera de fallos, la
 * demostración de Lalo y el paso; el reto solo pone su dibujo, sus dos pistas y su celebración.
 */

import Phaser from 'phaser';
import { failRun, judge, passRun, solution, type AnswerRule } from '../../../learning/challenges/ladder';
import { audio } from '../../audio/audio-engine';
import { BLOCK_SIZE, GROUND_TOP } from '../../level-course';
import { TILE } from '../../levels/types';
import { ChallengeView, FADED_ALPHA, type BlockView, type ChallengeHooks } from '../challenge-view';
import type { WorldChallenge } from '../mechanic';
import { blockXs, sampleX } from './geometry';

export type Fox = Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;

/** Lo que Lalo tarda en llegar al bloque que va a golpear. */
const LALO_HIT_MS = 1400;
const LALO_NEXT_MS = 700;
const DEMO_TRIGGER_TILES = 3;
/** Altura (px) sobre el suelo a la que espera Lalo mientras enseña la muestra. */
const LALO_SAMPLE_Y = 430;

/** Lo que la pieza da al reto para dibujar. Medidas en px del mundo. */
export interface PieceStage {
  readonly scene: Phaser.Scene;
  /** Línea del suelo. */
  readonly ground: number;
  /** Centro de la muestra y borde izquierdo de lo que corta el paso. */
  readonly sampleX: number;
  readonly x: number;
  /** Bloque `i`, para que algo salga de él. No se mueve ni se destruye. */
  block(i: number): Phaser.GameObjects.Container;
}

/**
 * Lo que pone cada reto. Las pistas y la celebración devuelven cuánto duran (ms): la pieza espera ese
 * tiempo antes de seguir, así un dibujo nunca deja el paso cerrado.
 */
export interface PieceLook {
  /** Cómo se acierta. Sale del plan. */
  rule: AnswerRule;
  /** Cuántos bloques hay. */
  options: number;
  /** Dibujo del bloque `i`, centrado en (0, 0) y de `BLOCK_SIZE` de lado. */
  option(i: number): Phaser.GameObjects.GameObject[];
  /** En `orden` y `suma`, enseña lo golpeado hasta ahora; con `[]`, la muestra vuelve a su principio. */
  progress?(hits: readonly number[]): void;
  /** Primer fallo: por qué no vale lo golpeado. */
  hint1(hits: readonly number[]): number;
  /** Segundo fallo y demostración: cómo se encuentra la respuesta. */
  hint2(): number;
  /** Acierto con los golpes `hits`: al terminar, la pieza deja pasar. */
  onCorrect(hits: readonly number[]): number;
  /** Galletas que da al resolverse. Cuentan para las estrellas de la fase. */
  cookies?: number;
}

export abstract class PieceView extends ChallengeView {
  private readonly hits: number[] = [];
  /** Mientras se enseña un fallo de varios golpes, los bloques no responden. */
  private paused = false;
  /** El paso está libre. */
  protected opened = false;

  protected constructor(
    scene: Phaser.Scene,
    fox: Fox,
    protected readonly data: WorldChallenge,
    hooks: ChallengeHooks,
  ) {
    super(scene, fox, data.demo, 0, hooks);
  }

  /** Lo que el reto dibuja. Se crea en el constructor de cada pieza, que después llama a `addOptions`. */
  protected abstract readonly look: PieceLook;

  protected stage(options: number): PieceStage {
    const { x } = this.data;
    return { scene: this.scene, ground: GROUND_TOP, sampleX: x + sampleX(options) * TILE, x, block: (i) => this.blocks[i]!.visual };
  }

  protected addOptions(): void {
    this.addBlockViews(
      blockXs(this.look.options).map((bx) => this.data.x + bx * TILE),
      (i) => this.look.option(i),
    );
  }

  /** Quita lo que corta el paso. */
  protected abstract open(): void;

  override cookieReward(): number {
    return this.look.cookies ?? 0;
  }

  protected override demoTriggerX(): number {
    return this.data.x + (sampleX(this.look.options) - DEMO_TRIGGER_TILES) * TILE;
  }

  /** Lalo vuela a la muestra, enseña cómo se encuentra y señala, uno a uno, los bloques que hay que golpear. */
  protected override startDemo(): void {
    this.hooks.lalo.flyTo(this.data.x + sampleX(this.look.options) * TILE, GROUND_TOP - LALO_SAMPLE_Y);
    this.scene.time.delayedCall(this.look.hint2(), () => this.pointNext());
  }

  private pointNext(): void {
    if (this.run.solved) return;
    const next = solution(this.look.rule, this.hits)[0];
    if (next !== undefined) this.pointAt(next);
  }

  private pointAt(i: number): void {
    const b = this.blocks[i]!.visual;
    this.hooks.lalo.point(b.x, b.y - BLOCK_SIZE / 2 - 14);
  }

  protected override strike(i: number, block: BlockView): void {
    if (this.run.solved || this.paused) return;
    const result = judge(this.look.rule, this.hits, i);
    if (result === 'ignored') return;
    this.bump(block);
    this.hits.push(i);
    const several = this.look.rule.mode !== 'uno';
    if (several) this.look.progress?.(this.hits);
    if (result === 'partial') {
      audio.sfx('tick', { index: this.hits.length });
      if (this.demo && this.hooks.lalo.flying) this.pointNext();
      return;
    }
    if (result === 'right') {
      passRun(this.run);
      this.celebrate();
      return;
    }
    audio.sfx('nope');
    this.wobble(block.visual);
    const event = failRun(this.run);
    const failed = this.hits.splice(0);
    if (event === 'solved-by-lalo') {
      this.look.progress?.([]);
      this.laloSolves(solution(this.look.rule), LALO_HIT_MS);
      return;
    }
    const ms = event === 'wobble' ? this.look.hint1(failed) : 0;
    if (several) this.paused = true;
    this.scene.time.delayedCall(ms, () => {
      if (several) this.look.progress?.([]);
      const more = event === 'count-up' ? this.look.hint2() : 0;
      this.scene.time.delayedCall(more, () => {
        this.paused = false;
        if (this.demo && this.demoStarted) this.pointNext();
      });
    });
  }

  private bump(block: BlockView): void {
    audio.sfx('block');
    // Desde su sitio exacto: dos golpes seguidos no lo dejan movido.
    const y = block.zone.y;
    this.scene.tweens.add({ targets: block.visual, y: { from: y, to: y - 14 }, duration: 80, yoyo: true });
  }

  /** Lalo golpea los bloques que faltan, uno a uno. */
  private laloSolves(rest: readonly number[], wait: number): void {
    const [next, ...others] = rest;
    if (next === undefined) {
      this.celebrate();
      return;
    }
    this.pointAt(next);
    this.scene.time.delayedCall(wait, () => {
      this.bump(this.blocks[next]!);
      this.hits.push(next);
      if (this.look.rule.mode !== 'uno') this.look.progress?.(this.hits);
      this.scene.time.delayedCall(others.length > 0 ? LALO_NEXT_MS / 2 : 0, () => this.laloSolves(others, LALO_NEXT_MS));
    });
  }

  /** Resuelto: se apagan los bloques que no hacían falta, el reto lo celebra y se abre el paso. */
  private celebrate(): void {
    this.blocks.forEach((b, i) => {
      if (!this.hits.includes(i)) b.visual.setAlpha(FADED_ALPHA);
    });
    if (this.hooks.lalo.flying) this.scene.time.delayedCall(500, () => this.hooks.lalo.home());
    this.scene.time.delayedCall(this.look.onCorrect(this.hits), () => {
      this.opened = true;
      this.open();
      if (this.cookieReward() > 0) this.hooks.reward(this.cookieReward(), this.data.x + TILE, GROUND_TOP - 280);
    });
  }

  // La escalera la lleva `strike`: estas son de los retos de los mundos 1 a 3.
  protected hintOne(): void {}
  protected hintTwo(): void {}
  protected solve(): void {}
}
