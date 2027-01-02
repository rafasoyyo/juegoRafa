import { describe, expect, it } from 'vitest';
import { OPPOSITE, runProgram, sameCell } from '../../../challenges/arrow-robot';
import { isIt, type Clue } from '../../../challenges/shuttle';
import { createRng } from '../../rng';
import { hasSkill, skillProblems } from '../../skills';
import { resultOf } from '../../sums';
import { questionKey, type AgeBand, type Dir, type Question, type QuizContext, type Visual } from '../../types';
import { MAX_SUM } from './choice';
import { DIR_WORDS, SENTENCES, STORIES, turned } from './flight';
import type { QUIZ_KINDS } from './kinds';
import { QUIZZES } from './quizzes';
import { clueWord, fromAbove, fromFront, sayClue } from './sky';

type Kind = (typeof QUIZ_KINDS)[number];
const BANDS: readonly AgeBand[] = ['small', 'medium', 'big'];
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
/** Las que cambian la tercera pregunta (`docs/MUNDO-11.md`, «Preguntas de calcular y de leer»). */
const WITH_SKILL: Readonly<Record<AgeBand, readonly Kind[]>> = {
  small: [],
  medium: ['rocket-way', 'planet-row', 'who-is-alien'],
  big: ['robot-program', 'planet-row', 'who-is-alien', 'launch-strip', 'sort-one-box'],
};
const REVIEW: Kind = 'space-review';
const SKILLS = { sums: 'multiply', reading: 'sentences', max: MAX_SUM } as const;

const quiz = (kind: Kind, band: AgeBand, seed: number): Question[] => QUIZZES[kind].generate(band, createRng(seed), {} as QuizContext);
const all = (kind: Kind, band: AgeBand, skill = false): Question[] => SEEDS.flatMap((s) => quiz(kind, band, s)).filter((q) => hasSkill(q) === skill);

function of<T extends Visual['type']>(v: Visual | null | undefined, type: T): Extract<Visual, { type: T }> {
  expect(v?.type).toBe(type);
  return v as Extract<Visual, { type: T }>;
}
const model = <T extends Visual['type']>(q: Question, type: T): Extract<Visual, { type: T }> => of(q.prompt.items[0], type);
const right = (q: Question): number => (q.answer.form === 'choice' ? q.answer.correct[0]! : -1);
/** La única respuesta que lo cumple es la que vale. */
const only = (q: Question, holds: (v: Visual, i: number) => boolean): void => expect(q.options.map((o, i) => holds(o.visual, i))).toEqual(q.options.map((_, i) => i === right(q)));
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
        expect(q.options.length).toBeLessThanOrEqual(4);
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
        if (v.type === 'operation') only(q, (o) => of(o, 'digit').value === resultOf(v));
        if (v.type === 'operation') expect(resultOf(v)).toBeLessThanOrEqual(20);
      }
    }
  });
});

