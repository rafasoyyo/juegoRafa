import { describe, expect, it } from 'vitest';
import { alike, sameInk, SIGNS } from '../../../challenges/egypt-signs';
import { createRng } from '../../rng';
import { hasSkill } from '../../skills';
import { resultOf } from '../../sums';
import { questionKey, type AgeBand, type Question, type QuizContext, type Visual } from '../../types';
import type { QUIZ_KINDS } from './kinds';
import { QUIZZES } from './quizzes';
import { LOOKALIKE_WORDS } from './sign-legend';

type Kind = (typeof QUIZ_KINDS)[number];
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
/** Las que cambian la tercera pregunta, y en qué franjas. */
const WITH_SKILL: Partial<Record<Kind, readonly AgeBand[]>> = { 'sign-legend': ['big'], 'egypt-count': ['medium', 'big'], 'boat-load': ['big'] };

const quiz = (kind: Kind, band: AgeBand, seed: number): Question[] => QUIZZES[kind].generate(band, createRng(seed), {} as QuizContext);
const all = (kind: Kind, band: AgeBand, skill = false): Question[] => SEEDS.flatMap((s) => quiz(kind, band, s)).filter((q) => hasSkill(q) === skill);

function of<T extends Visual['type']>(v: Visual | undefined, type: T): Extract<Visual, { type: T }> {
  expect(v?.type).toBe(type);
  return v as Extract<Visual, { type: T }>;
}
const model = (q: Question): Visual => q.prompt.items[0]!;
const right = (q: Question): number => (q.answer.form === 'choice' ? q.answer.correct[0]! : -1);
const options = <T extends Visual['type']>(q: Question, type: T): Extract<Visual, { type: T }>[] => q.options.map((o) => of(o.visual, type));
const read = (q: Question): string[] => options(q, 'egipto-signs').map((v) => v.signs.join(' '));
/** La única respuesta que cumple la condición es la que vale. */
function wins<T>(q: Question, list: readonly T[], test: (x: T) => boolean): void {
  expect(list.map(test)).toEqual(list.map((_, i) => i === right(q)));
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
        if (q.answer.form === 'choice') {
          expect(q.answer.correct).toHaveLength(1);
          expect(q.options[right(q)]).toBeDefined();
        }
      }
      expect(qs.map(hasSkill)).toEqual([false, false, WITH_SKILL[kind]?.includes(band) ?? false]);
    }
    expect(quiz(kind, band, 7)).toEqual(quiz(kind, band, 7));
  });
});

describe('El mismo signo', () => {
  it.each([['small', 2], ['medium', 3], ['big', 4]] as const)('%s: uno de %i es igual, y girado no vale', (band, n) => {
    for (const q of all('sign-pairs', band)) {
      const [target] = of(model(q), 'egipto-signs').signs;
      const shown = options(q, 'egipto-signs');
      expect(shown).toHaveLength(n);
      wins(q, shown, (v) => v.signs[0] === target && !v.turn);
      expect(shown.filter((v) => v.turn && v.signs[0] === target)).toHaveLength(band === 'big' ? 1 : 0);
      const others = shown.map((v) => v.signs[0]!).filter((s) => s !== target);
      // Los pequeños, muy distintos; los demás, parecidos.
      for (const s of others) expect(alike(s, target!) || sameInk(s, target!)).toBe(band !== 'small');
    }
  });
});

describe('¿Qué significa?', () => {
  it.each([['small', 2, 1, 2], ['medium', 3, 1, 3], ['big', 4, 2, 3]] as const)('%s: leyenda de %i y mensaje de %i', (band, legend, message, n) => {
    for (const q of all('sign-legend', band)) {
      const m = of(model(q), 'egipto-legend');
      expect(new Set(m.legend).size).toBe(legend);
      expect(m.message).toHaveLength(message);
      const shown = options(q, 'egipto-signs');
      expect(shown).toHaveLength(n);
      // Todo lo que se puede elegir está en la leyenda.
      for (const v of shown) expect(v.as === 'thing' && v.signs.every((s) => m.legend.includes(s))).toBe(true);
      wins(q, read(q), (r) => r === m.message.join(' '));
      if (band === 'big') expect(read(q)).toContain([...m.message].reverse().join(' '));
    }
  });

  it('la tercera de los mayores: la palabra del signo entre tres, sin dibujos', () => {
    const seen = new Set<string>();
    for (const q of all('sign-legend', 'big', true)) {
      const [sign] = of(model(q), 'egipto-signs').signs;
      const words = options(q, 'word');
      expect(words).toHaveLength(3);
      expect(words.some((w) => w.show)).toBe(false);
      wins(q, words, (w) => w.text === sign!.toUpperCase());
      seen.add(sign!);
    }
    expect(seen.size).toBe(SIGNS.length);
    expect(LOOKALIKE_WORDS.mano.map((r) => r.text)).toEqual(['mono', 'manta']);
  });
});

