import { describe, expect, it } from 'vitest';
import { MIN_FIRM_BEFORE } from '../../learning/challenges/bridge';
import { BLOCK_SIZE, GROUND_TOP } from '../level-course';
import { challengeZone } from '../levels/challenge-shapes';
import { airSeconds, NORMAL_JUMP, reachOf } from '../levels/jump';
import { toWorld } from '../levels/parse';
import { maxGapJump } from '../levels/spikes';
import { BRIDGE_FIRM, TILE, type ChallengeKind } from '../levels/types';
import { WORLDS } from '../worlds/registry';
import { blocksBoost, BOOST_CLEAR, boostedJump, loseCookie, pickFruitBlock, POWER_MS, POWER_WARN_MS, powerPhase } from './power';

/** Generador con semilla (mulberry32) para repetir las elecciones. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SEEDS = Array.from({ length: 50 }, (_, i) => i + 1);

describe('pickFruitBlock', () => {
  it.each([1, 2, 5, 9])('con %i bloques siempre elige un índice válido', (n) => {
    for (const seed of SEEDS) {
      const i = pickFruitBlock(n, seeded(seed));
      expect(Number.isInteger(i)).toBe(true);
      expect(i).toBeGreaterThanOrEqual(0);
      expect(i).toBeLessThanOrEqual(n - 1);
    }
  });

  it('con semillas distintas sale de bloques distintos', () => {
    const picked = new Set(SEEDS.map((seed) => pickFruitBlock(6, seeded(seed))));
    expect(picked.size).toBeGreaterThan(1);
  });

  it('con la misma semilla repite el bloque', () => {
    expect(pickFruitBlock(7, seeded(3))).toBe(pickFruitBlock(7, seeded(3)));
  });

  it('sin bloques devuelve -1', () => {
    expect(pickFruitBlock(0, seeded(1))).toBe(-1);
  });

  it('aguanta un rng que devuelve el borde superior', () => {
    expect(pickFruitBlock(4, () => 1)).toBe(3);
    expect(pickFruitBlock(4, () => 0)).toBe(0);
  });
});

describe('loseCookie', () => {
  it('con 3 galletas pasa a 2 y se pierde una', () => {
    expect(loseCookie(3)).toEqual({ cookies: 2, lost: true });
  });

  it('con 1 galleta pasa a 0', () => {
    expect(loseCookie(1)).toEqual({ cookies: 0, lost: true });
  });

  it('con 0 galletas se queda en 0 sin perder nada', () => {
    expect(loseCookie(0)).toEqual({ cookies: 0, lost: false });
  });
});

describe('powerPhase', () => {
  const start = 10_000;

  it('dura 8 s y avisa en los 2 últimos', () => {
    expect(POWER_MS).toBe(8000);
    expect(POWER_WARN_MS).toBe(2000);
  });

  it('está encendido de 0 a 5 999 ms', () => {
    expect(powerPhase(start, start)).toBe('on');
    expect(powerPhase(start + 5999, start)).toBe('on');
  });

  it('avisa de 6 000 a 7 999 ms', () => {
    expect(powerPhase(start + 6000, start)).toBe('ending');
    expect(powerPhase(start + 7999, start)).toBe('ending');
  });

  it('se apaga a los 8 000 ms', () => {
    expect(powerPhase(start + 8000, start)).toBe('off');
    expect(powerPhase(start + 60_000, start)).toBe('off');
  });

  it('está apagado si nunca empezó', () => {
    expect(powerPhase(start, -Infinity)).toBe('off');
    expect(powerPhase(0, -Infinity)).toBe('off');
  });

  it('está apagado antes de empezar', () => {
    expect(powerPhase(start - 1, start)).toBe('off');
  });
});

describe('boostedJump', () => {
  const lift = (j: { speed: number; gravity: number }): number => j.speed ** 2 / (2 * j.gravity);

  it('corre 1,25 veces más y sube 1,5 veces más, con la misma gravedad', () => {
    const boosted = boostedJump(NORMAL_JUMP);
    expect(boosted.run / NORMAL_JUMP.run).toBeCloseTo(1.25);
    expect(lift(boosted) / lift(NORMAL_JUMP)).toBeCloseTo(1.5);
    expect(boosted.gravity).toBe(NORMAL_JUMP.gravity);
    expect(reachOf(boosted)).toBeGreaterThan(reachOf(NORMAL_JUMP));
  });

  it('se aplica sobre el salto de un tramo con novedad', () => {
    const floaty = { ...NORMAL_JUMP, gravity: NORMAL_JUMP.gravity * 0.7 };
    expect(lift(boostedJump(floaty)) / lift(floaty)).toBeCloseTo(1.5);
    expect(airSeconds(boostedJump(floaty))).toBeGreaterThan(airSeconds(floaty));
  });
});

describe('la fresa no salta un reto', () => {
  it('pierde su fuerza desde un poco antes del reto hasta su final', () => {
    const zone = { from: 20, to: 30 };
    expect([20 - BOOST_CLEAR - 0.1, 20 - BOOST_CLEAR, 25, 30, 30.1].map((x) => blocksBoost(zone, x))).toEqual([false, true, true, true, false]);
  });

  /** Borde izquierdo de lo que corta el paso: los puentes empiezan siempre con tramos firmes. */
  const firm: Partial<Record<ChallengeKind, number>> = { bridge: MIN_FIRM_BEFORE * BRIDGE_FIRM, footprints: MIN_FIRM_BEFORE * BRIDGE_FIRM };

  it.each(WORLDS.map((w) => [w.id, w] as const))('%s: un salto dado justo antes, desde lo más alto que haya cerca, cae antes de llegar', (_id, world) => {
    const boosted = boostedJump(NORMAL_JUMP);
    for (const level of world.levels) {
      const { steps, platforms, blocks } = toWorld(level);
      const tops = [
        ...steps.map((s) => ({ from: s.x, to: s.x + s.width, top: s.top })),
        ...platforms.map((p) => ({ from: p.x, to: p.x + p.width, top: p.top })),
        ...blocks.map((b) => ({ from: b.x - BLOCK_SIZE / 2, to: b.x + BLOCK_SIZE / 2, top: b.bottom - BLOCK_SIZE })),
      ];
      for (const c of level.challenges) {
        const limit = (challengeZone(c).from - BOOST_CLEAR) * TILE;
        const free = (c.x + (firm[c.kind] ?? 0)) * TILE - limit;
        const near = tops.filter((t) => t.from <= limit + TILE && t.to >= limit - 10 * TILE);
        const drop = Math.max(0, ...near.map((t) => GROUND_TOP - t.top));
        expect(maxGapJump(drop, boosted), `${level.id} ${c.kind} en ${c.x}`).toBeLessThan(free);
      }
    }
  });
});
