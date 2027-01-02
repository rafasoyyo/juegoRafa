import { describe, expect, it } from 'vitest';
import { createRng } from '../../rng';
import { hasSkill, skillProblems } from '../../skills';
import { resultOf } from '../../sums';
import { questionKey, type AgeBand, type Question, type QuizContext, type Visual } from '../../types';
import { MAX_SUM, sumOf } from './choice';
import type { QUIZ_KINDS } from './kinds';
import { BOARD, landing } from './making';
import { QUIZZES } from './quizzes';

type Kind = (typeof QUIZ_KINDS)[number];
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
/** Las que cambian la tercera pregunta (`docs/MUNDO-7.md`, «Cuentas escritas y primeras lecturas»). */
const WITH_SKILL: readonly Kind[] = ['pay-exact', 'camels-left', 'join-baskets', 'missing-tile'];
const REVIEW: Kind = 'garden-review';
const SKILLS = { sums: 'add', reading: 'words', max: MAX_SUM } as const;

const quiz = (kind: Kind, band: AgeBand, seed: number): Question[] => QUIZZES[kind].generate(band, createRng(seed), {} as QuizContext);
const all = (kind: Kind, band: AgeBand, skill = false): Question[] => SEEDS.flatMap((s) => quiz(kind, band, s)).filter((q) => hasSkill(q) === skill);

function of<T extends Visual['type']>(v: Visual | undefined, type: T): Extract<Visual, { type: T }> {
  expect(v?.type).toBe(type);
  return v as Extract<Visual, { type: T }>;
}
const model = <T extends Visual['type']>(q: Question, type: T): Extract<Visual, { type: T }> => of(q.prompt.items[0], type);
const right = (q: Question): number => (q.answer.form === 'choice' ? q.answer.correct[0]! : -1);
/** La única respuesta que lo cumple es la que vale. */
const only = (q: Question, holds: (v: Visual) => boolean): void => expect(q.options.map((o) => holds(o.visual))).toEqual(q.options.map((_, i) => i === right(q)));

/** Cuánto vale una respuesta. */
function amount(v: Visual): number {
  switch (v.type) {
    case 'digit':
    case 'dots':
      return v.value;
    case 'arabes-weight':
      return v.n;
    case 'arabes-coins':
      return sumOf(v.coins);
    case 'arabes-groups':
      return sumOf(v.parts);
    case 'arabes-lamps':
      return sumOf(v.lamps.map((n) => n ?? 0));
    default:
      throw new Error(v.type);
  }
}
const wins = (q: Question, value: number): void => only(q, (v) => amount(v) === value);

describe.each((Object.keys(QUIZZES) as Kind[]).filter((k) => k !== REVIEW))('%s', (kind) => {
  it.each(BANDS)('%s: tres preguntas distintas con una sola respuesta', (band) => {
    for (const seed of SEEDS) {
      const qs = quiz(kind, band, seed);
      expect(new Set(qs.map(questionKey)).size).toBe(3);
      for (const q of qs) {
        expect(q.kind).toBe(kind);
        // Los azulejos de la pared se repiten: lo que no se repite es el bueno.
        const same = q.options.filter((o) => o.key === q.options[right(q)]!.key);
        expect(same).toHaveLength(1);
        if (q.hint !== 'misfit') expect(new Set(q.options.map((o) => o.key)).size).toBe(q.options.length);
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
        if (v.type === 'operation') wins(q, resultOf(v));
      }
    }
  });
});

