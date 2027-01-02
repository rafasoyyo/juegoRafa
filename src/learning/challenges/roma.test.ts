import { describe, expect, it } from 'vitest';
import { stoneErrors } from '../../game/challenges/pieces/stones';
import { createRng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { archStones, archStonesChallenge } from './arch-stones';
import type { Grade } from './grade';
import { legionRows, legionRowsChallenge } from './legion-rows';
import { MAX_LOOSE, MAX_ORDER, marketCartChallenge, marketCarts } from './market-cart';
import { markValue, MAX_SIGNS, ROAD_LAKE, roadSlabs, roadSlabsChallenge, spellings } from './road-slabs';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const GRADES: readonly Grade[] = [1, 2, 3];
const BLOCKS = { small: 2, medium: 3, big: 3 } as const;
const CASES = BANDS.flatMap((band) => GRADES.map((grade) => [band, grade] as const));

/** Una sola opción vale `right`, todas son distintas y positivas, y la buena no está siempre en el mismo bloque. */
function checkOptions(options: readonly number[], correct: number, right: number, band: AgeBand): void {
  expect(options).toHaveLength(BLOCKS[band]);
  expect(new Set(options).size).toBe(options.length);
  expect(options[correct]).toBe(right);
  expect(Math.min(...options)).toBeGreaterThan(0);
}
const gaps = (options: readonly number[], right: number): number[] => options.filter((n) => n !== right).map((n) => Math.abs(n - right));

describe('la legión en filas', () => {
  it.each(CASES)('%s, grado %i: una sola solución', (band, grade) => {
    const places = new Set<number>();
    for (const seed of SEEDS) {
      const c = legionRowsChallenge(band, createRng(seed), grade);
      const total = c.rows.reduce((a, b) => a + b, 0);
      const right = c.ask === 'total' ? total : c.size * c.rows.length - total;
      checkOptions(c.options, c.correct, right, band);
      places.add(c.correct);
      expect(c.ask).toBe(band === 'big' ? 'total' : 'grupo');
      expect(c.rows.slice(0, -1).every((n) => n === c.size)).toBe(true);
      if (band === 'small') expect(c.size).toBe(2);
      else expect(c.size >= (band === 'medium' ? 3 : 2) && c.size <= 5).toBe(true);
      if (band === 'big') expect(c.rows.length >= 2 && c.rows.length <= 4 && total === c.size * c.rows.length).toBe(true);
      if (grade === 1 && band !== 'big') expect(right).toBe(1);
      if (grade === 1) expect(Math.min(...gaps(c.options, right))).toBeGreaterThanOrEqual(2);
      if (grade === 3) expect(Math.min(...gaps(c.options, right))).toBe(1);
    }
    expect(places.size).toBe(BLOCKS[band]);
  });
});

describe('los arcos del acueducto', () => {
  it.each(CASES)('%s, grado %i: una sola solución, en los grupos de su edad', (band, grade) => {
    const sizes = new Set<number>();
    for (const seed of SEEDS) {
      const c = archStonesChallenge(band, createRng(seed), grade);
      const right = c.size * c.groups;
      checkOptions(c.options, c.correct, right, band);
      sizes.add(c.size);
      expect(right).toBeLessThanOrEqual(band === 'small' ? 5 : band === 'medium' ? 10 : c.size === 5 ? 30 : 50);
      expect(c.digits).toBe(band === 'big');
      expect(c.options.every((n) => n % c.size === 0)).toBe(true);
      const away = gaps(c.options, right).map((g) => g / c.size);
      if (grade === 1) expect(Math.min(...away)).toBeGreaterThanOrEqual(2);
      if (grade === 3) expect(away.every((g) => g === 1)).toBe(true);
    }
    expect([...sizes].sort((a, b) => a - b)).toEqual(band === 'small' ? [1] : band === 'medium' ? [2] : [5, 10]);
  });
});

describe('el carro del mercado', () => {
  it.each(CASES)('%s, grado %i: una sola solución', (band, grade) => {
    for (const seed of SEEDS) {
      const c = marketCartChallenge(band, createRng(seed), grade);
      const amounts = c.options.map((l) => l.tens * 10 + l.ones);
      const right = c.order ?? c.boxes.reduce((n, b) => n + c.size - b, 0);
      checkOptions(amounts, c.correct, right, band);
      expect(c.options.every((l) => l.ones >= 0 && l.ones <= MAX_LOOSE && l.tens >= 0 && l.tens <= 5)).toBe(true);
      if (band === 'big') {
        expect(c.order).toBeLessThanOrEqual(MAX_ORDER);
        continue;
      }
      expect(c.order).toBeUndefined();
      expect(c.boxes).toHaveLength(2);
      expect(c.boxes[0]).toBe(c.size);
      if (band === 'medium') expect(c.size).toBe(5);
      else expect(c.size).toBeLessThanOrEqual(3);
      if (grade === 1) expect(right).toBe(1);
      if (grade === 3) expect(right).toBeGreaterThan(1);
      if (grade === 3) expect(Math.min(...gaps(amounts, right))).toBe(1);
    }
  });
});

describe('las losas de la calzada', () => {
  it.each(CASES)('%s, grado %i: solo las buenas valen lo del miliario y siempre hay camino', (band, grade) => {
    for (const seed of SEEDS) {
      const c = roadSlabsChallenge(band, createRng(seed), grade);
      const value = markValue(c.target);
      if (band === 'small') expect([2, 3]).toContain(value);
      else expect(value).toBeLessThanOrEqual(band === 'medium' ? 6 : 20);
      for (const s of c.slabs) {
        expect(markValue(s.mark) === value).toBe(s.good);
        if ('signs' in s.mark) expect(s.mark.signs.length).toBeLessThanOrEqual(MAX_SIGNS);
      }
      const good = c.slabs.filter((s) => s.good).map((s) => JSON.stringify(s.mark));
      if (grade === 1) expect(good.every((m) => m === JSON.stringify(c.target))).toBe(true);
      if (grade === 3) expect(good).not.toContain(JSON.stringify(c.target));
      expect(stoneErrors(c.slabs, ROAD_LAKE)).toEqual([]);
    }
  });

  it('escribe una cantidad de varias formas', () => {
    expect(spellings(11).map((s) => s.join(''))).toEqual(['XI', 'VVI']);
  });
});

it('en un nivel, dos retos seguidos de los mayores no tienen la misma respuesta', () => {
  for (const seed of SEEDS) {
    const rng = createRng(seed);
    const a = legionRows('big', rng);
    const b = archStones('big', rng);
    const c = marketCarts('big', rng);
    const d = roadSlabs('big', rng);
    const right = <T>(x: { options: T[]; correct: number }): T => x.options[x.correct]!;
    for (const [x, y] of [[right(a(2)), right(a(2))], [b(2).groups, b(2).groups], [c(2).order, c(2).order], [markValue(d(2).target), markValue(d(2).target)]]) expect(x).not.toBe(y);
  }
});
