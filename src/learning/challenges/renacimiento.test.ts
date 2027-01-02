import { describe, expect, it } from 'vitest';
import { stoneErrors } from '../../game/challenges/pieces/stones';
import { createRng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { ALIKE, canvasesChallenge, canvasPatios, PATIO } from './canvases';
import { fitsPlan, flyingMachineChallenge, flyingMachines, machineDistance } from './flying-machine';
import type { Grade } from './grade';
import { halfDistance, mirrorBridgeChallenge, mirrorBridges, reflected } from './mirror-bridge';
import { mix, paintDistance, paintOf, paintStudioChallenge, paintStudios } from './paint-studio';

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

describe('el taller de pintura', () => {
  it('las mezclas son las de la pintura, en cualquier orden', () => {
    expect([mix('y', 'b'), mix('b', 'y'), mix('r', 'y'), mix('r', 'b')]).toEqual(['g', 'g', 'o', 'm']);
    expect([mix('b', 'w'), mix('r', 'n'), mix('y', 'y')]).toEqual(['b2', 'r0', 'y']);
    expect(mix('g', 'o')).toBeUndefined();
  });

  it.each(CASES)('%s, grado %i: un solo bote da el color del cuadro', (band, grade) => {
    const places = new Set<number>();
    for (const seed of SEEDS) {
      const c = paintStudioChallenge(band, createRng(seed), grade);
      check(band, c.options, c.correct, (p) => paintOf(c, p) === c.target, places);
      // Cualquier bote da un color que se puede pintar, también los malos, y todos distintos.
      const paints = c.options.map((p) => paintOf(c, p));
      expect(new Set(paints).size).toBe(paints.length);
      expect(paints).not.toContain(undefined);
      expect(c.base === undefined).toBe(band === 'small');
      if (band === 'medium') expect(['g', 'o', 'm']).toContain(c.target);
      if (band === 'small') {
        const gap = paintDistance(c.options[1 - c.correct]!, c.target);
        if (grade === 1) expect(gap).toBeGreaterThanOrEqual(2);
        if (grade === 3) expect(gap).toBe(1);
      }
    }
    expect(places.size).toBe(BLOCKS[band]);
  });

  it('a los mayores les toca aclarar, oscurecer y cambiar de color', () => {
    const pots = new Set(SEEDS.map((s) => paintStudioChallenge('big', createRng(s))).map((c) => c.options[c.correct]));
    expect([...pots].sort()).toEqual(['b', 'n', 'r', 'w', 'y']);
  });
});

describe('el puente del espejo', () => {
  it.each(CASES)('%s, grado %i: una sola mitad es el reflejo', (band, grade) => {
    const places = new Set<number>();
    for (const seed of SEEDS) {
      const c = mirrorBridgeChallenge(band, createRng(seed), grade);
      const right = reflected(c);
      check(band, c.options, c.correct, (h) => halfDistance(h, right) === 0, places);
      expect(c.mirror).toBe(band === 'big' ? 'agua' : 'lado');
      expect(c.sample.slots.filter(Boolean)).toHaveLength(band === 'small' ? 1 : 3);
      const bad = c.options.filter((_, i) => i !== c.correct);
      if (grade === 1) for (const h of bad) expect(h.shape !== right.shape || h.flipY !== right.flipY).toBe(true);
      // Al final, las malas son la misma mitad con los mismos adornos.
      if (grade === 3) for (const h of bad) {
        expect(h.shape).toBe(right.shape);
        expect([...h.slots].sort()).toEqual([...right.slots].sort());
      }
    }
    expect(places.size).toBe(BLOCKS[band]);
  });
});

describe('la máquina voladora', () => {
  it.each(CASES)('%s, grado %i: una sola máquina es la del plano', (band, grade) => {
    const places = new Set<number>();
    for (const seed of SEEDS) {
      const c = flyingMachineChallenge(band, createRng(seed), grade);
      check(band, c.options, c.correct, (m) => fitsPlan(c, m), places);
      expect(c.plan).toBe({ small: 'silueta', medium: 'lado', big: 'arriba' }[band]);
      const gaps = c.options.filter((_, i) => i !== c.correct).map((m) => machineDistance(m, c.model));
      if (grade === 1) expect(Math.min(...gaps)).toBeGreaterThanOrEqual(2);
      if (grade === 3) expect(Math.max(...gaps)).toBe(1);
    }
    expect(places.size).toBe(BLOCKS[band]);
  });
});

describe('los lienzos', () => {
  it.each(CASES)('%s, grado %i: se pisan solo los del modelo y siempre hay camino', (band, grade) => {
    for (const seed of SEEDS) {
      const { model, canvases } = canvasesChallenge(band, createRng(seed), grade);
      for (const c of canvases) expect(c.object === model).toBe(c.good);
      const bad = canvases.filter((c) => !c.good);
      const good = canvases.filter((c) => c.good);
      if (grade === 1) expect(bad.some((c) => c.object === ALIKE[model])).toBe(false);
      if (grade === 3) expect(bad.every((c) => c.object === ALIKE[model])).toBe(true);
      expect(new Set(good.map((c) => c.view)).size).toBe(band === 'big' ? 3 : 1);
      expect(new Set(good.map((c) => c.size)).size).toBe(band === 'medium' ? 3 : 1);
      // De lado, las dos jarras se ven igual: la mala no sale así.
      expect(bad.some((c) => c.view === 's' && c.object.startsWith('jarra'))).toBe(false);
      expect(stoneErrors(canvases, PATIO)).toEqual([]);
    }
  });
});

it('en un nivel, dos retos seguidos no piden lo mismo', () => {
  for (const band of BANDS) {
    for (const seed of SEEDS) {
      const rng = createRng(seed);
      const a = paintStudios(band, rng);
      const b = mirrorBridges(band, rng);
      const c = flyingMachines(band, rng);
      const d = canvasPatios(band, rng);
      expect(a(2).target).not.toBe(a(2).target);
      expect(b(2).sample).not.toEqual(b(2).sample);
      expect(c(2).model).not.toEqual(c(2).model);
      expect(d(2).model).not.toBe(d(2).model);
    }
  }
});
