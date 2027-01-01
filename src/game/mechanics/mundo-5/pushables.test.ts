import { describe, expect, it } from 'vitest';
import { FOX_BODY } from '../../fox-body';
import { estimateDuration } from '../../levels/duration';
import { NORMAL_JUMP } from '../../levels/jump';
import { parseLevel, toWorld } from '../../levels/parse';
import { RUN_SPEED, TILE, type LevelData } from '../../levels/types';
import { validateLevel } from '../../levels/validate';
import { EGIPTO } from '../../worlds/egipto';
import { PUSH_SPEED, pushedTo, pushing, type Pushable } from './pushables';

const SLAB = { x: 40, tope: 43, alto: 1 };
/** Plataforma a la que se sube desde el tope de `SLAB`, y no desde el suelo. */
const HIGH = { x: 44.2, width: 5, height: 2.5 };
/** Nivel válido con una puerta de los signos en 70. */
const BASE = {
  ambient: 'delta-nilo',
  length: 100,
  steps: [] as unknown[],
  platforms: [HIGH] as unknown[],
  blocks: [{ x: 25, row: 'low' }, { x: 84, row: 'low' }] as unknown[],
  spikes: [] as unknown[],
  challenges: [{ kind: 'sign-door', x: 70 }],
};
const level = (empujables: unknown = [SLAB], change: Partial<typeof BASE> = {}): LevelData => parseLevel('nivel-1', { ...BASE, ...change, empujables });
const errors = (...a: Parameters<typeof level>): string => validateLevel(level(...a)).join('\n');

describe('bloques que se empujan: el dato del nivel', () => {
  it('se leen con su inicio, su tope y su alto, y el nivel es válido', () => {
    expect(level().features![0]!.data as Pushable[]).toEqual([SLAB]);
    expect(errors()).toBe('');
  });

  it('un dato mal escrito dice el nivel y el sitio', () => {
    expect(() => level([{ x: 40, tope: 43 }])).toThrow(/nivel-1: empujables\[0\]/);
    expect(() => level('no')).toThrow(/nivel-1: empujables/);
  });

  it('sin el bloque, a esa plataforma no se llega', () => {
    expect(validateLevel(parseLevel('nivel-1', BASE)).join('\n')).toContain('platforms[0]');
    // Tampoco con lo que de verdad levantan los pies.
    expect(HIGH.height * TILE).toBeGreaterThan(NORMAL_JUMP.speed ** 2 / (2 * NORMAL_JUMP.gravity));
  });

  it('un foso, un escalón o un bloque «?» en el carril se avisan con su nombre', () => {
    expect(errors([SLAB], { spikes: [{ x: 45, width: 1 }] })).toContain('empujables[0] tiene spikes[0] en su carril');
    expect(errors([SLAB], { steps: [{ x: 38, width: 2, height: 1 }] })).toContain('empujables[0] tiene steps[0] en su carril');
    expect(errors([SLAB], { blocks: [{ x: 41, row: 'low' }] })).toContain('empujables[0] tiene blocks[0] en su carril');
  });

  it('junto a un reto no se puede colocar: serviría para saltárselo', () => {
    expect(errors([{ x: 58, tope: 61, alto: 1 }], { platforms: [{ ...HIGH, x: 62.2 }] })).toMatch(/empujables\[0\] está a menos de 3 baldosas de challenges\[0\]/);
  });

  it('sin plataforma a la que subir, con el recorrido al revés o demasiado alto no vale', () => {
    expect(errors([SLAB], { platforms: [] })).toContain('empujables[0] no sube a ninguna plataforma');
    expect(errors([SLAB], { platforms: [{ ...HIGH, height: 1.5 }] })).toContain('empujables[0] no sube a ninguna plataforma');
    expect(errors([{ ...SLAB, tope: 38 }])).toContain('empujables[0] se empuja -2 baldosas');
    expect(errors([{ ...SLAB, alto: 2 }])).toContain('empujables[0] mide 2 baldosas de alto');
    expect(errors([SLAB], { platforms: [HIGH, { x: 38, width: 3, height: 1.5 }] })).toContain('empujables[0] tiene platforms[1] encima del carril');
  });

  it('dos carriles no se cruzan', () => {
    expect(errors([SLAB, { ...SLAB, x: 41, tope: 44 }])).toContain('empujables[1] se cruza con empujables[0]');
  });

  it('cuenta en la duración con calma y no a tope, porque se puede pasar de largo', () => {
    const without = estimateDuration(parseLevel('nivel-1', BASE));
    const withSlab = estimateDuration(level());
    expect(withSlab.fastS).toBe(without.fastS);
    expect(withSlab.calmS).toBeGreaterThan(without.calmS);
  });

  it('su zona queda sin enemigos', () => {
    const [zone] = toWorld(level()).featureZones;
    expect(zone!.from).toBeLessThan(SLAB.x * TILE);
    expect(zone!.to).toBeGreaterThan((SLAB.tope + 1) * TILE);
  });
});

describe('bloques que se empujan: el movimiento', () => {
  const slide = (hz: number, seconds: number): number => {
    let x = 0;
    for (let i = 0; i < hz * seconds; i++) x = pushedTo(x, 1000, 1000 / hz);
    return x;
  };

  it('avanza igual a 60 y a 120 Hz, y más despacio de lo que corre Rufo', () => {
    expect(slide(60, 1)).toBeCloseTo(slide(120, 1), 6);
    expect(slide(60, 1)).toBeCloseTo(PUSH_SPEED, 6);
    expect(PUSH_SPEED).toBeLessThan(RUN_SPEED / 2);
  });

  it('nunca pasa del tope, tampoco tras un parón', () => {
    expect(pushedTo(250, 252, 5000)).toBe(252);
    expect(pushedTo(252, 252, 16)).toBe(252);
    expect(pushedTo(0, 1000, 5000)).toBeLessThan(TILE / 4);
  });

  it('solo se empuja pegado a su cara izquierda, no desde encima ni desde el otro lado', () => {
    const slab = { left: 400, right: 500, top: 536, bottom: 620 };
    const fox = (left: number, bottom: number): Parameters<typeof pushing>[0] => ({ left, right: left + FOX_BODY.width, top: bottom - FOX_BODY.height, bottom });
    expect(pushing(fox(400 - FOX_BODY.width, 620), slab)).toBe(true);
    expect(pushing(fox(380 - FOX_BODY.width, 620), slab)).toBe(false);
    expect(pushing(fox(400 - FOX_BODY.width, 536), slab)).toBe(false);
    expect(pushing(fox(500, 620), slab)).toBe(false);
  });
});

describe('bloques que se empujan en los niveles', () => {
  it('uno en el nivel 5, el primero, y dos en el 8', () => {
    const count = EGIPTO.levels.map((l) => (l.features?.find((f) => f.kind === 'empujables')?.data as Pushable[] | undefined)?.length ?? 0);
    expect(count.findIndex((n) => n > 0) + 1).toBe(5);
    expect(count[4]).toBe(1);
    expect(count[7]).toBe(2);
  });
});
