import { describe, expect, it } from 'vitest';
import { courseFor, freeStretches } from '../enemies/enemy-layout';
import { estimateDuration } from '../levels/duration';
import { NORMAL_JUMP, reachOf } from '../levels/jump';
import { parseLevel, toWorld } from '../levels/parse';
import { jumpReach } from '../levels/spikes';
import { TILE, type LevelData } from '../levels/types';
import { validateLevel } from '../levels/validate';
import { springs } from './example/data';
import { feature } from './feature';
import { jumpAt } from './registry';

/** Nivel válido sin novedades: un reto en 58 a 68, y bloques para que no haya tramos vacíos. */
const BASE = {
  ambient: 'prado',
  length: 100,
  steps: [],
  platforms: [],
  blocks: [{ x: 25, row: 'low' }, { x: 84, row: 'low' }],
  spikes: [{ x: 45, width: 2 }],
  challenges: [{ kind: 'count', x: 64 }],
};

/** La gravedad baja del mundo 11, en pequeño: cambia el nivel entero. */
const floaty = feature<true>({
  parse: (json, read) => (json === true ? true : read.fail('flota', 'debe ser true')),
  everywhere: true,
  zones: () => [],
  jumpAt: (_d, _x, jump) => ({ ...jump, gravity: jump.gravity * 0.7, rise: jump.rise * 1.3 }),
});
/** Parejas de bloques, como los dos caminos del mundo 6. */
const pairs = feature<number>({ parse: (json) => json as number, zones: () => [], blocksTotal: (n, level) => level.blocks.length - n });

const KNOWN = { muelles: springs, flota: floaty, parejas: pairs };
const level = (extra: object = {}): LevelData => parseLevel('nivel-3', { ...BASE, ...extra }, KNOWN);

describe('novedades de nivel', () => {
  it('un nivel sin ellas no cambia: el salto es el normal', () => {
    const plain = level();
    expect(plain.features).toBeUndefined();
    expect(validateLevel(plain)).toEqual([]);
    expect(jumpAt(plain.features, 30)).toBe(NORMAL_JUMP);
    expect(reachOf(NORMAL_JUMP)).toBeCloseTo(jumpReach(), 6);
    expect(toWorld(plain).blocksTotal).toBe(2);
  });

  it('se lee de su clave y solo cambia el salto en su tramo', () => {
    const l = level({ muelles: [{ x: 32, width: 2 }] });
    expect(validateLevel(l)).toEqual([]);
    expect(jumpAt(l.features, 33).speed).toBeGreaterThan(NORMAL_JUMP.speed);
    expect(jumpAt(l.features, 34)).toBe(NORMAL_JUMP);
    expect(estimateDuration(l).calmS).toBeCloseTo(estimateDuration(level()).calmS + 2, 6);
  });

  it('un dato mal escrito dice el nivel y el sitio', () => {
    expect(() => level({ muelles: 3 })).toThrow('nivel-3: muelles no es una lista');
    expect(() => level({ muelles: [{ x: 32 }] })).toThrow('nivel-3: muelles[0] no tiene «width»');
    expect(() => level({ flota: 1 })).toThrow('nivel-3: flota debe ser true');
  });

  it('junto a un reto falla y dice el nivel y el reto, por los dos lados', () => {
    for (const x of [54, 69]) {
      const errors = validateLevel(level({ muelles: [{ x, width: 2 }] }));
      expect(errors.some((e) => /nivel-3: muelles\[0\] está a menos de 3 baldosas de challenges\[0\]/.test(e)), errors.join('\n')).toBe(true);
    }
  });

  it('las reglas propias de la novedad también se comprueban', () => {
    expect(validateLevel(level({ muelles: [{ x: 32, width: 4 }] }))).toEqual(['nivel-3: muelles[0] mide 4 baldosas (máximo 3)']);
  });

  it('una plataforma alta vale solo si el salto de ese punto llega', () => {
    const high = { platforms: [{ x: 32, width: 3, height: 2 }] };
    expect(validateLevel(level(high)).join()).toContain('platforms[0] está 168 px');
    expect(validateLevel(level({ ...high, muelles: [{ x: 31, width: 2 }] }))).toEqual([]);
  });

  it('un foso ancho tiene que caber entero en el tramo que lo permite', () => {
    const wide = { spikes: [{ x: 38, width: 2.8 }], blocks: [{ x: 25, row: 'low' }, { x: 50, row: 'low' }, { x: 84, row: 'low' }] };
    expect(validateLevel(level(wide)).join()).toContain('spikes[0] no se cruza con un salto normal');
    // El despegue, dentro; el aterrizaje, fuera.
    expect(validateLevel(level({ ...wide, muelles: [{ x: 36, width: 3 }] })).join()).toContain('spikes[0] no se cruza');
    expect(validateLevel(level({ ...wide, flota: true }))).toEqual([]);
  });

  it('la que cambia todo el nivel puede estar en los retos', () => {
    expect(validateLevel(level({ flota: true }))).toEqual([]);
  });

  it('en sus tramos no hay enemigos', () => {
    const l = toWorld(level({ muelles: [{ x: 32, width: 2 }] }));
    for (const s of freeStretches(courseFor(l))) expect(s.to <= 32 * TILE || s.from >= 34 * TILE).toBe(true);
  });

  it('los bloques por parejas cuentan una vez para las estrellas', () => {
    expect(toWorld(level({ parejas: 1 })).blocksTotal).toBe(1);
  });

  it('un salto con la caída frenada llega más lejos', () => {
    expect(reachOf({ ...NORMAL_JUMP, maxFall: 200 })).toBeGreaterThan(reachOf(NORMAL_JUMP) * 1.5);
  });
});
