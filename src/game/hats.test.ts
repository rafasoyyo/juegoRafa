import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hatPrice, HATS, WORN_HATS } from './hats';

describe('catálogo de gorros', () => {
  it('cada gorro tiene su dibujo y su licencia', () => {
    const licenses = readFileSync('public/assets/LICENSES.md', 'utf8');
    for (const hat of WORN_HATS) {
      expect(existsSync(`public/assets/svg/hat-${hat}.svg`), hat).toBe(true);
      expect(licenses).toContain(`svg/hat-${hat}.svg`);
    }
  });

  it('va de menor a mayor precio y solo la gorra azul y «sin gorro» son gratis', () => {
    const prices = HATS.map(hatPrice);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect(HATS.filter((h) => hatPrice(h) === 0)).toEqual(['none', 'cap']);
  });
});
