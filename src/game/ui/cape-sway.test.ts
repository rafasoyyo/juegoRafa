import { describe, expect, it } from 'vitest';
import { newCapeSway, stepCape, STILL_CAPE, type CapeSway } from './cape-sway';

function run(sway: CapeSway, ms: number, vx: number, vy: number): number {
  let biggest = 0;
  for (let t = 0; t < ms; t += 16) {
    const before = sway.angle;
    stepCape(sway, t, 16, vx, vy);
    biggest = Math.max(biggest, Math.abs(sway.angle - before));
  }
  return biggest;
}

describe('vaivén de la capa', () => {
  it('al correr se va hacia atrás: a la izquierda si va a la derecha, y al revés', () => {
    const right = newCapeSway();
    run(right, 800, 1, 0);
    expect(right.angle).toBeGreaterThan(0.5);
    const left = newCapeSway();
    run(left, 800, -1, 0);
    expect(left.angle).toBeLessThan(-0.5);
  });

  it('al caer se encoge y se abre', () => {
    const s = newCapeSway();
    run(s, 600, 0, 1);
    expect(s.length).toBeLessThan(0.75);
    expect(s.width).toBeGreaterThan(1.05);
  });

  it('al pararse vuelve a colgar, sin saltos ni al dar la vuelta', () => {
    const s = newCapeSway();
    run(s, 800, 1, 0);
    expect(run(s, 800, -1, 0)).toBeLessThan(0.35);
    run(s, 1500, 0, 0);
    expect(s.angle).toBeCloseTo(STILL_CAPE.angle, 2);
    expect(s.length).toBeCloseTo(1, 2);
  });
});
