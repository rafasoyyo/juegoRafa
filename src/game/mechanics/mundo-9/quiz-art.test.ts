import { expect, it } from 'vitest';
import { createRng } from '../../../learning/quiz/rng';
import type { QuizContext } from '../../../learning/quiz/types';
import { QUIZZES } from '../../../learning/quiz/worlds/mundo-9/quizzes';
import { SHEETS } from './sheets';

/** Nombres de casilla que aparecen en cualquier parte de una pregunta. */
function names(data: unknown, key = ''): string[] {
  if (typeof data === 'string') return ['art', 'arts', 'hidden', 'drawing'].includes(key) ? [data] : [];
  if (typeof data !== 'object' || data === null) return [];
  return Object.entries(data).flatMap(([k, v]) => names(v, Array.isArray(data) ? key : k));
}

it('todos los dibujos de las pruebas están en las hojas', () => {
  const drawn = new Set(Object.values(SHEETS).flatMap((s) => s.names));
  const used = new Set<string>();
  for (const { generate } of Object.values(QUIZZES)) {
    for (const band of ['small', 'medium', 'big'] as const) for (let seed = 1; seed < 120; seed++) for (const n of names(generate(band, createRng(seed), {} as QuizContext))) used.add(n);
  }
  expect(used.size).toBeGreaterThan(80);
  expect([...used].filter((n) => !drawn.has(n))).toEqual([]);
});
