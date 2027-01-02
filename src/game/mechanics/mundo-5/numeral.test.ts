import { describe, expect, it } from 'vitest';
import { numeral, openHandle } from './numeral';

describe('números egipcios', () => {
  it('del 1 al 50, los signos suman el número y caben en su ancho', () => {
    for (let n = 1; n <= 50; n++) {
      const { marks, width } = numeral(n, 60);
      expect(marks.reduce((sum, m) => sum + m.value, 0)).toBe(n);
      for (const m of marks) {
        expect(Math.abs(m.x)).toBeLessThan(width / 2);
        expect(Math.abs(m.y) + m.h / 2).toBeLessThanOrEqual(30.001);
      }
      expect(new Set(marks.map((m) => `${m.x.toFixed(2)},${m.y.toFixed(2)}`)).size).toBe(marks.length);
    }
  });

  it('primero las asas y luego los palitos', () => {
    expect(numeral(23, 60).marks.map((m) => m.value)).toEqual([10, 10, 1, 1, 1]);
  });

  it('un asa se abre en diez palitos en su mismo sitio', () => {
    const [handle] = numeral(10, 60).marks;
    const sticks = openHandle(handle!);
    expect(sticks).toHaveLength(10);
    for (const s of sticks) expect(Math.abs(s.x - handle!.x)).toBeLessThan(60 * 0.31);
  });
});