describe('El número de los palitos', () => {
  it.each([['small', 1, 5], ['medium', 10, 15]] as const)('%s: de %i a %i, con piedras', (band, from, to) => {
    for (const q of all('egypt-count', band)) {
      const { n } = of(model(q), 'egipto-number');
      expect(n >= from && n <= to).toBe(true);
      wins(q, options(q, 'egipto-stones'), (v) => v.n === n);
    }
  });

  it('mayores: hasta 50, en cifras', () => {
    for (const q of all('egypt-count', 'big')) {
      const { n } = of(model(q), 'egipto-number');
      expect(n >= 10 && n <= 50).toBe(true);
      expect(q.options).toHaveLength(3);
      wins(q, options(q, 'digit'), (v) => v.value === n);
    }
  });

  it('la tercera: una suma hasta 10, y hasta 20 con algún asa', () => {
    for (const band of ['medium', 'big'] as const) {
      for (const q of all('egypt-count', band, true)) {
        const sum = of(model(q), 'operation');
        expect(sum.op).toBe('add');
        expect(resultOf(sum)).toBeLessThanOrEqual(band === 'big' ? 20 : 10);
        expect(Math.max(sum.a, sum.b) >= 10).toBe(band === 'big');
        expect(q.options).toHaveLength(3);
        wins(q, options(q, 'digit'), (v) => v.value === resultOf(sum));
      }
    }
  });
});

describe('El mensaje en orden', () => {
  it('pequeños: el que va primero, a cualquiera de los dos lados', () => {
    const sides = new Set<number>();
    for (const q of all('sign-order', 'small')) {
      const m = of(model(q), 'egipto-message');
      expect(m.signs).toHaveLength(2);
      wins(q, read(q), (r) => r === m.signs[0]);
      sides.add(right(q));
    }
    expect(sides.size).toBe(2);
  });

  it('medianos: tres dibujos en el orden del mensaje, que nunca salen ordenados', () => {
    for (const q of all('sign-order', 'medium')) {
      const message = q.prompt.items.map((v) => of(v, 'egipto-slot').sign);
      const shown = read(q);
      expect(shown).not.toEqual(message);
      expect(q.answer.form === 'multi' && q.answer.ordered && q.answer.targets.map((i) => shown[i])).toEqual(message);
    }
  });

  it('mayores: solo uno de cuatro no es el de su signo', () => {
    for (const q of all('sign-order', 'big')) {
      const { signs } = of(model(q), 'egipto-message');
      const shown = read(q);
      expect(shown).toHaveLength(4);
      wins(q, shown.map((s, i) => [s, signs[i]]), ([s, sign]) => s !== sign);
      expect(signs.join(' ').split(' ')).not.toContain(shown[right(q)]);
    }
  });
});

describe('El signo borrado', () => {
  it.each([['small', 1, 4], ['medium', 2, 5], ['big', 3, 6]] as const)('%s: serie de %i, y el hueco después de verla una vez', (band, unit, length) => {
    for (const q of all('missing-sign', band)) {
      const row = q.prompt.items.map((v) => of(v, 'egipto-signs').signs[0]!);
      const hole = q.prompt.holeIndex!;
      expect(row).toHaveLength(length);
      expect(new Set(row).size).toBe(unit);
      expect(hole).toBeGreaterThanOrEqual(unit);
      wins(q, read(q), (r) => r === row[hole % unit]);
    }
  });
});

describe('La carga del barco', () => {
  it('vale la carga del mensaje', () => {
    for (const band of BANDS) {
      for (const q of all('boat-load', band)) {
        const { message, count } = of(model(q), 'egipto-boat');
        expect(message).toHaveLength(band === 'medium' ? 2 : 1);
        expect(count !== undefined).toBe(band === 'big');
        const asked = band === 'big' ? Array<string>(count!).fill(message[0]!) : message;
        wins(q, read(q), (r) => r === asked.join(' '));
      }
    }
  });

  it('la tercera de los mayores: lo que queda al bajar una parte, con tres cifras', () => {
    for (const q of all('boat-load', 'big', true)) {
      const sum = of(model(q), 'operation');
      expect(sum.op).toBe('sub');
      expect(sum.a).toBeLessThanOrEqual(20);
      expect(sum.b).toBeLessThanOrEqual(10);
      expect(q.options).toHaveLength(3);
      wins(q, options(q, 'digit'), (v) => v.value === resultOf(sum));
    }
  });
});
