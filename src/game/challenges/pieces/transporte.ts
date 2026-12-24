/**
 * Pieza `transporte`: algo que espera en la orilla y, al acertar, lleva a Rufo al otro lado cuando se sube.
 * La cubierta está a ras del suelo y es firme desde el principio.
 */

import type Phaser from 'phaser';
import type { Rng } from '../../../learning/quiz/rng';
import type { AgeBand } from '../../../learning/quiz/types';
import { GROUND_TOP } from '../../level-course';
import { TILE, type WorldSpike } from '../../levels/types';
import { CHALLENGE_DEPTH, type ChallengeHooks } from '../challenge-view';
import { mechanic, type ChallengeMechanic, type WorldChallenge } from '../mechanic';
import { rideDeck, rideLake, type RideSize } from './geometry';
import { PieceView, type Fox, type PieceLook, type PieceStage } from './piece-view';

const SPEED = 190;
/** Los pies de Rufo tienen que estar bien dentro de la cubierta, en px. */
const ABOARD_MARGIN = 16;

export interface RideStage extends PieceStage {
  /** Lo que se cruza: de `x` a `x + width`, desde `ground` hacia abajo. */
  readonly width: number;
  /** Donde se dibuja el transporte: (0, 0) es el centro de la cubierta, a ras del suelo. */
  readonly vehicle: Phaser.GameObjects.Container;
  readonly deckWidth: number;
}

export interface RideLook extends PieceLook {
  /** En cada fotograma del viaje, con lo recorrido de 0 a 1: ruedas, patas, olas… */
  onRide?(progress: number): void;
  onArrive?(): void;
}

export interface Transporte<P> {
  size: RideSize;
  /** Velocidad del viaje (px/s). */
  speed?: number;
  planner(band: AgeBand, rng: Rng): (data: WorldChallenge) => P;
  options(plan: P): number;
  /** Dibuja la muestra, lo que se cruza y el transporte, y devuelve lo demás. */
  look(stage: RideStage, plan: P): RideLook;
}

class TransporteView<P> extends PieceView {
  protected readonly look: RideLook;
  private readonly vehicle: Phaser.GameObjects.Container;
  private readonly deck: Phaser.GameObjects.Zone;
  private readonly deckW: number;
  private readonly lakeW: number;
  private readonly speed: number;
  /** Agua libre en cada momento: a la derecha, ninguna o a la izquierda. */
  private water: WorldSpike[];
  private riding = false;
  private arrived = false;

  constructor(scene: Phaser.Scene, fox: Fox, data: WorldChallenge, plan: P, hooks: ChallengeHooks, def: Transporte<P>) {
    super(scene, fox, data, hooks);
    this.deckW = rideDeck(def.size) * TILE;
    this.lakeW = rideLake(def.size) * TILE;
    this.speed = def.speed ?? SPEED;
    this.water = [{ index: -1, x: data.x + this.deckW, width: this.lakeW - this.deckW }];
    this.vehicle = scene.add.container(data.x + this.deckW / 2, GROUND_TOP).setDepth(CHALLENGE_DEPTH);
    this.look = def.look({ ...this.stage(def.options(plan)), width: this.lakeW, vehicle: this.vehicle, deckWidth: this.deckW }, plan);
    this.addOptions();
    this.deck = scene.add.zone(this.vehicle.x, GROUND_TOP + 20, this.deckW, 40);
    scene.physics.add.existing(this.deck, true);
    scene.physics.add.collider(fox, this.deck);
  }

  override holes(): WorldSpike[] {
    return this.water;
  }

  override update(foxX: number): void {
    super.update(foxX);
    if (this.opened && !this.riding && !this.arrived && this.aboard()) this.ride();
  }

  private aboard(): boolean {
    const body = this.fox.body;
    return (body.blocked.down || body.touching.down) && Math.abs(body.bottom - GROUND_TOP) <= 3 && Math.abs(this.fox.x - this.vehicle.x) <= this.deckW / 2 - ABOARD_MARGIN;
  }

  /** Sale en cuanto Rufo está encima: lo mira `update`. */
  protected open(): void {}

  private ride(): void {
    this.riding = true;
    this.water = [];
    this.hooks.hold(true);
    const from = this.vehicle.x;
    const to = this.data.x + this.lakeW - this.deckW / 2;
    const proxy = { x: from };
    this.scene.tweens.add({
      targets: proxy,
      x: to,
      duration: ((to - from) / this.speed) * 1000,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        const dx = proxy.x - this.vehicle.x;
        this.vehicle.x = proxy.x;
        this.deck.x = proxy.x;
        (this.deck.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
        this.hooks.carry(dx);
        this.look.onRide?.((proxy.x - from) / (to - from));
      },
      onComplete: () => {
        this.riding = false;
        this.arrived = true;
        this.water = [{ index: -1, x: this.data.x, width: this.lakeW - this.deckW }];
        this.hooks.hold(false);
        this.look.onArrive?.();
      },
    });
  }
}

export function transporte<P>(def: Transporte<P>): ChallengeMechanic {
  return mechanic<P>({
    planner: (band, rng) => def.planner(band, rng),
    holes: (x) => [{ index: -1, x, width: rideLake(def.size) * TILE }],
    view: (scene, fox, data, plan, hooks) => new TransporteView(scene, fox, data, plan, hooks, def),
  });
}
