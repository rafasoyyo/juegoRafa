/** Pruebas de aprender con ejemplos: ¿con quién va?, el que no va, la respuesta, la etiqueta, la regla y el ejemplo que falta (`docs/MUNDO-12.md`). */

import { rowWithOdd } from '../../../challenges/fix-robot';
import { predictChallenge, type Basket } from '../../../challenges/predict-robot';
import { CARD_SHAPES, common, fits, hasTrait, PAINTS, shape, some, thing, THING_CARDS, until, type Card, type CardSize, type Kin, type ShapeCard, type ThingCard, type ThingName, type Trait } from '../../../challenges/robot-cards';
import { teachChallenge } from '../../../challenges/teach-robot';
import { distinctQuestions, numberChoices } from '../../helpers';
import type { Rng } from '../../rng';
import { operationVisual, resultOf, type Operation } from '../../sums';
import type { AgeBand, Question, Visual } from '../../types';
import { wordVisual, type Reading } from '../../words';
import { cardPic, cell, choice, digit, lesson, MAX_SUM, obj, pic, pickOne, read, rulePic, tapIn } from './lesson';

const word = (r: Reading): Visual => wordVisual(r, 'lower');

/** Palabras de cada clase, de hasta 7 letras; las de hasta 5 son las de 5 y 6 años. */
export const WORDS: Readonly<Record<Kin, readonly Reading[]>> = {
  animal: [read('gato', 'gato'), read('pez', 'pez-azul'), read('pájaro', 'pajaro-rojo'), read('tortuga', 'tortuga')],
  fruta: [read('pera', 'pera'), read('manzana', 'manzana'), read('naranja', 'naranja'), read('plátano', 'platano')],
  vehiculo: [read('barco', 'barco-rojo'), read('coche', 'coche-azul'), read('camión', 'camion')],
  cosa: [read('llave', 'llave'), read('casa', 'casa'), read('flor', 'flor'), read('hoja', 'hoja'), read('pelota', 'pelota-amarillo'), read('jarra', 'jarra')],
};
const KINS = ['animal', 'fruta', 'vehiculo'] as const;
const short = (r: Reading): boolean => r.text.length <= 5;

/** Con quién va: por color, por clase, por dos rasgos o leyendo. */
export function goesWithQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (i < 2 || band === 'small') {
      const c = teachChallenge(band, rng, i === 0 ? 1 : 2);
      return choice('goes-with', lesson([...c.examples.map((e) => cell(cardPic(e))), cell(null)], { rule: c.rule }), c.options.map(cardPic), c.correct);
    }
    const kin = rng.pick(KINS);
    const rule: Trait[] = [{ is: 'clase', v: kin }];
    const others = (fine: (r: Reading) => boolean): Reading[] => some(rng, WORDS.cosa.filter(fine), 2);
    if (band === 'medium') {
      const right = rng.pick(WORDS[kin].filter(short));
      const examples = some(rng, WORDS[kin].filter((r) => r !== right), 2);
      return pickOne('goes-with', rng, lesson([...examples.map((r) => cell(r.picture)), cell(null)], { rule }), right, others(short), word, 'reveal');
    }
    const [a, b, right] = some(rng, WORDS[kin], 3);
    return pickOne('goes-with', rng, lesson([cell(word(a!)), cell(word(b!)), cell(null)], { rule }), right!, [rng.pick(WORDS[rng.pick(KINS.filter((k) => k !== kin))]), rng.pick(WORDS.cosa)], word, 'reveal');
  });
}

/** Tres cuentas con el mismo resultado y otra con otro. */
function oddSums(band: 'medium' | 'big', rng: Rng): { list: Operation[]; bad: number } {
  return until(() => {
    const same = rng.int(band === 'medium' ? 4 : 2, band === 'medium' ? 6 : 5);
    const off = rng.pick([same - 1, same + 1]);
    const make = (r: number): Operation => {
      if (band === 'medium') {
        const a = rng.int(1, r - 1);
        return { op: 'add', a, b: r - a };
      }
      const b = rng.pick([2, 3, 4, 5]);
      return { op: 'div', a: r * b, b };
    };
    if (off < 2) return undefined;
    const good = [make(same), make(same), make(same)];
    if (new Set(good.map((o) => `${o.a}/${o.b}`)).size < 3) return undefined;
    const odd = make(off);
    const list = rng.shuffle([...good, odd]);
    return { list, bad: list.indexOf(odd) };
  });
}

/** La tarjeta que no va, o la cuenta que da otro resultado. */
export function oddExampleQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (i === 2 && band !== 'small') {
      const { list, bad } = oddSums(band, rng);
      const draw = (o: Operation): Visual => operationVisual(o, band, { type: 'shape', shape: 'circle', color: 0x2d6fc4, scale: 1, angle: 0 });
      return choice('odd-example', lesson([cell(null, { mark: 'no' })]), list.map(draw), bad, 'reveal');
    }
    const c = rowWithOdd(band, rng, band === 'small' || i === 0 ? 1 : 3, band === 'small' ? 3 : 4);
    return tapIn('odd-example', c.row.map((x) => cell(cardPic(x))), [c.bad], { rule: c.rule });
  });
}

