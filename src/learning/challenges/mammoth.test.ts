import { describe, expect, it } from 'vitest';
import { createRng } from '../quiz/rng';
import { mammothChallenge, mammoths } from './mammoth';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);

describe('el mamut', () => {
  for (const band of ['small', 'medium', 'big'] as const) {
    it(`${band}: un solo cesto llega a la marca y las cantidades son distintas`, () => {
      for (const seed of SEEDS) {
        const c = mammothChallenge(band, createRng(seed));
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

  it('los pequeños: uno lleno y uno vacío, a cualquier lado', () => {
    const seen = new Set<number>();
    for (const seed of SEEDS) {
      const c = mammothChallenge('small', createRng(seed));
      expect(c.baskets.map((b) => b.amount).sort()).toEqual([0, c.full]);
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
        const next = mammoths(band, createRng(seed));
        const marks = [next(), next(), next(), next()].map((c) => c.mark);
        for (let i = 1; i < marks.length; i++) expect(marks[i]).not.toBe(marks[i - 1]);
        marks.forEach((m) => seen.add(m));
      }
      expect(seen.size).toBe(4);
    }
  });
});
