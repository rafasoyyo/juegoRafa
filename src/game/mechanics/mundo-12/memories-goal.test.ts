import { describe, expect, it } from 'vitest';
import { WORLD_SVGS } from '../data';
import { allMemories, MEMORIES, memoryAt, TRIP } from './memories-goal';

describe('la pantalla de los recuerdos', () => {
  const all = Array.from({ length: MEMORIES }, (_, i) => i + 1);

  it('cada nivel tiene su sitio, sin repetirse ni salirse, en orden de lectura', () => {
    const spots = all.map((l) => memoryAt(l)!);
    expect(new Set(spots.map((p) => `${p.x} ${p.y}`)).size).toBe(MEMORIES);
    for (const p of spots) {
      expect(Math.abs(p.x)).toBeLessThan(0.5);
      expect(Math.abs(p.y)).toBeLessThan(0.5);
    }
    expect(memoryAt(1)!.x).toBeLessThan(memoryAt(2)!.x);
    expect(memoryAt(1)!.y).toBeLessThan(memoryAt(5)!.y);
    for (const bad of [0, 13, 1.5]) expect(memoryAt(bad)).toBeUndefined();
  });

  it('solo está completa con los doce, sin contar repetidos ni el castillo', () => {
    expect(allMemories([])).toBe(false);
    expect(allMemories([...all.slice(1), 13, 2])).toBe(false);
    expect(allMemories(all)).toBe(true);
  });

  it('el repaso del final tiene sus dibujos cargados', () => {
    const loaded = WORLD_SVGS.map((a) => a.key ?? a.file);
    for (const key of TRIP) expect(loaded).toContain(`ia-${key}`);
  });
});
