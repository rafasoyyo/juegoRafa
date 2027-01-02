import { describe, expect, it } from 'vitest';
import { generateQuiz } from './index';
import { createRng } from './rng';
import { SPOKEN_MAX_WORDS, spokenHelp } from './spoken-help';
import { QUIZ_KINDS, type AgeBand, type Question, type QuizContext, type QuizKind } from './types';

const BANDS: AgeBand[] = ['small', 'medium', 'big'];
const CTX: QuizContext = {
  alias: 'LUCIA',
  ambients: ['prado', 'flores', 'bosque', 'noche'],
  recap: { level: 6, ambient: 'noche', hedgehogs: 3, bees: 2, cookies: 5, blocksHit: 5, blocksTotal: 10 },
};

function questions(kind: QuizKind): Question[] {
  return BANDS.flatMap((band) => Array.from({ length: 40 }, (_, i) => generateQuiz(kind, band, createRng(i + 1), CTX)).flat());
}

describe('lo que dice Lalo en voz alta', () => {
  it('toda pregunta tiene frase corta, sin el nombre del niño', () => {
    for (const kind of QUIZ_KINDS) {
      for (const q of questions(kind)) {
        const text = spokenHelp(q);
        expect(text.trim(), kind).not.toBe('');
        expect(text.split(/\s+/).length, `${kind}: ${text}`).toBeLessThanOrEqual(SPOKEN_MAX_WORDS);
        expect(text.toUpperCase(), kind).not.toContain(CTX.alias);
      }
    }
  });

  it('le habla al niño, no al adulto', () => {
    for (const kind of QUIZ_KINDS) {
      for (const q of questions(kind)) expect(spokenHelp(q), kind).not.toMatch(/\b(contad|juntad|recorred|recordad|miradlo|enséñale|dígalas)\b/i);
    }
  });

  it('pide lo mismo que la pregunta: más o menos', () => {
    for (const kind of ['compare', 'biggest'] as const) {
      for (const q of questions(kind)) {
        const size = (id: number): number => {
          const v = q.options[id]!.visual;
          return v.type === 'objects' ? v.count : v.type === 'digit' || v.type === 'dots' ? v.value : NaN;
        };
        const right = q.answer.form === 'choice' ? size(q.answer.correct[0]!) : NaN;
        const isMax = right === Math.max(...q.options.map((o) => size(o.id)));
        expect(/más grande|hay más/.test(spokenHelp(q))).toBe(isMax);
      }
    }
  });

  it('pide lo mismo que la pregunta: antes, después o en medio', () => {
    const texts = questions('neighbor').map((q) => {
      const last = q.prompt.items.length - 1;
      const where = q.prompt.holeIndex === 0 ? 'antes' : q.prompt.holeIndex === last ? 'después' : 'en medio';
      expect(spokenHelp(q)).toContain(where);
      return where;
    });
    expect(new Set(texts).size).toBe(3);
  });

  it('al leer una palabra, Lalo no la dice', () => {
    for (const kind of QUIZ_KINDS) {
      for (const q of questions(kind)) {
        const v = q.prompt.items[0];
        if (v?.type === 'word') expect(spokenHelp(q).toLowerCase()).not.toContain(v.text.toLowerCase());
      }
    }
  });
});
