import { describe, expect, it } from 'vitest';
import { stoneErrors } from '../../game/challenges/pieces/stones';
import { createRng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { BELT_LAKE, factoryBeltChallenge, factoryBelts, TOYS } from './factory-belt';
import { gearRows, gearsChallenge, MAX_TEETH, MIN_TEETH, spinOf } from './gears';
import type { Grade } from './grade';
import { closes, lightBridgeChallenge, lightBridges, PATH_CELLS } from './light-bridge';
import { apart, clockAt, halves, sameTime, skyOf, steamTrainChallenge, steamTrains } from './steam-train';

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

describe('los engranajes', () => {
  it.each(CASES)('%s, grado %i: una sola rueda, o una sola flecha', (band, grade) => {
    const places = new Set<number>();
    const count = band === 'medium' ? 3 : 2;
    for (const seed of SEEDS) {
      const c = gearsChallenge(band, createRng(seed), grade);
      expect(c.ask).toBe(band === 'big' ? 'giro' : 'hueco');
      if (c.ask === 'giro') {
        // Giran por turnos: con ruedas pares, al revés que la primera.
        check(count, c.options, c.correct, (o) => o === (c.row.length % 2 ? c.first : -c.first), places);
        expect(c.row.length).toBeGreaterThanOrEqual(grade === 3 ? 3 : 2);
        expect(c.row.length).toBeLessThanOrEqual(grade + 1);
        continue;
      }
      check(count, c.options, c.correct, (o) => o === c.hole, places);
      for (const o of c.options) expect(o >= MIN_TEETH && o <= MAX_TEETH).toBe(true);
      const gaps = c.options.filter((o) => o !== c.hole).map((o) => Math.abs(o - c.hole));
      if (grade === 1) expect(Math.min(...gaps)).toBeGreaterThanOrEqual(6);
      if (grade === 3) expect(Math.min(...gaps)).toBeLessThanOrEqual(5);
      // Nunca tan parecidas que no se distingan.
      expect(Math.min(...gaps)).toBeGreaterThanOrEqual(3);
    }
    expect(places.size).toBe(count);
  });

  it('cada rueda gira al revés que su vecina', () => expect([0, 1, 2, 3].map((i) => spinOf(1, i))).toEqual([1, -1, 1, -1]));
});

describe('el puente de la luz', () => {
  it.each(CASES)('%s, grado %i: un solo trozo cierra el camino', (band, grade) => {
    const places = new Set<number>();
    const count = band === 'small' ? 2 : 3;
    for (const seed of SEEDS) {
      const c = lightBridgeChallenge(band, createRng(seed), grade);
      check(count, c.options, c.correct, (w) => closes(c.need, w), places);
      if (band === 'small') expect(c.need).toEqual(['l', 'r']);
      expect(c.cut !== undefined).toBe(band === 'big');
      if (c.cut) {
        // El hueco está en el cruce: seguir por el camino cortado no enciende nada.
        expect(c.cut.side).not.toBe(c.need[1]);
        expect(c.options).toContainEqual({ a: 'l', b: c.cut.side });
        expect(c.cut.at).toBeLessThanOrEqual(PATH_CELLS);
      }
      const wrong = c.options.filter((_, i) => i !== c.correct);
      if (grade === 1 && band !== 'big') for (const w of wrong) expect(['roto', 'corto']).toContain(w.flaw);
      // Solo fallan por un extremo.
      if (grade === 3) for (const w of wrong) expect(w.a === 'l' && w.flaw !== 'roto' && w.flaw !== 'corto').toBe(true);
    }
    expect(places.size).toBe(count);
  });
});

describe('el tren de vapor', () => {
  it('las horas dan la vuelta a la esfera', () => {
    for (let k = 0; k < 24; k++) expect(halves(clockAt(k))).toBe(k);
    expect(clockAt(-1)).toEqual({ h: 11, m: 30 });
    expect(apart({ h: 12, m: 0 }, { h: 11, m: 0 })).toBe(2);
  });

  it.each(CASES)('%s, grado %i: un solo reloj dice lo del cartel', (band, grade) => {
    const places = new Set<number>();
    const count = band === 'small' ? 2 : 3;
    let half = 0;
    for (const seed of SEEDS) {
      const c = steamTrainChallenge(band, createRng(seed), grade);
      expect(c.ask).toBe(band === 'small' ? 'cielo' : 'hora');
      if (c.ask === 'cielo') {
        check(count, c.options, c.correct, (o) => o === skyOf(c.sign), places);
        continue;
      }
      check(count, c.options, c.correct, (o) => sameTime(o, c.sign), places);
      if (c.sign.m === 30) half++;
      if (band === 'medium') expect(c.options.every((o) => o.m === 0)).toBe(true);
      const gaps = c.options.filter((_, i) => i !== c.correct).map((o) => apart(o, c.sign));
      if (grade === 1) expect(Math.min(...gaps)).toBeGreaterThanOrEqual(6);
      if (grade === 3) expect(Math.max(...gaps)).toBeLessThanOrEqual(4);
    }
    expect(half > 0).toBe(band === 'big');
    expect(places.size).toBe(count);
  });
});

describe('la cinta de la fábrica', () => {
  it.each(CASES)('%s, grado %i: las buenas son los pasos en orden y siempre hay camino', (band, grade) => {
    for (const seed of SEEDS) {
      const c = factoryBeltChallenge(band, createRng(seed), grade);
      expect(c.steps).toEqual(TOYS[c.toy].slice(0, { small: 1, medium: 3, big: 4 }[band]));
      const good = c.plates.filter((p) => p.good);
      if (band === 'small') expect(good.every((p) => p.piece === c.steps[0])).toBe(true);
      else expect(good.map((p) => p.piece)).toEqual(c.steps);
      const bad = c.plates.filter((p) => !p.good);
      expect(bad).toHaveLength(2);
      expect(bad.filter((p) => (TOYS[c.toy] as readonly string[]).includes(p.piece))).toHaveLength(grade - 1);
      // Una mala nunca lleva la pieza que toca al llegar a ella ni la que tocará justo después.
      let step = 0;
      for (const p of c.plates) {
        if (p.good) step++;
        else if (band === 'small') expect(p.piece).not.toBe(c.steps[0]);
        else expect([c.steps[step], c.steps[step + 1]]).not.toContain(p.piece);
      }
      expect(stoneErrors(c.plates, BELT_LAKE)).toEqual([]);
    }
  });
});

it('en un nivel, dos retos seguidos no piden lo mismo', () => {
  for (const band of BANDS) {
    for (const seed of SEEDS) {
      const rng = createRng(seed);
      const [a, b, c, d] = [gearRows(band, rng), lightBridges(band, rng), steamTrains(band, rng), factoryBelts(band, rng)];
      for (const next of [a, b, c, d]) {
        for (const grade of GRADES) expect(JSON.stringify(next(grade))).not.toBe(JSON.stringify(next(grade)));
      }
    }
  }
});
