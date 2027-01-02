import { describe, expect, it } from 'vitest';
import { stoneErrors } from '../../game/challenges/pieces/stones';
import { createRng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { CARAVAN_MAX, CARAVAN_STEP, caravanChallenge, caravans } from './caravan';
import { coinGateChallenge, coinGates, fewestCoins, payRule } from './coin-gate';
import { fountainTiles, fountainTilesChallenge, POND, TILE_MAX } from './fountain-tiles';
import type { Grade } from './grade';
import { solution, sumOf } from './ladder';
import { soukScaleChallenge, soukScales } from './souk-scale';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const GRADES: readonly Grade[] = [1, 2, 3];
const CASES = BANDS.flatMap((band) => GRADES.map((grade) => [band, grade] as const));
const sum = (ns: readonly number[]): number => ns.reduce((a, b) => a + b, 0);

/** Una sola opción vale `right` y todas son distintas y positivas. Devuelve lo que se aparta la más parecida y la más lejana. */
function checkOptions(c: { options: readonly number[]; correct: number }, right: number, band: AgeBand): { near: number; far: number } {
  expect(c.options).toHaveLength(band === 'small' ? 2 : 3);
  expect(new Set(c.options).size).toBe(c.options.length);
  expect(c.options[c.correct]).toBe(right);
  expect(Math.min(...c.options)).toBeGreaterThan(0);
  const gaps = c.options.filter((n) => n !== right).map((n) => Math.abs(n - right));
  return { near: Math.min(...gaps), far: Math.max(...gaps) };
}

describe('la balanza del zoco', () => {
  it.each(CASES)('%s, grado %i: una sola pesa iguala los platos', (band, grade) => {
    const places = new Set<number>();
    for (const seed of SEEDS) {
      const c = soukScaleChallenge(band, createRng(seed), grade);
      const gap = checkOptions(c, c.full - c.have, band);
      places.add(c.correct);
      expect(c.full).toBeLessThanOrEqual(band === 'small' ? 5 : band === 'medium' ? 10 : 20);
      if (band === 'small') expect(c.have).toBe(0);
      else expect(c.have).toBeGreaterThan(0);
      if (band === 'big') expect(c.full).toBeGreaterThan(10);
      if (grade === 1) expect(gap.near).toBeGreaterThanOrEqual(2);
      if (grade === 3) expect(gap.far).toBe(1);
    }
    expect(places.size).toBe(band === 'small' ? 2 : 3);
  });
});

describe('la puerta de las monedas', () => {
  it.each(CASES)('%s, grado %i: siempre se puede pagar justo', (band, grade) => {
    for (const seed of SEEDS) {
      const c = coinGateChallenge(band, createRng(seed), grade);
      const way = solution(payRule(c));
      expect(c.paid + sumOf(c.amounts, way)).toBe(c.price);
      expect(c.price).toBeLessThanOrEqual(band === 'small' ? 3 : band === 'medium' ? 10 : 20);
      expect([...c.amounts].sort()).toEqual(band === 'small' ? [1, 2] : [1, 2, 5]);
      if (band === 'big') expect(c.holes).toBe(way.length);
      else expect([c.holes, c.paid]).toEqual([undefined, 0]);
      if (band === 'small') continue;
      const coins = fewestCoins(c.price).length;
      if (grade === 1) expect(coins).toBeLessThanOrEqual(2);
      if (grade === 3) expect(coins).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('la caravana', () => {
  it.each(CASES)('%s, grado %i: las cuentas salen y no se pasan de su edad', (band, grade) => {
    for (const seed of SEEDS) {
      const c = caravanChallenge(band, createRng(seed), grade);
      let now = c.start;
      for (const d of c.changes) {
        now += d;
        expect(Math.abs(d)).toBeGreaterThan(0);
        expect(Math.abs(d)).toBeLessThanOrEqual(CARAVAN_STEP[band]);
        expect(now >= 1 && now <= CARAVAN_MAX[band]).toBe(true);
      }
      const gap = checkOptions(c, now, band);
      expect(c.changes).toHaveLength(band === 'big' ? 2 : 1);
      expect(now).not.toBe(c.start);
      expect(Math.max(...c.options)).toBeLessThanOrEqual(CARAVAN_MAX[band]);
      if (grade === 1) expect(c.changes.every((d) => Math.abs(d) === 1)).toBe(true);
      if (grade === 3) expect(Math.max(...c.changes.map(Math.abs))).toBe(CARAVAN_STEP[band]);
      if (grade === 3) expect(gap.near).toBe(1);
    }
  });
});

describe('los azulejos de la fuente', () => {
  it.each(CASES)('%s, grado %i: solo los buenos valen lo de la fuente y siempre hay camino', (band, grade) => {
    for (const seed of SEEDS) {
      const c = fountainTilesChallenge(band, createRng(seed), grade);
      expect(c.target).toBeLessThanOrEqual(TILE_MAX[band]);
      for (const t of c.tiles) {
        expect(sum(t.parts) === c.target).toBe(t.good);
        expect(t.parts).toHaveLength(band === 'small' ? 1 : 2);
        expect(Math.min(...t.parts)).toBeGreaterThan(0);
      }
      const gaps = c.tiles.filter((t) => !t.good).map((t) => Math.abs(sum(t.parts) - c.target));
      if (grade === 1) expect(Math.min(...gaps)).toBeGreaterThanOrEqual(2);
      if (grade === 3) expect(Math.max(...gaps)).toBe(1);
      expect(stoneErrors(c.tiles, POND)).toEqual([]);
    }
  });
});

it('en un nivel, dos retos seguidos no tienen la misma respuesta', () => {
  const right = (x: { options: number[]; correct: number }): number => x.options[x.correct]!;
  for (const seed of SEEDS) {
    for (const band of BANDS) {
      const rng = createRng(seed);
      const [a, b, c, d] = [soukScales(band, rng), coinGates(band, rng), caravans(band, rng), fountainTiles(band, rng)];
      for (const grade of GRADES) {
        for (const [x, y] of [[right(a(grade)), right(a(grade))], [b(grade).price, b(grade).price], [right(c(grade)), right(c(grade))], [d(grade).target, d(grade).target]]) expect(x).not.toBe(y);
      }
    }
  }
});
