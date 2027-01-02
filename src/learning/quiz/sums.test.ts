import { describe, expect, it } from 'vitest';
import { createRng } from './rng';
import { isGrouped, makeOperation, MAX_GROUPED, operationQuestion, resultOf, sizeOf, TABLES, type SkillBand } from './sums';
import type { Operator, Visual } from './types';

const SEEDS = Array.from({ length: 500 }, (_, i) => i + 1);
const COOKIE: Visual = { type: 'object', object: 'cookie' };
const CASES = (['medium', 'big'] as const).flatMap((band) => (['add', 'sub', 'mul', 'div'] as const).flatMap((op) => [5, 10, 20].map((max) => [band, op, max] as const)));

describe.each(CASES)('cuentas: %s, %s, hasta %i', (band: SkillBand, op: Operator, max: number) => {
  const all = SEEDS.map((s) => makeOperation(createRng(s), op, band, max));

  it('no pasa del tope, sin negativos ni resto', () => {
    for (const o of all) {
      expect(sizeOf(o)).toBeLessThanOrEqual(isGrouped(op) ? MAX_GROUPED[band] : max);
      expect(resultOf(o)).toBeGreaterThan(0);
      expect(Number.isInteger(resultOf(o))).toBe(true);
      expect(Math.min(o.a, o.b)).toBeGreaterThan(0);
    }
  });

  it('los grupos y repartos son de las tablas', () => {
    if (!isGrouped(op)) return;
    for (const o of all) expect(op === 'div' ? [o.b] : [o.a, o.b]).toSatisfy((ns: number[]) => ns.some((n) => TABLES.some((t) => t === n)));
  });

  it('salen cuentas variadas', () => {
    expect(new Set(all.map((o) => `${o.a},${o.b}`)).size).toBeGreaterThan(2);
  });

  it('las respuestas son distintas y solo una es buena', () => {
    all.forEach((o, i) => {
      const q = operationQuestion('count', band, createRng(i), o, COOKIE);
      expect(q.options).toHaveLength(band === 'big' ? 4 : 3);
      expect(new Set(q.options.map((x) => x.key)).size).toBe(q.options.length);
      const right = q.options.filter((x) => x.visual.type === 'digit' && x.visual.value === resultOf(o)).map((x) => x.id);
      expect(right).toHaveLength(1);
      expect(q.answer).toEqual({ form: 'choice', correct: right });
    });
  });
});
