import { describe, expect, it } from 'vitest';
import { castleQuiz } from './castle-quiz';
import { createRng } from './rng';
import { createRun, isRevealed, tap } from './run';
import { hasSkill, reviewQuestion, revealQuestion, skillProblems, type QuizSkills } from './skills';
import { operationQuestion, type Operation, type SkillBand } from './sums';
import { toOptions, type Question, type QuizContext } from './types';
import { readingQuestion, SENTENCES, wordVisual, WORDS } from './words';

const ADD: QuizSkills = { sums: 'add', reading: 'words', max: { medium: 5, big: 10 } };
const ALL: QuizSkills = { sums: 'multiply', reading: 'sentences', max: { medium: 10, big: 20 } };

const plain: Question = {
  kind: 'count',
  prompt: { layout: 'scatter', items: [{ type: 'objects', object: 'cookie', count: 2, scale: 1 }] },
  options: toOptions([{ type: 'digit', value: 1 }, { type: 'digit', value: 2 }]),
  answer: { form: 'choice', correct: [1] },
  hint: 'count-up',
};
const sum = (band: SkillBand, o: Operation): Question => operationQuestion('count', band, createRng(1), o, { type: 'object', object: 'cookie' });
const read = (band: SkillBand, letters: 'upper' | 'lower', target = WORDS[0]!, list = WORDS): Question => readingQuestion('count', band, createRng(1), { letters, list: [target, ...list.filter((r) => r !== target)].slice(0, 4), target });
const word = (text: string): Question => ({ ...plain, hint: 'reveal', options: toOptions([wordVisual({ text, picture: plain.prompt.items[0]! }, 'lower')]) });

const check = (last: Question, band: 'small' | SkillBand, skills?: QuizSkills): string[] => skillProblems([plain, plain, last], band, skills);

describe('límites de cuentas y lectura', () => {
  it('admite lo que toca a cada mundo y franja', () => {
    expect(check(plain, 'small')).toEqual([]);
    expect(check(sum('medium', { op: 'add', a: 3, b: 2 }), 'medium', ADD)).toEqual([]);
    expect(check(sum('big', { op: 'sub', a: 9, b: 4 }), 'big', ADD)).toEqual([]);
    expect(check(sum('medium', { op: 'div', a: 6, b: 3 }), 'medium', ALL)).toEqual([]);
    expect(check(sum('big', { op: 'mul', a: 9, b: 2 }), 'big', ALL)).toEqual([]);
    expect(check(read('medium', 'upper'), 'medium', ADD)).toEqual([]);
    expect(check(read('big', 'upper', WORDS[6]), 'big', ADD)).toEqual([]);
    expect(check(read('big', 'lower', SENTENCES[0], SENTENCES), 'big', ALL)).toEqual([]);
  });

  it.each([
    ['un mundo sin cuentas ni lectura', sum('big', { op: 'add', a: 1, b: 1 }), 'big', undefined, /no admite/],
    ['de 3 a 4 años', sum('medium', { op: 'add', a: 1, b: 1 }), 'small', ADD, /3 a 4 años/],
    ['el tope de los medianos', sum('medium', { op: 'add', a: 3, b: 3 }), 'medium', ADD, /pasa de 5/],
    ['el tope de los mayores', sum('big', { op: 'sub', a: 11, b: 3 }), 'big', ADD, /pasa de 10/],
    ['un resultado negativo', sum('big', { op: 'sub', a: 3, b: 5 }), 'big', ADD, /negativos/],
    ['los medianos sin las cosas a la vista', sum('big', { op: 'add', a: 1, b: 2 }), 'medium', ADD, /junto a los signos/],
    ['multiplicar donde solo se suma', sum('big', { op: 'mul', a: 2, b: 3 }), 'big', ADD, /solo admite sumas/],
    ['una división con resto', sum('big', { op: 'div', a: 7, b: 2 }), 'big', ALL, /resto/],
    ['una tabla que no toca', sum('big', { op: 'div', a: 12, b: 6 }), 'big', ALL, /tablas/],
    ['× para los medianos', sum('big', { op: 'mul', a: 2, b: 3 }), 'medium', ALL, /sin × ni ÷/],
    ['una frase donde solo hay palabras', read('big', 'upper', SENTENCES[0], SENTENCES), 'big', ADD, /palabras sueltas/],
    ['minúsculas donde van mayúsculas', read('big', 'lower'), 'big', ADD, /mayúsculas/],
    ['mayúsculas donde van minúsculas', read('big', 'upper'), 'big', ALL, /minúscula/],
    ['tres sílabas para los medianos', read('medium', 'upper', WORDS[6]), 'medium', ADD, /2 sílabas/],
    ['una frase larga', word('el huevo está dentro del nido'), 'big', ALL, /más de 5/],
    ['una palabra sin dibujo para los medianos', read('big', 'upper'), 'medium', ADD, /junto a un dibujo/],
    ['otra pista', { ...sum('big', { op: 'add', a: 2, b: 2 }), hint: 'count-up' } as Question, 'big', ADD, /reveal/],
  ] as const)('avisa: %s', (_name, question, band, skills, message) => {
    expect(check(question, band, skills).join('\n')).toMatch(message);
  });

  it('avisa si no es la última pregunta o si mezcla cuentas y lectura', () => {
    const q = sum('big', { op: 'add', a: 2, b: 2 });
    expect(skillProblems([plain, q, plain], 'big', ADD).join()).toMatch(/solo la última/);
    expect(check({ ...q, options: read('medium', 'upper').options }, 'big', ADD).join()).toMatch(/mezcla/);
  });

  it('encuentra las cuentas dentro de una escena propia', () => {
    const scene = { kind: 'inventada', sides: [sum('big', { op: 'add', a: 2, b: 2 }).prompt.items[0]] };
    const q = { ...plain, prompt: { ...plain.prompt, scene: scene as unknown as Question['prompt']['scene'] } } as Question;
    expect(hasSkill(q)).toBe(true);
  });
});

