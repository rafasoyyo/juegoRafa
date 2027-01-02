import { describe, expect, it } from 'vitest';
import { furColors, ITEMS, type ColorId } from '../outfit';
import { furMapper } from './fox-colors';

const COLORS_IDS = ITEMS.color as readonly ColorId[];

describe('pelajes de Rufo', () => {
  it.each(COLORS_IDS)('«%s» cambia cuerpo y pies, y no la barriga, las orejas por dentro ni los ojos', (id) => {
    const map = furMapper(id);
    expect(map(furColors('orange').body)).toBe(furColors(id).body);
    expect(map(furColors('orange').foot)).toBe(furColors(id).foot);
    for (const same of [0xffffff, 0x2b2340, 0xfff4e0, 0xffb5a0]) expect(map(same)).toBe(same);
  });

  it('un borde suavizado entre el cuerpo y la barriga sigue siendo mezcla de los dos', () => {
    // Mitad naranja (#F28C28), mitad crema (#FFF4E0).
    const out = furMapper('blue')(0xf9c084);
    const blue = furColors('blue').body;
    for (const shift of [16, 8, 0]) {
      const half = (((blue >> shift) & 255) + ((0xfff4e0 >> shift) & 255)) / 2;
      expect(Math.abs(((out >> shift) & 255) - half)).toBeLessThanOrEqual(3);
    }
  });
});
