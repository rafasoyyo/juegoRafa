import { describe, expect, it } from 'vitest';
import { AMBIENTS, DECOR_USES } from './ambients';
import { dropFor, TOUCH_DROPS } from './touch-drops';

/** Lo que no se planta: luces y copos que flotan, y el arcoíris y el volcán del fondo. */
const LIGHTS = ['decor-star', 'decor-flake', 'decor-ember', 'decor-firefly', 'decor-rainbow', 'decor-volcano'];

describe('lo que suelta el paisaje', () => {
  it('todo lo plantado en cualquier nivel tiene lo suyo', () => {
    const planted = Object.values(AMBIENTS).flatMap((a) => [...DECOR_USES[a.decor], ...(a.plants ?? []).map((p) => p.key)]);
    expect([...new Set(planted)].filter((key) => !LIGHTS.includes(key) && !dropFor(key))).toEqual([]);
  });

  it('las palmeras del Nilo sueltan dátiles', () => {
    expect(dropFor('egipto-palmera')).toBe(TOUCH_DROPS.dates);
  });
});
