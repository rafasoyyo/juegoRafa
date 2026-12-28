import { describe, expect, it } from 'vitest';
import { createRng } from '../quiz/rng';
import { mammothChallenge, mammoths } from './mammoth';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);

describe('el mamut', () => {
  for (const band of ['small', 'medium', 'big'] as const) for (const grade of [1, 2, 3] as const) {
    it(`${band}, grado ${grade}: un solo cesto llega a la marca y las cantidades son distintas`, () => {
      for (const seed of SEEDS) {
        const c = mammothChallenge(band, createRng(seed), undefined, grade);
        const amounts = c.baskets.map((b) => b.amount);
        expect(amounts).toHaveLength(band === 'small' ? 2 : 3);
        expect(new Set(amounts).size).toBe(amounts.length);
        expect(amounts.filter((n) => n === c.mark)).toHaveLength(1);
        expect(amounts[c.correct]).toBe(c.mark);
        for (const n of amounts) expect(n >= 0 && n <= c.full).toBe(true);
        expect(c.dots).toBe(band === 'big');
      }
    });
  }

  it('desde los 5 años, con más grado los otros cestos se acercan a la marca', () => {
    for (const band of ['medium', 'big'] as const) {
      for (const seed of SEEDS) {
        const off = (grade: 1 | 3): number[] => {
          const { baskets, mark } = mammothChallenge(band, createRng(seed), undefined, grade);
          return baskets.map((b) => Math.abs(b.amount - mark)).filter((n) => n > 0);
        };
        expect(Math.min(...off(1))).toBeGreaterThanOrEqual(2);
        expect(Math.min(...off(3))).toBe(1);
        expect(Math.max(...off(3))).toBeLessThanOrEqual(2);
      }
    }
  });

  it('los pequeños: uno lleno y otro vacío al presentarlo, y como mucho a la mitad después', () => {
    const seen = new Set<number>();
    for (const seed of SEEDS) {
      const wrong = ([1, 2, 3] as const).map((grade) => {
        const { baskets, correct } = mammothChallenge('small', createRng(seed), undefined, grade);
        expect(baskets[correct]!.amount).toBe(4);
        return baskets[1 - correct]!.amount;
      });
      expect(wrong).toEqual([0, 1, 2]);
      const c = mammothChallenge('small', createRng(seed));
      seen.add(c.correct);
    }
    expect(seen.size).toBe(2);
  });

  it('los medianos: los tres cestos iguales; los mayores, tres formas y el bueno con otra que la del mamut', () => {
    const right = new Set<string>();
    for (const seed of SEEDS) {
      expect(mammothChallenge('medium', createRng(seed)).baskets.every((b) => b.shape === 'same')).toBe(true);
      const { baskets, correct } = mammothChallenge('big', createRng(seed));
      expect(baskets.map((b) => b.shape).sort()).toEqual(['same', 'tall', 'wide']);
      right.add(baskets[correct]!.shape);
    }
    expect([...right].sort()).toEqual(['tall', 'wide']);
  });

  it('dos marcas seguidas son distintas y salen todas', () => {
    for (const band of ['medium', 'big'] as const) {
      const seen = new Set<number>();
      for (const seed of SEEDS) {
        const next = mammoths(band, createRng(seed), ((seed % 3) + 1) as 1 | 2 | 3);
        const marks = [next(), next(), next(), next()].map((c) => c.mark);
        for (let i = 1; i < marks.length; i++) expect(marks[i]).not.toBe(marks[i - 1]);
        marks.forEach((m) => seen.add(m));
      }
      expect(seen.size).toBe(4);
    }
  });
});
