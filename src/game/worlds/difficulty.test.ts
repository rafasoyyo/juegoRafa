import { describe, expect, it } from 'vitest';
import type { AgeBand } from '../../learning/quiz/types';
import { each } from '../challenges/mechanic';
import type { ChallengeKind, LevelData } from '../levels/types';
import { borrowedRivals, challengeGrade, difficultyErrors, type Measured } from './difficulty';
import { WORLDS } from './registry';

/** Mundo inventado: `retos[i]` son los tipos de reto del nivel `i + 1`. */
function invented(rivales: number[], fosos: number[], retos: ChallengeKind[][]): Measured {
  return {
    id: 'inventado' as Measured['id'],
    levels: retos.map((kinds) => ({ challenges: kinds.map((kind) => ({ kind })) }) as unknown as LevelData),
    enemies: { perLevel: rivales, kinds: [{ kind: 'hedgehog', fromLevel: 1 }] },
    course: { spikesPerLevel: fosos } as unknown as Measured['course'],
  };
}

const A: ChallengeKind = 'count';
const B: ChallengeKind = 'bridge';

describe('difficultyErrors', () => {
  it('nada que decir si todo se mantiene o sube', () => {
    expect(difficultyErrors(invented([2, 3, 3], [0, 0, 2], [[A], [A], [A, A]]), [invented([2, 2, 3], [0, 0, 2], [[A], [A], [A]])])).toEqual([]);
  });

  it('dice en qué nivel baja dentro del mundo', () => {
    expect(difficultyErrors(invented([2, 5, 4], [0, 3, 2], [[A], [A, A, A], [A, A]]), [])).toEqual([
      'inventado: el nivel 3 tiene menos rivales (4) que el 2 (5)',
      'inventado: el nivel 3 tiene menos fosos (2) que el 2 (3)',
      'inventado: el nivel 3 tiene menos retos (2) que el 2 (3)',
    ]);
  });

  it('el último nivel tiene más de todo que el primero', () => {
    expect(difficultyErrors(invented([2, 2], [0, 1], [[A], [A, A]]), [])).toEqual(['inventado: el nivel 2 no tiene más rivales que el 1']);
  });

  it('dice en qué nivel tiene menos que un mundo anterior', () => {
    const isla = WORLDS[2]!;
    const flat = invented(isla.enemies.perLevel.map((n, i) => (i === 0 ? n - 1 : n)), [...isla.course.spikesPerLevel], isla.levels.map((_, i) => (i < 6 ? [A] : [A, A])));
    expect(difficultyErrors(flat, [isla])).toEqual([`inventado: el nivel 1 tiene menos rivales (1) que el de ${isla.id} (2)`]);
  });
});

describe('borrowedRivals', () => {
  it('avisa de los rivales de los mundos 1 a 3', () => {
    expect(borrowedRivals(invented([1], [0], [[A]]), WORLDS)).toEqual(['hedgehog']);
  });
});

describe('challengeGrade', () => {
  const levels = invented([], [], Array.from({ length: 12 }, (_, i) => (i < 8 ? [A] : [A, B]))).levels;

  it('sale del primer nivel del mundo que lleva ese reto', () => {
    const world = { levels, risingDifficulty: true } as const;
    expect([1, 2, 9, 10, 12].map((n) => challengeGrade(world, A, n))).toEqual([1, 2, 2, 3, 3]);
    expect([9, 10, 11, 12].map((n) => challengeGrade(world, B, n))).toEqual([1, 2, 3, 3]);
    expect(challengeGrade(world, A, 'castle')).toBe(2);
  });

  it('sin la opción no hay grado', () => {
    expect(challengeGrade({ levels }, A, 12)).toBeUndefined();
  });

  it('llega al reto a través de `each`', () => {
    const plan = each((band: AgeBand, _rng, grade) => [band, grade]);
    expect(plan('medium', undefined as never, 3)(undefined as never)).toEqual(['medium', 3]);
    expect(plan('medium', undefined as never)(undefined as never)).toEqual(['medium', undefined]);
  });
});
