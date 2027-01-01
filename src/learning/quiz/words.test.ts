import { describe, expect, it } from 'vitest';
import { createRng } from './rng';
import { MAX_SENTENCE_WORDS } from './skills';
import { visualKey } from './types';
import { readingQuestion, SENTENCES, syllableCount, withSyllables, wordCount, WORDS } from './words';

describe('sílabas', () => {
  it.each([
    ['pan', 1], ['pez', 1], ['flor', 1], ['rey', 1], ['buey', 1],
    ['casa', 2], ['huevo', 2], ['rueda', 2], ['largo', 2], ['queso', 2], ['iglú', 2], ['leer', 2], ['búho', 2], ['día', 2], ['agua', 2], ['ciudad', 2],
    ['abeja', 3], ['estrella', 3], ['sandía', 3], ['jabalí', 3], ['guitarra', 3], ['VACÍA', 3], ['playero', 3],
    ['calabaza', 4], ['mariposa', 4],
  ])('%s tiene %i', (word, n) => {
    expect(syllableCount(word)).toBe(n);
  });
});

describe('listas de palabras y frases', () => {
  it.each([['palabras', WORDS], ['frases', SENTENCES]] as const)('%s: textos y dibujos distintos, en minúscula', (_n, list) => {
    expect(new Set(list.map((r) => r.text)).size).toBe(list.length);
    expect(new Set(list.map((r) => visualKey(r.picture))).size).toBe(list.length);
    for (const r of list) expect(r.text).toBe(r.text.toLocaleLowerCase('es'));
  });

  it('las palabras tienen tres sílabas como mucho y las frases, cinco palabras', () => {
    for (const r of WORDS) {
      expect(wordCount(r.text)).toBe(1);
      expect(syllableCount(r.text)).toBeLessThanOrEqual(3);
    }
    for (const r of SENTENCES) expect(wordCount(r.text)).toBeLessThanOrEqual(MAX_SENTENCE_WORDS);
  });

  it('hay palabras de sobra para los medianos', () => {
    expect(withSyllables(WORDS, 2).length).toBeGreaterThanOrEqual(6);
  });
});

describe('pregunta de lectura', () => {
  it.each([['medium', 3], ['big', 4]] as const)('%s: %i respuestas distintas y una buena', (band, n) => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = readingQuestion('count', band, createRng(seed), { letters: 'upper', list: withSyllables(WORDS, 2) });
      expect(q.options).toHaveLength(n);
      expect(new Set(q.options.map((o) => o.key)).size).toBe(n);
      const [model] = q.prompt.items;
      const [id] = q.answer.form === 'choice' ? q.answer.correct : [];
      const right = q.options[id!]!.visual;
      const [word, picture] = band === 'big' ? [model!, right] : [right, model!];
      expect(word.type === 'word' && visualKey(word.picture)).toBe(visualKey(picture));
      expect(word.type === 'word' && word.text).toBe(word.type === 'word' && word.text.toLocaleUpperCase('es'));
    }
  });

  it('acepta la palabra que hay que acertar', () => {
    const target = WORDS[3]!;
    const q = readingQuestion('count', 'big', createRng(1), { letters: 'lower', list: WORDS, target });
    expect(q.prompt.items).toEqual([{ type: 'word', text: target.text, picture: target.picture, show: false }]);
  });
});
