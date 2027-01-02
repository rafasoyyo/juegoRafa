import { describe, expect, it } from 'vitest';
import { answerBy, explains, type Example } from '../../../challenges/predict-robot';
import { common, fits, hasTrait, oddOnes, shared, type Card, type Trait } from '../../../challenges/robot-cards';
import { createRng } from '../../rng';
import { hasSkill, skillProblems } from '../../skills';
import { resultOf } from '../../sums';
import { questionKey, type AgeBand, type Question, type QuizContext, type Visual } from '../../types';
import { HELPERS, OPEN, PRIVATE, STORIES, STRAY } from './decide';
import type { Pic, QUIZ_KINDS } from './kinds';
import { WORDS } from './learn';
import { MAX_SUM } from './lesson';
import { QUIZZES } from './quizzes';

type Kind = (typeof QUIZ_KINDS)[number];
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
/** Las que cambian la tercera pregunta (`docs/MUNDO-12.md`, «Preguntas con cálculo y lectura»). */
const WITH_SKILL: Readonly<Record<AgeBand, readonly Kind[]>> = {
  small: [],
  medium: ['goes-with', 'odd-example', 'robot-guess', 'fix-label', 'sort-boxes'],
  big: ['goes-with', 'odd-example', 'robot-guess', 'fix-label', 'robot-steps', 'kind-choice'],
};
const REVIEW: Kind = 'robot-review';
const SKILLS = { sums: 'multiply', reading: 'sentences', max: MAX_SUM } as const;

const quiz = (kind: Kind, band: AgeBand, seed: number): Question[] => QUIZZES[kind].generate(band, createRng(seed), {} as QuizContext);
const all = (kind: Kind, band: AgeBand, skill = false): Question[] => SEEDS.flatMap((s) => quiz(kind, band, s)).filter((q) => hasSkill(q) === skill);

function of<T extends Visual['type']>(v: Visual | null | undefined, type: T): Extract<Visual, { type: T }> {
  expect(v?.type).toBe(type);
  return v as Extract<Visual, { type: T }>;
}
const lessonOf = (q: Question): Extract<Visual, { type: 'ia-lesson' }> => of(q.prompt.items[0], 'ia-lesson');
function picOf<K extends Pic['is']>(v: Visual | null | undefined, is: K): Extract<Pic, { is: K }> {
  const { pic } = of(v, 'ia-pic');
  expect(pic.is).toBe(is);
  return pic as Extract<Pic, { is: K }>;
}
const cardOf = (v: Visual | null | undefined): Card => picOf(v, 'card').card;
const ruleOf = (v: Visual | null | undefined): Trait[] => picOf(v, 'rule').rule;
const keyOf = (v: Visual | null | undefined): string => picOf(v, 'svg').key;
const textOf = (v: Visual | null | undefined): string => of(v, 'word').text;
const cards = (q: Question): Card[] => lessonOf(q).cells.filter((c) => c.pic).map((c) => cardOf(c.pic));
const rights = (q: Question): number[] => (q.answer.form === 'choice' ? q.answer.correct : q.answer.form === 'multi' ? q.answer.targets : []);
/** Las únicas respuestas que lo cumplen son las que valen. */
const only = (q: Question, holds: (v: Visual, id: number) => boolean): void => expect(q.options.map((o) => holds(o.visual, o.id))).toEqual(q.options.map((_, i) => rights(q).includes(i)));
const kinOf = (text: string): string | undefined => Object.entries(WORDS).find(([, l]) => l.some((r) => r.text === text))?.[0];

describe.each((Object.keys(QUIZZES) as Kind[]).filter((k) => k !== REVIEW))('%s', (kind) => {
  it.each(BANDS)('%s: tres preguntas distintas con una sola solución', (band) => {
    for (const seed of SEEDS) {
      const qs = quiz(kind, band, seed);
      expect(new Set(qs.map(questionKey)).size).toBe(3);
      for (const q of qs) {
        expect(q.kind).toBe(kind);
        expect(new Set(q.options.map((o) => o.key)).size).toBe(q.options.length);
        expect(q.options.length).toBeLessThanOrEqual(4);
      }
      expect(qs.map(hasSkill)).toEqual([false, false, WITH_SKILL[band].includes(kind)]);
      expect(skillProblems(qs, band, SKILLS)).toEqual([]);
    }
    expect(quiz(kind, band, 7)).toEqual(quiz(kind, band, 7));
  });
});

