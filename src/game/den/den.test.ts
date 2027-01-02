import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createGameState } from '../state';
import { buyDenItem, createDen, DEN_SLOTS, denItems, denPrice, NOTHING, placeItem } from './den';

const SVG = join(__dirname, '../../../public/assets/svg/den');

describe('madriguera', () => {
  it('empieza con la pared sencilla y los demás huecos libres', () => {
    const den = createDen();
    expect(den.placed.wall).toBe('earth');
    for (const slot of DEN_SLOTS) if (slot !== 'wall') expect(den.placed[slot]).toBe(NOTHING);
  });

  it('comprar resta las galletas y coloca; volver a ponerlo no cuesta', () => {
    const s = createGameState();
    s.cookies = 25;
    expect(buyDenItem(s, 'bed', 'basket')).toBe(true);
    expect([s.cookies, s.den.placed.bed]).toEqual([25 - denPrice('bed', 'basket'), 'basket']);
    expect(placeItem(s.den, 'bed', NOTHING)).toBe(true);
    const left = s.cookies;
    expect(buyDenItem(s, 'bed', 'basket')).toBe(true);
    expect([s.cookies, s.den.placed.bed]).toEqual([left, 'basket']);
  });

  it('sin galletas suficientes, o con algo que no existe, no cambia nada', () => {
    const s = createGameState();
    s.cookies = 10;
    expect(buyDenItem(s, 'lamp', 'mushroom')).toBe(false);
    expect(placeItem(s.den, 'lamp', 'mushroom')).toBe(false);
    expect(buyDenItem(s, 'lamp', 'nada')).toBe(false);
    expect([s.cookies, s.den.placed.lamp]).toEqual([10, NOTHING]);
  });

  it('cada mueble tiene precio y dibujo', () => {
    for (const slot of DEN_SLOTS) {
      if (slot === 'wall') continue;
      for (const id of denItems(slot)) {
        if (id === NOTHING) continue;
        expect(denPrice(slot, id), id).toBeGreaterThan(0);
        expect(existsSync(join(SVG, `${slot}-${id}.svg`)), `${slot}-${id}.svg`).toBe(true);
      }
    }
  });
});
