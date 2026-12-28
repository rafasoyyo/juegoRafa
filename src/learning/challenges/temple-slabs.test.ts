import { describe, expect, it } from 'vitest';
import { createRng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { alike } from './egypt-signs';
import type { Grade } from './grade';
import { SLABS_LAKE, templeSlabs, templeSlabsChallenge } from './temple-slabs';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const GRADES: readonly Grade[] = [1, 2, 3];
const SHAPE = { small: { signs: 1, slabs: 6 }, medium: { signs: 2, slabs: 6 }, big: { signs: 3, slabs: 8 } } as const;

describe('las losas del templo', () => {
  for (const band of BANDS) {
    it.each(GRADES)(`${band}, grado %i: las buenas repiten el mensaje y una mala nunca lleva el signo que toca`, (grade) => {
      for (const seed of SEEDS) {
        const { message, slabs } = templeSlabsChallenge(band, createRng(seed), grade);
        expect(message).toHaveLength(SHAPE[band].signs);
        expect(new Set(message).size).toBe(message.length);
        expect(slabs).toHaveLength(SHAPE[band].slabs);
        expect(slabs.filter((s) => !s.good)).toHaveLength(2);
        let step = 0;
        slabs.forEach((s, i) => {
          const expected = message[step % message.length];
          if (s.good) {
            expect(s.sign).toBe(expected);
            expect(s.order).toBe(message.length > 1 ? step : undefined);
            step++;
          } else {
            expect(s.sign).not.toBe(expected);
            expect(slabs[i + 1]?.good ?? true).toBe(true);
          }
        });
      }
    });

    it.each(GRADES)(`${band}, grado %i: caben en el estanque, con agua entre ellas`, (grade) => {
      for (const seed of SEEDS) {
        let from = 0;
        for (const s of templeSlabsChallenge(band, createRng(seed), grade).slabs) {
          expect(s.x - s.width / 2 - from).toBeCloseTo(0.5);
          expect(s.width).toBeGreaterThanOrEqual(1.39);
          from = s.x + s.width / 2;
        }
        expect(SLABS_LAKE - from).toBeCloseTo(0.5);
      }
    });
  }

  it.each([[1, 0], [2, 1], [3, 2]] as const)('desde los 5 años, grado %i: %i malas llevan un signo del mensaje fuera de su turno', (grade, n) => {
    for (const band of ['medium', 'big'] as const) {
      for (const seed of SEEDS) {
        const { message, slabs } = templeSlabsChallenge(band, createRng(seed), grade);
        expect(slabs.filter((s) => !s.good && message.includes(s.sign))).toHaveLength(n);
      }
    }
  });

  it('3-4 años: en el grado 1 ninguna mala se parece y en el 3, alguna', () => {
    for (const seed of SEEDS) {
      const similar = (grade: Grade): number => {
        const { message, slabs } = templeSlabsChallenge('small', createRng(seed), grade);
        return slabs.filter((s) => alike(s.sign, message[0]!)).length;
      };
      expect(similar(1)).toBe(0);
      expect(similar(3)).toBe(2);
    }
  });

  it('dos estanques seguidos no empiezan por el mismo signo', () => {
    for (const band of BANDS) {
      for (const seed of SEEDS) {
        const next = templeSlabs(band, createRng(seed));
        const first = [next(), next(), next()].map((c) => c.message[0]);
        expect(first[1]).not.toBe(first[0]);
        expect(first[2]).not.toBe(first[1]);
      }
    }
  });
});
