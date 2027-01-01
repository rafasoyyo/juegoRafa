import { describe, expect, it } from 'vitest';
import type { AgeBand } from '../../learning/quiz/types';
import { toWorld } from '../levels/parse';
import { challengeZone } from '../levels/challenge-shapes';
import { TILE } from '../levels/types';
import { ARCOIRIS, ENEMIES } from '../worlds/arcoiris';
import { ENEMIES as RIO_ENEMIES, RIO } from '../worlds/rio';
import {
  BLOCK_CLEAR,
  courseFor,
  FLAG_CLEAR,
  freeStretches,
  layoutEnemies,
  spawnReach,
  SMALL_MAX,
  START_CLEAR,
  type Course,
  type EnemyRules,
  type EnemySpawn,
} from './enemy-layout';
import { BEE_DRIFT, CRAB_PATROL_MAX } from './enemy-motion';

/** Generador con semilla (mulberry32) para repetir los repartos. */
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

/** Recorridos reales de los niveles 1 a 12 (`COURSES[0]` es el nivel 1). */
const WORLDS = ARCOIRIS.levels.map(toWorld);
const ENEMIES_PER_LEVEL = ENEMIES.perLevel;
const COURSES: Course[] = WORLDS.map(courseFor);
const course = (level: number): Course => COURSES[level - 1]!;
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
const LEVEL_NUMBERS = Array.from({ length: 12 }, (_, i) => i + 1);
/** Medio cuerpo del dibujo más ancho (erizo ~100 px, abeja ~90 px). */
const HALF_BODY = 50;

/** Intervalo horizontal que puede ocupar el centro del enemigo en algún momento. */
function reach(e: EnemySpawn): { from: number; to: number } {
  return spawnReach(e);
}

describe('layoutEnemies con la franja de edad', () => {
  const RULES: EnemyRules = { perLevel: ENEMIES_PER_LEVEL, kinds: [{ kind: 'hedgehog', fromLevel: 1 }, { kind: 'bee', fromLevel: 7 }, { kind: 'trex', fromLevel: 10 }] };
  const layout = (level: number, seed: number, band?: AgeBand): EnemySpawn[] => layoutEnemies(RULES, level, course(level), seeded(seed), band);

  it('con 3-4 años: cuatro como mucho y sin el que llega en el 10', () => {
    for (const level of LEVEL_NUMBERS) {
      for (const seed of SEEDS) {
        const enemies = layout(level, seed, 'small');
        expect(enemies).toHaveLength(Math.min(SMALL_MAX, ENEMIES_PER_LEVEL[level - 1]!));
        expect(enemies.some((e) => e.kind === 'trex')).toBe(false);
      }
    }
  });

  it('con 5 años o más, y sin franja, salen todos y con la misma semilla el mismo reparto', () => {
    for (const seed of SEEDS) {
      const all = layout(12, seed);
      expect(all).toHaveLength(ENEMIES_PER_LEVEL[11]!);
      expect(layout(12, seed, 'medium')).toEqual(all);
      expect(layout(12, seed, 'big')).toEqual(all);
    }
    expect(SEEDS.some((seed) => layout(12, seed).some((e) => e.kind === 'trex'))).toBe(true);
  });
});

