import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { judge, solution } from '../../../learning/challenges/ladder';
import { createRng } from '../../../learning/quiz/rng';
import type { AgeBand } from '../../../learning/quiz/types';
import { CHALLENGE_SHAPES } from '../../levels/challenge-shapes';
import { NORMAL_JUMP } from '../../levels/jump';
import { validateLevel } from '../../levels/validate';
import { EXAMPLE_KINDS, EXAMPLE_SHAPES, exampleLevel, orderPlan, ROW, rowPlan, samePlan, sumPlan, TWO_ROWS, twoRowsPlan } from './example/data';
import { blockXs, gapWidth, huecoShape, paredShape, piedrasShape, sampleX, transporteShape, WALL_HEIGHT } from './geometry';
import { standsOn, stoneErrors, waterBetween, type Stone } from './stones';

const BANDS: AgeBand[] = ['small', 'medium', 'big'];
/** La gravedad baja que tendrá el mundo 11. */
const FLOATY = { ...NORMAL_JUMP, gravity: NORMAL_JUMP.gravity * 0.7 };

describe('medidas de las piezas', () => {
  it('los bloques y la muestra van antes de lo que corta el paso, con sitio para dos o tres', () => {
    expect(blockXs(3)).toEqual([-4.5, -3, -1.5]);
    expect(blockXs(2)).toEqual([-3, -1.5]);
    expect(sampleX(3)).toBe(-6);
  });

  it('ninguna se salta con el salto normal, tampoco desde un bloque', () => {
    for (const kind of EXAMPLE_KINDS) expect(EXAMPLE_SHAPES[kind].holds!(NORMAL_JUMP), kind).toBe(true);
  });

  it('una pieza demasiado pequeña para el salto del nivel no corta el paso', () => {
    expect(huecoShape({ calmSeconds: 1, minWidth: 3 }).holds!(NORMAL_JUMP)).toBe(false);
    expect(huecoShape({ calmSeconds: 1 }).holds!(FLOATY)).toBe(false);
    expect(huecoShape({ calmSeconds: 1, minWidth: 7, maxWidth: 7 }).holds!(FLOATY)).toBe(true);
    expect(paredShape({ calmSeconds: 1 }).holds!(FLOATY)).toBe(false);
    expect(paredShape({ calmSeconds: 1, height: WALL_HEIGHT + 100 }).holds!(FLOATY)).toBe(true);
    expect(transporteShape({ calmSeconds: 1, lake: 7 }).holds!(NORMAL_JUMP)).toBe(false);
    expect(piedrasShape({ calmSeconds: 1, lake: 3 }).holds!(NORMAL_JUMP)).toBe(false);
  });

  it('el ancho de un hueco no se sale de lo que declara, y su zona cuenta el mayor', () => {
    const size = { calmSeconds: 1, maxWidth: 6 };
    expect([undefined, 1, 5, 9].map((w) => gapWidth(size, w))).toEqual([4.5, 4.5, 5, 6]);
    expect(huecoShape(size).zone(20)).toEqual({ from: 12.5, to: 27 });
  });
});

describe('nivel con los retos de ejemplo', () => {
  const shapes = CHALLENGE_SHAPES as Record<string, unknown>;
  beforeAll(() => void Object.assign(shapes, EXAMPLE_SHAPES));
  afterAll(() => EXAMPLE_KINDS.forEach((k) => delete shapes[k]));

  it('es válido, y deja de serlo si el salto cambia y las piezas no', () => {
    const level = exampleLevel('nivel-2');
    expect(validateLevel(level)).toEqual([]);
    const shape = { parse: () => 0, everywhere: true, zones: () => [], jumpAt: () => FLOATY };
    const errors = validateLevel({ ...level, features: [{ kind: 'flota' as never, shape, data: 0 }] });
    expect(errors.join()).toContain('nivel-2: challenges[0] se puede saltar');
  });

  it('los planes se aciertan con la solución de Lalo', () => {
    for (const plan of [samePlan, orderPlan, sumPlan]) {
      for (const band of BANDS) {
        for (let seed = 1; seed <= 100; seed++) {
          const { rule } = plan(band, createRng(seed));
          const hits = solution(rule);
          expect(judge(rule, hits.slice(0, -1), hits[hits.length - 1]!)).toBe('right');
        }
      }
    }
  });
});

describe('piedras', () => {
  it('siempre hay camino, a una y a dos alturas', () => {
    for (let seed = 1; seed <= 500; seed++) {
      expect(stoneErrors(rowPlan('small', createRng(seed)).stones, ROW.lake)).toEqual([]);
      expect(stoneErrors(twoRowsPlan('small', createRng(seed)).stones, TWO_ROWS.lake)).toEqual([]);
    }
  });

  it('dice qué falla cuando no se puede cruzar', () => {
    const at = (x: number, good = true, extra: Partial<Stone> = {}): Stone => ({ x, width: 1.25, good, ...extra });
    expect(stoneErrors([at(1.25), at(3), at(4.75, false), at(6.5, false), at(8.25)], 9.5)).toEqual(['no hay camino de piedras buenas']);
    expect(stoneErrors([at(1.25), at(2)], 3)).toContain('la piedra 0 pisa a otra');
    expect(stoneErrors([at(1, true, { high: true }), at(3, true, { high: true })], 4)).toEqual(['la piedra 0 está a menos de 1.25 de otra de arriba']);
    expect(stoneErrors([at(0.5)], 2)).toContain('la piedra 0 se sale del agua');
    expect(stoneErrors([at(1, true, { width: 1 })], 2)).toContain('la piedra 0 mide 1 (mínimo 1.25)');
    expect(stoneErrors([at(1.25, true, { order: 1 }), at(3, true, { order: 0 })], 4.25)).toEqual([]);
    expect(stoneErrors([at(1.25, true, { order: 0 }), at(3, true, { order: 2 })], 4.25)).toContain('el orden de las piedras buenas no va de 0 en adelante');
  });

  it('en orden, una buena no aguanta antes de que le toque; volver atrás sí vale', () => {
    const s = (order: number): Stone => ({ x: 0, width: 1.5, good: true, order });
    expect([0, 1, 2, 3].map((o) => standsOn(s(o), 1))).toEqual([true, true, true, false]);
    expect(standsOn({ x: 0, width: 1.5, good: false }, 5)).toBe(false);
  });

  it('el agua queda entre las piedras de abajo', () => {
    const low = { x: 2, width: 2 };
    expect(waterBetween([low, { x: 4, width: 2, high: true }], 5)).toEqual([{ x: 0, width: 1 }, { x: 3, width: 2 }]);
    expect(waterBetween([], 5)).toEqual([{ x: 0, width: 5 }]);
  });
});
