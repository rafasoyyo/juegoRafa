import { describe, expect, it } from 'vitest';
import { NORMAL_JUMP } from '../../levels/jump';
import { parseLevel } from '../../levels/parse';
import { TILE, type LevelData } from '../../levels/types';
import { validateLevel } from '../../levels/validate';
import { RENACIMIENTO } from '../../worlds/renacimiento';
import { catches, draughtAt, DRAUGHT_RISE, DRAUGHT_TOP, glide, GLIDE_FALL, pagesFor, RACK_CLEAR, wings, type WingRun } from './wings';

const RUN: WingRun = { inicio: 20, fin: 42 };
const PITS = [{ x: 27, width: 3 }, { x: 36, width: 1 }];
const winged = wings.jumpAt!([RUN], 30, NORMAL_JUMP);

/** Salta en `from` (baldosas) con el salto pulsado y devuelve por dónde pasa, hasta posarse. */
function fly(from: number, jump = winged, run = jump.run): { x: number; feet: number }[] {
  const path: { x: number; feet: number }[] = [];
  const dt = 1 / 120;
  let [x, feet, vy] = [from * TILE, 0, -jump.speed];
  do {
    vy += jump.gravity * dt;
    vy = glide(vy, true, draughtAt([RUN], PITS, x / TILE), feet) ?? vy;
    x += run * dt;
    feet -= vy * dt;
    path.push({ x, feet });
  } while (feet > 0 && path.length < 2400);
  return path;
}

describe('planear con alas de tela', () => {
  it('solo cambia la caída, dentro del tramo y sin crear un salto en cada fotograma', () => {
    expect(winged).toEqual({ ...NORMAL_JUMP, maxFall: GLIDE_FALL });
    for (const x of [19.9, 42.1]) expect(wings.jumpAt!([RUN], x, NORMAL_JUMP)).toBe(NORMAL_JUMP);
    expect(wings.jumpAt!([RUN], 31, NORMAL_JUMP)).toBe(winged);
  });

  it('sin pulsar el salto se cae como siempre; pulsado, despacio', () => {
    expect(glide(600, false, true, 100)).toBeUndefined();
    expect(glide(600, true, false, 100)).toBe(GLIDE_FALL);
    expect(glide(-400, true, false, 100)).toBeUndefined();
  });

  it('el aire caliente sale solo de los fosos anchos del tramo, sube y arriba pierde fuerza', () => {
    expect(draughtAt([RUN], PITS, 28.5)).toBe(true);
    for (const x of [26.5, 30.2, 36.5]) expect(draughtAt([RUN], PITS, x)).toBe(false);
    expect(draughtAt([{ inicio: 50, fin: 70 }], PITS, 28.5)).toBe(false);
    expect(glide(100, true, true, 60)).toBe(-DRAUGHT_RISE);
    expect(glide(0, true, true, DRAUGHT_TOP)).toBeCloseTo(0);
  });

  it('un buen vuelo cruza el foso ancho y coge sus páginas; un salto normal lo cruza o rebota, pero no las coge todas', () => {
    const pages = pagesFor(RUN, [PITS[0]!]);
    const got = (path: { x: number; feet: number }[]): number => pages.filter((p) => path.some((s) => catches(p, s.x, s.feet))).length;
    const path = fly(26.5);
    expect(path.at(-1)!.x / TILE).toBeGreaterThan(30);
    expect(got(path)).toBe(pages.length);
  });

  it('ni con la fresa, planeando hasta el final, se llega del perchero al reto', () => {
    const berry = { ...NORMAL_JUMP, speed: NORMAL_JUMP.speed * Math.sqrt(1.5), run: NORMAL_JUMP.run * 1.25 };
    // Sale del tramo en lo más alto: desde ahí cae sin alas.
    const rise = (berry.speed * berry.speed) / (2 * berry.gravity);
    const top = Math.max(rise, DRAUGHT_TOP);
    const air = berry.speed / berry.gravity + Math.sqrt((2 * top) / berry.gravity);
    expect((air * berry.run) / TILE).toBeLessThan(RACK_CLEAR);
  });

  it('los niveles con alas necesitan las alas solo donde toca y son válidos', () => {
    const levels = RENACIMIENTO.levels.filter((l: LevelData) => l.features?.some((f) => f.kind === 'alas'));
    expect(levels).toHaveLength(5);
    for (const l of levels) expect(validateLevel(l)).toEqual([]);
  });

  it('avisa si es corto, si no tiene foso o si acaba junto a un reto', () => {
    const level = (extra: object): string[] =>
      validateLevel(parseLevel('n', { ambient: 'talleres', length: 80, steps: [], platforms: [], blocks: [], spikes: [{ x: 27, width: 3 }], challenges: [], alas: [RUN], ...extra }));
    const has = (errors: string[], text: string): boolean => errors.some((e) => e.includes('alas[0]') && e.includes(text));
    expect(level({}).filter((e) => e.includes('alas'))).toEqual([]);
    expect(has(level({ alas: [{ inicio: 22, fin: 32 }] }), 'mide')).toBe(true);
    expect(has(level({ spikes: [] }), 'foso')).toBe(true);
    expect(has(level({ challenges: [{ kind: 'mirror-bridge', x: 50 }] }), 'reto')).toBe(true);
  });
});
