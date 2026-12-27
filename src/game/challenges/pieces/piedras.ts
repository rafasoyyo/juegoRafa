/**
 * Pieza `piedras`: se cruza saltando de piedra en piedra. Las buenas aguantan; las malas, o las que no
 * tocan todavía si van en orden, se hunden despacio y Rufo vuelve con un saltito a la última buena, sin
 * galleta menos. Puede haber una segunda fila más arriba. No hay bloques: pisar mal es el fallo.
 */

import Phaser from 'phaser';
import { failRun, passRun } from '../../../learning/challenges/ladder';
import type { Rng } from '../../../learning/quiz/rng';
import type { AgeBand } from '../../../learning/quiz/types';
import { audio } from '../../audio/audio-engine';
import type { SfxName } from '../../audio/sfx';
import { GROUND_TOP } from '../../level-course';
import { TILE, type WorldSpike } from '../../levels/types';
import { ChallengeView, CHALLENGE_DEPTH, type ChallengeHooks } from '../challenge-view';
import { mechanic, type ChallengeMechanic, type WorldChallenge } from '../mechanic';
import { STONES_SAMPLE_X, type StonesSize } from './geometry';
import type { Fox } from './piece-view';
import { standsOn, STONE_LEVEL, waterBetween, type Stone } from './stones';

/** Fondo del cuerpo de una piedra. La de arriba es fina: Rufo cabe de pie debajo. */
const LOW_BODY = 40;
const HIGH_BODY = 16;
const SINK = 46;
const SINK_MS = 650;
const HOP_MS = 520;
const HOP_H = 110;
/** Hundida del todo (la resuelve Lalo). */
const GONE = 90;
const GLOW_STEP_MS = 380;
const DEMO_TRIGGER_TILES = 9;

export interface StonesStage {
  readonly scene: Phaser.Scene;
  readonly ground: number;
  /** Centro de la muestra y lo que se cruza, de `x` a `x + width`. */
  readonly sampleX: number;
  readonly x: number;
  readonly width: number;
}

export interface StonesLook {
  /** Dibujo de la piedra `i`: (0, 0) es el centro de su cara de arriba y mide `width` px de ancho. Las de arriba, de 36 px de alto como mucho. */
  stone(i: number, width: number): Phaser.GameObjects.GameObject[];
  /** La piedra buena `i` se enciende: al pisarla y en las pistas. */
  light(i: number): void;
  /** Al pisar bien la piedra `i`: su nota y, si va en orden, la muestra avanza. */
  onStep(i: number): void;
  /** Primer fallo: la muestra enseña lo que se buscaba. `next` es la piedra que tocaba, si van en orden. Devuelve lo que dura (ms). */
  hint1(next: number | undefined): number;
  /** Efecto de la piedra mala al hundirse (hielo que cruje, piedra que cae…). Suena con el aviso de fallo de siempre. */
  readonly sinkSfx?: SfxName;
  /** Rufo llega a la otra orilla. */
  onCorrect(): void;
}

export interface Piedras<P> {
  size: StonesSize;
  planner(band: AgeBand, rng: Rng): (data: WorldChallenge) => P;
  /** Las piedras de esta partida. `stoneErrors` comprueba en las pruebas del reto que siempre hay camino. */
  stones(plan: P): readonly Stone[];
  /** Dibuja la muestra y el fondo, y devuelve lo demás. */
  look(stage: StonesStage, plan: P): StonesLook;
}

interface StoneView {
  readonly index: number;
  readonly stone: Stone;
  readonly x: number;
  readonly top: number;
  readonly container: Phaser.GameObjects.Container;
  readonly body: Phaser.Physics.Arcade.StaticBody;
  sunk: boolean;
}

class PiedrasView<P> extends ChallengeView {
  private readonly look: StonesLook;
  private readonly stones: StoneView[];
  private readonly left: number;
  private readonly right: number;
  private water: WorldSpike[] = [];
  /** Piedra pisada, última buena (−1: la orilla) y última en orden. */
  private on = -1;
  private lastGood = -1;
  private step = -1;
  private hopping = false;
  private arrived = false;

