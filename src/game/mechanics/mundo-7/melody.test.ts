import { describe, expect, it } from 'vitest';
import type { LevelData } from '../../levels/types';
import { melody, NOTE_MAX, NOTE_MIN, phrases, pitchOf, PITCHES } from './melody';

const level = (over: Partial<LevelData> = {}): LevelData => ({ id: 'nivel-x', ambient: 'zoco', length: 100, steps: [], platforms: [], blocks: [], spikes: [], challenges: [], ...over }) as unknown as LevelData;
const row = (from: number, n = 3): { x: number; height: number }[] => Array.from({ length: n }, (_, i) => ({ x: from + i * 1.2, height: 1 + i * 0.4 }));
const errors = (data: { x: number; height: number }[], over?: Partial<LevelData>): string => melody.validate!(data, level(over)).map((e) => e.problem).join(' ');

describe('cuerdas que suenan', () => {
  it('cuanto más alto cuelga, más aguda es la nota', () => {
    expect(pitchOf(NOTE_MIN)).toBe(0);
    expect(pitchOf(NOTE_MAX)).toBe(PITCHES - 1);
    expect(pitchOf(2)).toBeGreaterThan(pitchOf(1));
  });

  it('los que van seguidos forman una cuerda, en orden', () => {
    expect(phrases([...row(20), ...row(40, 4)])).toEqual([[0, 1, 2], [3, 4, 5, 6]]);
    expect(phrases([...row(20)].reverse())).toEqual([[2, 1, 0]]);
  });

  it('no estorba a los rivales ni cambia el salto', () => {
    expect(melody.zones(row(20), level())).toEqual([]);
    expect(melody.jumpAt).toBeUndefined();
  });

  it('avisa de las que tapan algo, son cortas o cuelgan donde no se llega', () => {
    expect(errors(row(20))).toBe('');
    expect(errors(row(20, 2))).toContain('menos de 3');
    expect(errors([...row(20), { x: 23.6, height: 4 }])).toContain('cuelga a 4');
    expect(errors(row(20), { blocks: [{ x: 21, row: 'low' }] })).toContain('bloque');
    expect(errors(row(20), { steps: [{ x: 22, width: 3, height: 1 }] })).toContain('escalón');
    expect(errors(row(20), { platforms: [{ x: 22, width: 3, height: 1 }] })).toContain('plataforma');
    expect(errors(row(20), { challenges: [{ kind: 'souk-scale', x: 25, demo: false, show: 'dots', reverse: false }] })).toContain('reto');
  });
});
