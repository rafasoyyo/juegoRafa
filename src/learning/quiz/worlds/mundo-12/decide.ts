/** Pruebas de decidir: ¿está seguro?, los pasos, dos cajas, de verdad o dibujado y ¿lo decide el robot? (`docs/MUNDO-12.md`). */

import { CARD_SHAPES, hasTrait, PAINTS, shape, shared, some, THING_CARDS, until, type Card, type Kin, type Trait } from '../../../challenges/robot-cards';
import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import { operationQuestion } from '../../sums';
import type { AgeBand, Question, Visual } from '../../types';
import { wordVisual, type Reading } from '../../words';
import { cardPic, cell, choice, digit, lesson, obj, pic, pickOne, read, rulePic, svg, tapIn } from './lesson';

const gauge = (sure: boolean): Visual => pic({ is: 'gauge', sure });
const word = (r: Reading): Visual => wordVisual(r, 'lower');

/** Dos conocidas y la que está a medio camino: con ella duda. */
function between(rng: Rng): { a: Card; b: Card; mid: Card } {
  const s = rng.pick(CARD_SHAPES);
  const color = rng.pick(PAINTS);
  return rng.pick([
    { a: shape('circulo', color), b: shape('cuadrado', color), mid: shape('redondeado', color) },
    { a: shape(s, color, 'grande'), b: shape(s, color, 'pequeno'), mid: shape(s, color, 'mediano') },
    { a: shape(s, 'rojo'), b: shape(s, 'amarillo'), mid: shape(s, 'naranja') },
  ]);
}

/** Si lo ha visto antes, está seguro; si no se parece a nada, duda. */
export function sureUnsureQuiz(band: AgeBand, rng: Rng): Question[] {
  const sures = rng.shuffle([true, false, rng.next() < 0.5]);
  return distinctQuestions((i) => {
    if (band === 'small') {
      const sure = sures[i]!;
      const known = rng.pick(THING_CARDS.filter((c) => PAINTS.some((p) => p === c.color)));
      const fresh = sure ? known : rng.pick(THING_CARDS.filter((c) => c.color !== undefined && shared(c, known) === 0 && c.base !== known.base));
      return pickOne('sure-unsure', rng, lesson([cell(cardPic(known), { mark: 'yes' }), cell(cardPic(fresh), { tag: null })], { look: [0, 1] }), sure, [!sure], gauge);
    }
    if (band === 'medium') {
      const fresh = shape(rng.pick(CARD_SHAPES), rng.pick(PAINTS), rng.pick(['grande', 'pequeno'] as const));
      const pool = CARD_SHAPES.flatMap((s) => PAINTS.flatMap((c) => (['grande', 'pequeno'] as const).map((z) => shape(s, c, z))));
      const right = rng.pick(pool.filter((c) => shared(c, fresh) === 2));
      return pickOne('sure-unsure', rng, lesson([cell(cardPic(fresh))], { look: [0] }), right, some(rng, pool.filter((c) => shared(c, fresh) === 0), 2), cardPic);
    }
    const { a, b, mid } = between(rng);
    const cells = [cell(cardPic(a), { tag: pic({ is: 'basket', color: 'azul' }) }), cell(cardPic(b), { tag: pic({ is: 'basket', color: 'verde' }) }), cell(null, { tag: gauge(false) })];
    return pickOne('sure-unsure', rng, lesson(cells, { look: [0, 1] }), mid, [a, b], cardPic);
  });
}

export interface Story {
  /** De principio a fin. */
  steps: readonly Visual[];
  say: readonly Reading[];
}
const story = (...steps: readonly (readonly [Visual, string])[]): Story => ({ steps: steps.map(([v]) => v), say: steps.map(([picture, text]) => ({ text, picture })) });
export const STORIES: readonly Story[] = [
  story([obj('semilla'), 'planta la semilla'], [obj('riego'), 'riega con agua'], [obj('flor'), 'mira la flor']),
  story([obj('naranja'), 'coge una naranja'], [obj('naranja-abierta'), 'corta la naranja'], [obj('zumo'), 'bebe el zumo']),
  story([obj('papel'), 'coge un papel'], [svg('dibujo-gato'), 'dibuja un gato'], [svg('cuadro-gato'), 'cuelga el cuadro']),
  story([obj('torre-1'), 'pon un cubo'], [obj('torre-2'), 'pon otro encima'], [obj('torre-3'), 'acaba la torre']),
];
/** Pasos que no son de ninguna historia. */
export const STRAY: readonly Reading[] = [read('clava un clavo', 'martillo'), read('cierra con llave', 'llave'), read('lava el coche', 'coche-azul')];

