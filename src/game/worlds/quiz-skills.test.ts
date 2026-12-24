/** Vigila en todos los mundos la regla de cuentas y lectura de la bandera (spec `flag-quiz`). */

import { describe, expect, it } from 'vitest';
import { createRng, generateCastleQuiz, generateQuiz, skillProblems, type AgeBand, type Question, type QuizContext, type QuizSkills } from '../../learning/quiz';
import { makeOperation, operationQuestion } from '../../learning/quiz/sums';
import { castleQuizPools } from '../castle/castle';
import { WORLDS } from './registry';

const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1);

/** Lo que hace falta de un mundo, para poder probar también uno inventado. */
interface QuizWorld {
  levelCount: number;
  quizSkills?: QuizSkills;
  quiz(level: number, band: AgeBand, seed: number): Question[];
}

function problems(world: QuizWorld): string[] {
  const out = new Set<string>();
  for (let level = 1; level <= world.levelCount; level++) {
    for (const band of BANDS) {
      for (const seed of SEEDS) for (const p of skillProblems(world.quiz(level, band, seed), band, world.quizSkills)) out.add(`nivel ${level}, ${band}: ${p}`);
    }
  }
  return [...out];
}

describe.each(WORLDS.map((w) => [w.id, w] as const))('cuentas y lectura en %s', (_id, world) => {
  const ambients = [...new Set(world.levels.map((l) => l.ambient))];
  const ctx = (level: number): QuizContext => ({
    alias: 'RUFO',
    recap: { level, ambient: world.levels[level - 1]!.ambient, hedgehogs: 1, bees: 2, cookies: 3, blocksHit: 2, blocksTotal: 4 },
    ambients,
  });

  it('las pruebas de la bandera cumplen sus límites', () => {
    const quiz = (level: number, band: AgeBand, seed: number): Question[] => generateQuiz(world.quizFor(level), band, createRng(seed), ctx(level));
    expect(problems({ levelCount: world.levelCount, quizSkills: world.quizSkills, quiz })).toEqual([]);
  });

  it('las preguntas del castillo, también', () => {
    if (!world.castle) return;
    const pools = castleQuizPools(world.castle);
    const quiz = (_level: number, band: AgeBand, seed: number): Question[] => generateCastleQuiz(pools, band, createRng(seed), ctx(world.levelCount));
    expect(problems({ levelCount: 1, quizSkills: world.quizSkills, quiz })).toEqual([]);
  });
});

describe('un mundo inventado', () => {
  const quiz = (_level: number, band: AgeBand, seed: number): Question[] => {
    const rng = createRng(seed);
    const [a, b] = generateQuiz('shapes', band, rng, {} as QuizContext);
    const skill = band === 'small' ? 'medium' : band;
    return [a!, b!, operationQuestion('shapes', skill, rng, makeOperation(rng, 'add', skill, band === 'big' ? 20 : 10), { type: 'object', object: 'cookie' })];
  };

  it('falla si pone cuentas a los pequeños, si pasa de su tope o si no las admite', () => {
    const found = problems({ levelCount: 1, quizSkills: { sums: 'add', reading: 'words', max: { medium: 5, big: 10 } }, quiz }).join('\n');
    expect(found).toMatch(/small.*3 a 4 años/);
    expect(found).toMatch(/medium.*pasa de 5/);
    expect(found).toMatch(/big.*pasa de 10/);
    expect(problems({ levelCount: 1, quiz }).join('\n')).toMatch(/no admite/);
  });
});
