import { describe, expect, it } from 'vitest';
import { createRng } from '../../rng';
import { hasSkill } from '../../skills';
import { questionKey, type AgeBand, type Question, type QuizContext, type Visual } from '../../types';
import { resultOf } from '../../sums';
import { heightOf } from './animals';
import type { QUIZ_KINDS } from './kinds';
import { LASTS, MORE_LOGS } from './lasts-longer';
import { QUIZZES } from './quizzes';
import { OVER } from './who-is-taller';
import { TOP } from './longest-stick';
import { SEGMENT, WIDER } from './rolled-rope';
import { pathSteps } from './shortest-path';
import { WEIGHTS } from './sinking-raft';

type Kind = (typeof QUIZ_KINDS)[number];
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
/** Las que cambian la tercera pregunta desde los 5 años. */
const WITH_SKILL: readonly Kind[] = ['longest-stick', 'whose-print', 'hand-spans', 'rolled-rope', 'lasts-longer', 'shortest-path'];
/** Las que ordenan con los mayores. */
const ORDERED: readonly Kind[] = ['sinking-raft', 'lasts-longer'];
const REVIEW: Kind = 'clan-review';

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

describe.each((Object.keys(QUIZZES) as Kind[]).filter((k) => k !== REVIEW))('%s', (kind) => {
  it.each(BANDS)('%s: tres preguntas distintas con una sola respuesta', (band) => {
    for (const seed of SEEDS) {
      const qs = quiz(kind, band, seed);
      expect(qs).toHaveLength(3);
      expect(new Set(qs.map(questionKey)).size).toBe(3);
      for (const q of qs) {
        expect(q.kind).toBe(kind);
        expect(new Set(q.options.map((o) => o.key)).size).toBe(q.options.length);
        if (band === 'big' && ORDERED.includes(kind) && !hasSkill(q)) {
          expect(q.answer.form === 'multi' && q.answer.ordered && [...q.answer.targets].sort()).toEqual([0, 1, 2]);
          expect(q.answer.form === 'multi' && q.answer.targets).not.toEqual([0, 1, 2]);
          expect(q.prompt.items).toHaveLength(3);
          continue;
        }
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

/** Las respuestas en el orden en que hay que tocarlas. */
const inOrder = <T extends Visual['type']>(q: Question, type: T): Extract<Visual, { type: T }>[] => (q.answer.form === 'multi' ? q.answer.targets.map((t) => of(q.options[t]!.visual, type)) : []);
/** Vale la respuesta con el número más alto (o más bajo), y no hay empate. */
function wins(q: Question, amounts: readonly number[], best: (...xs: number[]) => number = Math.max): void {
  expect(only(amounts, (a) => a === best(...amounts))).toBe(right(q));
}

describe('¿Dónde cabe más?', () => {
  it('pequeños, lleno o vacío; medianos, el mismo cesto', () => {
    for (const [band, n] of [['small', 2], ['medium', 3]] as const) {
      for (const q of all('holds-more', band)) {
        const baskets = options(q, 'prehistoria-basket');
        expect(baskets).toHaveLength(n);
        expect(new Set(baskets.map((b) => b.shape)).size).toBe(1);
        if (band === 'small') expect(Math.min(...baskets.map((b) => b.fill))).toBe(0);
        wins(q, baskets.map((b) => b.fill));
      }
    }
  });

  it('mayores: valen los cuencos, y nunca gana el cesto más alto', () => {
    for (const q of all('holds-more', 'big')) {
      const baskets = options(q, 'prehistoria-basket');
      expect(new Set(baskets.map((b) => b.shape)).size).toBe(3);
      wins(q, baskets.map((b) => b.bowls));
      expect(baskets[right(q)]!.shape).not.toBe('tall');
    }
  });
});

describe('La balsa que se hunde', () => {
  it.each([['small', 2, 3], ['medium', 3, 2]] as const)('%s: %i balsas y vale la más pesada', (band, n, gap) => {
    for (const q of all('sinking-raft', band)) {
      const weights = options(q, 'prehistoria-raft').map((r) => WEIGHTS[r.load]);
      const sorted = [...weights].sort((a, b) => a - b);
      expect(weights).toHaveLength(n);
      sorted.slice(1).forEach((w, i) => expect(w - sorted[i]!).toBeGreaterThanOrEqual(gap));
      wins(q, weights);
    }
  });

  it('mayores: de la más ligera a la más pesada, con la hierba grande y ligera y la roca pequeña y pesada', () => {
    for (const q of all('sinking-raft', 'big')) {
      const loads = inOrder(q, 'prehistoria-raft').map((r) => r.load);
      expect(loads).toEqual(expect.arrayContaining(['hay', 'rock']));
      expect(WEIGHTS[loads[0]!] < WEIGHTS[loads[1]!] && WEIGHTS[loads[1]!] < WEIGHTS[loads[2]!]).toBe(true);
    }
  });
});

describe('La cuerda estirada y la enrollada', () => {
  it('pequeños: la más larga; medianos: la misma que se enrolla', () => {
    for (const q of all('rolled-rope', 'small')) wins(q, options(q, 'prehistoria-rope').map((r) => r.length));
    for (const q of all('rolled-rope', 'medium')) {
      const { length } = of(model(q), 'prehistoria-rolled');
      expect(only(options(q, 'prehistoria-rope'), (r) => r.length === length)).toBe(right(q));
    }
  });

  it('mayores: valen los tramos, y otra cuerda ocupa más que la más larga', () => {
    for (const q of all('rolled-rope', 'big')) {
      const ropes = options(q, 'prehistoria-knots');
      wins(q, ropes.map((r) => r.segments));
      expect(Math.max(...ropes.map((r) => r.width))).toBeGreaterThanOrEqual(ropes[right(q)]!.width + WIDER);
      for (const r of ropes) expect(r.width).toBeLessThanOrEqual(r.segments * SEGMENT);
    }
  });

  it('la tercera resta los tramos cortados, hasta 5 y hasta 10', () => {
    for (const [band, max] of [['medium', 5], ['big', 10]] as const) {
      const sums = all('rolled-rope', band, true).map((q) => of(model(q), 'operation'));
      expect(new Set(sums.map((s) => `${s.op} ${s.thing.type}`))).toEqual(new Set(['sub prehistoria-rope-piece']));
      expect(Math.max(...sums.map((s) => s.a))).toBe(max);
    }
  });
});

describe('¿Qué dura más?', () => {
  const at = (what: (typeof LASTS)[number]): number => LASTS.indexOf(what);

  it('pequeños: la noche; medianos: la hoguera con más leña', () => {
    for (const q of all('lasts-longer', 'small')) {
      const things = options(q, 'prehistoria-time').map((t) => t.what);
      expect(things).toHaveLength(2);
      expect(things[right(q)]).toBe('night');
    }
    for (const q of all('lasts-longer', 'medium')) {
      const logs = options(q, 'prehistoria-fire').map((f) => f.logs);
      wins(q, logs);
      expect(logs.filter((n) => n > Math.max(...logs) - MORE_LOGS)).toHaveLength(1);
    }
  });

  it('mayores: de lo que dura menos a lo que dura más, sin parejas dudosas', () => {
    for (const q of all('lasts-longer', 'big')) {
      const things = inOrder(q, 'prehistoria-time').map((t) => t.what);
      expect([...things].sort((a, b) => at(a) - at(b))).toEqual(things);
      expect(things.filter((t) => t === 'jump' || t === 'bite')).toHaveLength(1);
      expect(things.filter((t) => t === 'fire' || t === 'night')).toHaveLength(1);
    }
  });

  it('la tercera: SALTO y NOCHE con dibujo, o SALTO, NOCHE e INVIERNO sin él', () => {
    for (const [band, best, n] of [['medium', 'NOCHE', 2], ['big', 'INVIERNO', 3]] as const) {
      for (const q of all('lasts-longer', band, true)) {
        const words = options(q, 'word');
        expect(words).toHaveLength(n);
        expect(words[right(q)]!.text).toBe(best);
        expect(words.every((w) => w.show === (band === 'medium'))).toBe(true);
      }
    }
  });
});

describe('El camino más corto', () => {
  it('cuenta los pasos de un camino', () => {
    expect(pathSteps([0, 0, 0, 0, 0])).toBe(5);
    expect(pathSteps([1, 1, 0, 0, 0])).toBe(7);
    expect(pathSteps([0, 2, 0, -1, -1])).toBe(11);
  });

  it.each([['small', 2], ['medium', 3], ['big', 3]] as const)('%s: %i caminos y vale el de menos pasos', (band, n) => {
    for (const q of all('shortest-path', band)) {
      const paths = options(q, 'prehistoria-path');
      const steps = paths.map((p) => pathSteps(p.heights));
      expect(steps).toHaveLength(n);
      wins(q, steps, Math.min);
      expect(paths.every((p) => p.steps === (band === 'big'))).toBe(true);
      if (band === 'small') expect(Math.min(...steps)).toBe(5);
    }
  });

  it('la tercera: una suma hasta 5, o la menor de dos sumas hasta 10', () => {
    for (const q of all('shortest-path', 'medium', true)) expect(resultOf(of(model(q), 'operation'))).toBeLessThanOrEqual(5);
    for (const q of all('shortest-path', 'big', true)) {
      const totals = options(q, 'operation').map(resultOf);
      expect(Math.max(...totals)).toBeLessThanOrEqual(10);
      wins(q, totals, Math.min);
    }
  });
});

describe('Repaso del clan', () => {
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
