import { describe, expect, it } from 'vitest';
import { createRng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import type { Grade } from './grade';
import { MAX_NUMBER, scribeBridgeChallenge, scribeBridges } from './scribe-bridge';

const SEEDS = Array.from({ length: 400 }, (_, i) => i + 1);
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const GRADES: readonly Grade[] = [1, 2, 3];
/** Números de la losa en cada grado. */
const TARGETS = { small: [[1, 3], [1, 5], [1, 5]], medium: [[10, 12], [10, 15], [10, 15]], big: [[10, 20], [10, 35], [10, MAX_NUMBER]] } as const;
const LIMITS = { small: { from: 1, to: 5, blocks: 2 }, medium: { from: 10, to: 15, blocks: 3 }, big: { from: 10, to: MAX_NUMBER, blocks: 3 } } as const;
const CASES = BANDS.flatMap((band) => GRADES.map((grade) => [band, grade] as const));

describe('el puente de los escribas', () => {
  it.each(CASES)('%s, grado %i: una sola solución, bloques distintos y números de su franja y de su grado', (band, grade) => {
    const { from, to, blocks } = LIMITS[band];
    const [low, high] = TARGETS[band][grade - 1]!;
    const targets = new Set<number>();
    const places = new Set<number>();
    for (const seed of SEEDS) {
      const c = scribeBridgeChallenge(band, createRng(seed), [], grade);
      targets.add(c.target);
      places.add(c.correct);
      expect(c.options).toHaveLength(blocks);
      expect(new Set(c.options).size).toBe(blocks);
      expect(c.options[c.correct]).toBe(c.target);
      for (const n of c.options) expect(n >= from && n <= to).toBe(true);
      expect(c.digits).toBe(band === 'big');
    }
    expect(Math.min(...targets)).toBe(low);
    expect(Math.max(...targets)).toBe(high);
    expect(targets.size).toBe(high - low + 1);
    expect(places.size).toBe(blocks);
  });

  it('con piedras, los bloques se llevan al menos dos hasta el grado 3, en el que se llevan una', () => {
    for (const band of ['small', 'medium'] as const) {
      for (const grade of GRADES) {
        for (const seed of SEEDS) {
          const sorted = [...scribeBridgeChallenge(band, createRng(seed), [], grade).options].sort((a, b) => a - b);
          for (let i = 1; i < sorted.length; i++) {
            const gap = sorted[i]! - sorted[i - 1]!;
            if (grade === 3) expect(gap).toBe(1);
            else expect(gap).toBeGreaterThanOrEqual(2);
          }
        }
      }
    }
  });

  it('los mayores: si cambiar asas por palitos da otro número posible, está entre los bloques', () => {
    for (const grade of GRADES) {
      for (const seed of SEEDS) {
        const { target, options } = scribeBridgeChallenge('big', createRng(seed), [], grade);
        const swapped = (target % 10) * 10 + Math.floor(target / 10);
        if (swapped !== target && swapped >= 10 && swapped <= TARGETS.big[grade - 1]![1]) expect(options).toContain(swapped);
      }
    }
  });

  it('en un nivel no se repite número, mientras queden', () => {
    for (const [band, grade] of CASES) {
      const n = band !== 'big' && grade === 1 ? 3 : 4;
      for (const seed of SEEDS) {
        const next = scribeBridges(band, createRng(seed), grade);
        expect(new Set(Array.from({ length: n }, () => next().target)).size).toBe(n);
      }
    }
  });
});
