import { describe, expect, it } from 'vitest';
import { stoneErrors } from '../../game/challenges/pieces/stones';
import { createRng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { drawbridgeChallenge, drawbridges, linksFor, MAX_DRAWN, MAX_LINKS } from './drawbridge';
import { feastCakeChallenge, feastCakes, serves } from './feast-cake';
import { areaOf, fairParts, isFair, partsOf, SQUARE_CUTS, sum, WHOLE } from './fractions';
import { BOARD_LAKE, giantBoardChallenge, giantBoards } from './giant-board';
import type { Grade } from './grade';
import { splitShieldChallenge, splitShields } from './split-shield';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const GRADES: readonly Grade[] = [1, 2, 3];
const BLOCKS = { small: 2, medium: 3, big: 3 } as const;
const CASES = BANDS.flatMap((band) => GRADES.map((grade) => [band, grade] as const));

/** Solo vale la buena, todas se ven distintas y la buena cambia de bloque. */
function check<T>(band: AgeBand, options: readonly T[], correct: number, good: (o: T) => boolean, places: Set<number>): void {
  expect(options).toHaveLength(BLOCKS[band]);
  expect(new Set(options.map((o) => JSON.stringify(o))).size).toBe(options.length);
  expect(options.map(good)).toEqual(options.map((_, i) => i === correct));
  places.add(correct);
}

it('las partes de cada cuadrado lo llenan entero', () => {
  for (const cut of SQUARE_CUTS) expect(partsOf(cut).reduce((a, p) => a + areaOf(p), 0)).toBeCloseTo(1);
  expect(fairParts('cuarto-diagonal')).toBe(4);
  expect(fairParts('dos-casi')).toBe(0);
  expect(fairParts('entero')).toBe(1);
});

describe('el escudo partido', () => {
  it.each(CASES)('%s, grado %i: un solo bloque llena el hueco', (band, grade) => {
    const places = new Set<number>();
    for (const seed of SEEDS) {
      const c = splitShieldChallenge(band, createRng(seed), grade);
      check(band, c.options, c.correct, (o) => sum(o) === c.hole, places);
      if (band !== 'big') expect(c.options.every((o) => o.length === 1)).toBe(true);
      expect(band === 'small' ? [6] : band === 'medium' ? [3, 6] : [6, 9]).toContain(c.hole);
      const gaps = c.options.filter((_, i) => i !== c.correct).map((o) => Math.abs(sum(o) - c.hole));
      if (grade === 1) expect(Math.min(...gaps)).toBeGreaterThanOrEqual(3);
      if (grade === 3) expect(Math.max(...gaps)).toBeLessThanOrEqual(2);
    }
    expect(places.size).toBe(BLOCKS[band]);
  });
});

describe('el puente levadizo', () => {
  it.each(CASES)('%s, grado %i: una sola cadena llega', (band, grade) => {
    const places = new Set<number>();
    for (const seed of SEEDS) {
      const c = drawbridgeChallenge(band, createRng(seed), grade);
      const right = linksFor(c);
      check(band, c.options, c.correct, (n) => n === right, places);
      expect(Number.isInteger(c.sample)).toBe(true);
      expect(Math.min(...c.options)).toBeGreaterThan(0);
      expect(Math.max(...c.options, c.sample)).toBeLessThanOrEqual(band === 'big' ? MAX_LINKS : band === 'medium' ? 8 : MAX_DRAWN);
      if (!c.digits) expect(Math.max(...c.options)).toBeLessThanOrEqual(MAX_DRAWN);
      expect(c.ratio === 'igual').toBe(band === 'small');
      const gaps = c.options.filter((_, i) => i !== c.correct).map((n) => Math.abs(n - right));
      if (grade === 1) expect(Math.min(...gaps)).toBeGreaterThanOrEqual(2);
      if (grade === 3) expect(Math.max(...gaps)).toBeLessThanOrEqual(2);
    }
    expect(places.size).toBe(BLOCKS[band]);
  });
});

describe('la tarta del banquete', () => {
  it.each(CASES)('%s, grado %i: un solo corte vale', (band, grade) => {
    const places = new Set<number>();
    for (const seed of SEEDS) {
      const c = feastCakeChallenge(band, createRng(seed), grade);
      check(band, c.options, c.correct, (o) => serves(c, o), places);
      if (c.ask === 'repartir') expect(c.options.every((o) => sum(o) === WHOLE)).toBe(true);
      expect(c.ask === 'repartir').toBe(band !== 'big');
      if (band === 'small') expect(c.guests).toBe(2);
      if (band === 'medium') expect([3, 4]).toContain(c.guests);
      if (band !== 'big' && grade === 3) expect(c.options.filter((o) => !isFair(o) && o.length === c.guests).length).toBe(BLOCKS[band] - 1);
    }
    expect(places.size).toBe(BLOCKS[band]);
  });
});

describe('el tablero gigante', () => {
  it.each(CASES)('%s, grado %i: se pisan solo las partidas como el estandarte y siempre hay camino', (band, grade) => {
    for (const seed of SEEDS) {
      const c = giantBoardChallenge(band, createRng(seed), grade);
      expect(fairParts(c.banner)).toBe(c.parts);
      for (const t of c.tiles) expect(fairParts(t.cut) === c.parts).toBe(t.good);
      const good = new Set(c.tiles.filter((t) => t.good).map((t) => t.cut));
      if (grade === 1) expect([...good]).toEqual([c.banner]);
      if (grade === 3) expect(good.size).toBeGreaterThan(1);
      if (band === 'small') expect(c.tiles.filter((t) => !t.good).every((t) => t.cut === 'entero')).toBe(true);
      expect(stoneErrors(c.tiles, BOARD_LAKE)).toEqual([]);
    }
  });
});

it('en un nivel, dos retos seguidos no piden lo mismo a los mayores', () => {
  for (const seed of SEEDS) {
    const rng = createRng(seed);
    const a = splitShields('big', rng);
    const b = drawbridges('big', rng);
    const c = feastCakes('big', rng);
    const d = giantBoards('big', rng);
    expect(a(2).hole).not.toBe(a(2).hole);
    expect(linksFor(b(2))).not.toBe(linksFor(b(2)));
    const [x, y] = [c(2), c(2)];
    expect([x.ask, x.sample, x.options[x.correct]]).not.toEqual([y.ask, y.sample, y.options[y.correct]]);
    expect(d(2).parts).not.toBe(d(2).parts);
  }
});
