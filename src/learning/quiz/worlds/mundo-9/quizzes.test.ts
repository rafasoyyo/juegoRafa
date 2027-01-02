import { describe, expect, it } from 'vitest';
import { createRng } from '../../rng';
import { hasSkill, skillProblems } from '../../skills';
import { resultOf } from '../../sums';
import { questionKey, type AgeBand, type Question, type QuizContext, type Visual } from '../../types';
import { MAX_SUM } from './choice';
import { MIXES } from './colors';
import type { QUIZ_KINDS, Scene } from './kinds';
import { DETAILS, FROM_ABOVE, SEEN } from './looking';
import { QUIZZES } from './quizzes';

type Kind = (typeof QUIZ_KINDS)[number];
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
/** Las que cambian la tercera pregunta: cuentas o lectura (`docs/MUNDO-9.md`, «Calcular y leer»). */
const WITH_SKILL: Readonly<Record<AgeBand, readonly Kind[]>> = {
  small: [],
  medium: ['mix-colors', 'art-mirror', 'half-face', 'blueprint'],
  big: ['mix-colors', 'art-mirror', 'near-far', 'top-view', 'half-face', 'pattern-tiles', 'blueprint', 'who-sees', 'spot-difference'],
};
const REVIEW: Kind = 'workshop-review';
const SKILLS = { sums: 'multiply', reading: 'sentences', max: MAX_SUM } as const;

const quiz = (kind: Kind, band: AgeBand, seed: number): Question[] => QUIZZES[kind].generate(band, createRng(seed), {} as QuizContext);
const all = (kind: Kind, band: AgeBand, skill = false): Question[] => SEEDS.flatMap((s) => quiz(kind, band, s)).filter((q) => hasSkill(q) === skill);

function of<T extends Visual['type']>(v: Visual | undefined, type: T): Extract<Visual, { type: T }> {
  expect(v?.type).toBe(type);
  return v as Extract<Visual, { type: T }>;
}
const model = <T extends Visual['type']>(q: Question, type: T): Extract<Visual, { type: T }> => of(q.prompt.items[0], type);
const art = (v: Visual): string => of(v, 'renacimiento-art').art;
const modelArt = (q: Question): string => art(q.prompt.items[0]!);
/** La única respuesta que cumple `ok` es la que vale. */
const wins = (q: Question, ok: (v: Visual) => boolean): void => {
  const right = q.answer.form === 'choice' ? q.answer.correct : [];
  expect(q.options.map((o) => ok(o.visual))).toEqual(q.options.map((_, i) => right.includes(i)));
};
const sceneOf = <K extends Scene['kind']>(q: Question, kind: K): Extract<Scene, { kind: K }> => {
  if (q.prompt.scene?.kind !== kind) throw new Error(q.prompt.scene?.kind);
  return q.prompt.scene as Extract<Scene, { kind: K }>;
};
const targets = (q: Question): number[] => (q.answer.form === 'multi' ? q.answer.targets : q.answer.form === 'choice' ? q.answer.correct : []);

describe.each((Object.keys(QUIZZES) as Kind[]).filter((k) => k !== REVIEW))('%s', (kind) => {
  it.each(BANDS)('%s: tres preguntas distintas con una sola solución', (band) => {
    for (const seed of SEEDS) {
      const qs = quiz(kind, band, seed);
      expect(new Set(qs.map(questionKey)).size).toBe(3);
      for (const q of qs) {
        expect(q.kind).toBe(kind);
        expect(new Set(q.options.map((o) => o.key)).size).toBe(q.options.length);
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
        if (v.type === 'operation') wins(q, (o) => of(o, 'digit').value === resultOf(v));
      }
    }
  });
});

