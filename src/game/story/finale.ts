/**
 * Final de un mundo, sin texto: una viñeta grande en la que pasan cosas por pasos. `MapScene` lo lanza tras
 * la última pieza de la meta y hace saltar el candado de los mundos que se abren con él. Un toque lo acaba.
 * Cuándo se ve lo decide `story.ts`; los finales están en `finales.ts` y en la carpeta de cada mundo.
 */

import Phaser from 'phaser';
import { GAME_H } from '../config';
import { FINALE_END_MS, FINALE_OUT_MS, finaleTimeline, type FinaleStep } from './finale-steps';

const DEPTH = 90;

/** Lo que tiene un final para montarse y animarse: lo que pase por aquí se limpia solo al acabar o al saltarlo. */
export interface FinaleStage {
  readonly scene: Phaser.Scene;
  /** Viñeta de `w` × `h` centrada en (0, 0): todo lo del final va dentro. */
  readonly card: Phaser.GameObjects.Container;
  readonly w: number;
  readonly h: number;
  /** Hace algo `ms` después. */
  at(ms: number, fn: () => void): void;
  tween(cfg: Phaser.Types.Tweens.TweenBuilderConfig): void;
}

/** Monta el decorado en la viñeta y devuelve sus pasos. */
export type FinaleDef = (stage: FinaleStage) => readonly FinaleStep[];

export class Finale {
  private card!: Phaser.GameObjects.Container;
  private shield?: Phaser.GameObjects.Zone;
  private timers: Phaser.Time.TimerEvent[] = [];
  private tweens: Phaser.Tweens.Tween[] = [];
  private done?: () => void;

  constructor(
    private readonly scene: Phaser.Scene,
    /** Ancho lógico de la pantalla. */
    private readonly width: number,
    private readonly def: FinaleDef,
    /** Si el mundo siguiente se puede abrir en esta versión. */
    private readonly hasNext: boolean,
  ) {}

  /** Monta la viñeta, la anima y llama a `done` cuando se ha ido (o cuando un toque la salta). */
  play(done: () => void): void {
    const { scene } = this;
    this.done = done;
    const at = (ms: number, fn: () => void): void => void this.timers.push(scene.time.delayedCall(ms, fn));
    const tween = (cfg: Phaser.Types.Tweens.TweenBuilderConfig): void => void this.tweens.push(scene.tweens.add(cfg));
    // Toda la pantalla escucha: un toque acaba el final al instante.
    this.shield = scene.add.zone(0, 0, this.width, GAME_H).setOrigin(0).setScrollFactor(0).setDepth(DEPTH - 1).setInteractive();
    this.shield.on('pointerdown', () => this.finish());
    const card = scene.add.container(this.width / 2, GAME_H * 0.45).setScrollFactor(0).setDepth(DEPTH).setAlpha(0).setScale(0.9);
    this.card = card;
    const { steps, out } = finaleTimeline(this.def({ scene, card, w: Math.min(640, this.width * 0.72), h: 380, at, tween }), this.hasNext);
    tween({ targets: card, alpha: 1, scale: 1, duration: 350, ease: 'Back.easeOut' });
    for (const step of steps) at(step.at, step.run);
    at(out, () => tween({ targets: card, alpha: 0, scale: 0.94, duration: FINALE_OUT_MS, ease: 'Sine.easeIn' }));
    at(out + FINALE_END_MS, () => this.finish());
  }

  /** Quita la viñeta y avisa una sola vez, tanto al acabar como al saltarla. */
  finish(): void {
    const done = this.done;
    if (!done) return;
    this.done = undefined;
    for (const t of this.timers) t.remove();
    this.timers = [];
    for (const t of this.tweens) t.remove();
    this.tweens = [];
    this.card.destroy();
    this.shield?.destroy();
    done();
  }
}