describe('layoutEnemies', () => {
  it('nivel 1: exactamente dos enemigos y son erizos', () => {
    for (const seed of SEEDS) {
      const enemies = layoutEnemies(ENEMIES, 1, course(1), seeded(seed));
      expect(enemies).toHaveLength(2);
      expect(enemies.every((e) => e.kind === 'hedgehog')).toBe(true);
    }
  });

  it('niveles 1 a 12: 2, 3, 4, 5, 6, 7, 7, 8, 8, 9, 9 y 10 enemigos; los 12 recorridos reales tienen sitio para todos', () => {
    expect(ENEMIES_PER_LEVEL).toEqual([2, 3, 4, 5, 6, 7, 7, 8, 8, 9, 9, 10]);
    for (const level of LEVEL_NUMBERS) {
      expect(freeStretches(course(level)).length, `nivel ${level}`).toBeGreaterThanOrEqual(ENEMIES_PER_LEVEL[level - 1]!);
      for (const seed of SEEDS) expect(layoutEnemies(ENEMIES, level, course(level), seeded(seed))).toHaveLength(ENEMIES_PER_LEVEL[level - 1]!);
    }
  });

  // Son cientos de miles de comprobaciones: `expect` y su mensaje solo se usan al fallar, o la prueba tarda
  // segundos y en un equipo cargado pasa del límite.
  it('respeta las zonas seguras de la salida, la bandera, los bloques, los escalones, las plataformas y los pinchos', () => {
    for (const level of LEVEL_NUMBERS) {
      const c = course(level);
      for (const seed of SEEDS) {
        for (const e of layoutEnemies(ENEMIES, level, c, seeded(seed))) {
          const r = reach(e);
          expect(r.from - HALF_BODY).toBeGreaterThanOrEqual(c.startX + START_CLEAR);
          expect(r.to + HALF_BODY).toBeLessThanOrEqual(c.flagX - FLAG_CLEAR);
          for (const z of c.keepClear) {
            const left = z.x - z.width / 2 - BLOCK_CLEAR;
            const right = z.x + z.width / 2 + BLOCK_CLEAR;
            const clear = r.to + HALF_BODY <= left || r.from - HALF_BODY >= right;
            if (!clear) expect.fail(`nivel ${level}: ${e.kind} en [${r.from}, ${r.to}] junto a la zona ${z.x}`);
          }
        }
      }
    }
  });

  it('ningún enemigo cae sobre un escalón, junto a sus lados ni bajo una plataforma', () => {
    for (const level of LEVEL_NUMBERS) {
      const world = WORLDS[level - 1]!;
      const zones = [...world.steps, ...world.platforms].map((z) => ({ from: z.x - BLOCK_CLEAR, to: z.x + z.width + BLOCK_CLEAR }));
      for (const seed of SEEDS) {
        for (const e of layoutEnemies(ENEMIES, level, course(level), seeded(seed))) {
          const r = reach(e);
          for (const z of zones) {
            const clear = r.to + HALF_BODY <= z.from || r.from - HALF_BODY >= z.to;
            if (!clear) expect.fail(`nivel ${level}: ${e.kind} en [${r.from}, ${r.to}] sobre o bajo [${z.from}, ${z.to}]`);
          }
        }
      }
    }
  });

  it('ningún enemigo ni ninguna patrulla de erizo a menos de BLOCK_CLEAR de una zona de pinchos', () => {
    for (const level of LEVEL_NUMBERS.slice(6)) {
      const world = WORLDS[level - 1]!;
      expect(world.spikes.length, `nivel ${level}`).toBeGreaterThan(0);
      const zones = world.spikes.map((z) => ({ from: z.x - BLOCK_CLEAR, to: z.x + z.width + BLOCK_CLEAR }));
      for (const seed of SEEDS) {
        for (const e of layoutEnemies(ENEMIES, level, course(level), seeded(seed))) {
          const r = reach(e);
          for (const z of zones) {
            const clear = r.to + HALF_BODY <= z.from || r.from - HALF_BODY >= z.to;
            if (!clear) expect.fail(`nivel ${level}: ${e.kind} en [${r.from}, ${r.to}] junto a los pinchos [${z.from}, ${z.to}]`);
          }
        }
      }
    }
  });

  it('los niveles 1 a 6 siguen igual: sin pinchos, mismas zonas a evitar y mismos enemigos', () => {
    expect(ENEMIES_PER_LEVEL.slice(0, 6)).toEqual([2, 3, 4, 5, 6, 7]);
    for (const level of LEVEL_NUMBERS.slice(0, 6)) {
      const world = WORLDS[level - 1]!;
      expect(world.spikes).toEqual([]);
      expect(course(level).keepClear).toHaveLength(world.blocks.length + world.steps.length + world.platforms.length);
    }
  });

  it('courseFor evita bloques, escalones, plataformas y pinchos', () => {
    const spiky = WORLDS[11]!;
    expect(course(12).keepClear).toHaveLength(spiky.blocks.length + spiky.steps.length + spiky.platforms.length + spiky.spikes.length);
    const zone = spiky.spikes[0]!;
    expect(course(12).keepClear).toContainEqual({ x: zone.x + zone.width / 2, width: zone.width });
    const world = WORLDS[5]!;
    expect(course(6).keepClear).toHaveLength(world.blocks.length + world.steps.length + world.platforms.length);
    const step = world.steps[0]!;
    expect(course(6).keepClear).toContainEqual({ x: step.x + step.width / 2, width: step.width });
  });

  it('nunca pone dos enemigos en el mismo tramo libre', () => {
    for (const seed of SEEDS) {
      const enemies = layoutEnemies(ENEMIES, 6, course(6), seeded(seed));
      const froms = enemies.map((e) => e.stretch.from);
      expect(new Set(froms).size).toBe(enemies.length);
    }
  });

  it('con semillas distintas cambian las posiciones o los tipos', () => {
    const signature = (seed: number): string =>
      layoutEnemies(ENEMIES, 4, course(4), seeded(seed))
        .map((e) => `${e.kind}@${Math.round(reach(e).from)}`)
        .join('|');
    const distinct = new Set(SEEDS.map(signature));
    expect(distinct.size).toBeGreaterThan(10);
  });

  it('desde el nivel 2 aparecen abejas con alguna semilla', () => {
    for (const level of LEVEL_NUMBERS.slice(1)) {
      const kinds = SEEDS.flatMap((seed) => layoutEnemies(ENEMIES, level, course(level), seeded(seed)).map((e) => e.kind));
      expect(kinds).toContain('bee');
      expect(kinds).toContain('hedgehog');
    }
  });

  it('si hay menos tramos que enemigos devuelve los que caben, sin error', () => {
    const crowded: Course = { startX: 0, flagX: 2000, keepClear: [{ x: 1000, width: 84 }] };
    expect(freeStretches(crowded)).toHaveLength(2);
    expect(layoutEnemies(ENEMIES, 6, crowded, seeded(7))).toHaveLength(2);
    const noRoom: Course = { startX: 0, flagX: 1100, keepClear: [] };
    expect(layoutEnemies(ENEMIES, 6, noRoom, seeded(7))).toEqual([]);
  });

  it('un escalón o una plataforma parten un tramo libre igual que un bloque', () => {
    const open: Course = { startX: 0, flagX: 3000, keepClear: [] };
    expect(freeStretches(open)).toHaveLength(1);
    const withStep: Course = { ...open, keepClear: [{ x: 1500, width: 420 }] };
    const [left, right] = freeStretches(withStep);
    expect(left!.to).toBe(1500 - 210 - BLOCK_CLEAR);
    expect(right!.from).toBe(1500 + 210 + BLOCK_CLEAR);
  });
});

