import { describe, expect, it } from 'vitest';
import { estimateDuration } from '../../levels/duration';
import { NORMAL_JUMP } from '../../levels/jump';
import { parseLevel, toWorld } from '../../levels/parse';
import { TILE, type LevelData } from '../../levels/types';
import { validateLevel } from '../../levels/validate';
import { ROMA } from '../../worlds/roma';
import { DECK_H, twoWays, type TwoWays } from './two-ways';

/** El tramo de dos caminos del nivel 5, tal como está en su JSON. */
const real = ROMA.levels[4]!;
const ways = real.features!.find((f) => f.kind === 'caminos')!.data as TwoWays[];
const way = ways[0]!;
const { id: _id, features: _features, ...json } = real;
const level = (change: Record<string, unknown> = {}, caminos: unknown = ways): LevelData => parseLevel('nivel-5', { ...json, ...change, caminos });
const errors = (...a: Parameters<typeof level>): string => validateLevel(level(...a)).join('\n');

describe('dos caminos a la vez: el dato del nivel', () => {
  it('se lee con su inicio, su final y sus parejas, y el nivel es válido', () => {
    expect(level().features!.find((f) => f.kind === 'caminos')!.data).toEqual(ways);
    expect(errors()).toBe('');
  });

  it('un dato mal escrito dice el nivel y el sitio', () => {
    expect(() => level({}, [{ ...way, arriba: undefined }])).toThrow(/nivel-5: caminos\[0\]/);
    expect(() => level({}, 'no')).toThrow(/nivel-5: caminos/);
  });

  it('mal colocado, se avisa con su nombre', () => {
    const inside = (x: number): boolean => x >= way.inicio && x < way.fin;
    expect(errors({ steps: real.steps.filter((s) => !inside(s.x)) })).toContain('caminos[0] no empieza con su escalera');
    expect(errors({ platforms: real.platforms.map((p) => (inside(p.x) ? { ...p, height: 2 } : p)) })).toContain('caminos[0] el acueducto debe ir a');
    expect(errors({ spikes: [...real.spikes, { x: way.inicio + 6, width: 1 }] })).toContain('caminos[0] tiene un foso');
    expect(errors({}, [{ ...way, arriba: way.arriba.slice(1) }])).toContain('caminos[0] los bloques van por parejas');
    expect(errors({}, [{ ...way, arriba: way.abajo, abajo: way.arriba }])).toMatch(/caminos\[0\] el bloque de arriba en/);
  });

  it('al acueducto se sube por la escalera: desde el suelo no se llega', () => {
    expect(DECK_H * TILE).toBeGreaterThan(NORMAL_JUMP.speed ** 2 / (2 * NORMAL_JUMP.gravity));
  });

  it('cada pareja cuenta una vez en las galletas del nivel, y tampoco se paga dos veces en la duración', () => {
    const pairs = ROMA.levels.map((l) => ((l.features?.find((f) => f.kind === 'caminos')?.data as TwoWays[] | undefined) ?? []).reduce((n, w) => n + w.abajo.length, 0));
    expect(twoWays.blocksTotal!(ways, real)).toBe(real.blocks.length - pairs[4]!);
    expect(estimateDuration(level()).calmS).toBeLessThan(estimateDuration(level({}, [])).calmS);
  });

  it('su zona queda sin enemigos', () => {
    const zones = toWorld(level()).featureZones;
    expect(zones.some((z) => z.from < way.inicio * TILE && z.to > way.fin * TILE)).toBe(true);
  });
});
