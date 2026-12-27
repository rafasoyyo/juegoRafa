import { describe, expect, it } from 'vitest';
import { createRng } from '../../rng';
import { hasSkill } from '../../skills';
import { questionKey, type AgeBand, type Question, type QuizContext, type Visual } from '../../types';
import { heightOf } from './animals';
import type { QUIZ_KINDS } from './kinds';
import { QUIZZES } from './quizzes';
import { OVER } from './who-is-taller';
import { TOP } from './longest-stick';

type Kind = (typeof QUIZ_KINDS)[number];
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
/** Las que cambian la tercera pregunta desde los 5 años. */
const WITH_SKILL: readonly Kind[] = ['longest-stick', 'whose-print', 'hand-spans'];

const quiz = (kind: Kind, band: AgeBand, seed: number): Question[] => QUIZZES[kind].generate(band, createRng(seed), {} as QuizContext);

/** Todas las preguntas de una prueba y una franja; `skill`, las de cuentas o de lectura o las demás. */
const all = (kind: Kind, band: AgeBand, skill = false): Question[] => SEEDS.flatMap((s) => quiz(kind, band, s)).filter((q) => hasSkill(q) === skill);

function of<T extends Visual['type']>(v: Visual | undefined, type: T): Extract<Visual, { type: T }> {
  expect(v?.type).toBe(type);
  return v as Extract<Visual, { type: T }>;
}
const model = (q: Question): Visual => q.prompt.items[0]!;
const right = (q: Question): number => (q.answer.form === 'choice' ? q.answer.correct[0]! : -1);
const options = <T extends Visual['type']>(q: Question, type: T): Extract<Visual, { type: T }>[] => q.options.map((o) => of(o.visual, type));
/** La única posición que cumple la condición. */
function only<T>(list: readonly T[], test: (x: T) => boolean): number {
  expect(list.filter(test)).toHaveLength(1);
  return list.findIndex(test);
}

describe.each(Object.keys(QUIZZES) as Kind[])('%s', (kind) => {
  it.each(BANDS)('%s: tres preguntas distintas con una sola respuesta', (band) => {
    for (const seed of SEEDS) {
      const qs = quiz(kind, band, seed);
      expect(qs).toHaveLength(3);
      expect(new Set(qs.map(questionKey)).size).toBe(3);
      for (const q of qs) {
        expect(q.kind).toBe(kind);
        expect(new Set(q.options.map((o) => o.key)).size).toBe(q.options.length);
        expect(q.answer.form === 'choice' && q.answer.correct).toHaveLength(1);
        expect(q.options[right(q)]).toBeDefined();
      }
      expect(qs.map(hasSkill)).toEqual([false, false, band !== 'small' && WITH_SKILL.includes(kind)]);
    }
    expect(quiz(kind, band, 7)).toEqual(quiz(kind, band, 7));
  });
});

describe('¿Quién cabe en la cueva?', () => {
  it.each([['small', 2], ['medium', 3]] as const)('%s: de %i animales solo cabe uno', (band, n) => {
    for (const q of all('cave-fit', band)) {
      const { opening, biggest } = of(model(q), 'prehistoria-cave');
      const animals = options(q, 'prehistoria-animal');
      expect(animals).toHaveLength(n);
      expect(biggest).toBe(false);
      expect(only(animals, (a) => heightOf(a) <= opening)).toBe(right(q));
    }
  });

  it('mayores: caben varios y vale el más grande, sin dudas en la entrada', () => {
    for (const q of all('cave-fit', 'big')) {
      const { opening, biggest } = of(model(q), 'prehistoria-cave');
      const heights = options(q, 'prehistoria-animal').map(heightOf);
      const fit = heights.filter((h) => h <= opening);
      expect(biggest).toBe(true);
      expect(heights).toHaveLength(4);
      expect(fit.length).toBeGreaterThanOrEqual(2);
      expect(fit.length).toBeLessThan(4);
      expect(heights[right(q)]).toBe(Math.max(...fit));
      for (const h of heights) expect(Math.max(h / opening, opening / h)).toBeGreaterThan(1.1);
    }
  });
});

describe('El bastón más largo', () => {
  it.each([['small', 2], ['medium', 3], ['big', 3]] as const)('%s: %i bastones y vale el más largo', (band, n) => {
    for (const q of all('longest-stick', band)) {
      const sticks = options(q, 'prehistoria-stick');
      const longest = Math.max(...sticks.map((s) => s.length));
      expect(sticks).toHaveLength(n);
      expect(of(model(q), 'prehistoria-ask').ask).toBe('longest');
      expect(only(sticks, (s) => s.length === longest)).toBe(right(q));
      const tops = sticks.map((s) => s.length + s.lift);
      for (const s of sticks) expect(s.lift).toBeGreaterThanOrEqual(0);
      expect(Math.max(...tops)).toBeLessThanOrEqual(TOP);
      if (band === 'big') expect(Math.max(...tops)).toBeGreaterThan(tops[right(q)]!);
      else expect(sticks.every((s) => s.lift === 0)).toBe(true);
    }
  });

  it('la tercera: LARGO con dibujo a los medianos; LARGO o CORTO sin él a los mayores', () => {
    const seen = new Set<string>();
    for (const band of ['medium', 'big'] as const) {
      for (const q of all('longest-stick', band, true)) {
        const word = of(model(q), 'word');
        const lengths = options(q, 'prehistoria-stick').map((s) => s.length);
        expect(word.show).toBe(band === 'medium');
        expect(lengths[right(q)]).toBe(word.text === 'LARGO' ? Math.max(...lengths) : Math.min(...lengths));
        seen.add(`${band} ${word.text}`);
      }
    }
    expect([...seen].sort()).toEqual(['big CORTO', 'big LARGO', 'medium LARGO']);
  });
});

