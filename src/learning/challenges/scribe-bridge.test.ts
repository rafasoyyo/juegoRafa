import { describe, expect, it } from 'vitest';
import { createRng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { MAX_NUMBER, scribeBridgeChallenge, scribeBridges } from './scribe-bridge';

const SEEDS = Array.from({ length: 400 }, (_, i) => i + 1);
const LIMITS = { small: { from: 1, to: 5, blocks: 2 }, medium: { from: 10, to: 15, blocks: 3 }, big: { from: 10, to: MAX_NUMBER, blocks: 3 } } as const;
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];

describe('el puente de los escribas', () => {
  it.each(BANDS)('%s: una sola solución, bloques distintos y números dentro de su franja', (band) => {
    const { from, to, blocks } = LIMITS[band];
    const targets = new Set<number>();
    const places = new Set<number>();
    for (const seed of SEEDS) {
      const c = scribeBridgeChallenge(band, createRng(seed));
      targets.add(c.target);
      places.add(c.correct);
      expect(c.options).toHaveLength(blocks);
      expect(new Set(c.options).size).toBe(blocks);
      expect(c.options[c.correct]).toBe(c.target);
      for (const n of c.options) expect(n >= from && n <= to).toBe(true);
      expect(c.digits).toBe(band === 'big');
    }
    expect(targets.size).toBe(to - from + 1);
    expect(places.size).toBe(blocks);
  });

  it('con piedras, los bloques se llevan al menos dos', () => {
    for (const band of ['small', 'medium'] as const) {
      for (const seed of SEEDS) {
        const sorted = [...scribeBridgeChallenge(band, createRng(seed)).options].sort((a, b) => a - b);
        for (let i = 1; i < sorted.length; i++) expect(sorted[i]! - sorted[i - 1]!).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('los mayores: si cambiar asas por palitos da otro número posible, está entre los bloques', () => {
    for (const seed of SEEDS) {
      const { target, options } = scribeBridgeChallenge('big', createRng(seed));
      const swapped = (target % 10) * 10 + Math.floor(target / 10);
      if (swapped !== target && swapped >= 10 && swapped <= MAX_NUMBER) expect(options).toContain(swapped);
    }
  });

  it('en un nivel no se repite número', () => {
    for (const band of BANDS) {
      for (const seed of SEEDS) {
        const next = scribeBridges(band, createRng(seed));
        expect(new Set([next(), next(), next(), next()].map((c) => c.target)).size).toBe(4);
      }
    }
  });
});
