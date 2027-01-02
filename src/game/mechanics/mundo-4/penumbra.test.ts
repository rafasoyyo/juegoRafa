import { describe, expect, it } from 'vitest';
import { jumpAt } from '../../features/registry';
import { estimateDuration } from '../../levels/duration';
import { NORMAL_JUMP } from '../../levels/jump';
import { parseLevel, toWorld } from '../../levels/parse';
import type { LevelData } from '../../levels/types';
import { validateLevel } from '../../levels/validate';
import type { Penumbra } from './penumbra';

/** Nivel válido con un tronco entre 55 y 69 y un foso en 45. */
const BASE = {
  ambient: 'noche',
  length: 100,
  steps: [],
  platforms: [],
  blocks: [{ x: 25, row: 'low' }, { x: 84, row: 'low' }],
  spikes: [{ x: 45, width: 2 }],
  challenges: [{ kind: 'trunk', x: 62 }],
};
const level = (penumbra?: unknown): LevelData => parseLevel('nivel-1', { ...BASE, ...(penumbra === undefined ? {} : { penumbra }) });

describe('cuevas a oscuras', () => {
  it('se lee como `true`, sin antorchas, o con su lista', () => {
    expect(level(true).features![0]!.data as Penumbra).toEqual({ torches: [], paintings: [] });
    expect(level({ antorchas: [{ x: 30 }] }).features![0]!.data as Penumbra).toEqual({ torches: [{ x: 30 }], paintings: [] });
    expect(level().features).toBeUndefined();
  });

  it('un dato mal escrito dice el nivel y el sitio', () => {
    expect(() => level(false)).toThrow('nivel-1: penumbra debe ser true');
    expect(() => level({ antorchas: 3 })).toThrow('nivel-1: penumbra.antorchas no es una lista');
    expect(() => level({ pinturas: [{}] })).toThrow('nivel-1: penumbra.pinturas[0] no tiene «x»');
    expect(() => level({ velas: [] })).toThrow('nivel-1: penumbra no conoce «velas»');
  });

  it('una antorcha o una pintura mal colocada falla y dice por qué', () => {
    expect(validateLevel(level({ antorchas: [{ x: 30 }], pinturas: [{ x: 34 }] }))).toEqual([]);
    const errors = (penumbra: object): string => validateLevel(level(penumbra)).join('\n');
    expect(errors({ antorchas: [{ x: 60 }] })).toBe('nivel-1: penumbra.antorchas[0] se cruza con challenges[0]');
    expect(errors({ antorchas: [{ x: 46 }] })).toBe('nivel-1: penumbra.antorchas[0] se cruza con spikes[0]');
    expect(errors({ pinturas: [{ x: 26 }] })).toBe('nivel-1: penumbra.pinturas[0] se cruza con blocks[0]');
    expect(errors({ antorchas: [{ x: 99 }] })).toContain('penumbra.antorchas[0] está fuera del recorrido');
  });

  it('la pintora es un sitio del recorrido, sin nada encima', () => {
    expect((level({ pintora: 12 }).features![0]!.data as Penumbra).painter).toEqual({ x: 12 });
    expect(() => level({ pintora: true })).toThrow('nivel-1: penumbra.pintora no es un número');
    expect(validateLevel(level({ pintora: 12 }))).toEqual([]);
    expect(validateLevel(level({ pintora: 25 }))).toEqual(['nivel-1: penumbra.pintora[0] se cruza con blocks[0]']);
  });

  it('no cambia el salto, la duración ni las estrellas: ningún reto se salta por ella', () => {
    const dark = level({ antorchas: [{ x: 30 }] });
    for (let x = 0; x < 100; x++) expect(jumpAt(dark.features, x)).toBe(NORMAL_JUMP);
    expect(estimateDuration(dark)).toEqual(estimateDuration(level()));
    expect(toWorld(dark).blocksTotal).toBe(toWorld(level()).blocksTotal);
    expect(toWorld(dark).featureZones).toEqual([]);
  });
});
