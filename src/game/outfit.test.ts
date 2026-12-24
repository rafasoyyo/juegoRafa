import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ITEMS, itemPrice, SLOTS, START_OUTFIT, withItem } from './outfit';

describe('catálogo de la tienda', () => {
  const licenses = readFileSync('public/assets/LICENSES.md', 'utf8');

  it.each(SLOTS.filter((slot) => slot !== 'color'))('cada complemento de «%s» tiene su dibujo y su licencia', (slot) => {
    for (const id of ITEMS[slot]) {
      if (id === 'none') continue;
      expect(existsSync(`public/assets/svg/${slot}-${id}.svg`), id).toBe(true);
      expect(licenses).toContain(`svg/${slot}-${id}.svg`);
    }
  });

  it.each(SLOTS)('«%s» va de menor a mayor precio y solo es gratis lo del principio', (slot) => {
    const prices = ITEMS[slot].map((id) => itemPrice(slot, id));
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    for (const id of ITEMS[slot]) expect(itemPrice(slot, id) === 0).toBe(id === 'none' || id === START_OUTFIT[slot]);
  });

  it('cambiar un hueco no toca los demás', () => {
    expect(withItem(START_OUTFIT, 'glasses', 'sun')).toEqual({ ...START_OUTFIT, glasses: 'sun' });
  });
});
