import { describe, expect, it } from 'vitest';
import { FOX_BODY, foxBodyFit } from './fox-body';
import { FOX_HALF_BODY } from './levels/spikes';

describe('caja física de Rufo', () => {
  /** Lo que hace Phaser con el tamaño y el desplazamiento: los multiplica por la escala del sprite. */
  const box = (sx: number, sy: number) => {
    const fit = foxBodyFit(sx, sy, 60, 120);
    return { left: sx * (fit.offsetX - 60), top: sy * (fit.offsetY - 120), width: sx * fit.width, height: sy * fit.height };
  };

  it('no cambia de tamaño ni de sitio al estirarse, aplastarse o respirar', () => {
    for (const [sx, sy] of [[1, 1], [0.92, 1.09], [0.97, 1.03], [1.18, 0.82], [0.99, 1.025]] as const) {
      const b = box(sx, sy);
      expect(b.width).toBeCloseTo(56);
      expect(b.height).toBeCloseTo(87);
      expect(b.left).toBeCloseTo(-28);
      expect(b.top).toBeCloseTo(-90);
    }
  });

  it('las reglas de los fosos usan el mismo medio ancho', () => {
    expect(FOX_BODY.width / 2).toBe(FOX_HALF_BODY);
  });
});
