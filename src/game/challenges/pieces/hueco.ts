/**
 * Pieza `hueco`: un barranco o un puente roto que no se salta. Caer rebota sin coste. Al acertar, el hueco
 * pasa a ser suelo firme.
 */

import type Phaser from 'phaser';
import type { Rng } from '../../../learning/quiz/rng';
import type { AgeBand } from '../../../learning/quiz/types';
import { TILE, type WorldSpike } from '../../levels/types';
import type { ChallengeHooks } from '../challenge-view';
import { mechanic, type ChallengeMechanic, type WorldChallenge } from '../mechanic';
import { gapWidth, type GapSize } from './geometry';
import { PieceView, type Fox, type PieceLook, type PieceStage } from './piece-view';

/** El hueco, en px: va de `x` a `x + width`, desde `ground` hacia abajo. */
export interface GapStage extends PieceStage {
  readonly width: number;
}

export interface Hueco<P> {
  size: GapSize;
  planner(band: AgeBand, rng: Rng): (data: WorldChallenge) => P;
  options(plan: P): number;
  /** Ancho del hueco en baldosas, dentro de lo que declara `size`. Por defecto, 4,5. */
  width?(plan: P): number;
  /** Dibuja la muestra y el hueco, y devuelve lo demás. */
  look(stage: GapStage, plan: P): PieceLook;
}

class HuecoView<P> extends PieceView {
  protected readonly look: PieceLook;
  private readonly gap: WorldSpike[];

  constructor(scene: Phaser.Scene, fox: Fox, data: WorldChallenge, plan: P, hooks: ChallengeHooks, def: Hueco<P>) {
    super(scene, fox, data, hooks);
    this.gap = holesOf(def, data.x, plan);
    this.look = def.look({ ...this.stage(def.options(plan)), width: this.gap[0]!.width }, plan);
    this.addOptions();
  }

  override holes(): WorldSpike[] {
    return this.opened ? NONE : this.gap;
  }

  protected open(): void {
    this.hooks.closeHole(this.gap[0]!);
  }
}

const NONE: WorldSpike[] = [];

function holesOf<P>(def: Hueco<P>, x: number, plan: P): WorldSpike[] {
  return [{ index: -1, x, width: gapWidth(def.size, def.width?.(plan)) * TILE }];
}

export function hueco<P>(def: Hueco<P>): ChallengeMechanic {
  return mechanic<P>({
    planner: (band, rng) => def.planner(band, rng),
    holes: (x, plan) => holesOf(def, x, plan),
    view: (scene, fox, data, plan, hooks) => new HuecoView(scene, fox, data, plan, hooks, def),
  });
}