describe('¿De quién es la huella?', () => {
  it('la huella es del animal que vale', () => {
    for (const band of BANDS) {
      for (const q of all('whose-print', band)) {
        const print = of(model(q), 'prehistoria-print');
        const animals = options(q, 'prehistoria-animal');
        expect(animals).toHaveLength(band === 'small' ? 2 : 3);
        expect(only(animals, (a) => a.animal === print.animal && a.young === print.young)).toBe(right(q));
        // Mayores: el adulto y su cría, con la otra huella al lado para comparar.
        expect(animals.filter((a) => a.animal === print.animal)).toHaveLength(band === 'big' ? 2 : 1);
        expect(print.beside).toBe(band === 'big' ? 'other' : undefined);
      }
    }
  });

  it('la tercera: el nombre, con el animal a la vista solo para los medianos', () => {
    const name = { mammoth: 'MAMUT', deer: 'RENO', hare: 'LIEBRE', smilodon: '' };
    for (const band of ['medium', 'big'] as const) {
      for (const q of all('whose-print', band, true)) {
        const print = of(model(q), 'prehistoria-print');
        const words = options(q, 'word').map((w) => w.text);
        expect([...words].sort()).toEqual(band === 'big' ? ['LIEBRE', 'MAMUT', 'RENO'] : ['MAMUT', 'RENO']);
        expect(words[right(q)]).toBe(name[print.animal]);
        expect(print.beside).toBe(band === 'medium' ? 'animal' : undefined);
      }
    }
  });
});

describe('¿Cuántas manos mide?', () => {
  it.each([['small', 1, 2], ['medium', 2, 5], ['big', 6, 10]] as const)('%s: de %i a %i manos', (band, min, max) => {
    const seen = new Set<number>();
    for (const q of all('hand-spans', band)) {
      const { hands, painted } = of(model(q), 'prehistoria-measure');
      const values = q.options.map(({ visual: v }) => (v.type === 'digit' || v.type === 'dots' ? v.value : 0));
      expect(values[right(q)]).toBe(hands);
      if (band === 'big') expect(painted).toBeLessThan(hands);
      else expect(painted).toBe(hands);
      seen.add(hands);
    }
    expect([Math.min(...seen), Math.max(...seen)]).toEqual([min, max]);
  });

  it('la tercera suma las manos de dos palos, hasta 5 y hasta 10', () => {
    for (const [band, max] of [['medium', 5], ['big', 10]] as const) {
      const sums = all('hand-spans', band, true).map((q) => of(model(q), 'operation'));
      for (const s of sums) expect([s.op, s.thing.type, s.a + s.b <= max]).toEqual(['add', 'prehistoria-span', true]);
      expect(Math.max(...sums.map((s) => s.a + s.b))).toBe(max);
    }
  });
});

describe('La fila de las herramientas', () => {
  const sorted = (xs: readonly number[]): boolean => xs.every((x, i) => i === 0 || xs[i - 1]! < x);

  it('pequeños: vale la más grande', () => {
    for (const q of all('tool-row', 'small')) {
      const sizes = options(q, 'prehistoria-axe').map((a) => a.size);
      expect(sizes[right(q)]).toBe(Math.max(...sizes));
    }
  });

  it('medianos: solo una cabe entre las vecinas del hueco', () => {
    for (const q of all('tool-row', 'medium')) {
      const { sizes, hole } = of(model(q), 'prehistoria-axe-row');
      const axes = options(q, 'prehistoria-axe').map((a) => a.size);
      expect(only(axes, (a) => sorted(sizes.map((s, i) => (i === hole ? a : s))))).toBe(right(q));
    }
  });

  it('mayores: solo quitando una quedan las demás en orden', () => {
    for (const q of all('tool-row', 'big')) {
      const sizes = options(q, 'prehistoria-axe').map((a) => a.size);
      expect(sizes).toHaveLength(5);
      expect(only(sizes.map((_, i) => i), (i) => sorted(sizes.filter((_, k) => k !== i)))).toBe(right(q));
    }
  });
});

describe('¿Quién es más alto?', () => {
  it.each([['small', 2], ['medium', 3], ['big', 3]] as const)('%s: %i personas y vale la más alta', (band, n) => {
    for (const q of all('who-is-taller', band)) {
      const people = options(q, 'prehistoria-person');
      const tallest = Math.max(...people.map((p) => p.height));
      expect(people).toHaveLength(n);
      expect(only(people, (p) => p.height === tallest)).toBe(right(q));
      const heads = people.map((p) => p.height + p.stone);
      if (band === 'big') expect(Math.max(...heads)).toBeGreaterThanOrEqual(heads[right(q)]! + OVER);
      else expect(people.every((p) => p.stone === 0)).toBe(true);
    }
  });
});