/** Qué va primero, los pasos en orden y el que sobra. */
export function robotStepsQuiz(band: AgeBand, rng: Rng): Question[] {
  const stories = rng.shuffle(STORIES);
  return distinctQuestions((i) => {
    const { steps, say } = stories[i]!;
    if (band === 'small') return pickOne('robot-steps', rng, lesson([cell(null), cell(steps[2]!)]), steps[0]!, [steps[2]!], (v) => v);
    if (band === 'medium') {
      const order = until(() => {
        const o = rng.shuffle([0, 1, 2]);
        return o.every((v, k) => v === k) ? undefined : o;
      });
      const q = choice('robot-steps', lesson(steps.map(() => cell(null))), order.map((k) => steps[k]!), 0, 'count-up');
      return { ...q, answer: { form: 'multi', targets: steps.map((_, k) => order.indexOf(k)), ordered: true } };
    }
    const stray = rng.pick(STRAY);
    const at = rng.int(0, i === 2 ? 3 : 2);
    if (i === 2) {
      const list = [...say.slice(0, at), stray, ...say.slice(at)];
      return choice('robot-steps', lesson([cell(steps[2]!)]), list.map(word), at, 'reveal');
    }
    return tapIn('robot-steps', [...steps.slice(0, at), stray.picture, ...steps.slice(at)].map((v) => cell(v)), [at], { look: [0, 1, 2, 3].filter((k) => k !== at) });
  });
}

const spot = (at: number): Visual => ({ type: 'ia-spot', at });
const boxes = (a: Visual, b: Visual, item: Visual): Visual => ({ type: 'ia-boxes', a, b, item });
/** Pareja de tablas y los números que están en las dos, hasta 30. */
export const TABLE_PAIRS = [[2, 5], [3, 5], [2, 3], [3, 4]] as const;

/** A qué caja va; de 7 a 8 años, lo que es de las dos va en medio. */
export function sortBoxesQuiz(band: AgeBand, rng: Rng): Question[] {
  const places = rng.shuffle([0, 1, 2]);
  return distinctQuestions((i) => {
    const at = places[i]!;
    if (band === 'big') {
      if (i === 2) {
        const [a, b] = rng.pick(TABLE_PAIRS);
        const n = rng.pick(Array.from({ length: 29 }, (_, k) => k + 2).filter((x) => (at === 1 ? x % a === 0 && x % b === 0 : at === 0 ? x % a === 0 && x % b !== 0 && x <= a * 10 : x % b === 0 && x % a !== 0 && x <= b * 10)));
        return choice('sort-boxes', boxes(digit(a), digit(b), digit(n)), [0, 1, 2].map(spot), at, 'rhythm', 'scene');
      }
      const color: Trait = { is: 'color', v: rng.pick(PAINTS) };
      const form: Trait = { is: 'forma', v: rng.pick(CARD_SHAPES) };
      const pool = CARD_SHAPES.flatMap((s) => PAINTS.map((c) => shape(s, c)));
      const item = rng.pick(pool.filter((c) => hasTrait(c, color) === at < 2 && hasTrait(c, form) === at > 0));
      return choice('sort-boxes', boxes(rulePic(color), rulePic(form), cardPic(item)), [0, 1, 2].map(spot), at, 'rhythm', 'scene');
    }
    if (band === 'medium' && i === 2) {
      const [a, b] = rng.pick([[6, 2], [4, 2], [8, 2], [10, 2]] as const);
      return operationQuestion('sort-boxes', 'medium', rng, { op: 'div', a, b }, obj('manzana'));
    }
    const { item, traits } = until(() => {
      const c = rng.pick(THING_CARDS.filter((x) => PAINTS.some((p) => p === x.color) && (band === 'small' || x.kin !== 'cosa')));
      const two: Trait[] = band === 'small' ? some(rng, PAINTS, 2).map((v) => ({ is: 'color', v })) : some(rng, ['animal', 'fruta', 'vehiculo'] as Kin[], 2).map((v) => ({ is: 'clase', v }));
      return two.some((t) => hasTrait(c, t)) ? { item: c, traits: two } : undefined;
    });
    return choice('sort-boxes', lesson([cell(cardPic(item))], { look: [0] }), traits.map((t) => rulePic(t)), traits.findIndex((t) => hasTrait(item, t)));
  });
}

