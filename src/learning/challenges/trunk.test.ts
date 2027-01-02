import { describe, expect, it } from 'vitest';
import { createRng } from '../quiz/rng';
import { CLEAR_HANDS, EASY_RATIO, GAP_HANDS, gapWidths, MAX_HANDS, trunkChallenge } from './trunk';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);

describe('el tronco del barranco', () => {
  for (const band of ['small', 'medium', 'big'] as const) {
    it(`${band}: un solo tronco justo, largos distintos y dentro del bloque`, () => {
      for (const seed of SEEDS) {
        for (const width of GAP_HANDS) {
          const c = trunkChallenge(band, createRng(seed), width);
          expect(c.lengths).toHaveLength(band === 'small' ? 2 : 3);
          expect(new Set(c.lengths).size).toBe(c.lengths.length);
          expect(c.lengths.filter((n) => n === width)).toHaveLength(1);
          expect(c.lengths[c.correct]).toBe(width);
          c.lengths.forEach((n, i) => {
            expect(n).toBeGreaterThanOrEqual(1);
            expect(c.offsets[i]).toBeGreaterThanOrEqual(0);
            expect(c.offsets[i]! + n).toBeLessThanOrEqual(MAX_HANDS);
          });
        }
      }
    });
  }

  it('los pequeños: muy distintos, y el justo es a veces el corto y a veces el largo', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      for (const width of GAP_HANDS) {
        const { lengths } = trunkChallenge('small', createRng(seed), width);
        expect(Math.max(...lengths) / Math.min(...lengths)).toBeGreaterThanOrEqual(EASY_RATIO);
        seen.add(width === Math.max(...lengths) ? 'largo' : 'corto');
      }
    }
    expect([...seen].sort()).toEqual(['corto', 'largo']);
  });

  it('con más grado, los otros troncos se acercan al justo', () => {
    for (const seed of SEEDS) {
      for (const width of GAP_HANDS) {
        for (const band of ['small', 'medium', 'big'] as const) {
          const off = ([1, 2, 3] as const).map((grade) => {
            const { lengths, correct } = trunkChallenge(band, createRng(seed), width, grade);
            expect(lengths).toHaveLength(band === 'small' ? 2 : 3);
            expect(new Set(lengths).size).toBe(lengths.length);
            if (band === 'small') expect(Math.max(...lengths) / Math.min(...lengths)).toBeGreaterThanOrEqual(EASY_RATIO);
            return lengths.filter((_, i) => i !== correct).map((n) => Math.abs(n - width));
          });
          expect(Math.min(...off[0]!)).toBeGreaterThanOrEqual(CLEAR_HANDS);
          expect(Math.max(...off[2]!)).toBe(band === 'small' ? 2 : 1);
        }
      }
    }
  });

  it('de 5 a 6 años, el nivel que lo presenta lleva tres largos muy distintos', () => {
    for (const seed of SEEDS) {
      for (const width of GAP_HANDS) {
        const { lengths, correct } = trunkChallenge('medium', createRng(seed), width, 1);
        expect(new Set(lengths).size).toBe(3);
        lengths.forEach((n, i) => i !== correct && expect(Math.abs(n - width)).toBeGreaterThanOrEqual(CLEAR_HANDS));
      }
    }
  });

  it('alineados hasta los 6 años; los mayores, sin alinear y con marcas', () => {
    for (const seed of SEEDS) {
      for (const width of GAP_HANDS) {
        for (const band of ['small', 'medium'] as const) {
          const c = trunkChallenge(band, createRng(seed), width);
          expect(c.offsets.every((o) => o === 0)).toBe(true);
          expect(c.marks).toBe(false);
        }
        const big = trunkChallenge('big', createRng(seed), width);
        expect(Math.max(...big.offsets) - Math.min(...big.offsets)).toBeGreaterThanOrEqual(1);
        expect(big.marks).toBe(true);
      }
    }
  });

  it('dos barrancos seguidos no miden lo mismo, y se puede empezar por cualquiera', () => {
    const firsts = new Set<number>();
    for (const seed of SEEDS) {
      const next = gapWidths(createRng(seed));
      const widths = [next(), next(), next(), next()];
      firsts.add(widths[0]!);
      for (let i = 1; i < widths.length; i++) expect(widths[i]).not.toBe(widths[i - 1]);
    }
    expect(firsts.size).toBe(2);
  });
});