const basket = (color: Basket): Visual => pic({ is: 'basket', color });
const plates = (n: number): Visual => pic({ is: 'plates', n });

/** Qué dirá el robot; y una máquina que hace siempre lo mismo con los números. */
export function robotGuessQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (i === 2 && band === 'medium') {
      const b = rng.pick([2, 3]);
      const o: Operation = { op: 'mul', a: 3, b };
      const cells = [1, 2].map((n) => cell(plates(n), { tag: digit(n * b) }));
      return pickOne('robot-guess', rng, lesson([...cells, cell(plates(3), { tag: null })], { op: operationVisual(o, 'medium', { type: 'object', object: 'cookie' }) }), 3 * b, [3 * b - b, 3 * b + 1], digit, 'reveal');
    }
    if (i === 2 && band === 'big') {
      const b = rng.pick([2, 3, 4, 5]);
      const mul = rng.next() < 0.5;
      const [x, y, z] = some(rng, [2, 3, 4, 5, 6].filter((n) => n * b <= 30), 3) as [number, number, number];
      const into = (n: number): number => (mul ? n : n * b);
      const out = (n: number): number => (mul ? n * b : n);
      const o: Operation = { op: mul ? 'mul' : 'div', a: into(z), b };
      const right = resultOf(o);
      const cells = [cell(digit(into(x)), { tag: digit(out(x)), mark: 'yes' }), cell(digit(into(y)), { tag: digit(out(y)), mark: 'yes' }), cell(digit(into(y)), { tag: digit(out(y) + 1), mark: 'no' }), cell(digit(into(z)), { tag: null })];
      const wrong = numberChoices(rng, right, 4, 1, 32).filter((n) => n !== right);
      return pickOne('robot-guess', rng, lesson(cells, { op: operationVisual(o, 'big', { type: 'object', object: 'cookie' }) }), right, wrong.slice(0, 3), digit, 'reveal');
    }
    const c = predictChallenge(band, rng, i === 0 ? 1 : 2);
    const cells = c.examples.map((e) => cell(cardPic(e.card), { tag: basket(e.basket), ...(band === 'big' ? { mark: e.no ? ('no' as const) : ('yes' as const) } : {}) }));
    const like = c.examples.flatMap((e, k) => (!e.no && e.basket === c.options[c.correct] ? [k] : []));
    return choice('robot-guess', lesson([...cells, cell(cardPic(c.fresh), { tag: null })], { look: [...like, cells.length] }), c.options.map(basket), c.correct);
  });
}

/** La etiqueta que no dice lo que es. */
export function fixLabelQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (i === 2 && band !== 'small') {
      // Cada cosa con su palabra, salvo una (o dos, de 7 a 8 años).
      const list = some(rng, KINS.concat('cosa' as never).flatMap((k) => WORDS[k]).filter((r) => band === 'big' || short(r)), band === 'big' ? 6 : 4);
      const n = band === 'big' ? 4 : 3;
      const bad = some(rng, Array.from({ length: n }, (_, k) => k), n - 2);
      const cells = list.slice(0, n).map((r, k) => cell(r.picture, { tag: word(bad.includes(k) ? list[n + bad.indexOf(k)]! : r) }));
      return tapIn('fix-label', cells, [...bad].sort((a, b) => a - b), {}, 'reveal');
    }
    if (band === 'small') {
      // La etiqueta es la mancha de su color.
      const [a, b] = until(() => {
        const two = some(rng, THING_CARDS.filter((c) => PAINTS.some((p) => p === c.color)), 2) as [ThingCard, ThingCard];
        return two[0].color === two[1].color || two[0].base === two[1].base ? undefined : two;
      });
      const bad = rng.int(0, 1);
      const say = (c: ThingCard, k: number): Visual => rulePic({ is: 'color', v: k === bad ? rng.pick(PAINTS.filter((p) => p !== c.color)) : c.color! });
      return tapIn('fix-label', [a, b].map((c, k) => cell(cardPic(c), { tag: say(c, k) })), [bad]);
    }
    if (band === 'medium') {
      const kins = rng.shuffle(KINS);
      const bad = rng.int(0, 2);
      const cells = kins.map((kin, k) => cell(cardPic(rng.pick(THING_CARDS.filter((c) => c.kin === kin))), { tag: rulePic({ is: 'clase', v: k === bad ? rng.pick(KINS.filter((x) => x !== kin)) : kin }) }));
      return tapIn('fix-label', cells, [bad]);
    }
    const bad = some(rng, [0, 1, 2, 3], 2).sort((a, b) => a - b);
    const cards = some(rng, THING_CARDS.filter((c) => (c.kin === 'animal' || c.kin === 'vehiculo') && PAINTS.some((p) => p === c.color)), 4);
    const cells = cards.map((c, k) => {
      const color: Trait = { is: 'color', v: c.color! };
      const kin: Trait = { is: 'clase', v: c.kin };
      if (!bad.includes(k)) return cell(cardPic(c), { tag: rulePic(kin, color) });
      // Solo falla en uno de los dos rasgos.
      return cell(cardPic(c), { tag: bad.indexOf(k) ? rulePic({ is: 'clase', v: c.kin === 'animal' ? 'vehiculo' : 'animal' }, color) : rulePic(kin, { is: 'color', v: rng.pick(PAINTS.filter((p) => p !== c.color)) }) });
    });
    return tapIn('fix-label', cells, bad);
  });
}

