/**
 * Pieza `pared`: una puerta, losa o compuerta que cierra el paso hasta que se acierta. El dibujo se aparta
 * en `onCorrect`; al terminar, la pieza quita el cuerpo.
 */

import type Phaser from 'phaser';
import type { Rng } from '../../../learning/quiz/rng';
import type { AgeBand } from '../../../learning/quiz/types';
import { GROUND_TOP } from '../../level-course';
import { TILE } from '../../levels/types';
import type { ChallengeHooks } from '../challenge-view';
import { mechanic, type ChallengeMechanic, type WorldChallenge } from '../mechanic';
import { WALL_HEIGHT, WALL_WIDTH, type WallSize } from './geometry';
import { PieceView, type Fox, type PieceLook, type PieceStage } from './piece-view';

/** La puerta, en px: su hueco va de `x` a `x + width` y de `ground - height` a `ground`. */
export interface WallStage extends PieceStage {
  readonly width: number;
  readonly height: number;
}

export interface Pared<P> {
  size: WallSize;
  planner(band: AgeBand, rng: Rng): (data: WorldChallenge) => P;
  options(plan: P): number;
  /** Dibuja la muestra y la puerta, y devuelve lo demás. */
  look(stage: WallStage, plan: P): PieceLook;
}

class ParedView<P> extends PieceView {
  protected readonly look: PieceLook;
  private readonly wall: Phaser.GameObjects.Zone;

  constructor(scene: Phaser.Scene, fox: Fox, data: WorldChallenge, plan: P, hooks: ChallengeHooks, def: Pared<P>) {
    super(scene, fox, data, hooks);
    const width = WALL_WIDTH * TILE;
    const height = def.size.height ?? WALL_HEIGHT;
    this.look = def.look({ ...this.stage(def.options(plan)), width, height }, plan);
    this.addOptions();
    this.wall = scene.add.zone(data.x + width / 2, GROUND_TOP - height / 2, width, height);
    scene.physics.add.existing(this.wall, true);
    scene.physics.add.collider(fox, this.wall);
  }

  protected open(): void {
    (this.wall.body as Phaser.Physics.Arcade.StaticBody).enable = false;
  }
}

export function pared<P>(def: Pared<P>): ChallengeMechanic {
  return mechanic<P>({
    planner: (band, rng) => def.planner(band, rng),
    holes: () => [],
    view: (scene, fox, data, plan, hooks) => new ParedView(scene, fox, data, plan, hooks, def),
  });
}