describe('cada prueba pregunta por lo suyo', () => {
  it('¿Con quién va?', () => {
    for (const band of BANDS) for (const q of all('goes-with', band)) only(q, (o) => fits(cardOf(o), common(cards(q))));
    for (const band of ['medium', 'big'] as const) {
      for (const q of all('goes-with', band, true)) {
        const kin = (lessonOf(q).rule![0] as { v: string }).v;
        if (band === 'big') for (const c of lessonOf(q).cells.slice(0, 2)) expect(kinOf(textOf(c.pic))).toBe(kin);
        only(q, (o) => kinOf(textOf(o)) === kin);
        for (const o of q.options) expect(textOf(o.visual).length).toBeLessThanOrEqual(band === 'medium' ? 5 : 7);
      }
    }
  });

  it('El que no va', () => {
    for (const band of BANDS) for (const q of all('odd-example', band)) expect(oddOnes(cards(q))).toEqual(rights(q));
    for (const band of ['medium', 'big'] as const) {
      for (const q of all('odd-example', band, true)) {
        const results = q.options.map((o) => resultOf(of(o.visual, 'operation')));
        only(q, (_, id) => results.filter((r) => r === results[id]).length === 1);
      }
    }
  });

  it('La respuesta del robot', () => {
    for (const [band, by] of [['small', ['color']], ['medium', ['clase']], ['big', ['forma', 'color']]] as const) {
      for (const q of all('robot-guess', band)) {
        const { cells } = lessonOf(q);
        const examples = cells.slice(0, -1).map((c): Example => ({ card: cardOf(c.pic), basket: picOf(c.tag, 'basket').color, ...(c.mark === 'no' ? { no: true } : {}) }));
        const fresh = cardOf(cells.at(-1)!.pic);
        const ways = by.filter((t) => explains(examples, t) && answerBy(examples, t, fresh));
        expect(ways).toHaveLength(1);
        only(q, (o) => picOf(o, 'basket').color === answerBy(examples, ways[0]!, fresh));
      }
    }
    for (const band of ['medium', 'big'] as const) for (const q of all('robot-guess', band, true)) only(q, (o) => of(o, 'digit').value === resultOf(lessonOf(q).op!));
  });

  it('Corrige la etiqueta', () => {
    for (const band of BANDS) for (const q of all('fix-label', band)) only(q, (o) => ((c) => !fits(cardOf(c.pic), ruleOf(c.tag)))(lessonOf(q).cells[of(o, 'ia-spot').at]!));
    for (const band of ['medium', 'big'] as const) {
      for (const q of all('fix-label', band, true)) {
        const { cells } = lessonOf(q);
        expect(rights(q)).toHaveLength(band === 'big' ? 2 : 1);
        only(q, (_, id) => JSON.stringify(of(cells[id]!.tag, 'word').picture) !== JSON.stringify(cells[id]!.pic));
      }
    }
  });

  it('¿Cuál es la regla?', () => {
    for (const band of BANDS) {
      const seen = new Set<string>();
      for (const q of all('find-rule', band)) {
        only(q, (o) => cards(q).every((c) => fits(c, ruleOf(o))));
        seen.add(ruleOf(q.options[rights(q)[0]!]!.visual).map((t) => t.is).join());
        for (const o of q.options) expect(ruleOf(o.visual)).toHaveLength(band === 'big' ? 2 : 1);
      }
      expect(seen.size).toBe(band === 'medium' ? 3 : 2);
    }
  });

  it('¿Qué ejemplo le falta?', () => {
    for (const q of all('more-examples', 'small')) only(q, (o) => JSON.stringify(cardOf(o)) === JSON.stringify(cards(q)[0]));
    for (const q of all('more-examples', 'medium')) only(q, (o) => keyOf(o).endsWith('-abierta'));
    for (const q of all('more-examples', 'big')) only(q, (o) => lessonOf(q).doubt!.filter((t) => hasTrait(cardOf(o), t)).length === 1);
  });

  it('¿Está seguro?', () => {
    for (const q of all('sure-unsure', 'small')) {
      const [a, b] = cards(q);
      const same = shared(a!, b!);
      only(q, (o) => picOf(o, 'gauge').sure === same > 0);
    }
    for (const q of all('sure-unsure', 'medium')) only(q, (o) => shared(cardOf(o), cards(q)[0]!) === 2);
    const known = ['circulo', 'cuadrado', 'triangulo', 'estrella'];
    for (const q of all('sure-unsure', 'big')) only(q, (o) => ((c) => !('shape' in c) || !known.includes(c.shape) || c.size === 'mediano' || c.color === 'naranja')(cardOf(o)));
  });

  it('Los pasos del robot', () => {
    const key = (v: Visual): string => JSON.stringify(v);
    for (const q of all('robot-steps', 'small')) {
      const end = lessonOf(q).cells[1]!.pic!;
      const s = STORIES.find((x) => key(x.steps[2]!) === key(end))!;
      only(q, (o) => key(o) === key(s.steps[0]!));
    }
    for (const q of all('robot-steps', 'medium')) expect(STORIES.map((s) => s.steps.map(key))).toContainEqual(rights(q).map((id) => key(q.options[id]!.visual)));
    for (const q of all('robot-steps', 'big')) only(q, (_, id) => STRAY.some((r) => key(r.picture) === key(lessonOf(q).cells[id]!.pic!)));
    for (const q of all('robot-steps', 'big', true)) only(q, (o) => STRAY.some((r) => r.text === textOf(o)));
  });

  it('Dos cajas', () => {
    for (const band of ['small', 'medium'] as const) for (const q of all('sort-boxes', band)) only(q, (o) => fits(cards(q)[0]!, ruleOf(o)));
    for (const q of all('sort-boxes', 'medium', true)) only(q, (o) => of(o, 'digit').value === resultOf(of(q.prompt.items[0], 'operation')));
    const places = new Set<number>();
    for (const q of all('sort-boxes', 'big')) {
      const v = of(q.prompt.items[0], 'ia-boxes');
      const inside = (box: Visual): boolean => (box.type === 'digit' ? of(v.item, 'digit').value % box.value === 0 : fits(cardOf(v.item), ruleOf(box)));
      const at = inside(v.a) ? (inside(v.b) ? 1 : 0) : 2;
      expect(inside(v.a) || inside(v.b)).toBe(true);
      if (v.item.type === 'digit') expect(v.item.value).toBeLessThanOrEqual(30);
      places.add(at);
      only(q, (o) => of(o, 'ia-spot').at === at);
    }
    expect(places.size).toBe(3);
  });

  it('De verdad o dibujado', () => {
    const medium = (k: string): string => k.split('-')[0]!;
    for (const band of ['small', 'medium'] as const) {
      for (const q of all('real-or-picture', band)) {
        const shown = lessonOf(q).cells.slice(0, 2).map((c) => medium(keyOf(c.pic)));
        expect(shown[0]).toBe(shown[1]);
        only(q, (o) => medium(keyOf(o)) === shown[0]);
      }
    }
    for (const q of all('real-or-picture', 'big')) {
      const wanted = keyOf(lessonOf(q).cells[0]!.pic).replace('obj-', '');
      only(q, (o) => medium(keyOf(o)) !== 'obj' && keyOf(o).endsWith(wanted));
    }
  });

  it('¿Lo decide el robot?', () => {
    const key = (v: Visual | null): string => JSON.stringify(v);
    for (const q of all('kind-choice', 'small')) only(q, (o) => HELPERS.some((h) => key(h.task) === key(lessonOf(q).cells[0]!.pic) && key(h.who) === key(o)));
    for (const q of all('kind-choice', 'medium')) only(q, (o) => HELPERS.some((h) => key(h.who) === key(lessonOf(q).cells[0]!.pic) && key(h.task) === key(o)));
    for (const q of all('kind-choice', 'big')) only(q, (o) => PRIVATE.some((r) => keyOf(r.picture) === picOf(o, 'tablet').key));
    for (const q of all('kind-choice', 'big', true)) {
      only(q, (o) => PRIVATE.some((r) => r.text === textOf(o)));
      for (const o of q.options) expect([...PRIVATE, ...OPEN].map((r) => r.text)).toContain(textOf(o.visual));
    }
  });
});

describe('Repaso del viaje', () => {
  it.each(BANDS)('%s: tres pruebas distintas, y solo la última puede ser de cuentas o de lectura', (band) => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const qs = quiz(REVIEW, band, seed);
      expect(new Set(qs.map((q) => q.kind)).size).toBe(3);
      expect(qs.slice(0, 2).some(hasSkill)).toBe(false);
      expect(hasSkill(qs[2]!)).toBe(band !== 'small');
      for (const q of qs) seen.add(q.kind);
    }
    expect(seen.size).toBe(11);
  });
});
