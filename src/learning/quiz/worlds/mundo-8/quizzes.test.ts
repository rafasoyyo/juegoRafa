import { describe, expect, it } from 'vitest';
import { fairParts, isFair, sum, WHOLE } from '../../../challenges/fractions';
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
/** Las que cambian la tercera pregunta desde los 5 años: cuentas o lectura (`docs/MUNDO-8.md`). */
const WITH_SKILL: readonly Kind[] = ['half-or-whole', 'fair-share', 'half-group', 'banner-match', 'double-it', 'ring-score'];
const REVIEW: Kind = 'knights-review';
const SKILLS = { sums: 'multiply', reading: 'sentences', max: MAX_SUM } as const;

const quiz = (kind: Kind, band: AgeBand, seed: number): Question[] => QUIZZES[kind].generate(band, createRng(seed), {} as QuizContext);
const all = (kind: Kind, band: AgeBand, skill = false): Question[] => SEEDS.flatMap((s) => quiz(kind, band, s)).filter((q) => hasSkill(q) === skill);

function of<T extends Visual['type']>(v: Visual | undefined, type: T): Extract<Visual, { type: T }> {
  expect(v?.type).toBe(type);
  return v as Extract<Visual, { type: T }>;
}
const model = <T extends Visual['type']>(q: Question, type: T): Extract<Visual, { type: T }> => of(q.prompt.items[0], type);
/** La única respuesta que cumple `ok` es la que vale. */
const wins = (q: Question, ok: (v: Visual) => boolean): void => {
  const right = q.answer.form === 'choice' ? q.answer.correct : [];
  expect(q.options.map((o) => ok(o.visual))).toEqual(q.options.map((_, i) => right.includes(i)));
};
const amount = (v: Visual): number => {
  if (v.type === 'digit' || v.type === 'dots') return v.value;
  if (v.type === 'caballeros-things' || v.type === 'caballeros-plate') return v.n;
  throw new Error(v.type);
};
const size = (v: Visual): number => (v.type === 'caballeros-round' ? WHOLE : sum(of(v, 'caballeros-pieces').sizes));
const gap = (v: Extract<Visual, { type: 'caballeros-round' }>): number => sum(v.gaps!.map((i) => v.cut[i]!));

describe.each((Object.keys(QUIZZES) as Kind[]).filter((k) => k !== REVIEW))('%s', (kind) => {
  it.each(BANDS)('%s: tres preguntas distintas con una sola solución', (band) => {
    for (const seed of SEEDS) {
      const qs = quiz(kind, band, seed);
      expect(new Set(qs.map((q) => questionKey(q) + JSON.stringify(q.prompt.scene ?? '')))).toHaveLength(3);
      for (const q of qs) {
        expect(q.kind).toBe(kind);
        expect(new Set(q.options.map((o) => o.key)).size).toBe(q.options.length);
      }
      expect(qs.map(hasSkill)).toEqual([false, false, band !== 'small' && WITH_SKILL.includes(kind)]);
      expect(skillProblems(qs, band, SKILLS)).toEqual([]);
    }
    expect(quiz(kind, band, 7)).toEqual(quiz(kind, band, 7));
  });

  it('la tercera: la cuenta da lo que se elige', () => {
    for (const band of ['medium', 'big'] as const) {
      for (const q of all(kind, band, true)) {
        const v = q.prompt.items[0]!;
        if (v.type === 'operation') wins(q, (o) => amount(o) === resultOf(v));
      }
    }
  });
});