  constructor(scene: Phaser.Scene, fox: Fox, data: WorldChallenge, plan: P, hooks: ChallengeHooks, def: Piedras<P>) {
    super(scene, fox, data.demo, 0, hooks);
    this.left = data.x;
    this.right = data.x + def.size.lake * TILE;
    this.look = def.look({ scene, ground: GROUND_TOP, sampleX: data.x + STONES_SAMPLE_X * TILE, x: this.left, width: this.right - this.left }, plan);
    this.stones = def.stones(plan).map((s, i) => this.addStone(s, i));
    this.updateWater();
  }

  private addStone(stone: Stone, index: number): StoneView {
    const x = this.left + stone.x * TILE;
    const w = stone.width * TILE;
    const top = GROUND_TOP - (stone.high ? STONE_LEVEL * TILE : 0);
    const container = this.scene.add.container(x, top, this.look.stone(index, w)).setDepth(CHALLENGE_DEPTH);
    const depth = stone.high ? HIGH_BODY : LOW_BODY;
    const zone = this.scene.add.zone(x, top + depth / 2, w, depth);
    this.scene.physics.add.existing(zone, true);
    const body = zone.body as Phaser.Physics.Arcade.StaticBody;
    if (stone.high) {
      // Se atraviesa desde abajo, como las plataformas del recorrido.
      body.checkCollision.down = false;
      body.checkCollision.left = false;
      body.checkCollision.right = false;
    }
    this.scene.physics.add.collider(this.fox, zone, () => {
      if (this.fox.body.touching.down) this.land(index);
    });
    return { index, stone, x, top, container, body, sunk: false };
  }

  private updateWater(): void {
    const left = this.stones.filter((s) => !s.sunk).map((s) => s.stone);
    this.water = waterBetween(left, (this.right - this.left) / TILE).map((h) => ({ index: -1, x: this.left + h.x * TILE, width: h.width * TILE }));
  }

  override holes(): WorldSpike[] {
    return this.water;
  }

  override update(foxX: number): void {
    super.update(foxX);
    const body = this.fox.body;
    if (this.hopping || !(body.blocked.down || body.touching.down)) return;
    // De vuelta en la orilla de salida: se empieza otra vez.
    if (foxX < this.left) this.on = this.lastGood = this.step = -1;
    if (!this.arrived && foxX > this.right && Math.abs(body.bottom - GROUND_TOP) <= 3) this.arrive();
  }

  private land(i: number): void {
    if (this.hopping || i === this.on) return;
    const s = this.stones[i];
    if (!s || s.sunk || this.onlyGrazes(s)) return;
    this.on = i;
    if (this.run.solved ? s.stone.good : standsOn(s.stone, this.step)) {
      this.lastGood = i;
      this.step = s.stone.order ?? this.step;
      this.look.light(i);
      this.look.onStep(i);
    } else this.hopBack(s);
  }

  /** Entre dos piedras seguidas, o entre la orilla y una, cuenta lo que Rufo tiene debajo, no lo que roza. */
  private onlyGrazes(s: StoneView): boolean {
    const under = (o: StoneView): boolean => Math.abs(this.fox.x - o.x) <= (o.stone.width * TILE) / 2;
    if (under(s)) return false;
    const ashore = !s.stone.high && (this.fox.x < this.left || this.fox.x > this.right);
    return ashore || this.stones.some((o) => o !== s && !o.sunk && o.top === s.top && under(o));
  }