describe('enemigos del río', () => {
  const open: Course = { startX: 0, flagX: 12000, keepClear: Array.from({ length: 12 }, (_, i) => ({ x: 1200 + i * 850, width: 84 })) };
  const kindsAt = (level: number): Set<string> =>
    new Set(SEEDS.flatMap((seed) => layoutEnemies(RIO_ENEMIES, level, open, seeded(seed)).map((e) => e.kind)));

  it('la rana sale desde el nivel 3 y el cangrejo desde el 7, junto al erizo y la abeja', () => {
    expect([...kindsAt(2)].sort()).toEqual(['bee', 'hedgehog']);
    expect([...kindsAt(3)].sort()).toEqual(['bee', 'frog', 'hedgehog']);
    expect([...kindsAt(7)].sort()).toEqual(['bee', 'crab', 'frog', 'hedgehog']);
  });

  it('el cangrejo anda menos trecho que el erizo y la rana salta en un punto de su tramo', () => {
    for (const seed of SEEDS) {
      for (const e of layoutEnemies(RIO_ENEMIES, 7, open, seeded(seed))) {
        if (e.kind === 'crab') expect(e.maxX - e.minX).toBeLessThanOrEqual(CRAB_PATROL_MAX);
        if (e.kind === 'frog') {
          expect(e.x).toBeGreaterThanOrEqual(e.stretch.from + HALF_BODY);
          expect(e.x).toBeLessThanOrEqual(e.stretch.to - HALF_BODY);
        }
      }
    }
  });

  it('nunca junto a un reto: los niveles del río no ponen enemigos en la zona de un reto ni a menos de su margen', () => {
    RIO.levels.forEach((level, i) => {
      const world = toWorld(level);
      const zones = world.challenges.map((c) => challengeZone({ kind: c.kind, x: c.x / TILE }));
      for (const seed of SEEDS) {
        for (const e of layoutEnemies(RIO_ENEMIES, i + 1, courseFor(world), seeded(seed))) {
          const r = reach(e);
          for (const z of zones) {
            const near = r.to > z.from * TILE - BLOCK_CLEAR && r.from < z.to * TILE + BLOCK_CLEAR;
            expect(near, `nivel ${i + 1}, ${e.kind}`).toBe(false);
          }
        }
      }
    });
  });
});

