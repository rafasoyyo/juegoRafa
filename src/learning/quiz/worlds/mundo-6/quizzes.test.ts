import { describe, expect, it } from 'vitest';
import { ROMAN_VALUE } from '../../../challenges/road-slabs';
import { createRng } from '../../rng';
import { hasSkill, skillProblems } from '../../skills';
import { resultOf } from '../../sums';
import { questionKey, type AgeBand, type Question, type QuizContext, type Visual } from '../../types';
import { MAX_SUM } from './choice';
import type { QUIZ_KINDS } from './kinds';
import { QUIZZES } from './quizzes';

type Kind = (typeof QUIZ_KINDS)[number];
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
/** Las que cambian la tercera pregunta, y en qué franjas (`docs/MUNDO-6.md`). */
const WITH_SKILL: Partial<Record<Kind, readonly AgeBand[]>> = {
  'equal-rows': ['big'],
  'count-pairs': ['medium'],
  fives: ['medium'],
  'same-boxes': ['medium', 'big'],
  'tens-ones': ['big'],
  'how-many-groups': ['medium', 'big'],
  'mosaic-count': ['medium', 'big'],
  leftover: ['medium', 'big'],
  'roman-signs': ['big'],
  'water-jars': ['medium', 'big'],
};
const REVIEW: Kind = 'roman-review';
const SKILLS = { sums: 'add', reading: 'words', max: MAX_SUM } as const;

const quiz = (kind: Kind, band: AgeBand, seed: number): Question[] => QUIZZES[kind].generate(band, createRng(seed), {} as QuizContext);
const all = (kind: Kind, band: AgeBand, skill = false): Question[] => SEEDS.flatMap((s) => quiz(kind, band, s)).filter((q) => hasSkill(q) === skill);

function of<T extends Visual['type']>(v: Visual | undefined, type: T): Extract<Visual, { type: T }> {
  expect(v?.type).toBe(type);
  return v as Extract<Visual, { type: T }>;
}
const model = <T extends Visual['type']>(q: Question, type: T): Extract<Visual, { type: T }> => of(q.prompt.items[0], type);
const right = (q: Question): number => (q.answer.form === 'choice' ? q.answer.correct[0]! : -1);

/** Cuántas cosas enseña una respuesta. */
function amount(v: Visual): number {
  switch (v.type) {
    case 'digit':
    case 'dots':
      return v.value;
    case 'roma-things':
      return v.n;
    case 'roma-ranks':
      return v.rows.reduce((a, b) => a + b, 0);
    case 'roma-groups':
      return v.groups * v.size + v.loose;
    case 'roma-hands':
      return v.hands * 5 + v.loose;
    case 'roma-crates':
      return v.counts.reduce((a, b) => a + b, 0);
    case 'roma-mosaic':
      return v.rows.flat().length;
    case 'roma-jar':
      return v.level;
    case 'roma-arch':
      return v.courses * v.stones;
    default:
      throw new Error(v.type);
  }
}
/** La única respuesta con esa cantidad es la que vale. */
const wins = (q: Question, value: number): void => expect(q.options.map((o) => amount(o.visual) === value)).toEqual(q.options.map((_, i) => i === right(q)));

describe.each((Object.keys(QUIZZES) as Kind[]).filter((k) => k !== REVIEW))('%s', (kind) => {
  it.each(BANDS)('%s: tres preguntas distintas con una sola respuesta', (band) => {
    for (const seed of SEEDS) {
      const qs = quiz(kind, band, seed);
      expect(new Set(qs.map(questionKey)).size).toBe(3);
      for (const q of qs) {
        expect(q.kind).toBe(kind);
        expect(new Set(q.options.map((o) => o.key)).size).toBe(q.options.length);
        expect(q.options[right(q)]).toBeDefined();
      }
      expect(qs.map(hasSkill)).toEqual([false, false, WITH_SKILL[kind]?.includes(band) ?? false]);
      expect(skillProblems(qs, band, SKILLS)).toEqual([]);
    }
    expect(quiz(kind, band, 7)).toEqual(quiz(kind, band, 7));
  });

  it('la tercera: la cuenta da lo que se elige', () => {
    for (const band of ['medium', 'big'] as const) {
      for (const q of all(kind, band, true)) {
        const v = q.prompt.items[0]!;
        const o = v.type === 'operation' ? v : v.type === 'roma-sum' ? v.sum : null;
        if (o) wins(q, resultOf(o));
      }
    }
  });
});

