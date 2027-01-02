import { describe, expect, it } from 'vitest';
import { TOYS, type Piece } from '../../../challenges/factory-belt';
import { spinOf } from '../../../challenges/gears';
import { closes } from '../../../challenges/light-bridge';
import { createRng } from '../../rng';
import { hasSkill, skillProblems } from '../../skills';
import { resultOf } from '../../sums';
import { questionKey, type AgeBand, type Question, type QuizContext, type Visual } from '../../types';
import { MAX_SUM } from './choice';
import type { Obj, QUIZ_KINDS } from './kinds';
import { ROLLS, STAYS } from './machines';
import { QUIZZES } from './quizzes';
import { CAUSES, CHAINS, MOMENTS, sayTime, STORIES, WHYS } from './times';

type Kind = (typeof QUIZ_KINDS)[number];
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
/** Las que cambian la tercera pregunta (`docs/MUNDO-10.md`, «Leer y calcular»). */
const WITH_SKILL: Readonly<Record<AgeBand, readonly Kind[]>> = {
  small: [],
  medium: ['day-night', 'train-times', 'levers'],
  big: ['gear-size', 'oclock', 'assembly', 'cause-effect', 'train-times', 'levers'],
};
const REVIEW: Kind = 'clock-review';
const SKILLS = { sums: 'multiply', reading: 'sentences', max: MAX_SUM } as const;

const quiz = (kind: Kind, band: AgeBand, seed: number): Question[] => QUIZZES[kind].generate(band, createRng(seed), {} as QuizContext);
const all = (kind: Kind, band: AgeBand, skill = false): Question[] => SEEDS.flatMap((s) => quiz(kind, band, s)).filter((q) => hasSkill(q) === skill);

function of<T extends Visual['type']>(v: Visual | null | undefined, type: T): Extract<Visual, { type: T }> {
  expect(v?.type).toBe(type);
  return v as Extract<Visual, { type: T }>;
}
const model = <T extends Visual['type']>(q: Question, type: T): Extract<Visual, { type: T }> => of(q.prompt.items[0], type);
const objOf = (v: Visual | null | undefined): Obj => of(v, 'inventos-obj').obj;
const right = (q: Question): number => (q.answer.form === 'choice' ? q.answer.correct[0]! : -1);
/** La única respuesta que lo cumple es la que vale. */
const only = (q: Question, holds: (v: Visual) => boolean): void => expect(q.options.map((o) => holds(o.visual))).toEqual(q.options.map((_, i) => i === right(q)));
const wins = (q: Question, value: number): void => only(q, (v) => of(v, 'digit').value === value);
/** Lo que hay que tocar, en su orden. */
const inOrder = (q: Question): Visual[] => (q.answer.form === 'multi' && q.answer.ordered ? q.answer.targets.map((id) => q.options[id]!.visual) : []);

