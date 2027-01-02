import { describe, expect, it } from 'vitest';
import { failRun, hitBlock, judge, passRun, solution, startChallenge, type AnswerRule } from './ladder';

/** Golpea `blocks` hasta que la respuesta acaba y devuelve cómo acabó y los golpes que contaron. */
function play(rule: AnswerRule, blocks: readonly number[]): { end: string; hits: number[] } {
  const hits: number[] = [];
  for (const b of blocks) {
    const r = judge(rule, hits, b);
    if (r === 'ignored') continue;
    hits.push(b);
    if (r !== 'partial') return { end: r, hits };
  }
  return { end: 'partial', hits };
}

describe('maneras de responder', () => {
  it('uno: un golpe responde', () => {
    const rule: AnswerRule = { mode: 'uno', correct: 1 };
    expect(play(rule, [1]).end).toBe('right');
    expect(play(rule, [0]).end).toBe('wrong');
    expect(solution(rule)).toEqual([1]);
  });

  it('orden: se comprueba al completar la secuencia', () => {
    const rule: AnswerRule = { mode: 'orden', sequence: [2, 0, 1] };
    expect(play(rule, [2, 0]).end).toBe('partial');
    expect(play(rule, [2, 0, 1]).end).toBe('right');
    expect(play(rule, [0, 2]).end).toBe('partial');
    expect(play(rule, [0, 2, 1]).end).toBe('wrong');
    expect(solution(rule, [2])).toEqual([0, 1]);
    expect(solution(rule, [0])).toEqual([]);
  });

  it('orden: repetir un bloque solo cuenta si la secuencia lo repite', () => {
    expect(play({ mode: 'orden', sequence: [2, 0] }, [2, 2, 0])).toEqual({ end: 'right', hits: [2, 0] });
    expect(play({ mode: 'orden', sequence: [1, 1, 0] }, [1, 1, 0]).end).toBe('right');
  });

  it('suma: llegar justo acierta y pasarse falla', () => {
    const rule: AnswerRule = { mode: 'suma', amounts: [3, 4, 2], target: 5 };
    expect(play(rule, [0]).end).toBe('partial');
    expect(play(rule, [0, 2]).end).toBe('right');
    expect(play(rule, [0, 1]).end).toBe('wrong');
  });

  it('suma: con golpes contados, gastarlos sin llegar también falla', () => {
    const rule: AnswerRule = { mode: 'suma', amounts: [1, 2, 5], target: 7, maxHits: 2 };
    expect(play(rule, [2, 1]).end).toBe('right');
    expect(play(rule, [0, 0]).end).toBe('wrong');
  });

  it('suma: Lalo usa los golpes justos, también a medias', () => {
    const amounts = [1, 2, 5];
    for (let target = 1; target <= 20; target++) {
      const rule: AnswerRule = { mode: 'suma', amounts, target };
      expect(play(rule, solution(rule)).end).toBe('right');
    }
    expect(solution({ mode: 'suma', amounts, target: 8 })).toEqual([2, 1, 0]);
    expect(solution({ mode: 'suma', amounts, target: 8 }, [0])).toEqual([2, 1]);
    // Con 4 y 3 el mayor primero no llega a 6: hay que probar.
    expect(solution({ mode: 'suma', amounts: [4, 3], target: 6 })).toEqual([1, 1]);
    expect(solution({ mode: 'suma', amounts: [5], target: 6 })).toEqual([]);
  });
});

describe('cuenta de fallos', () => {
  it('es la misma por bloques que por respuestas enteras, y empieza de cero en cada reto', () => {
    const a = startChallenge(1);
    const b = startChallenge(0);
    for (let i = 0; i < 3; i++) expect(failRun(b)).toBe(hitBlock(a, 0));
    expect(b.solved && !b.firstTry).toBe(true);
    expect(failRun(b)).toBe('ignored');
    expect(passRun(b)).toBe('ignored');
    const next = startChallenge(0);
    expect(passRun(next)).toBe('correct');
    expect(next.firstTry).toBe(true);
  });
});
