import { describe, expect, it } from 'vitest';
import { FOX_EYE, FOX_LINES, FOX_SIZE, FOX_STARS } from './fox-constellation';

describe('la constelación de Rufo', () => {
  it('tiene una estrella por nivel, dentro de su cuadro y bien separadas', () => {
    expect(FOX_STARS).toHaveLength(12);
    FOX_STARS.forEach(([x, y], i) => {
      expect(x >= 0 && x <= FOX_SIZE.w && y >= 0 && y <= FOX_SIZE.h).toBe(true);
      for (const [ox, oy] of FOX_STARS.slice(i + 1)) expect(Math.hypot(ox - x, oy - y)).toBeGreaterThan(25);
    });
  });

  it('se cierra: cada estrella se une con la siguiente y la última con la primera', () => {
    expect(FOX_LINES).toHaveLength(12);
    expect(FOX_LINES.at(-1)).toEqual([11, 0]);
  });

  it('la estrellita es el ojo: dentro de la cabeza y lejos de las demás', () => {
    for (const [x, y] of FOX_STARS) expect(Math.hypot(FOX_EYE[0] - x, FOX_EYE[1] - y)).toBeGreaterThan(20);
  });
});
