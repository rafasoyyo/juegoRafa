import { describe, expect, it } from 'vitest';
import { createRng } from '../quiz/rng';
import { handDistance, handDoorChallenge, handDoors, neighbours, outOfPlace } from './hand-door';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const SHAPE = { small: { row: 3, holes: 1, blocks: 2 }, medium: { row: 4, holes: 1, blocks: 3 }, big: { row: 5, holes: 2, blocks: 3 } } as const;

describe('la puerta de las manos', () => {
  for (const band of ['small', 'medium', 'big'] as const) for (const grade of [1, 2, 3] as const) {
    it(`${band}, grado ${grade}: fila de pequeña a grande, bloques distintos y una sola solución`, () => {
      for (const seed of SEEDS) {
        const c = handDoorChallenge(band, createRng(seed), undefined, grade);
        expect(c.row).toHaveLength(SHAPE[band].row);
        expect(c.holes).toHaveLength(SHAPE[band].holes);
        expect(c.options).toHaveLength(SHAPE[band].blocks);
        expect([...c.row].sort((a, b) => a - b)).toEqual(c.row);
        expect(new Set(c.options).size).toBe(c.options.length);
        for (const n of c.options) expect(n >= 0 && n <= c.top).toBe(true);
        c.holes.forEach((h, k) => {
          expect(c.options[c.answers[k]!]).toBe(c.row[h]);
          // Cualquier otra mano se ve fuera de sitio, y nunca es igual que una vecina.
          c.options.forEach((n, i) => {
            if (i !== c.answers[k]) expect(outOfPlace(c.row, h, n)).toBe(true);
          });
        });
      }
    });
  }

  it('con más grado, las manos equivocadas se acercan a la buena', () => {
    const FAR = { small: [3, 3], medium: [2, 3], big: [3, 3] } as const;
    const NEAR = { small: [2, 2], medium: [2, 2], big: [2, 2] } as const;
    for (const band of ['small', 'medium', 'big'] as const) {
      for (const [grade, [min, max]] of [[1, FAR[band]], [3, NEAR[band]]] as const) {
        const seen = new Set<number>();
        for (const seed of SEEDS) {
          const { row, holes, options, answers } = handDoorChallenge(band, createRng(seed), undefined, grade);
          options.forEach((n, i) => !answers.includes(i) && seen.add(handDistance(row, holes, n)));
        }
        expect([Math.min(...seen), Math.max(...seen)], `${band}, grado ${grade}`).toEqual([min, max]);
      }
    }
  });

  it('los pequeños: siempre falta la más grande', () => {
    for (const seed of SEEDS) {
      const c = handDoorChallenge('small', createRng(seed));
      expect(c.holes).toEqual([2]);
      expect(c.answers[0]).toBe(c.options.indexOf(Math.max(...c.options)));
    }
  });

  it('los medianos: falta una de en medio, y una mano se pasa y otra se queda corta', () => {
    const seen = new Set<number>();
    for (const seed of SEEDS) {
      const { row, holes, options } = handDoorChallenge('medium', createRng(seed));
      seen.add(holes[0]!);
      const { below, above } = neighbours(row, holes[0]!);
      expect(options.filter((n) => n < below)).toHaveLength(1);
      expect(options.filter((n) => n > above)).toHaveLength(1);
    }
    expect([...seen].sort()).toEqual([1, 2]);
  });

  it('los mayores: dos huecos, de izquierda a derecha y nunca seguidos', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const [a, b] = handDoorChallenge('big', createRng(seed)).holes as [number, number];
      seen.add(`${a},${b}`);
      expect(b - a).toBeGreaterThanOrEqual(2);
    }
    expect(seen.size).toBe(6);
  });

  it('dos puertas seguidas no tienen los huecos en el mismo sitio', () => {
    for (const [band, grade] of [['medium', 1], ['medium', 3], ['big', 1], ['big', 2], ['big', 3]] as const) {
      for (const seed of SEEDS) {
        const next = handDoors(band, createRng(seed), grade);
        const holes = [next(), next(), next(), next()].map((c) => c.holes.join());
        for (let i = 1; i < holes.length; i++) expect(holes[i]).not.toBe(holes[i - 1]);
      }
    }
  });
});
