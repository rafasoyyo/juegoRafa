import { describe, expect, it } from 'vitest';
import { stoneErrors } from '../../game/challenges/pieces/stones';
import { MOON_JUMP } from '../../game/mechanics/mundo-11/gravity';
import { createRng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { arrowRobotChallenge, arrowRobots, differences, OPPOSITE, programWith, runProgram } from './arrow-robot';
import { ASTEROID_LAKE, asteroidFields, asteroidsChallenge, rowsOf } from './asteroids';
import type { Grade } from './grade';
import { shipLights, shipLightsChallenge } from './ship-lights';
import { isIt, meets, shuttleChallenge, shuttles } from './shuttle';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const GRADES: readonly Grade[] = [1, 2, 3];
const CASES = BANDS.flatMap((band) => GRADES.map((grade) => [band, grade] as const));

/** Solo vale la buena, todas se ven distintas y la buena cambia de bloque. */
function check<T>(count: number, options: readonly T[], correct: number, good: (o: T) => boolean, places: Set<number>): void {
  expect(options).toHaveLength(count);
  expect(new Set(options.map((o) => JSON.stringify(o))).size).toBe(options.length);
  expect(options.map(good)).toEqual(options.map((_, i) => i === correct));
  places.add(correct);
}

describe('el robot de las flechas', () => {
  it.each(CASES)('%s, grado %i: un solo programa llega a la batería', (band, grade) => {
    const places = new Set<number>();
    const count = band === 'small' ? 2 : 3;
    for (const seed of SEEDS) {
      const c = arrowRobotChallenge(band, createRng(seed), grade);
      check(count, c.options, c.correct, (o) => runProgram(c.board, programWith(c, o)).end === 'goal', places);
      expect(c.board.craters.length > 0).toBe(band === 'big');
      expect(c.strip).toHaveLength(band === 'small' ? 1 : band === 'big' ? 0 : c.strip.length);
      const right = c.options[c.correct]!;
      const wrong = c.options.filter((_, i) => i !== c.correct);
      if (band === 'big') {
        // Siempre hay una tira que llegaría si no hubiera un cráter en medio.
        expect(wrong.some((o) => runProgram({ ...c.board, craters: [] }, o).end === 'goal')).toBe(true);
        for (const o of c.options) expect(o).toHaveLength(right.length);
        if (grade === 3) expect(wrong.some((o) => differences(o, right) === 1)).toBe(true);
      } else if (grade === 1) expect(wrong.map((o) => o[0])).toContain(OPPOSITE[right[0]!]);
    }
    expect(places.size).toBe(count);
  });
});

describe('las luces de la nave', () => {
  it.each(CASES)('%s, grado %i: los golpes repiten el panel, o lo dicen al revés', (band, grade) => {
    let reversed = 0;
    for (const seed of SEEDS) {
      const c = shipLightsChallenge(band, createRng(seed), grade);
      expect(c.options).toHaveLength(band === 'small' ? 2 : 3);
      expect(new Set(c.options).size).toBe(c.options.length);
      const asked = c.sequence.map((i) => c.options[i]);
      expect(asked).toEqual(c.reversed ? [...c.shown].reverse() : c.shown);
      if (c.reversed) {
        reversed++;
        expect(c.shown).toHaveLength(3);
        expect(asked).not.toEqual(c.shown);
      } else expect(c.shown).toHaveLength({ small: 2, medium: 3, big: 4 }[band]);
      c.shown.forEach((l, i) => i > 0 && expect(l).not.toBe(c.shown[i - 1]));
    }
    expect(reversed > 0).toBe(band === 'big' && grade > 1);
  });
});

describe('la lanzadera', () => {
  it.each(CASES)('%s, grado %i: un solo alienígena cumple las pistas', (band, grade) => {
    const places = new Set<number>();
    for (const seed of SEEDS) {
      const c = shuttleChallenge(band, createRng(seed), grade);
      expect(c.clues).toHaveLength(band === 'small' ? 1 : 2);
      expect(c.clues.some((k) => k.not)).toBe(band === 'big');
      expect(new Set(c.clues.map((k) => k.trait)).size).toBe(c.clues.length);
      check(3, c.options, c.correct, (a) => isIt(a, c.clues), places);
      // Desde el grado 2, los otros fallan en una sola: ninguna pista sobra.
      if (grade > 1) for (const k of c.clues) expect(c.options.filter((a) => !meets(a, k)).length).toBeGreaterThan(0);
    }
    expect(places.size).toBe(3);
  });
});

describe('saltos entre asteroides', () => {
  it.each(CASES)('%s, grado %i: el camino sigue las flechas y siempre se puede cruzar en la luna', (band, grade) => {
    for (const seed of SEEDS) {
      const c = asteroidsChallenge(band, createRng(seed), grade);
      expect(c.stones).toHaveLength(c.arrows.length * 2);
      const rows = rowsOf(c.arrows);
      for (const s of c.stones) expect(s.good).toBe(s.high === rows[s.col]);
      if (band === 'small') expect(rows.every(Boolean)).toBe(true);
      if (band !== 'big') expect(c.arrows.every((a) => a === 'up' || a === 'down')).toBe(true);
      else expect(['up', 'down']).toContain(c.arrows[0]);
      expect(stoneErrors(c.stones, ASTEROID_LAKE, MOON_JUMP)).toEqual([]);
    }
  });
});

it('en un nivel, dos retos seguidos no piden lo mismo', () => {
  for (const band of BANDS) {
    for (const seed of SEEDS) {
      const rng = createRng(seed);
      for (const next of [arrowRobots(band, rng), shipLights(band, rng), shuttles(band, rng), ...(band === 'small' ? [] : [asteroidFields(band, rng)])]) {
        for (const grade of GRADES) expect(JSON.stringify(next(grade))).not.toBe(JSON.stringify(next(grade)));
      }
    }
  }
});