describe('pista que enseña las cosas y los dibujos', () => {
  it('sale al primer fallo y se queda hasta que se acaba la pregunta', () => {
    const q = sum('big', { op: 'add', a: 2, b: 2 });
    const [right] = q.answer.form === 'choice' ? q.answer.correct : [];
    const wrong = q.options.map((o) => o.id).filter((id) => id !== right);
    const run = createRun([q, plain]);
    expect(isRevealed(run)).toBe(false);
    expect(tap(run, wrong[0]!)).toMatchObject({ type: 'wrong', level: 2, hint: 'reveal' });
    expect(isRevealed(run)).toBe(true);
    expect(tap(run, wrong[1]!)).toMatchObject({ type: 'wrong', level: 2 });
    expect(tap(run, right!)).toMatchObject({ type: 'correct', next: 1 });
    expect(isRevealed(run)).toBe(false);
  });

  it('las demás preguntas no cambian: primero la demostración', () => {
    const run = createRun([plain]);
    expect(tap(run, 0)).toMatchObject({ type: 'wrong', level: 1 });
    expect(isRevealed(run)).toBe(false);
  });

  it('enseña las cosas de la cuenta y el dibujo de la palabra, también en las respuestas', () => {
    expect(revealQuestion(sum('big', { op: 'add', a: 2, b: 2 })).prompt.items[0]).toMatchObject({ help: true });
    expect(revealQuestion(read('big', 'upper')).prompt.items[0]).toMatchObject({ show: true });
    for (const o of revealQuestion(read('medium', 'upper')).options) expect(o.visual).toMatchObject({ show: true });
    expect(revealQuestion(plain)).toEqual(plain);
  });
});

describe('repasos y castillo', () => {
  const skill = sum('big', { op: 'add', a: 2, b: 2 });

  it('solo la última puede ser de cuentas o de lectura', () => {
    expect(reviewQuestion([plain, plain, skill], false)).toEqual([plain]);
    expect(reviewQuestion([plain, plain, skill], true)).toEqual([skill]);
    expect(reviewQuestion([plain, plain, plain], true)).toEqual([plain]);
    expect(reviewQuestion([], true)).toEqual([]);
  });

  it('en el castillo', () => {
    const qs = castleQuiz([['count'], ['series']], 'big', createRng(1), {} as QuizContext, () => [plain, plain, skill]);
    expect(qs).toEqual([plain, skill]);
  });
});