describe('cada prueba pregunta por lo suyo', () => {
  it('Mezcla los colores', () => {
    const out = (a: string, b: string): string | undefined => MIXES.find((m) => [a, b].sort().join() === [m[0], m[1]].sort().join())?.[2];
    const colors = (v: Visual): string[] => of(v, 'renacimiento-row').arts.filter((n) => n.startsWith('mancha-')).map((n) => n.slice(7));
    for (const q of all('mix-colors', 'small')) wins(q, (v) => art(v) === modelArt(q));
    for (const q of all('mix-colors', 'medium')) {
      const [a, b] = colors(q.prompt.items[0]!) as [string, string];
      wins(q, (v) => art(v) === `mancha-${out(a, b)}`);
    }
    for (const q of all('mix-colors', 'big')) wins(q, (v) => `mancha-${out(...(colors(v) as [string, string]))}` === modelArt(q));
  });

  it('Claro y oscuro', () => {
    const tone = (v: Visual): number => Number(art(v).split('-')[2]);
    for (const q of all('light-dark', 'small')) {
      const pick = modelArt(q).endsWith('oscura') ? Math.max : Math.min;
      wins(q, (v) => tone(v) === pick(...q.options.map((o) => tone(o.visual))));
    }
    for (const [band, n] of [['medium', 3], ['big', 5]] as const) {
      for (const q of all('light-dark', band)) {
        const order = targets(q).map((id) => tone(q.options[id]!.visual));
        expect(order).toHaveLength(n);
        expect(order).toEqual([...order].sort((a, b) => (model(q, 'renacimiento-line').dark ? b - a : a - b)));
        expect(targets(q)).not.toEqual(q.options.map((o) => o.id));
      }
    }
  });

  it('El reflejo', () => {
    for (const band of ['small', 'medium'] as const) for (const q of all('art-mirror', band)) wins(q, (v) => art(v) === model(q, 'renacimiento-mirror').art);
    for (const q of all('art-mirror', 'big')) wins(q, (v) => art(v) === model(q, 'renacimiento-mirror').art && of(v, 'renacimiento-art').water === 'espejo');
  });

  it('Cerca y lejos', () => {
    const depth = (q: Question, id: number): number => sceneOf(q, 'near-far').items[id]!.depth;
    for (const q of all('near-far', 'small')) expect(targets(q).map((id) => depth(q, id))).toEqual([0]);
    for (const q of all('near-far', 'medium')) expect(targets(q).map((id) => depth(q, id))).toEqual(sceneOf(q, 'near-far').order === 'alejar' ? [0, 1, 2] : [2, 1, 0]);
    for (const q of all('near-far', 'big')) wins(q, (v) => art(v).slice(6) === modelArt(q).slice(6));
  });

  it('Desde la torre', () => {
    const top = new Map(FROM_ABOVE.flat());
    for (const q of all('top-view', 'small')) wins(q, (v) => art(v) === `${modelArt(q)}-n`);
    for (const q of all('top-view', 'medium')) wins(q, (v) => art(v) === top.get(modelArt(q)));
    for (const q of all('top-view', 'big')) wins(q, (v) => of(v, 'renacimiento-row').arts.join() === model(q, 'renacimiento-row').arts.map((n) => top.get(n)).join());
  });

  it('La sombra del modelo', () => {
    for (const q of all('shadow-artist', 'small')) wins(q, (v) => art(v) === `${modelArt(q)}-n`);
    for (const band of ['medium', 'big'] as const) {
      for (const q of all('shadow-artist', band)) {
        const m = model(q, 'renacimiento-shadow');
        wins(q, (v) => of(v, 'renacimiento-shadow').light === m.light);
        expect(q.options.every((o) => of(o.visual, 'renacimiento-shadow').show !== m.show && of(o.visual, 'renacimiento-shadow').art === m.art)).toBe(true);
      }
    }
  });

  it('El retrato', () => {
    for (const q of all('half-face', 'small')) wins(q, (v) => art(v).slice(6) === modelArt(q).slice(8));
    for (const q of all('half-face', 'medium')) {
      const { arts } = model(q, 'renacimiento-row');
      expect(arts.slice(0, 2)).toEqual(arts.slice(2, 4));
      wins(q, (v) => art(v) === arts[0]);
    }
    for (const q of all('half-face', 'big')) wins(q, (v) => art(v).replace('perfil', 'cara') === modelArt(q));
  });

  it('La trama', () => {
    for (const q of all('pattern-tiles', 'small')) wins(q, (v) => art(v) === modelArt(q));
    for (const q of all('pattern-tiles', 'medium')) {
      const arts = model(q, 'renacimiento-row').arts.slice(0, 5);
      // La única que sigue la trama: con ella, la fila se repite cada dos o cada tres.
      wins(q, (v) => [2, 3].some((p) => [...arts, art(v)].every((n, i, list) => i < p || n === list[i - p])));
    }
    for (const q of all('pattern-tiles', 'big')) {
      wins(q, (v) => {
        const t = of(v, 'renacimiento-art');
        return t.art === model(q, 'renacimiento-row').arts[0] && t.angle === 90 && !t.flip;
      });
    }
  });

  it('El plano', () => {
    for (const q of all('blueprint', 'small')) wins(q, (v) => `${art(v)}-i` === modelArt(q));
    for (const q of all('blueprint', 'medium')) wins(q, (v) => of(v, 'renacimiento-spot').spot === sceneOf(q, 'blueprint').missing);
    for (const q of all('blueprint', 'big')) wins(q, (v) => art(v).slice(2) === modelArt(q).slice(2));
  });

  it('¿Quién lo ve así?', () => {
    for (const q of all('who-sees', 'small')) wins(q, (v) => art(v) === model(q, 'renacimiento-look').arts[0]);
    for (const q of all('who-sees', 'medium')) wins(q, (v) => of(v, 'renacimiento-row').arts.join() === model(q, 'renacimiento-look').arts.map((n) => n.replace('-f', '-t')).join());
    for (const q of all('who-sees', 'big')) {
      const look = model(q, 'renacimiento-look');
      const seen = SEEN.find((s) => s.shown === look.arts[0])!.from;
      expect(new Set(Object.values(seen)).size).toBe(3);
      wins(q, (v) => seen[art(v) as keyof typeof seen] === look.drawing);
    }
  });

  it('Encuentra el cambio', () => {
    for (const [band, n] of [['small', 1], ['medium', 2], ['big', 3]] as const) {
      for (const q of all('spot-difference', band)) {
        const { gone, changed } = sceneOf(q, 'spot-difference');
        expect(targets(q).map((id) => of(q.options[id]!.visual, 'renacimiento-detail').detail).sort()).toEqual([...gone, ...changed].sort());
        expect(targets(q)).toHaveLength(n);
        expect(q.options).toHaveLength(DETAILS.length);
      }
    }
  });
});

describe('Repaso del taller', () => {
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
