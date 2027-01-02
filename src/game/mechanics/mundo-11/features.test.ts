import { describe, expect, it } from 'vitest';
import { maxGapJump } from '../../levels/spikes';
import { NORMAL_JUMP } from '../../levels/jump';
import { TILE, type LevelData } from '../../levels/types';
import { constellations, heightOf, SHAPES, SHAPE_W, TOUCH } from './constellations';
import { FLOAT_PERIOD, floatAt, floats, lands, type Float } from './floats';
import { gravity, HIGHER, LONGER, MOON_JUMP, onTheMoon } from './gravity';

const level = (over: Partial<LevelData>): LevelData => ({ id: 'nivel-x', ambient: 'crateres-luna', length: 100, steps: [], platforms: [], blocks: [], spikes: [], challenges: [], features: [], ...over }) as unknown as LevelData;
const problems = (errors: readonly { problem: string }[]): string => errors.map((e) => e.problem).join(' ');

describe('gravedad baja', () => {
  const top = (j: { speed: number; gravity: number }): number => j.speed ** 2 / (2 * j.gravity);
  const air = (j: { speed: number; gravity: number }): number => (2 * j.speed) / j.gravity;

  it('salta un tercio más alto, está vez y media en el aire y corre igual', () => {
    expect(top(MOON_JUMP) / top(NORMAL_JUMP)).toBeCloseTo(HIGHER, 5);
    expect(air(MOON_JUMP) / air(NORMAL_JUMP)).toBeCloseTo(LONGER, 5);
    expect(MOON_JUMP.run).toBe(NORMAL_JUMP.run);
    expect(maxGapJump(0, MOON_JUMP)).toBeGreaterThan(maxGapJump(0, NORMAL_JUMP));
  });

  it('vale en todo el nivel, y es siempre el mismo salto', () => {
    for (const x of [0, 30, 99]) expect(gravity.jumpAt!([{ demo: 0 }], x, NORMAL_JUMP)).toBe(MOON_JUMP);
    expect(onTheMoon(NORMAL_JUMP)).toBe(MOON_JUMP);
  });
});

describe('rocas que flotan', () => {
  const rock: Float = { x: 40, y: 1.4, dx: 2, dy: 0 };

  it('van y vienen sin saltos y repiten siempre lo mismo', () => {
    const at = (t: number) => floatAt(rock, t, { x: 0, up: 0 });
    for (let t = 0; t < FLOAT_PERIOD; t += 16) {
      expect(Math.abs(at(t + 16).x - at(t).x)).toBeLessThan(3);
      expect(at(t + 5 * FLOAT_PERIOD).x).toBeCloseTo(at(t).x, 4);
      expect(Math.abs(at(t).x / TILE - rock.x)).toBeLessThanOrEqual(2.001);
    }
  });

  it('recoge a quien cae encima y deja pasar a quien sube saltando', () => {
    expect(lands(98, 110, 100, 99, 300)).toBe(true);
    expect(lands(60, 70, 100, 99, 300)).toBe(false);
    expect(lands(98, 90, 100, 99, -600)).toBe(false);
  });

  it('desde ella se llega más alto, y solo cerca', () => {
    expect(floats.jumpAt!([rock], 40, MOON_JUMP).rise).toBeCloseTo(MOON_JUMP.rise + 1.4 * TILE);
    expect(floats.jumpAt!([rock], 50, MOON_JUMP)).toBe(MOON_JUMP);
  });

  it('avisa de las que no caben', () => {
    const errors = (data: Float[], over: Partial<LevelData> = {}) => problems(floats.validate!(data, level(over)));
    expect(errors([rock])).toBe('');
    expect(errors([{ ...rock, y: 2.5 }])).toContain('2.5');
    expect(errors([{ ...rock, dx: 0 }])).toContain('se mueve');
    expect(errors([rock], { platforms: [{ x: 42, width: 3, height: 2 }] })).toContain('plataforma');
    expect(errors([rock], { blocks: [{ x: 38, row: 'low' }] })).toContain('bloque');
  });
});

describe('constelaciones del camino', () => {
  /** Cabeza de Rufo sobre sus pies, en px. */
  const HEAD = 87;

  it('de pie no se toca ninguna estrella y con el salto de siempre, todas', () => {
    for (const s of SHAPES) {
      for (const [dx, up] of s.stars) {
        expect(dx).toBeGreaterThanOrEqual(0);
        expect(dx).toBeLessThanOrEqual(SHAPE_W);
        expect(HEAD / 2 + NORMAL_JUMP.speed ** 2 / (2 * NORMAL_JUMP.gravity) + TOUCH).toBeGreaterThan(heightOf(up));
        expect(heightOf(up) - TOUCH).toBeGreaterThan(HEAD);
      }
      // Las líneas unen estrellas que existen y no dejan ninguna suelta.
      expect(new Set(s.edges.flat())).toEqual(new Set(s.stars.map((_, i) => i)));
    }
  });

  it('avisa de las que no caben', () => {
    const errors = (forma: number, over: Partial<LevelData> = {}) => problems(constellations.validate!([{ x: 20, forma }], level(over)));
    expect(errors(1)).toBe('');
    expect(errors(7)).toContain('forma 7');
    expect(errors(1, { spikes: [{ x: 22, width: 1 }] })).toContain('foso');
    expect(errors(1, { blocks: [{ x: 21, row: 'low' }] })).toContain('bloque');
  });
});