/** Cosas que están de verdad, en una foto, dibujadas y en un cuadro. */
export const SUBJECTS = ['gato', 'pez-azul', 'barco-rojo', 'manzana'] as const;
export type Medium = 'real' | 'dibujo' | 'foto' | 'cuadro';
export const inMedium = (subject: string, m: Medium): Visual => (m === 'real' ? obj(subject) : svg(`${m}-${subject}`));

/** De verdad, en foto o en dibujo, y qué confunde al robot. */
export function realOrPictureQuiz(band: AgeBand, rng: Rng): Question[] {
  const subjects = rng.shuffle(SUBJECTS);
  const kinds = rng.shuffle<Medium>(band === 'small' ? ['real', 'dibujo', rng.pick(['real', 'dibujo'])] : ['real', 'dibujo', 'foto']);
  return distinctQuestions((i) => {
    const subject = subjects[i]!;
    const [a, b] = subjects.filter((s) => s !== subject) as [string, string];
    if (band === 'big') {
      // Busca cosas de verdad: una foto o un cuadro se le parecen, pero no lo son.
      const fake = rng.pick<Medium>(['cuadro', 'foto', 'dibujo']);
      return pickOne('real-or-picture', rng, lesson([cell(inMedium(subject, 'real'), { mark: 'yes' }), cell(inMedium(a, 'real'), { mark: 'no' }), cell(null, { tag: gauge(false) })], { look: [0] }), inMedium(subject, fake), [inMedium(a, 'real'), inMedium(b, 'real')], (v) => v);
    }
    const right = kinds[i]!;
    const wrong: Medium[] = band === 'small' ? [right === 'real' ? 'dibujo' : 'real'] : (['real', 'dibujo', 'foto'] as const).filter((m) => m !== right);
    return pickOne('real-or-picture', rng, lesson([cell(inMedium(a, right)), cell(inMedium(b, right)), cell(null)], { look: [0, 1] }), right, wrong, (m) => inMedium(subject, m));
  });
}

const task = (t: 'abrazo' | 'ordenar' | 'limpiar'): Visual => pic({ is: 'task', task: t });
/** Quién lo hace mejor: cada ayudante con lo suyo. */
export const HELPERS: readonly { who: Visual; task: Visual }[] = [
  { who: svg('mayor'), task: task('abrazo') },
  { who: svg('robot-point'), task: task('ordenar') },
  { who: svg('aspirador'), task: task('limpiar') },
];
/** Lo que pide una tableta: lo que es de casa se consulta; lo demás, no hace falta. */
export const PRIVATE: readonly Reading[] = [read('¿en qué calle vives?', 'casa'), { text: '¿me mandas tu foto?', picture: svg('nino') }, read('¿dónde está tu llave?', 'llave')];
export const OPEN: readonly Reading[] = [read('¿qué fruta te gusta?', 'manzana'), read('¿cómo es un gato?', 'gato'), read('¿dónde nada el pez?', 'pez-azul'), read('¿de qué color es?', 'pelota-amarillo')];
const keyOf = (r: Reading): string => (r.picture.type === 'ia-pic' && r.picture.pic.is === 'svg' ? r.picture.pic.key : '');

/** A quién se le pide, qué hace cada uno y qué se pregunta antes a un adulto. */
export function kindChoiceQuiz(band: AgeBand, rng: Rng): Question[] {
  const helpers = rng.shuffle(HELPERS);
  const asked = rng.shuffle(PRIVATE);
  return distinctQuestions((i) => {
    if (band === 'big') {
      const others = some(rng, OPEN, 2);
      const model = lesson([cell(svg('mayor')), cell(null)], { look: [0] });
      if (i === 2) return pickOne('kind-choice', rng, model, asked[2]!, others, word, 'reveal');
      return pickOne('kind-choice', rng, model, asked[i]!, others, (r) => pic({ is: 'tablet', key: keyOf(r) }));
    }
    const h = helpers[i]!;
    const others = helpers.filter((x) => x !== h);
    if (band === 'small') return pickOne('kind-choice', rng, lesson([cell(h.task), cell(null)], { look: [0] }), h.who, [rng.pick(others).who], (v) => v);
    return pickOne('kind-choice', rng, lesson([cell(h.who), cell(null)], { look: [0] }), h.task, others.map((x) => x.task), (v) => v);
  });
}
