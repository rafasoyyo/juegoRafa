import { describe, expect, it, vi } from 'vitest';
import type { EnemyView } from '../enemies/enemy-views';
import type { Rect } from '../enemies/enemy-motion';
import { Orbits } from './orbits';
import { powerRule } from './world-power';

vi.mock('../audio/audio-engine', () => ({ audio: { sfx: vi.fn() } }));

const fox = { x: 100, y: 500, width: 50, height: 80 };
/** Rival que vive en `home` y se deja llevar. */
function rival(home: Rect): EnemyView & { box: Rect } {
  const box = { ...home };
  return {
    box,
    boxes: () => [box],
    gesture: vi.fn(),
    orbit: (_t: number, x: number, y: number, pull: number) => {
      box.x = home.x + (x - home.x) * pull;
      box.y = home.y + (y - home.y) * pull;
    },
  } as never;
}
const run = (o: Orbits, list: EnemyView[], ms: number, on: boolean, from = 0): void => {
  for (let t = 0; t < ms; t += 20) o.update(list, fox, from + t, 20, on);
};

describe('anillo de gravedad: los rivales giran como lunas', () => {
  it('no cambia el salto ni se pliega', () => {
    expect(powerRule('orbit')).toEqual({ folds: false, orbits: true });
  });

  it('atrapa al que se acerca antes de tocarlo y deja en paz al que está lejos', () => {
    const o = new Orbits();
    const near = rival({ x: 180, y: 540, w: 40, h: 40 });
    const far = rival({ x: 600, y: 540, w: 40, h: 40 });
    run(o, [near, far], 600, true);
    expect([o.has(near), o.has(far), o.count]).toEqual([true, false, 1]);
    expect(near.gesture).toHaveBeenCalledTimes(1);
    expect(Math.abs(near.box.x - 125)).toBeLessThanOrEqual(138);
  });

  it('al acabar vuelve a su camino y solo entonces deja de ser luna', () => {
    const o = new Orbits();
    const near = rival({ x: 180, y: 540, w: 40, h: 40 });
    run(o, [near], 600, true);
    run(o, [near], 400, false, 600);
    expect(o.has(near)).toBe(true);
    run(o, [near], 600, false, 1000);
    expect(o.has(near)).toBe(false);
    expect(near.box.x).toBe(180);
  });

  it('si su camino pasa por donde está Rufo, espera a que se aparte', () => {
    const o = new Orbits();
    const on = rival({ x: 110, y: 540, w: 40, h: 40 });
    run(o, [on], 600, true);
    run(o, [on], 2000, false, 600);
    expect(o.has(on)).toBe(true);
    o.update([on], { ...fox, x: 400 }, 3000, 20, false);
    expect(o.has(on)).toBe(false);
  });

  it('un rival que no se puede llevar se queda como estaba', () => {
    const o = new Orbits();
    const fixed = { boxes: () => [{ x: 110, y: 540, w: 40, h: 40 }], gesture: vi.fn() } as unknown as EnemyView;
    run(o, [fixed], 100, true);
    expect(o.has(fixed)).toBe(false);
  });
});
