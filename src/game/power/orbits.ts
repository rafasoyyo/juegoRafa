/**
 * Lunas del poder `orbit` (`PowerRule.orbits`): el rival que se acerca a Rufo queda atrapado en su anillo y gira a su
 * alrededor sin molestar. Al acabar el poder vuelve volando a su camino, y no pincha hasta que ha vuelto y Rufo no lo toca.
 */

import { audio } from '../audio/audio-engine';
import type { EnemyView } from '../enemies/enemy-views';
import { overlaps, type Rect } from '../enemies/enemy-motion';

/** El anillo atrapa a lo que tenga a estos px de Rufo: un poco antes de tocarlo. */
const REACH = 46;
/** Órbita vista casi de canto, en px, y centro sobre los pies de Rufo. */
export const ORBIT = { rx: 138, ry: 30, up: 62 } as const;
/** Una vuelta, lo que tarda en entrar y lo que tarda en volver, en ms. */
const TURN_MS = 2600;
const IN_MS = 420;
const OUT_MS = 800;
/** Sitio de cada luna: las primeras, enfrentadas. */
const SLOTS = [0, 0.5, 0.25, 0.75, 0.125, 0.625, 0.375, 0.875] as const;

interface Moon {
  enemy: EnemyView;
  slot: number;
  /** 0 en su camino y 1 en la órbita. */
  pull: number;
}

interface Body {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class Orbits {
  private readonly moons: Moon[] = [];
  private readonly caught = new Set<EnemyView>();
  private readonly ring: Rect = { x: 0, y: 0, w: 0, h: 0 };

  /** ¿Es una luna, o está volviendo? Ni sigue su camino ni pincha. */
  has(enemy: EnemyView): boolean {
    return this.caught.has(enemy);
  }

  get count(): number {
    return this.moons.length;
  }

  /** Cada fotograma: con `on` atrapa a los que se acercan al cuerpo de Rufo; sin él, los suelta. `time` es la hora de los rivales. */
  update(enemies: readonly EnemyView[], body: Body, time: number, delta: number, on: boolean): void {
    if (on) this.catchNear(enemies, body);
    const cx = body.x + body.width / 2;
    const cy = body.y + body.height - ORBIT.up;
    for (let i = this.moons.length - 1; i >= 0; i--) {
      const m = this.moons[i]!;
      m.pull = on ? Math.min(1, m.pull + delta / IN_MS) : Math.max(0, m.pull - delta / OUT_MS);
      const a = (time / TURN_MS + SLOTS[m.slot % SLOTS.length]!) * Math.PI * 2;
      m.enemy.orbit?.(time, cx + Math.cos(a) * ORBIT.rx, cy + Math.sin(a) * ORBIT.ry, m.pull);
      if (m.pull > 0 || this.touches(body, m.enemy, 0)) continue;
      this.caught.delete(m.enemy);
      this.moons.splice(i, 1);
    }
  }

  private catchNear(enemies: readonly EnemyView[], body: Body): void {
    for (const enemy of enemies) {
      if (!enemy.orbit || this.caught.has(enemy) || !this.touches(body, enemy, REACH)) continue;
      this.caught.add(enemy);
      this.moons.push({ enemy, slot: this.freeSlot(), pull: 0 });
      enemy.gesture();
      audio.sfx('float');
      audio.sfx('rebound', { index: this.moons.length - 1 });
    }
  }

  private freeSlot(): number {
    let slot = 0;
    while (this.moons.some((m) => m.slot === slot)) slot++;
    return slot;
  }

  private touches(body: Body, enemy: EnemyView, reach: number): boolean {
    const { ring } = this;
    ring.x = body.x - reach;
    ring.y = body.y - reach;
    ring.w = body.width + 2 * reach;
    ring.h = body.height + 2 * reach;
    for (const box of enemy.boxes()) if (overlaps(ring, box)) return true;
    return false;
  }
}