  /** La piedra se hunde y Rufo vuelve a la última buena. Cuenta un fallo; al tercero, Lalo enseña el camino. */
  private hopBack(s: StoneView): void {
    this.hopping = true;
    const event = failRun(this.run);
    audio.sfx('nope');
    if (this.look.sinkSfx) audio.sfx(this.look.sinkSfx);
    this.hooks.hold(true);
    const body = this.fox.body;
    body.setAllowGravity(false);
    this.fox.setVelocity(0, 0);
    this.scene.tweens.add({ targets: s.container, y: s.top + SINK, duration: SINK_MS, ease: 'Sine.easeIn' });

    const back = this.stones[this.lastGood];
    const from = { x: this.fox.x, y: this.fox.y };
    const to = { x: back?.x ?? this.left - TILE * 0.6, y: from.y + (back?.top ?? GROUND_TOP) - s.top };
    const hop = { t: 0 };
    this.scene.tweens.add({
      targets: hop,
      t: 1,
      delay: 260,
      duration: HOP_MS,
      ease: 'Sine.easeInOut',
      onUpdate: () => body.reset(Phaser.Math.Linear(from.x, to.x, hop.t), Phaser.Math.Linear(from.y, to.y, hop.t) - Math.sin(Math.PI * hop.t) * HOP_H),
      onComplete: () => {
        body.setAllowGravity(true);
        this.hooks.hold(false);
        this.on = this.lastGood;
        this.hopping = false;
        if (event === 'wobble') this.look.hint1(this.next());
        else if (event === 'count-up') this.glowPath();
        else if (event === 'solved-by-lalo') this.showTheWay();
        if (!s.sunk) this.scene.tweens.add({ targets: s.container, y: s.top, delay: 300, duration: 500, ease: 'Sine.easeOut' });
      },
    });
  }

  /** La piedra que toca ahora, si van en orden. */
  private next(): number | undefined {
    return this.stones.find((s) => s.stone.good && s.stone.order === this.step + 1)?.index;
  }

  /** Las buenas, en el orden en que se pisan. */
  private path(): StoneView[] {
    return this.stones.filter((s) => s.stone.good).sort((a, b) => (a.stone.order ?? a.x) - (b.stone.order ?? b.x));
  }

  /** Segundo fallo y demostración: las buenas brillan de una en una. */
  private glowPath(then?: () => void): void {
    const path = this.path();
    path.forEach((s, k) => {
      this.scene.time.delayedCall(k * GLOW_STEP_MS, () => {
        audio.sfx('tick', { index: k + 1 });
        this.look.light(s.index);
        this.scene.tweens.add({ targets: s.container, y: { from: s.top, to: s.top - 8 }, duration: 140, yoyo: true });
      });
    });
    if (then) this.scene.time.delayedCall(path.length * GLOW_STEP_MS + 200, then);
  }

  /** Tercer fallo: las malas se hunden del todo y Lalo vuela por las buenas. */
  private showTheWay(): void {
    for (const s of this.stones) {
      if (s.stone.good) continue;
      s.sunk = true;
      s.body.enable = false;
      this.scene.tweens.killTweensOf(s.container);
      this.scene.tweens.add({ targets: s.container, y: s.top + GONE, alpha: s.stone.high ? 0 : 0.4, duration: 1400, ease: 'Sine.easeIn' });
    }
    this.updateWater();
    const path = this.path();
    const fly = (k: number): void => {
      const s = path[k];
      if (!s) {
        this.hooks.lalo.home();
        return;
      }
      this.hooks.lalo.flyTo(s.x + 40, s.top - 150, () => {
        this.look.light(s.index);
        audio.sfx('tick', { index: k + 1 });
        fly(k + 1);
      });
    };
    fly(0);
  }

  protected override demoTriggerX(): number {
    return this.left - DEMO_TRIGGER_TILES * TILE;
  }

  /** Lalo va a la muestra, la enciende y hace brillar las buenas. */
  protected override startDemo(): void {
    this.hooks.lalo.flyTo(this.left + STONES_SAMPLE_X * TILE + 70, GROUND_TOP - 290, () => {
      this.scene.time.delayedCall(this.look.hint1(this.next()), () => this.glowPath(() => this.hooks.lalo.home()));
    });
  }

  private arrive(): void {
    this.arrived = true;
    passRun(this.run);
    this.look.onCorrect();
    if (this.hooks.lalo.flying) this.hooks.lalo.home();
  }

  // Sin bloques: la escalera de fallos la llevan las piedras.
  protected hintOne(): void {}
  protected hintTwo(): void {}
  protected solve(): void {}
}

export function piedras<P>(def: Piedras<P>): ChallengeMechanic {
  return mechanic<P>({
    planner: (band, rng) => def.planner(band, rng),
    holes: (x) => [{ index: -1, x, width: def.size.lake * TILE }],
    view: (scene, fox, data, plan, hooks) => new PiedrasView(scene, fox, data, plan, hooks, def),
  });
}
