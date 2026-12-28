import { describe, expect, it } from 'vitest';
import { SIGNS } from '../../../learning/challenges/egypt-signs';
import { recipe } from '../../audio/sfx';
import { CHALLENGE_SHAPES } from '../../levels/challenge-shapes';
import { NORMAL_JUMP } from '../../levels/jump';
import { validateLevel } from '../../levels/validate';
import { completeLevel, createGameState } from '../../state';
import { worldAccess } from '../access';
import type { WorldDef } from '../types';
import { EGIPTO } from '.';

const [level, second, third] = EGIPTO.levels;

describe('Egipto en construcción', () => {
  it('publicado, aún no existe para nadie, tampoco con 8 años y la prehistoria hecha', () => {
    const done = createGameState();
    completeLevel(done, 'prehistoria', 12, 3, 0);
    for (const age of [3, 5, 8, undefined]) expect(worldAccess(EGIPTO, done, age, false)).toBe('soon');
  });

  it('en desarrollo y en las previews se abre sin candado', () => {
    expect(worldAccess(EGIPTO, createGameState(), 4, true)).toBe('open');
  });

  it('ya terminado, se abrirá al acabar el nivel 12 de la prehistoria, sin atajo por edad', () => {
    const open: WorldDef = { ...EGIPTO, gate: { ...EGIPTO.gate, devOnly: false } };
    const state = createGameState();
    expect(worldAccess(open, state, 8, false)).toBe('locked');
    completeLevel(state, 'prehistoria', 11, 3, 0);
    expect(worldAccess(open, state, 8, false)).toBe('locked');
    completeLevel(state, 'prehistoria', 12, 1, 0);
    expect(worldAccess(open, state, 4, false)).toBe('open');
  });
});

describe('la puerta de los signos en el nivel', () => {
  it('el nivel 1 lleva tres, y la primera la enseña Lalo', () => {
    expect(level!.challenges.map((c) => [c.kind, c.demo])).toEqual([['sign-door', true], ['sign-door', false], ['sign-door', false]]);
  });

  it('la puerta no se salta, ni desde el último bloque', () => {
    expect(CHALLENGE_SHAPES['sign-door'].holds!(NORMAL_JUMP)).toBe(true);
  });

  it('un escalón dentro de su zona se avisa con el nivel y el reto', () => {
    const { x } = level!.challenges[1]!;
    const errors = validateLevel({ ...level!, steps: [{ x: x - 4, width: 2, height: 1 }] });
    expect(errors.some((e) => e.includes('nivel-1') && e.includes('challenges[1]'))).toBe(true);
  });

  it('cada signo que se enciende suena más agudo que el anterior', () => {
    const pitch = (index: number): number => {
      const layer = recipe('egipto-arpa', { index }).layers[0]!;
      return layer.kind === 'tone' ? (layer.freq as number) : 0;
    };
    for (let i = 1; i < 5; i++) expect(pitch(i)).toBeGreaterThan(pitch(i - 1));
  });

  it('hay 12 signos distintos', () => {
    expect(new Set(SIGNS).size).toBe(12);
  });
});

describe('el puente de los escribas en el nivel', () => {
  it('el nivel 2 lleva tres, y el primero lo enseña Lalo', () => {
    expect(second!.challenges.map((c) => [c.kind, c.demo])).toEqual([['scribe-bridge', true], ['scribe-bridge', false], ['scribe-bridge', false]]);
  });

  it('el hueco no se salta, ni desde el suelo ni desde el último bloque', () => {
    expect(CHALLENGE_SHAPES['scribe-bridge'].holds!(NORMAL_JUMP)).toBe(true);
  });
});

describe('la barca del Nilo en el nivel', () => {
  it('el nivel 3 lleva tres, y la primera la enseña Lalo', () => {
    expect(third!.challenges.map((c) => [c.kind, c.demo])).toEqual([['nile-boat', true], ['nile-boat', false], ['nile-boat', false]]);
  });

  it('el río no se salta, ni desde la barca ni desde el último bloque', () => {
    expect(CHALLENGE_SHAPES['nile-boat'].holds!(NORMAL_JUMP)).toBe(true);
  });
});