describe.each((Object.keys(QUIZZES) as Kind[]).filter((k) => k !== REVIEW))('%s', (kind) => {
  it.each(BANDS)('%s: tres preguntas distintas con una sola respuesta', (band) => {
    for (const seed of SEEDS) {
      const qs = quiz(kind, band, seed);
      expect(new Set(qs.map(questionKey)).size).toBe(3);
      for (const q of qs) {
        expect(q.kind).toBe(kind);
        expect(new Set(q.options.map((o) => o.key)).size).toBe(q.options.length);
        expect(q.options.length).toBeLessThanOrEqual(5);
      }
      expect(qs.map(hasSkill)).toEqual([false, false, WITH_SKILL[band].includes(kind)]);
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
  it('¿Qué se mueve?', () => {
    for (const q of all('what-moves', 'small')) {
      only(q, (v) => ROLLS.includes(objOf(v)));
      for (const o of q.options) expect([...ROLLS, ...STAYS]).toContain(objOf(o.visual));
    }
    const done = new Set<number>();
    for (const q of all('what-moves', 'medium')) {
      const v = model(q, 'inventos-chain');
      done.add(v.done);
      only(q, (o) => objOf(o) === v.items[v.done]);
    }
    expect([...done].sort()).toEqual([0, 1, 2]);
    const gaps = new Set<boolean>();
    for (const q of all('what-moves', 'big')) {
      const v = model(q, 'inventos-chain');
      gaps.add(v.gap !== undefined);
      only(q, (o) => objOf(o) === v.items[v.gap ?? v.items.length - 1]);
    }
    expect(gaps.size).toBe(2);
  });

  it('La rueda que falta', () => {
    for (const band of ['small', 'medium'] as const) {
      for (const q of all('gear-size', band)) {
        const { hole } = model(q, 'inventos-gears');
        only(q, (o) => of(o, 'inventos-gear').teeth === hole);
        for (const o of q.options) if (o.id !== right(q)) expect(Math.abs(of(o.visual, 'inventos-gear').teeth - hole!)).toBeGreaterThanOrEqual(band === 'small' ? 6 : 4);
      }
    }
    for (const q of all('gear-size', 'big')) {
      const { teeth, speed } = model(q, 'inventos-gears');
      const best = (speed === 'lenta' ? Math.max : Math.min)(...(teeth as number[]));
      only(q, (o) => of(o, 'inventos-gear').teeth === best);
    }
    for (const q of all('gear-size', 'big', true)) expect(of(q.prompt.items[0], 'operation').op).toBe('div');
  });

  it('De día y de noche', () => {
    for (const q of all('day-night', 'small')) {
      const isNight = (v: Visual): boolean => (v.type === 'inventos-sky' ? v.moment === 'noche' : objOf(v) === 'luna');
      only(q, (o) => isNight(o) === isNight(q.prompt.items[0]!));
    }
    for (const band of ['medium', 'big'] as const) {
      for (const q of all('day-night', band)) {
        const shown = [...model(q, 'inventos-row').items.filter((v) => v !== null), ...inOrder(q)].map((v) => MOMENTS.indexOf(of(v, 'inventos-sky').moment));
        expect(shown).toHaveLength(band === 'medium' ? 3 : 4);
        // Cada uno viene después del anterior; con el primero puesto, el día puede dar la vuelta.
        const steps = shown.slice(1).map((k, i) => (k - shown[i]! + 4) % 4);
        expect(steps.reduce((a, b) => a + b, 0)).toBeLessThan(4);
      }
    }
  });

  it('¿Qué hora es?', () => {
    for (const q of all('oclock', 'small')) {
      const v = model(q, 'inventos-clock');
      only(q, (o) => of(o, 'inventos-clock').h === v.h);
    }
    for (const band of ['medium', 'big'] as const) {
      const halves = new Set<boolean>();
      for (const q of all('oclock', band)) {
        const v = model(q, 'inventos-strikes');
        halves.add(v.half);
        expect(q.options).toHaveLength(3);
        only(q, (o) => of(o, 'inventos-clock').h === v.n && (of(o, 'inventos-clock').m === 30) === v.half);
      }
      expect([...halves].sort()).toEqual(band === 'big' ? [false, true] : [false]);
    }
    for (const q of all('oclock', 'big', true)) {
      const { text } = of(q.prompt.items[0], 'word');
      only(q, (o) => {
        const c = of(o, 'inventos-clock');
        return sayTime({ h: c.h, m: c.m === 30 ? 30 : 0 }) === text;
      });
    }
    expect(sayTime({ h: 1, m: 30 })).toBe('es la una y media');
    expect(sayTime({ h: 4, m: 30 })).toBe('son las cuatro y media');
  });

  it('Antes y después', () => {
    for (const q of all('before-after', 'small')) {
      const before = objOf(model(q, 'inventos-row').items[0]);
      const story = STORIES.find((s) => s.includes(before))!;
      only(q, (o) => objOf(o) === story[story.indexOf(before) + 1]);
    }
    for (const q of all('before-after', 'medium')) expect(STORIES).toContainEqual(inOrder(q).map(objOf));
    for (const q of all('before-after', 'big')) {
      const { items } = model(q, 'inventos-row');
      // Sin el que estorba, los demás quedan en orden; quitando otro, no.
      const at = (v: Visual | null): number => {
        if (v?.type === 'inventos-obj') return Number(v.obj.slice(-1));
        if (v?.type === 'inventos-sky') return MOMENTS.indexOf(v.moment);
        if (v?.type === 'inventos-toy') return v.pieces.length;
        return of(v, 'inventos-clock').h;
      };
      const sorted = (skip: number): boolean => items.filter((_, k) => k !== skip).map(at).every((n, k, a) => k === 0 || n > a[k - 1]!);
      expect(items.map((_, k) => sorted(k))).toEqual(items.map((_, k) => k === right(q)));
    }
  });

  it('¿Se enciende?', () => {
    for (const q of all('circuit', 'small')) {
      const v = q.prompt.items[0]!;
      if (v.type === 'inventos-circuit') only(q, (o) => objOf(o) === (v.flaw ? 'apagada' : 'encendida'));
      else only(q, (o) => !of(o, 'inventos-circuit').flaw);
    }
    for (const q of all('circuit', 'medium')) {
      const { need } = model(q, 'inventos-board');
      only(q, (o) => closes(need, of(o, 'inventos-wire').wire));
    }
    for (const q of all('circuit', 'big')) {
      const { to, whole } = model(q, 'inventos-tangle');
      expect([...to].sort()).toEqual([0, 1, 2]);
      only(q, (o) => of(o, 'inventos-spot').at === to[whole]);
    }
  });

  it('¿Hacia dónde gira?', () => {
    for (const q of all('spin-way', 'small')) only(q, (o) => of(o, 'inventos-turns').yes === !model(q, 'inventos-gears').apart);
    for (const band of ['medium', 'big'] as const) {
      for (const q of all('spin-way', band)) {
        const { teeth, first } = model(q, 'inventos-gears');
        only(q, (o) => of(o, 'inventos-spin').spin === spinOf(first!, teeth.length - 1));
      }
    }
  });

  it('El juguete a medias', () => {
    for (const q of all('assembly', 'small')) {
      const v = model(q, 'inventos-toy');
      expect(v.pieces).not.toContain(v.missing);
      only(q, (o) => (TOYS[v.toy] as readonly Piece[]).includes(of(o, 'inventos-piece').piece));
    }
    for (const q of all('assembly', 'medium')) {
      const [before, , after] = model(q, 'inventos-row').items.map((v) => (v ? of(v, 'inventos-toy') : undefined));
      only(q, (o) => of(o, 'inventos-toy').pieces.length > before!.pieces.length && of(o, 'inventos-toy').pieces.length < after!.pieces.length);
    }
    for (const q of all('assembly', 'big')) only(q, (o) => !model(q, 'inventos-toy').pieces.includes(of(o, 'inventos-piece').piece));
  });

  it('¿Por qué ha pasado?', () => {
    for (const q of all('cause-effect', 'small')) {
      const effect = objOf(model(q, 'inventos-row').items[1]);
      only(q, (o) => CAUSES.some(([a, b]) => a === objOf(o) && b === effect));
    }
    for (const q of all('cause-effect', 'medium')) {
      const cause = objOf(model(q, 'inventos-row').items[0]);
      only(q, (o) => CAUSES.some(([a, b]) => a === cause && b === objOf(o)));
    }
    for (const q of all('cause-effect', 'big')) expect(CHAINS).toContainEqual([...inOrder(q), model(q, 'inventos-row').items[3]].map(objOf));
    for (const q of all('cause-effect', 'big', true)) {
      const { text } = of(q.prompt.items[0], 'word');
      only(q, (o) => WHYS.some((w) => w.effect.text === text && w.cause.text === of(o, 'word').text));
    }
  });

  it('El tren que sale antes', () => {
    for (const q of all('train-times', 'small')) {
      const { trains } = model(q, 'inventos-track');
      only(q, (o) => of(o, 'inventos-departure').train === trains.at(-1));
    }
    for (const q of all('train-times', 'medium')) {
      const now = model(q, 'inventos-clock').h;
      const hours = q.options.map((o) => of(o.visual, 'inventos-departure').h);
      expect(Math.min(...hours)).toBeGreaterThan(now);
      expect(Math.max(...hours)).toBeLessThanOrEqual(12);
      only(q, (o) => of(o, 'inventos-departure').h === Math.min(...hours));
    }
    for (const q of all('train-times', 'big')) {
      const { now, h } = model(q, 'inventos-wait');
      expect(h).toBeLessThanOrEqual(12);
      wins(q, h - now);
    }
  });

  it('La palanca', () => {
    for (const q of all('levers', 'small')) {
      const { left, right: r } = model(q, 'inventos-seesaw');
      only(q, (o) => of(o, 'inventos-spot').at === (left > r ? 0 : 1));
    }
    for (const q of all('levers', 'medium')) only(q, (o) => of(o, 'inventos-spot').at === (model(q, 'inventos-lift').rock === 'left' ? 2 : 0));
    for (const q of all('levers', 'big')) {
      const total = model(q, 'inventos-balance').weights.reduce((a, b) => a + b, 0);
      expect(total).toBeLessThanOrEqual(10);
      only(q, (o) => of(o, 'inventos-weight').n === total);
    }
  });
});

describe('Repaso del reloj', () => {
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