describe('cada prueba pregunta por lo suyo', () => {
  it('Filas iguales', () => {
    for (const q of all('equal-rows', 'small')) wins(q, model(q, 'roma-ranks').rows[0]!);
    for (const band of ['medium', 'big'] as const) {
      for (const q of all('equal-rows', band)) {
        const { rows } = model(q, 'roma-ranks');
        expect(rows).toHaveLength(band === 'big' ? 3 : 2);
        wins(q, rows.reduce((n, r) => n + Math.max(...rows) - r, 0));
      }
    }
  });

  it.each([['small', 2, 4], ['medium', 4, 10], ['big', 10, 20]] as const)('De dos en dos, %s: de %i a %i', (band, from, to) => {
    for (const q of all('count-pairs', band)) {
      const n = amount(model(q, 'roma-groups'));
      expect(n >= from && n <= to).toBe(true);
      wins(q, n);
      // Contar parejas en vez de sandalias es el error que se ofrece.
      if (band !== 'small') expect(q.options.map((o) => amount(o.visual))).toContain(n / 2);
    }
  });

  it('Manos de cinco', () => {
    for (const q of all('fives', 'small')) wins(q, 5);
    for (const q of all('fives', 'medium')) wins(q, 10);
    for (const q of all('fives', 'big')) {
      expect(amount(model(q, 'roma-hands'))).toBeLessThanOrEqual(30);
      wins(q, amount(model(q, 'roma-hands')));
    }
  });

  it('Cajas con lo mismo', () => {
    for (const q of all('same-boxes', 'small')) wins(q, amount(model(q, 'roma-crates')));
    for (const q of all('same-boxes', 'medium')) {
      const { total, boxes } = model(q, 'roma-deal');
      const fair = q.options.map((o) => of(o.visual, 'roma-crates').counts).map((c) => c.length === boxes && new Set(c).size === 1 && c.reduce((a, b) => a + b, 0) === total);
      expect(fair).toEqual(q.options.map((_, i) => i === right(q)));
    }
    for (const q of all('same-boxes', 'big')) wins(q, model(q, 'roma-deal').total / model(q, 'roma-deal').boxes);
  });

  it('Decenas y sueltos', () => {
    for (const band of BANDS) {
      for (const q of all('tens-ones', band)) {
        const v = model(q, 'roma-groups');
        expect(v.size).toBe(band === 'small' ? v.size : 10);
        wins(q, amount(v));
        if (band === 'big') expect(q.options.map((o) => amount(o.visual))).toContain(v.loose * 10 + v.groups);
      }
    }
  });

  it('¿Cuántos grupos?', () => {
    for (const q of all('how-many-groups', 'small')) wins(q, model(q, 'roma-baskets').n);
    for (const band of ['medium', 'big'] as const) {
      for (const q of all('how-many-groups', band)) {
        const { n, size } = model(q, 'roma-ring');
        expect(n).toBeLessThanOrEqual(band === 'big' ? 20 : 9);
        wins(q, n / size);
      }
    }
  });

  it('Los arcos que siguen', () => {
    for (const band of BANDS) {
      for (const q of all('arch-pattern', band)) {
        const row = q.prompt.items.map((v) => amount(of(v, 'roma-arch')));
        const last = row.length - 1;
        expect(q.prompt.holeIndex).toBe(last);
        const next = band === 'small' ? row[last - 2]! : row[last - 1]! + (row[1]! - row[0]!);
        expect(row[last]).toBe(next);
        if (band !== 'small') expect(row[1]! - row[0]!).toBe(band === 'big' ? 5 : 2);
        wins(q, next);
      }
    }
  });

  it('El mosaico', () => {
    for (const q of all('mosaic-count', 'small')) wins(q, model(q, 'roma-mosaic').rows.flat().filter((c) => c === 'azul').length);
    for (const band of ['medium', 'big'] as const) for (const q of all('mosaic-count', band)) wins(q, amount(model(q, 'roma-mosaic')));
  });

  it('El que sobra', () => {
    for (const q of all('leftover', 'small')) {
      const { things } = model(q, 'roma-parade');
      const alone = q.options.map((o) => things.filter((t) => t === of(o.visual, 'roma-things').thing).length === 1);
      expect(alone).toEqual(q.options.map((_, i) => i === right(q)));
    }
    for (const q of all('leftover', 'medium')) expect(of(q.options[right(q)]!.visual, 'roma-groups').loose).toBe(model(q, 'roma-ranks').rows[0]! % 2);
    for (const q of all('leftover', 'big')) wins(q, model(q, 'roma-ring').n % 3);
  });

  it('I, V y X', () => {
    for (const q of all('roman-signs', 'small')) expect(amount(q.options[right(q)]!.visual) > 1).toBe(amount(model(q, 'roma-things')) > 1);
    for (const q of all('roman-signs', 'medium')) wins(q, amount(model(q, 'roma-groups')));
    for (const q of all('roman-signs', 'big')) {
      const { signs } = model(q, 'roma-signs');
      const n = signs.reduce((s, x) => s + ROMAN_VALUE[x], 0);
      expect(n).toBeLessThanOrEqual(20);
      wins(q, n);
    }
  });

  it('Las jarras del agua', () => {
    for (const q of all('water-jars', 'small')) wins(q, model(q, 'roma-jar-pair').level);
    for (const q of all('water-jars', 'medium')) wins(q, model(q, 'roma-pour').buckets! / model(q, 'roma-pour').per);
    for (const q of all('water-jars', 'big')) wins(q, model(q, 'roma-pour').per * 4);
    for (const q of all('water-jars', 'big', true)) wins(q, model(q, 'word').text === 'LLENA' ? 4 : 0);
  });
});

describe('Repaso de Roma', () => {
  it.each(BANDS)('%s: tres pruebas distintas, y solo la última puede ser de cuentas o de lectura', (band) => {
    const seen = new Set<string>();
    let skills = 0;
    for (const seed of SEEDS) {
      const qs = quiz(REVIEW, band, seed);
      expect(new Set(qs.map((q) => q.kind)).size).toBe(3);
      expect(qs.slice(0, 2).some(hasSkill)).toBe(false);
      if (hasSkill(qs[2]!)) skills += 1;
      for (const q of qs) seen.add(q.kind);
    }
    expect(seen.size).toBe(11);
    expect(seen.has(REVIEW)).toBe(false);
    expect(skills > 0).toBe(band !== 'small');
  });
});