describe('cada prueba pregunta por lo suyo', () => {
  it('Entero o partido', () => {
    for (const q of all('half-or-whole', 'small')) wins(q, (v) => of(v, 'caballeros-round').cut.length === model(q, 'caballeros-round').cut.length);
    for (const band of ['medium', 'big'] as const) for (const q of all('half-or-whole', band)) wins(q, (v) => size(v) === gap(model(q, 'caballeros-round')));
  });

  it('Partes iguales', () => {
    for (const q of all('fair-share', 'small')) wins(q, (v) => of(v, 'caballeros-equal').same === isFair(model(q, 'caballeros-round').cut));
    for (const band of ['medium', 'big'] as const) {
      for (const q of all('fair-share', band)) {
        wins(q, (v) => {
          const { cut } = of(v, 'caballeros-round');
          return isFair(cut) && cut.length === model(q, 'caballeros-guests').n;
        });
      }
    }
  });

  it('La mitad que falta', () => {
    for (const band of BANDS) for (const q of all('other-half', band)) wins(q, (v) => size(v) === gap(model(q, 'caballeros-round')));
    for (const q of all('other-half', 'big')) for (const o of q.options) expect(new Set(of(o.visual, 'caballeros-pieces').sizes).size).toBe(2);
  });

  it('La mitad del grupo y el doble', () => {
    for (const q of all('half-group', 'small')) wins(q, (v) => amount(v) === 1);
    for (const q of all('double-it', 'small')) wins(q, (v) => of(v, 'caballeros-things').thing === model(q, 'caballeros-pair').thing);
    for (const [band, top] of [['medium', 8], ['big', 20]] as const) {
      for (const q of all('half-group', band)) {
        const { n } = model(q, 'caballeros-ratio');
        expect(n).toBeLessThanOrEqual(top);
        wins(q, (v) => amount(v) === n / 2);
      }
    }
    for (const band of ['medium', 'big'] as const) {
      for (const q of all('double-it', band)) {
        const n = model(q, 'caballeros-ratio').n * 2;
        expect(n).toBeLessThanOrEqual(MAX_SUM[band]);
        wins(q, (v) => amount(v) === n);
      }
    }
  });

  it('El estandarte igual', () => {
    for (const band of ['small', 'medium'] as const) {
      for (const q of all('banner-match', band)) {
        wins(q, (v) => of(v, 'caballeros-banner').n === model(q, 'caballeros-banner').n);
        expect(q.options.every((o) => (of(o.visual, 'caballeros-banner').angle === 0) === (band === 'small'))).toBe(true);
      }
    }
    for (const q of all('banner-match', 'big')) {
      const { cut, color } = model(q, 'caballeros-square');
      wins(q, (v) => fairParts(of(v, 'caballeros-square').cut) === fairParts(cut));
      expect(q.options.every((o) => of(o.visual, 'caballeros-square').color === color && of(o.visual, 'caballeros-square').cut !== cut)).toBe(true);
    }
  });

  it('¿Qué trozo es mayor?', () => {
    for (const band of ['small', 'medium'] as const) {
      for (const q of all('bigger-piece', band)) {
        const pick = model(q, 'caballeros-bars').ask === 'mayor' ? Math.max : Math.min;
        wins(q, (v) => size(v) === pick(...q.options.map((o) => size(o.visual))));
      }
    }
    for (const q of all('bigger-piece', 'big')) {
      if (q.answer.form !== 'multi') throw new Error(q.answer.form);
      const sizes = q.answer.targets.map((id) => size(q.options[id]!.visual));
      expect(sizes).toEqual(model(q, 'caballeros-stairs').order === 'baja' ? [6, 4, 3] : [3, 4, 6]);
    }
  });

  it('Los sitios de la mesa', () => {
    for (const band of BANDS) {
      for (const q of all('round-seats', band)) {
        const s = q.prompt.scene;
        if (s?.kind !== 'round-seats') throw new Error(s?.kind);
        const ids = q.answer.form === 'multi' ? q.answer.targets : q.answer.form === 'choice' ? q.answer.correct : [];
        const right = ids.map((id) => of(q.options[id]!.visual, 'caballeros-seat').n);
        expect(right).not.toContain(s.fox);
        if (band === 'small') expect([s.fox, ...s.taken, ...right].sort((a, b) => a! - b!)).toEqual(Array.from({ length: s.seats }, (_, i) => i));
        else if (band === 'medium') expect((right[0]! - s.fox! + s.seats) % s.seats).toBe(s.seats / 2);
        else expect([s.fox!, ...right].map((n) => (n - s.fox! + s.seats) % s.seats)).toEqual([0, 1, 2, 3].map((k) => (k * s.seats) / 4));
      }
    }
  });

  it('Las anillas', () => {
    for (const q of all('ring-score', 'small')) wins(q, (v) => amount(v) === model(q, 'caballeros-posts').posts[0]!.length);
    for (const q of all('ring-score', 'medium')) {
      wins(q, (v) => {
        const rings = of(v, 'caballeros-posts').posts[0]!;
        return rings.filter((r) => r === 'roja').length * 2 === rings.length;
      });
    }
    for (const q of all('ring-score', 'big')) wins(q, (v) => amount(v) === model(q, 'caballeros-posts').posts.flat().length);
  });

  it('Haz un entero', () => {
    for (const band of BANDS) for (const q of all('build-whole', band)) wins(q, (v) => size(v) === WHOLE);
  });
});

describe('Repaso del torneo', () => {
  it.each(BANDS)('%s: tres pruebas distintas y, desde los 5 años, la última de cuentas o de lectura', (band) => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const qs = quiz(REVIEW, band, seed);
      expect(new Set(qs.map((q) => q.kind)).size).toBe(3);
      expect(qs.map(hasSkill)).toEqual([false, false, band !== 'small']);
      for (const q of qs) seen.add(q.kind);
    }
    expect(seen.size).toBe(11);
  });
});
