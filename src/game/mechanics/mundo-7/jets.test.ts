import { describe, expect, it } from 'vitest';
import { NORMAL_JUMP } from '../../levels/jump';
import { TILE, type LevelData } from '../../levels/types';
import { JET, JET_LAG, JET_PERIOD, jets, jetState, LIFT_MAX, liftSpeed, type JetState } from './jets';

const state = (t: number, i = 0): JetState => jetState(t, i, { phase: 'rest', up: 0 });
const level = (over: Partial<LevelData>): LevelData => ({ id: 'nivel-x', ambient: 'zoco', length: 100, steps: [], platforms: [], blocks: [], spikes: [], challenges: [], features: [], ...over }) as unknown as LevelData;

describe('surtidores', () => {
  it('repite siempre el mismo ritmo, avisa antes de subir y nunca da un salto de altura', () => {
    for (let t = 0; t < JET_PERIOD; t += 16) {
      expect(state(t).up).toBeCloseTo(state(t + 3 * JET_PERIOD).up, 6);
      expect(Math.abs(state(t + 16).up - state(t).up)).toBeLessThan(0.05);
    }
    expect(state(JET.rest + 1)).toEqual({ phase: 'warn', up: 0 });
    expect(JET.warn).toBeGreaterThanOrEqual(600);
    expect(state(JET.rest + JET.warn + JET.rise + 10)).toEqual({ phase: 'hold', up: 1 });
  });

  it('los que van seguidos suben en ola', () => {
    const t = JET.rest + JET.warn + 300;
    expect(state(t, 1).up).toBeLessThan(state(t, 0).up);
    expect(state(t + JET_LAG, 1).up).toBeCloseTo(state(t, 0).up, 6);
  });

  /** Altura de Rufo tras una vuelta entera, a `fps` fotogramas por segundo. */
  const ride = (fps: number, height = 3): { top: number; fastest: number } => {
    const dt = 1 / fps;
    let feet = 0;
    let vy = 0;
    let top = 0;
    let fastest = 0;
    for (let t = 0; t < JET_PERIOD; t += dt * 1000) {
      vy = liftSpeed(feet, state(t).up * height * TILE, vy, dt) ?? Math.min(900, vy + 1500 * dt);
      feet = Math.max(0, feet - vy * dt);
      top = Math.max(top, feet);
      fastest = Math.max(fastest, -vy);
    }
    return { top, fastest };
  };

  it('lleva a Rufo igual de alto a 30, 60 y 120 Hz, y no lo lanza', () => {
    for (const fps of [30, 60, 120]) {
      const { top, fastest } = ride(fps);
      expect(top).toBeGreaterThan(3 * TILE - 30);
      expect(top).toBeLessThan(3 * TILE + 20);
      expect(fastest).toBeLessThanOrEqual(LIFT_MAX);
    }
  });

  it('quien salta sale del agua, y a quien va por encima no lo toca', () => {
    expect(liftSpeed(200, 250, -900, 1 / 60)).toBeUndefined();
    expect(liftSpeed(300, 250, 0, 1 / 60)).toBeUndefined();
    expect(liftSpeed(100, 0, 0, 1 / 60)).toBeUndefined();
  });

  it('solo cerca de él se llega más alto, con el salto de siempre', () => {
    const at = (x: number) => jets.jumpAt!([{ x: 50, height: 2 }], x, NORMAL_JUMP);
    expect(at(50)).toEqual({ ...NORMAL_JUMP, rise: NORMAL_JUMP.rise + 2 * TILE });
    expect(at(50)).toBe(at(51));
    expect(at(60)).toBe(NORMAL_JUMP);
  });

  it('avisa de los que no caben', () => {
    const errors = (data: { x: number; height: number }[], over: Partial<LevelData> = {}) => jets.validate!(data, level(over)).map((e) => e.problem).join(' ');
    expect(errors([{ x: 30, height: 2 }])).toBe('');
    expect(errors([{ x: 30, height: 4 }])).toContain('sube 4');
    expect(errors([{ x: 30, height: 2 }, { x: 31, height: 2 }])).toContain('se monta');
    expect(errors([{ x: 30, height: 2 }], { spikes: [{ x: 30.5, width: 1 }] })).toContain('foso');
    expect(errors([{ x: 30, height: 2 }], { platforms: [{ x: 29, width: 3, height: 2 }] })).toContain('plataforma');
    expect(errors([{ x: 30, height: 2 }], { steps: [{ x: 31, width: 3, height: 1 }] })).toContain('escalón');
    expect(errors([{ x: 30, height: 2 }], { blocks: [{ x: 30, row: 'low' }] })).toContain('bloque');
  });
});
