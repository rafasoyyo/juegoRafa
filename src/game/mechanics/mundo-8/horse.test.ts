import { describe, expect, it } from 'vitest';
import { airSeconds, NORMAL_JUMP, reachOf } from '../../levels/jump';
import { parseLevel } from '../../levels/parse';
import { TILE, type LevelData } from '../../levels/types';
import { validateLevel } from '../../levels/validate';
import { CABALLEROS } from '../../worlds/caballeros';
import { horse, HORSE_RUN, LANCE, POST_CLEAR, RING_REACH, ringsFor, spears, type HorseRide } from './horse';

const RIDE: HorseRide = { inicio: 20, fin: 42 };
const PITS = [{ x: 27, width: 2.5 }, { x: 36, width: 2.5 }];
const ridden = horse.jumpAt!([RIDE], 30, NORMAL_JUMP);

describe('tramos a caballo', () => {
  it('corre más y salta igual de alto y más lejos, solo dentro del tramo', () => {
    expect(ridden.run).toBeCloseTo(NORMAL_JUMP.run * HORSE_RUN);
    expect(ridden.rise).toBe(NORMAL_JUMP.rise);
    expect(reachOf(ridden)).toBeGreaterThan(reachOf(NORMAL_JUMP));
    for (const x of [19.9, 42.1]) expect(horse.jumpAt!([RIDE], x, NORMAL_JUMP)).toBe(NORMAL_JUMP);
    // Se pregunta en cada fotograma: no se crea un salto nuevo cada vez.
    expect(horse.jumpAt!([RIDE], 31, NORMAL_JUMP)).toBe(ridden);
  });

  it('sus fosos anchos no se cruzan a pie y sí a caballo', () => {
    const level = CABALLEROS.levels[7]!;
    expect(validateLevel(level)).toEqual([]);
    const onFoot: LevelData = { ...level, features: [] };
    expect(validateLevel(onFoot).some((e) => e.includes('spikes'))).toBe(true);
  });

  it('ni con la fresa, saltando en el último momento, se llega del poste al reto', () => {
    const berry = { ...ridden, run: ridden.run * 1.25, rise: ridden.rise * 1.5, speed: ridden.speed * Math.sqrt(1.5) };
    expect(reachOf(berry) / TILE).toBeLessThan(POST_CLEAR);
  });

  it('avisa si hay bloques, si es corto, si no tiene foso o si acaba junto a un reto', () => {
    const level = (extra: object): string[] =>
      validateLevel(parseLevel('n', { ambient: 'puente-piedra', length: 80, steps: [], platforms: [], blocks: [], spikes: [{ x: 27, width: 2 }], challenges: [], caballo: [RIDE], ...extra }));
    const has = (errors: string[], text: string): boolean => errors.some((e) => e.includes('caballo[0]') && e.includes(text));
    expect(level({}).filter((e) => e.includes('caballo'))).toEqual([]);
    expect(has(level({ blocks: [{ x: 32, row: 'low' }] }), 'bloque')).toBe(true);
    expect(has(level({ caballo: [{ inicio: 20, fin: 30 }] }), 'mide')).toBe(true);
    expect(has(level({ spikes: [] }), 'foso')).toBe(true);
    expect(has(level({ challenges: [{ kind: 'split-shield', x: 54 }] }), 'reto')).toBe(true);
  });
});

describe('anillas de torneo', () => {
  const rings = ringsFor(RIDE, PITS);

  it('van en orden, dentro del tramo y sin amontonarse', () => {
    expect(rings.length).toBeGreaterThanOrEqual(8);
    rings.forEach((r, i) => {
      expect(r.x).toBeGreaterThan(RIDE.inicio * TILE);
      expect(r.x).toBeLessThan((RIDE.fin + 1) * TILE);
      if (i) expect(r.x - rings[i - 1]!.x).toBeGreaterThan(40);
    });
  });

  it('un buen salto sobre cada foso ensarta sus tres anillas', () => {
    const air = airSeconds(ridden);
    for (const pit of PITS) {
      const takeoff = (pit.x + pit.width / 2) * TILE - (ridden.run * air) / 2;
      const got = new Set<number>();
      for (let t = 0; t <= air; t += 1 / 60) {
        const x = takeoff + ridden.run * t;
        const feet = Math.max(0, ridden.speed * t - (ridden.gravity * t * t) / 2);
        rings.forEach((r, i) => spears(r, x, feet, 1) && got.add(i));
      }
      expect(got.size).toBeGreaterThanOrEqual(3);
    }
  });

  it('yendo por el suelo se ensartan algunas, pero no todas: las altas piden saltar', () => {
    const low = rings.filter((r) => spears(r, r.x - LANCE.ahead, 0, 1));
    expect(low.length).toBeGreaterThan(0);
    expect(low.length).toBeLessThan(rings.length);
    expect(spears({ x: 500, up: LANCE.up + RING_REACH.y + 1 }, 500, 0, 1)).toBe(false);
  });
});
