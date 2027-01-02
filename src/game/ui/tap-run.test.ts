import { describe, expect, it } from 'vitest';
import { TapRun } from './tap-run';

describe('toques seguidos', () => {
  it('se completa con el séptimo y vuelve a empezar', () => {
    const run = new TapRun(7, 600);
    const taps = Array.from({ length: 14 }, (_, i) => run.tap(i * 200));
    expect(taps.flatMap((done, i) => (done ? [i + 1] : []))).toEqual([7, 14]);
  });

  it('una pausa larga vuelve a contar desde uno', () => {
    const run = new TapRun(3, 600);
    expect(run.tap(0)).toBe(false);
    expect(run.tap(600)).toBe(false);
    expect(run.tap(1201)).toBe(false);
    expect(run.tap(1400)).toBe(false);
    expect(run.tap(1600)).toBe(true);
  });
});
