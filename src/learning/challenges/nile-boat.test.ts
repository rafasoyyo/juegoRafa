import { describe, expect, it } from 'vitest';
import { createRng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import type { Grade } from './grade';
import { COUNTS, nileBoatChallenge, nileBoats } from './nile-boat';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const GRADES: readonly Grade[] = [1, 2, 3];
const BLOCKS = { small: 2, medium: 3, big: 3 } as const;

/** Lo que dice una carga, sin mirar el orden. */
const load = (things: readonly string[]): string => [...things].sort().join();
const shared = (a: readonly string[], b: readonly string[]): number => a.filter((x) => b.includes(x)).length;

describe('la barca del Nilo', () => {
  for (const band of BANDS) {
    it.each(GRADES)(`${band}, grado %i: una sola solución y bloques distintos`, (grade) => {
      const places = new Set<number>();
      for (const seed of SEEDS) {
        const c = nileBoatChallenge(band, createRng(seed), grade);
        places.add(c.correct);
        expect(c.options).toHaveLength(BLOCKS[band]);
        expect(new Set(c.options.map(load)).size).toBe(BLOCKS[band]);
        const asked = c.count ? Array.from({ length: c.count }, () => c.message[0]!) : c.message;
        expect(c.options[c.correct]).toEqual(asked);
        expect(c.message).toHaveLength(band === 'medium' ? 2 : 1);
        expect(c.count !== undefined).toBe(band === 'big');
      }
      expect(places.size).toBe(BLOCKS[band]);
    });
  }

  it.each([[1, [0, 0]], [2, [0, 1]], [3, [1, 1]]] as const)('5-6 años, grado %i: lo que comparten las cargas malas con el mensaje', (grade, expected) => {
    for (const seed of SEEDS) {
      const c = nileBoatChallenge('medium', createRng(seed), grade);
      const wrong = c.options.filter((_, i) => i !== c.correct);
      expect(wrong.every((o) => new Set(o).size === 2)).toBe(true);
      expect(wrong.map((o) => shared(o, c.message)).sort()).toEqual(expected);
    }
  });

  it.each(GRADES)('7-8 años, grado %i: una mala cambia la cantidad y la otra, la cosa', (grade) => {
    const { from, to } = COUNTS[grade];
    for (const seed of SEEDS) {
      const c = nileBoatChallenge('big', createRng(seed), grade);
      const wrong = c.options.filter((_, i) => i !== c.correct);
      const amount = wrong.find((o) => o[0] === c.message[0])!;
      const thing = wrong.find((o) => o[0] !== c.message[0])!;
      expect(thing).toHaveLength(c.count!);
      const gap = Math.abs(amount.length - c.count!);
      if (grade === 3) expect(gap).toBe(1);
      else expect(gap).toBeGreaterThanOrEqual(grade);
      for (const o of c.options) expect(o.length >= from && o.length <= to).toBe(true);
    }
  });

  it('3-4 años: en el grado 1 no salen juntas dos cosas parecidas y en el 3, siempre', () => {
    const pairs = [load(['junco', 'flor']), load(['pan', 'pez'])];
    for (const seed of SEEDS) {
      expect(pairs).not.toContain(load(nileBoatChallenge('small', createRng(seed), 1).options.flat()));
      expect(pairs).toContain(load(nileBoatChallenge('small', createRng(seed), 3).options.flat()));
    }
  });

  it('dos barcas seguidas no empiezan pidiendo lo mismo', () => {
    for (const band of BANDS) {
      for (const seed of SEEDS) {
        const next = nileBoats(band, createRng(seed));
        const asked = GRADES.map((g) => next(g).message[0]);
        expect(asked[1]).not.toBe(asked[0]);
        expect(asked[2]).not.toBe(asked[1]);
      }
    }
  });
});