describe('cada prueba pregunta por lo suyo', () => {
  it('¿Hacia dónde va el cohete?', () => {
    for (const band of ['small', 'medium'] as const) for (const q of all('rocket-way', band)) only(q, (o) => of(o, 'universo-arrow').dir === model(q, 'universo-route').to);
    for (const q of all('rocket-way', 'big')) {
      const v = model(q, 'universo-turn');
      only(q, (o) => of(o, 'universo-arrow').dir === turned(v.from, v.turns));
    }
    expect(turned('up', 1)).toBe('right');
    expect(turned('up', -1)).toBe('left');
    expect(turned('left', 2)).toBe('right');
  });

  it('Las luces de la nave', () => {
    const backs = new Set<boolean>();
    for (const band of BANDS) {
      for (const q of all('light-sequence', band)) {
        const v = model(q, 'universo-panel');
        if (band === 'big') backs.add(v.back === true);
        else expect(v.back).toBeUndefined();
        only(q, (o) => of(o, 'universo-lights').lights.join() === (v.back ? [...v.lights].reverse() : v.lights).join());
      }
    }
    expect(backs.size).toBe(2);
  });

  it('El camino del robot', () => {
    const check = (q: Question, dirs: readonly Dir[]): void => {
      const v = model(q, 'universo-board');
      const run = runProgram({ goal: { row: 0, col: 0 }, ...v.board }, dirs);
      expect(run.end).not.toBe('edge');
      const mark = v.marks.find((m) => sameCell(m.at, run.cells.at(-1)!))!.mark;
      expect(v.marks.every((m) => !sameCell(m.at, v.board.start))).toBe(true);
      only(q, (o) => of(o, 'universo-mark').mark === mark);
    };
    for (const band of ['small', 'medium'] as const) for (const q of all('robot-program', band)) check(q, model(q, 'universo-board').program!);
    for (const q of all('robot-program', 'big')) {
      const { board } = model(q, 'universo-board');
      only(q, (o) => runProgram({ ...board, goal: board.goal! }, of(o, 'universo-program').dirs).end === 'goal');
    }
    for (const q of all('robot-program', 'big', true)) {
      const [w] = model(q, 'universo-board').words!;
      check(q, w!.text.split(', ').map((t) => (Object.keys(DIR_WORDS) as Dir[]).find((d) => DIR_WORDS[d] === t)!));
    }
  });

  it('Izquierda y derecha del astronauta', () => {
    for (const q of all('astronaut-sides', 'small')) only(q, (o) => of(o, 'universo-ship').above === model(q, 'universo-ship').above);
    const forms = new Set<string>();
    for (const q of all('astronaut-sides', 'medium')) {
      const v = q.prompt.items[0]!;
      forms.add(v.type);
      if (v.type === 'universo-between') only(q, (o) => of(o, 'universo-mark').mark === v[v.ask]);
      else if (v.type === 'universo-arrow') only(q, (o) => of(o, 'universo-astronaut').side === v.dir);
      else only(q, (o) => of(o, 'universo-arrow').dir === of(v, 'universo-astronaut').side);
    }
    expect(forms.size).toBe(3);
    for (const q of all('astronaut-sides', 'big')) {
      const v = model(q, 'universo-astronaut');
      // Uno de frente y otro de espaldas: la misma mano sale en lados contrarios.
      only(q, (o) => of(o, 'universo-astronaut').front !== v.front && of(o, 'universo-astronaut').side === OPPOSITE[v.side]);
    }
  });

  it('Los planetas en fila', () => {
    for (const q of all('planet-row', 'small')) {
      const sizes = q.options.map((o) => of(o.visual, 'universo-planet').size);
      const best = (model(q, 'universo-wanted').size === 'grande' ? Math.max : Math.min)(...sizes);
      only(q, (o) => of(o, 'universo-planet').size === best);
    }
    for (const q of all('planet-row', 'medium')) {
      const sizes = inOrder(q).map((v) => of(v, 'universo-planet').size);
      expect(sizes).toEqual([...new Set(sizes)].sort());
      expect(sizes).toHaveLength(3);
    }
    for (const q of all('planet-row', 'big')) {
      const { items } = model(q, 'universo-row');
      only(q, (o) => {
        const full = items.map((v) => of(v ?? o, 'universo-planet'));
        const steps = full.slice(1).map((p, k) => `${p.size - full[k]!.size},${p.rings - full[k]!.rings}`);
        return new Set(steps).size === 1;
      });
    }
  });

  it('¿Quién es el alienígena?', () => {
    for (const band of BANDS) {
      for (const q of all('who-is-alien', band)) {
        const { clues } = model(q, 'universo-clues');
        expect(clues).toHaveLength(band === 'small' ? 1 : 2);
        only(q, (o) => isIt(of(o, 'universo-alien').alien, clues));
      }
      for (const q of all('who-is-alien', band, true)) {
        const v = model(q, 'universo-clues');
        const read: Clue[] = v.words!.map((w) => of(w.picture, 'universo-clue').clue);
        v.words!.forEach((w, k) => expect(w.text).toBe(band === 'big' ? sayClue(read[k]!) : clueWord(read[k]!)));
        expect(read.length + v.clues.length).toBe(2);
        only(q, (o) => isIt(of(o, 'universo-alien').alien, [...read, ...v.clues]));
      }
    }
  });

  it('La constelación', () => {
    for (const q of all('copy-constellation', 'small')) only(q, (o) => of(o, 'universo-figure').stars.join() === model(q, 'universo-figure').stars.join());
    for (const q of all('copy-constellation', 'medium')) {
      const v = model(q, 'universo-copy');
      only(q, (o) => v.holes[of(o, 'universo-spot').at]!.join() === v.stars[v.missing]!.join());
      // Los otros huecos no son sitio de ninguna estrella.
      v.holes.forEach((h, k) => k !== right(q) && expect(v.stars.map(String)).not.toContain(String(h)));
    }
    for (const q of all('copy-constellation', 'big')) {
      const v = model(q, 'universo-cross');
      expect(new Set(v.holes.map(String)).size).toBe(4);
      only(q, (o) => v.holes[of(o, 'universo-spot').at]!.join() === v.at.join());
    }
  });

  it('Las viñetas del despegue', () => {
    const at = (v: Visual): [number, number] => {
      const s = STORIES.findIndex((story) => story.some((x) => JSON.stringify(x) === JSON.stringify(v)));
      return [s, STORIES[s]!.findIndex((x) => JSON.stringify(x) === JSON.stringify(v))];
    };
    for (const q of all('launch-strip', 'small')) {
      const [s, k] = at(model(q, 'universo-row').items[1]!);
      only(q, (o) => at(o)[0] === s && at(o)[1] < k);
    }
    for (const band of ['medium', 'big'] as const) {
      for (const q of all('launch-strip', band)) {
        if (q.answer.form === 'multi') {
          const places = inOrder(q).map(at);
          expect(new Set(places.map((p) => p[0])).size).toBe(1);
          expect(places.map((p) => p[1])).toEqual(places.map((p) => p[1]).sort());
          expect(places).toHaveLength(band === 'medium' ? 3 : 4);
          continue;
        }
        const places = model(q, 'universo-row').items.map((v) => at(v!)[1]);
        const sorted = (skip: number): boolean => places.filter((_, k) => k !== skip).every((n, k, a) => k === 0 || n > a[k - 1]!);
        expect(places.map((_, k) => sorted(k))).toEqual(places.map((_, k) => k === right(q)));
      }
    }
    for (const q of all('launch-strip', 'big', true)) {
      const places = inOrder(q).map((v) => SENTENCES.indexOf(of(v, 'word').text));
      expect(places).toEqual([...places].sort());
      expect(places).not.toContain(-1);
    }
  });

  it('Cada cosa en su caja', () => {
    const box = (v: Visual): { color?: string; shape?: string } => of(v, 'universo-box');
    for (const q of all('sort-one-box', 'small')) only(q, (o) => box(o).color === model(q, 'universo-piece').color);
    for (const q of all('sort-one-box', 'medium')) only(q, (o) => box(o).shape === model(q, 'universo-piece').shape);
    const places = new Set<number>();
    for (const q of all('sort-one-box', 'big')) {
      const v = model(q, 'universo-venn');
      const [c, s] = [v.piece.color === v.color, v.piece.shape === v.shape];
      expect(c || s).toBe(true);
      places.add(right(q));
      only(q, (_, i) => i === (c && s ? 1 : c ? 0 : 2));
    }
    expect(places.size).toBe(3);
  });

  it('La nave vista desde arriba', () => {
    for (const q of all('ship-from-above', 'small')) only(q, (o) => of(o, 'universo-shadow').obj === model(q, 'universo-obj').obj);
    for (const q of all('ship-from-above', 'medium')) only(q, (o) => of(o, 'universo-top').obj === model(q, 'universo-obj').obj);
    for (const q of all('ship-from-above', 'big')) {
      const { cubes } = model(q, 'universo-plan');
      const top = (c: number[][]): boolean => fromAbove(c) === fromAbove(cubes);
      const front = (c: number[][]): boolean => fromFront(c).join() === fromFront(cubes).join();
      only(q, (o) => top(of(o, 'universo-cubes').cubes) && front(of(o, 'universo-cubes').cubes));
      // Con una sola de las dos vistas no basta.
      const seen = q.options.map((o) => of(o.visual, 'universo-cubes').cubes);
      expect(seen.filter(top)).toHaveLength(2);
      expect(seen.filter(front)).toHaveLength(2);
    }
  });

  it('El laberinto del cometa', () => {
    for (const band of ['small', 'medium'] as const) {
      for (const q of all('comet-maze', band)) {
        const { to, comet } = model(q, 'universo-maze');
        expect([...to].sort()).toEqual(band === 'small' ? [0, 1] : [0, 1, 2]);
        only(q, (o) => to[of(o, 'universo-spot').at] === comet);
      }
    }
    for (const q of all('comet-maze', 'big')) {
      const { lanes, rule } = model(q, 'universo-rule');
      only(q, (o) => lanes[of(o, 'universo-spot').at]!.every((m) => m === rule));
    }
  });

  it('Repaso del espacio: tres tipos distintos, y la cuenta o la lectura al final', () => {
    for (const band of BANDS) {
      for (const seed of SEEDS) {
        const qs = quiz(REVIEW, band, seed);
        expect(new Set(qs.map((q) => q.kind)).size).toBe(3);
        expect(qs.map(hasSkill)).toEqual([false, false, band !== 'small']);
        expect(skillProblems(qs, band, SKILLS)).toEqual([]);
      }
    }
  });
});