describe('enemigos de la isla', () => {
  /** Las reglas de `docs/MUNDO-3.md`: pterosaurios desde el 3, volcancito desde el 5 y tiranosaurio desde el 7. */
  const ISLA_RULES = {
    perLevel: [2, 3, 4, 5, 6, 7, 7, 8, 8, 9, 9, 10],
    kinds: [
      { kind: 'hedgehog' as const, fromLevel: 1 },
      { kind: 'ptero' as const, fromLevel: 3 },
      { kind: 'volcano' as const, fromLevel: 5 },
      { kind: 'trex' as const, fromLevel: 7 },
    ],
  };
  const open: Course = { startX: 0, flagX: 12000, keepClear: Array.from({ length: 12 }, (_, i) => ({ x: 1200 + i * 850, width: 84 })) };

  it('cada uno cabe en su tramo con su medio cuerpo, también la fila de pterosaurios y el tiranosaurio', () => {
    const tight: Course = { startX: 0, flagX: 3000, keepClear: [{ x: 1300, width: 84 }, { x: 1700, width: 84 }] };
    for (const c of [open, tight]) {
      for (const seed of SEEDS) {
        for (const e of layoutEnemies(ISLA_RULES, 7, c, seeded(seed))) {
          const r = spawnReach(e);
          expect(r.from - r.half, e.kind).toBeGreaterThanOrEqual(e.stretch.from - 0.001);
          expect(r.to + r.half, e.kind).toBeLessThanOrEqual(e.stretch.to + 0.001);
          if (e.kind === 'ptero') expect([2, 3]).toContain(e.of);
        }
      }
    }
  });

  it('salen por orden: pterosaurios desde el 3, volcancito desde el 5 y tiranosaurio desde el 7; una fila cuenta como uno', () => {
    const kinds = (level: number): Set<string> => new Set(SEEDS.flatMap((seed) => layoutEnemies(ISLA_RULES, level, open, seeded(seed)).map((e) => e.kind)));
    expect([...kinds(3)].sort()).toEqual(['hedgehog', 'ptero']);
    expect([...kinds(5)].sort()).toEqual(['hedgehog', 'ptero', 'volcano']);
    expect([...kinds(7)].sort()).toEqual(['hedgehog', 'ptero', 'trex', 'volcano']);
    for (const seed of SEEDS) expect(layoutEnemies(ISLA_RULES, 7, open, seeded(seed))).toHaveLength(7);
  });
});
