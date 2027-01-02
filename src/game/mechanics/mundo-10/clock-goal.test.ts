import { describe, expect, it } from 'vitest';
import { allHours, hourAt, HOURS } from './clock-goal';

describe('el gran reloj del mapa', () => {
  it('cada nivel tiene su hora, como en una esfera: las tres a la derecha, las seis abajo y las doce arriba', () => {
    const near = (level: number, x: number, y: number): void => {
      const p = hourAt(level, 100)!;
      expect(p.x).toBeCloseTo(x);
      expect(p.y).toBeCloseTo(y);
    };
    near(3, 100, 0);
    near(6, 0, 100);
    near(9, -100, 0);
    near(12, 0, -100);
    for (const bad of [0, 13, 1.5]) expect(hourAt(bad, 100)).toBeUndefined();
  });

  it('solo está completo con las doce, sin contar repetidas ni el castillo', () => {
    const all = Array.from({ length: HOURS }, (_, i) => i + 1);
    expect(allHours([])).toBe(false);
    expect(allHours([1])).toBe(false);
    expect(allHours([...all.slice(1), 13, 2])).toBe(false);
    expect(allHours(all)).toBe(true);
  });
});
