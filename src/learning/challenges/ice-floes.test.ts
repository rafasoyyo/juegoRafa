import { describe, expect, it } from 'vitest';
import { createRng } from '../quiz/rng';
import { FLOES_LAKE, holds, iceFloes, iceFloesChallenge, MIN_FLOE } from './ice-floes';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);

describe('las placas de hielo', () => {
  for (const band of ['small', 'medium', 'big'] as const) for (const grade of [1, 2, 3] as const) {
    it(`${band}, grado ${grade}: aguantan justo las que pide la muestra, y nunca hay dos malas seguidas`, () => {
      for (const seed of SEEDS) {
        const c = iceFloesChallenge(band, createRng(seed), grade);
        expect(c.floes.filter((f) => !f.good)).toHaveLength(band === 'medium' ? 3 : 2);
        c.floes.forEach((f, i) => {
          expect(f.good).toBe(holds(c, f.width));
          expect(f.width).toBeGreaterThanOrEqual(MIN_FLOE);
          expect(f.good || (c.floes[i + 1]?.good ?? true)).toBe(true);
        });
      }
    });

    it(`${band}, grado ${grade}: caben en el lago, en orden y con agua entre ellas`, () => {
      for (const seed of SEEDS) {
        let from = 0;
        for (const f of iceFloesChallenge(band, createRng(seed), grade).floes.filter((o) => !o.high)) {
          expect(f.x - f.width / 2 - from).toBeGreaterThan(0.4);
          from = f.x + f.width / 2;
        }
        expect(FLOES_LAKE - from).toBeGreaterThan(0.4);
      }
    });

    it(`${band}, grado ${grade}: dos lagos seguidos tienen caminos distintos`, () => {
      for (const seed of SEEDS) {
        const next = iceFloes(band, createRng(seed), grade);
        const paths = [next(), next(), next()].map((c) => c.floes.map((f) => f.good).join());
        expect(paths[1]).not.toBe(paths[0]);
        expect(paths[2]).not.toBe(paths[1]);
      }
    });
  }

  it('la diferencia entre buenas y malas baja con la edad', () => {
    const difference = (band: 'small' | 'medium'): number => {
      const { floes } = iceFloesChallenge(band, createRng(1));
      return Math.min(...floes.filter((f) => f.good).map((f) => f.width)) / Math.max(...floes.filter((f) => !f.good).map((f) => f.width));
    };
    expect(difference('small')).toBeGreaterThan(1.7);
    expect(difference('medium')).toBeLessThan(1.5);
  });

  it('con más grado, la huella y las placas se parecen más, y siempre se nota la diferencia', () => {
    for (const band of ['small', 'medium', 'big'] as const) {
      const margin = ([1, 2, 3] as const).map((grade) => {
        const { print, under, floes } = iceFloesChallenge(band, createRng(1), grade);
        const off = floes.flatMap((f) => [Math.abs(f.width - print), ...(under === undefined ? [] : [Math.abs(f.width - under)])]);
        return { least: Math.min(...off), total: Math.max(...floes.map((f) => f.width)) - Math.min(...floes.map((f) => f.width)) };
      });
      expect(margin[0]!.total).toBeGreaterThan(margin[1]!.total);
      expect(margin[1]!.total).toBeGreaterThan(margin[2]!.total);
      // Un sexto de baldosa son 14 px: se ve al superponer la huella.
      for (const m of margin) expect(m.least).toBeGreaterThan(1 / 6);
    }
  });

  it('los mayores: dos huellas, y se hunden una pequeña y una grande', () => {
    for (const seed of SEEDS) {
      const { print, under, floes } = iceFloesChallenge('big', createRng(seed));
      const bad = floes.filter((f) => !f.good).map((f) => f.width).sort();
      expect(bad[0]).toBeLessThan(print);
      expect(bad[1]).toBeGreaterThan(under!);
      // Sobre la grande, que no se puede saltar, hay una buena.
      const big = floes.findIndex((f) => f.width > under!);
      expect(floes[big + 1]).toMatchObject({ x: floes[big]!.x, high: true, good: true });
      expect(floes.filter((f) => f.high)).toHaveLength(1);
    }
    for (const band of ['small', 'medium'] as const) expect(iceFloesChallenge(band, createRng(1)).under).toBeUndefined();
  });
});
