import { describe, expect, it } from 'vitest';
import { alike, sameInk, SIGNS } from '../../../challenges/egypt-signs';
import { createRng } from '../../rng';
import { hasSkill } from '../../skills';
import { resultOf } from '../../sums';
import { questionKey, type AgeBand, type Question, type QuizContext, type Visual } from '../../types';
import type { QUIZ_KINDS } from './kinds';
import { above } from './pyramid-rows';
import { QUIZZES } from './quizzes';
import { LOOKALIKE_WORDS } from './sign-legend';
import { SPLIT_WORDS } from './syllables';
import { RECIPES, SYMMETRIC } from './two-for-one';

type Kind = (typeof QUIZ_KINDS)[number];
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
/** Las que cambian la tercera pregunta, y en qué franjas. */
const WITH_SKILL: Partial<Record<Kind, readonly AgeBand[]>> = { 'sign-legend': ['big'], 'egypt-count': ['medium', 'big'], 'boat-load': ['big'], 'write-message': ['medium', 'big'], 'secret-code': ['big'], 'pyramid-rows': ['medium', 'big'] };
const REVIEW: Kind = 'egypt-review';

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

describe.each((Object.keys(QUIZZES) as Kind[]).filter((k) => k !== REVIEW))('%s', (kind) => {
  it.each(BANDS)('%s: tres preguntas distintas con una sola respuesta', (band) => {
    for (const seed of SEEDS) {
      const qs = quiz(kind, band, seed);
      expect(qs).toHaveLength(3);
      expect(new Set(qs.map(questionKey)).size).toBe(3);
      for (const q of qs) {
        expect(q.kind).toBe(kind);
        // En el muro hay signos repetidos.
        if (kind !== 'sign-hunt') expect(new Set(q.options.map((o) => o.key)).size).toBe(q.options.length);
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

describe('Dos signos, una cosa', () => {
  it('pequeños: las dos mitades iguales de un signo', () => {
    for (const q of all('two-for-one', 'small')) {
      const { pieces, halves } = of(model(q), 'egipto-join');
      expect(halves && pieces[0] === pieces[1] && SYMMETRIC.includes(pieces[0] as never)).toBe(true);
      expect(q.options).toHaveLength(2);
      wins(q, read(q), (r) => r === pieces[0]);
    }
  });

  it('medianos y mayores: una receta distinta en cada pregunta, con una sola respuesta que vale', () => {
    const makes = (a: string, b: string): string | undefined => RECIPES.find((r) => [a, b].sort().join() === [...r.pieces].sort().join())?.result;
    for (const q of all('two-for-one', 'medium')) {
      const { pieces } = of(model(q), 'egipto-join');
      expect(q.options).toHaveLength(3);
      wins(q, read(q), (r) => r === makes(...pieces));
    }
    for (const q of all('two-for-one', 'big')) {
      const { pieces, result } = of(model(q), 'egipto-join');
      wins(q, read(q), (r) => makes(r, pieces.find((p) => p !== 'hole')!) === result);
    }
    for (const seed of SEEDS) expect(new Set(quiz('two-for-one', 'big', seed).map((q) => of(model(q), 'egipto-join').result)).size).toBe(3);
  });
});

describe('Busca en el muro', () => {
  it.each([['small', 6, 1], ['medium', 12, 3]] as const)('%s: muro de %i con %i', (band, size, times) => {
    for (const q of all('sign-hunt', band)) {
      const [target] = of(model(q), 'egipto-signs').signs;
      expect(q.options).toHaveLength(size);
      expect(q.options.every((o) => o.place === 'scene')).toBe(true);
      const found = read(q).flatMap((s, i) => (s === target ? [i] : []));
      expect(found).toHaveLength(times);
      expect(q.answer.form === 'multi' ? q.answer.targets : [right(q)]).toEqual(found);
    }
  });

  it('mayores: cuántas veces sale, de 3 a 6', () => {
    for (const q of all('sign-hunt', 'big')) {
      const { target, signs } = of(model(q), 'egipto-wall');
      const times = signs.filter((s) => s === target).length;
      expect(signs).toHaveLength(15);
      expect(times >= 3 && times <= 6).toBe(true);
      wins(q, options(q, 'digit'), (v) => v.value === times);
    }
  });
});

describe('Escribe el mensaje', () => {
  it.each([['small', 2, 1], ['medium', 3, 2], ['big', 4, 3]] as const)('%s: leyenda de %i y %i que escribir', (band, legend, n) => {
    for (const q of all('write-message', band)) {
      const m = of(model(q), 'egipto-write');
      const message = m.items.map((v) => of(v, 'egipto-signs').signs[0]);
      expect(m.legend).toHaveLength(legend);
      expect(message).toHaveLength(n);
      expect([...read(q)].sort()).toEqual([...m.legend].sort());
      if (band === 'small') wins(q, read(q), (r) => r === message[0]);
      else {
        expect(q.answer.form === 'multi' && q.answer.ordered && q.answer.targets.map((i) => read(q)[i])).toEqual(message);
        expect(q.answer.form === 'multi' && q.answer.targets).not.toEqual(q.answer.form === 'multi' && [...q.answer.targets].sort());
      }
    }
  });

  it('la tercera de los medianos: la primera sílaba de una palabra con su dibujo', () => {
    for (const q of all('write-message', 'medium', true)) {
      const { rest } = of(model(q), 'egipto-syllable');
      const texts = options(q, 'word').map((v) => v.text);
      expect(texts).toHaveLength(3);
      wins(q, texts, (t) => SPLIT_WORDS.some((w) => w.picture === rest.picture && w.syllables.join('') === t + rest.text));
    }
  });

  it('la tercera de los mayores: los signos de dos palabras, en orden', () => {
    for (const q of all('write-message', 'big', true)) {
      const words = of(model(q), 'egipto-write').items.map((v) => of(v, 'word'));
      expect(words.map((w) => w.show)).toEqual([false, false]);
      expect(read(q)).toHaveLength(3);
      expect(q.answer.form === 'multi' && q.answer.targets.map((i) => read(q)[i]!.toUpperCase())).toEqual(words.map((w) => w.text));
    }
  });
});

describe('El código secreto', () => {
  it('pequeños: un color por su signo', () => {
    for (const q of all('secret-code', 'small')) {
      const { rows, ask } = of(model(q), 'egipto-code');
      expect(rows).toHaveLength(2);
      const row = rows.find((r) => of(r.from, 'egipto-color').color === of(ask[0], 'egipto-color').color)!;
      wins(q, read(q), (r) => r === of(row.to, 'egipto-signs').signs[0]);
    }
  });

  it.each([['medium', 3, 2], ['big', 4, 3]] as const)('%s: leyenda nueva de %i y mensaje de %i', (band, size, n) => {
    for (const q of all('secret-code', band)) {
      const { rows, ask } = of(model(q), 'egipto-code');
      const code = rows.map((r) => ({ sign: of(r.from, 'egipto-signs').signs[0]!, means: of(r.to, 'egipto-signs').signs[0]! }));
      expect(code).toHaveLength(size);
      // Ningún signo quiere decir lo suyo.
      expect(code.some((c) => c.sign === c.means)).toBe(false);
      const asked = ask.map((v) => of(v, 'egipto-signs').signs[0]!);
      expect(asked).toHaveLength(n);
      const answer = asked.map((s) => (band === 'medium' ? code.find((c) => c.means === s)!.sign : code.find((c) => c.sign === s)!.means));
      expect(q.options).toHaveLength(3);
      wins(q, read(q), (r) => r === answer.join(' '));
    }
  });

  it('la tercera de los mayores: la palabra de sus sílabas', () => {
    for (const q of all('secret-code', 'big', true)) {
      const { rows, ask } = of(model(q), 'egipto-code');
      const code = new Map(rows.map((r) => [of(r.from, 'egipto-signs').signs[0]!, of(r.to, 'word').text]));
      expect(code.size).toBe(3);
      expect(new Set(code.values()).size).toBe(3);
      const word = ask.map((v) => code.get(of(v, 'egipto-signs').signs[0]!)).join('');
      wins(q, q.options, (o) => SPLIT_WORDS.find((w) => w.picture === o.visual)!.syllables.join('') === word);
    }
  });
});

describe('La pirámide de bloques', () => {
  it('pequeños y medianos: la fila de abajo', () => {
    for (const [band, unit] of [['small', 1], ['medium', 2]] as const) {
      for (const q of all('pyramid-rows', band)) {
        const row = of(model(q), 'egipto-pyramid').rows.at(-1)!;
        const hole = row.indexOf('hole');
        wins(q, read(q), (r) => row.every((b, i) => i === hole || b === (i % unit === hole % unit ? r : row[hole === 0 ? 1 : hole - 1])));
      }
    }
  });

  it('mayores: dos iguales suben igual y dos distintos, como estrella; y la regla se ve cumplida en otro sitio', () => {
    const answers = new Set<string>();
    for (const q of all('pyramid-rows', 'big')) {
      const [top, base] = of(model(q), 'egipto-pyramid').rows as [string[], ('sol' | 'agua')[]];
      const full = [0, 1, 2].map((i) => above(base[i]!, base[i + 1]!));
      const hole = top.indexOf('hole');
      expect(top).toEqual(full.map((s, i) => (i === hole ? 'hole' : s)));
      const star = full[hole] === 'estrella';
      expect(full.some((s, i) => i !== hole && (s === 'estrella') === star)).toBe(true);
      wins(q, read(q), (r) => r === full[hole]);
      answers.add(full[hole]!);
    }
    expect(answers.size).toBe(3);
  });

  it('la tercera: cada bloque vale los dos de abajo, hasta 10 y hasta 20', () => {
    const ops = new Set<string>();
    for (const band of ['medium', 'big'] as const) {
      for (const q of all('pyramid-rows', band, true)) {
        const { rows, sum } = of(model(q), 'egipto-pyramid');
        const value = options(q, 'digit')[right(q)]!.value;
        expect(value).toBe(resultOf(sum!));
        expect(q.options).toHaveLength(3);
        const fits = (x: number): boolean => {
          const full = rows.map((r) => r.map((b) => (b === 'hole' ? x : (b as number))));
          return full.slice(0, -1).every((r, i) => r.every((b, k) => b === full[i + 1]![k]! + full[i + 1]![k + 1]!));
        };
        wins(q, options(q, 'digit'), (v) => fits(v.value));
        expect(Math.max(value, ...rows.flat().filter((b) => typeof b === 'number'))).toBeLessThanOrEqual(band === 'big' ? 20 : 10);
        if (band === 'big') ops.add(sum!.op);
      }
    }
    expect(ops.size).toBe(2);
  });
});

describe('Repaso de Egipto', () => {
  it.each(BANDS)('%s: tres pruebas distintas, y solo la última puede ser de cuentas o de lectura', (band) => {
    const seen = new Set<string>();
    let skills = 0;
    for (const seed of SEEDS) {
      const qs = quiz(REVIEW, band, seed);
      expect(qs).toHaveLength(3);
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