const SIZES: readonly CardSize[] = ['grande', 'pequeno'];
const SHAPES: readonly ShapeCard[] = CARD_SHAPES.flatMap((s) => PAINTS.flatMap((c) => SIZES.map((z) => shape(s, c, z))));
const sameRule = (a: readonly Trait[], b: readonly Trait[]): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Lo que tienen en común las tres tarjetas. */
export function findRuleQuiz(band: AgeBand, rng: Rng): Question[] {
  const kinds = rng.shuffle(band === 'small' ? (['color', 'forma', rng.pick(['color', 'forma'] as const)] as const) : (['color', 'forma', 'tamano'] as const));
  return distinctQuestions((i) => {
    const { cards, rule, wrong } = until(() => {
      const pool = band === 'small' ? SHAPES.filter((c) => c.size === 'grande') : SHAPES;
      const found = some(rng, pool, 3);
      const all = common(found);
      // De 3 a 4 años todas son grandes: el tamaño no cuenta.
      const shown = band === 'small' ? all.filter((t) => t.is !== 'tamano') : all;
      if (shown.length !== (band === 'big' ? 2 : 1) || (band !== 'big' && shown[0]!.is !== kinds[i])) return undefined;
      // Las otras reglas salen de las mismas tarjetas, pero no las cumplen todas.
      const traits = found.flatMap((c): Trait[] => [{ is: 'forma', v: c.shape }, { is: 'color', v: c.color }, ...(band === 'small' ? [] : [{ is: 'tamano', v: c.size } as const])]).filter((t) => !all.some((a) => a.is === t.is));
      const offs: Trait[][] = band === 'big' ? shown.flatMap((keep) => traits.map((t) => common([found[0]!]).filter((x) => x.is === keep.is || x.is === t.is).map((x) => (x.is === t.is ? t : keep)))) : traits.map((t) => [t]);
      const distinct = offs.filter((o, k) => offs.findIndex((p) => sameRule(p, o)) === k);
      const n = band === 'small' ? 1 : 2;
      return distinct.length < n ? undefined : { cards: found, rule: shown, wrong: some(rng, distinct, n) };
    });
    return pickOne('find-rule', rng, lesson(cards.map((c) => cell(cardPic(c)))), rule, wrong, (r) => rulePic(...r));
  });
}

/** Frutas y pelotas que de lejos son iguales: abierta se ve que es una fruta. */
const ALIKE: readonly (readonly [ThingName, ThingName])[] = [['manzana', 'pelota-rojo'], ['naranja', 'pelota-naranja'], ['pera', 'pelota-verde']];

/** El ejemplo que más ayuda al robot. */
export function moreExamplesQuiz(band: AgeBand, rng: Rng): Question[] {
  const pairs = rng.shuffle(ALIKE);
  return distinctQuestions((i) => {
    if (band === 'small') {
      const right = rng.pick(THING_CARDS);
      const other = rng.pick(THING_CARDS.filter((c) => c.base !== right.base && c.kin !== right.kin));
      return pickOne('more-examples', rng, lesson([cell(cardPic(right)), cell(cardPic(right)), cell(null)], { look: [0, 1] }), right as Card, [other], cardPic);
    }
    if (band === 'medium') {
      const [fruit, ball] = pairs[i]!;
      return pickOne('more-examples', rng, lesson([cell(cardPic(thing(fruit)), { mark: 'yes' }), cell(cardPic(thing(ball)), { mark: 'no' }), cell(null, { mark: 'yes' })], { look: [0, 1] }), `${fruit}-abierta`, [fruit, ball], obj);
    }
    // ¿Es por el color o por la forma? Lo aclara la tarjeta que solo cumple una de las dos.
    const c = shape(rng.pick(CARD_SHAPES), rng.pick(PAINTS));
    const doubt: Trait[] = [{ is: 'forma', v: c.shape }, { is: 'color', v: c.color }];
    const neither = rng.pick(SHAPES.filter((x) => x.size === 'grande' && doubt.every((t) => !hasTrait(x, t))));
    const one = rng.pick(SHAPES.filter((x) => x.size === 'grande' && !fits(x, doubt) && doubt.some((t) => hasTrait(x, t))));
    return pickOne('more-examples', rng, lesson([cell(cardPic(c), { mark: 'yes' }), cell(cardPic(c), { mark: 'yes' }), cell(null)], { doubt }), one, [c, neither], cardPic);
  });
}

export { MAX_SUM };
