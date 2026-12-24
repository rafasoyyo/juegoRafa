import { describe, expect, it } from 'vitest';
import { fitWidth } from '../config';
import { ITEMS } from '../outfit';
import { SHOP_GAP, shopGrid } from './shop-grid';

describe('rejilla de la tienda', () => {
  // Lo que queda a la derecha del escaparate: 460 px de margen izquierdo y 28 de derecho.
  const avail = (w: number, h: number): number => fitWidth(w, h) - 460 - 28;

  it('en un móvil alargado caben los 12 en una página', () => {
    expect(shopGrid(avail(844, 390), 12)).toMatchObject({ cols: 6, pages: 1 });
  });

  it('en una tableta 4:3 salen 6 por página', () => {
    expect(shopGrid(avail(1024, 768), 12)).toMatchObject({ cols: 3, perPage: 6, pages: 2 });
  });

  it('nunca se sale del ancho y toda casilla tiene su página', () => {
    for (let w = 960; w <= 1680; w += 8) {
      const g = shopGrid(w - 488, ITEMS.hat.length);
      expect(g.cols * g.cellW + (g.cols - 1) * SHOP_GAP).toBeLessThanOrEqual(w - 488);
      expect(g.cellW).toBeGreaterThanOrEqual(140);
      expect(g.pages * g.perPage).toBeGreaterThanOrEqual(ITEMS.hat.length);
    }
  });
});