describe('cada prueba pregunta por lo suyo', () => {
  it.each([['small', 5, 1], ['medium', 10, 1], ['big', 50, 10]] as const)('Uno más, %s: hasta %i, de %i en %i', (band, max, step) => {
    const ways = new Set<number>();
    for (const q of all('one-more', band)) {
      const { n, by } = model(q, 'arabes-change');
      expect(Math.abs(by)).toBe(step);
      expect(Math.max(n, n + by)).toBeLessThanOrEqual(max);
      expect(Math.min(n, n + by)).toBeGreaterThan(0);
      ways.add(Math.sign(by));
      wins(q, n + by);
      if (band !== 'big') expect(q.options.map((o) => amount(o.visual))).toContain(n);
    }
    expect([...ways].sort()).toEqual(band === 'small' ? [1] : [-1, 1]);
  });

  it.each([['small', 4], ['medium', 10], ['big', 20]] as const)('Pesa lo mismo, %s: hasta %i', (band, max) => {
    for (const q of all('scale-equal', band)) {
      const { have, full } = model(q, 'arabes-balance');
      expect(full).toBeLessThanOrEqual(max);
      expect(have > 0).toBe(band !== 'small');
      wins(q, full - have);
    }
  });

  it('Paga justo', () => {
    for (const q of all('pay-exact', 'small')) {
      expect(model(q, 'arabes-price').price).toBeLessThanOrEqual(3);
      expect(q.options.flatMap((o) => of(o.visual, 'arabes-coins').coins).every((c) => c === 1)).toBe(true);
      wins(q, model(q, 'arabes-price').price);
    }
    for (const q of all('pay-exact', 'medium')) {
      expect(model(q, 'arabes-price').price).toBeLessThanOrEqual(10);
      wins(q, model(q, 'arabes-price').price);
    }
    // Otras monedas que valen lo mismo, nunca las mismas.
    for (const q of all('pay-exact', 'big')) {
      wins(q, sumOf(model(q, 'arabes-coins').coins));
      expect(q.options[right(q)]!.visual).not.toEqual(model(q, 'arabes-coins'));
    }
    for (const band of BANDS) for (const q of all('pay-exact', band)) for (const o of q.options) expect(of(o.visual, 'arabes-coins').coins.length).toBeLessThanOrEqual(7);
  });

  it.each([['small', 4], ['medium', 10], ['big', 20]] as const)('Los que se van, %s: hasta %i', (band, max) => {
    for (const q of all('camels-left', band)) {
      const { n, leave } = model(q, 'arabes-camels');
      expect(n).toBeLessThanOrEqual(max);
      wins(q, n - leave);
    }
    for (const q of all('camels-left', band, true)) expect(of(q.prompt.items[0], 'operation').op).toBe('sub');
  });

  it.each([['small', 3], ['medium', 10], ['big', 20]] as const)('Se juntan las cestas, %s: hasta %i', (band, max) => {
    for (const q of all('join-baskets', band)) {
      const { a, b } = model(q, 'arabes-baskets');
      expect(a + b).toBeLessThanOrEqual(max);
      expect(Math.min(a, b)).toBeGreaterThan(0);
      wins(q, a + b);
    }
    for (const q of all('join-baskets', band, true)) expect(of(q.prompt.items[0], 'operation').op).toBe('add');
  });

  it.each([['small', 3], ['medium', 8], ['big', 15]] as const)('¿Cuántos hay debajo?, %s: hasta %i', (band, max) => {
    for (const q of all('hidden-dates', band)) {
      const { total, seen } = model(q, 'arabes-cover');
      expect(total).toBeLessThanOrEqual(max);
      expect(seen).toBeGreaterThan(0);
      wins(q, total - seen);
    }
  });

  it('La estrella que falta', () => {
    for (const q of all('missing-tile', 'small')) {
      const { tiles } = model(q, 'arabes-tiles');
      expect(q.options.every((o) => o.place === 'scene')).toBe(true);
      expect(tiles.filter((t) => t === tiles[right(q)])).toHaveLength(1);
    }
    for (const q of all('missing-tile', 'medium')) {
      const { tiles } = model(q, 'arabes-tiles');
      only(q, (v) => of(v, 'arabes-tile').look === tiles[tiles.length - 1]);
      // El que falta se ha visto antes, y la trama se ve entera al menos una vez.
      expect(tiles.slice(0, -1)).toContain(tiles[tiles.length - 1]);
    }
    for (const q of all('missing-tile', 'big')) {
      const { at } = model(q, 'arabes-star-gap');
      only(q, (v) => of(v, 'arabes-piece').at === at && of(v, 'arabes-piece').color === at % 2);
    }
  });

  it('El tablero', () => {
    for (const q of all('chess-path', 'small')) {
      const { cells } = model(q, 'arabes-strip');
      const hole = cells.indexOf(null);
      only(q, (v) => of(v, 'arabes-square').color !== cells[hole - 1] && of(v, 'arabes-square').color !== cells[hole + 1]);
    }
    for (const band of ['medium', 'big'] as const) {
      for (const q of all('chess-path', band)) {
        const { start, moves } = model(q, 'arabes-path');
        expect(q.options).toHaveLength(BOARD);
        expect(moves.map(Math.sign)).toEqual(band === 'big' ? [1, -1] : [1]);
        expect(start + Math.max(...moves)).toBeLessThan(BOARD);
        only(q, (v) => of(v, 'arabes-cell').at === landing(start, moves));
        expect(landing(start, moves)).not.toBe(start);
      }
    }
  });

  it('Faroles dobles', () => {
    for (const q of all('double-lamp', 'small')) wins(q, model(q, 'arabes-lamps').lamps[0]!);
    for (const q of all('double-lamp', 'medium')) wins(q, sumOf(model(q, 'arabes-lamps').lamps as number[]));
    for (const seed of SEEDS) {
      const asks = quiz('double-lamp', 'big', seed).map((q) => {
        const { lamps, split } = model(q, 'arabes-lamps');
        expect(Math.max(...lamps.map((n) => n ?? 0)) * (split ? 1 : 2)).toBeLessThanOrEqual(20);
        wins(q, split ? lamps[0]! / 2 : lamps[0]! * 2);
        return split ?? false;
      });
      expect(new Set(asks).size).toBe(2);
    }
  });

  it('El cuento del zoco', () => {
    for (const q of all('market-story', 'small')) {
      const v = q.prompt.items[0]!;
      const dir = v.type === 'arabes-oranges' ? v.dir : of(v, 'arabes-market').dir;
      only(q, (o) => of(o, 'arabes-tent').dir === dir);
    }
    for (const q of all('market-story', 'medium')) {
      const { a, b } = model(q, 'arabes-join');
      only(q, (o) => JSON.stringify(o) === JSON.stringify({ type: 'arabes-oranges', a, b, dir: 'come' }));
    }
    for (const q of all('market-story', 'big')) {
      const { a, b, dir } = model(q, 'arabes-oranges');
      only(q, (o) => JSON.stringify(o) === JSON.stringify({ type: 'arabes-signs', op: dir === 'come' ? 'add' : 'sub', a, b }));
    }
  });

  it.each([['small', 3, 3], ['medium', 5, 10], ['big', 10, 20]] as const)('Haz el número, %s: de %i a %i', (band, from, to) => {
    for (const q of all('make-number', band)) {
      const { n } = model(q, 'arabes-make');
      expect(n >= from && n <= to).toBe(true);
      wins(q, n);
      for (const o of q.options) {
        const { parts } = of(o.visual, 'arabes-groups');
        expect(Math.max(...parts)).toBeLessThanOrEqual(9);
        if (band !== 'small') expect(parts).toHaveLength(band === 'big' ? 3 : 2);
      }
    }
  });
});

describe('Repaso del jardín', () => {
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
