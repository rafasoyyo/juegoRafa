import { describe, expect, it } from 'vitest';
import { buttonX, scrollToButton, SELECTOR, selectorLayout, snapScroll } from './selector-layout';

/** Anchos lógicos de una tablet 4:3, un móvil de 844×390 y uno 21:9. */
const WIDTHS = [960, 1558, 1680];

describe('selector de mundos', () => {
  it('con cuatro mundos caben todos, centrados y sin desplazarse', () => {
    for (const w of WIDTHS) expect(selectorLayout(4, w)).toEqual({ contentW: 660, step: 162, left: (w - 660) / 2, maxScroll: 0 });
  });

  it.each(WIDTHS)('con doce mundos, a %i px, siempre asoma medio botón en el borde', (width) => {
    const layout = selectorLayout(12, width);
    expect(layout.maxScroll).toBeGreaterThan(0);
    expect(layout.step).toBeGreaterThanOrEqual(SELECTOR.button + SELECTOR.gap);
    const centers = (scroll: number): number[] => Array.from({ length: 12 }, (_, i) => buttonX(layout, i) - scroll);
    // Al principio y en cada parada: el borde derecho parte un botón por la mitad.
    for (let j = 0; j * layout.step < layout.maxScroll - 1; j++) {
      expect(centers(j * layout.step).some((x) => Math.abs(x - width) < 0.01)).toBe(true);
    }
    // Al final, el que se parte es el de la izquierda y el último se ve entero.
    const end = centers(layout.maxScroll);
    expect(end.some((x) => Math.abs(x) < 0.01)).toBe(true);
    expect(end[11]! + SELECTOR.button / 2).toBeLessThanOrEqual(width);
  });

  it.each(WIDTHS)('a %i px, el mundo mostrado queda entero y lo más centrado posible', (width) => {
    const layout = selectorLayout(12, width);
    for (let i = 0; i < 12; i++) {
      const scroll = scrollToButton(layout, i, width);
      const x = buttonX(layout, i) - scroll;
      expect(x - SELECTOR.button / 2).toBeGreaterThanOrEqual(0);
      expect(x + SELECTOR.button / 2).toBeLessThanOrEqual(width);
      if (scroll > 0 && scroll < layout.maxScroll) expect(Math.abs(x - width / 2)).toBeLessThanOrEqual(layout.step);
    }
  });

  it('las paradas no se salen de la fila', () => {
    const layout = selectorLayout(12, 1558);
    expect(snapScroll(layout, -300)).toBe(0);
    expect(snapScroll(layout, 9999)).toBe(layout.maxScroll);
  });
});
