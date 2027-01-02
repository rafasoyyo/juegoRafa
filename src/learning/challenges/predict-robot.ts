/**
 * Reto «¿Qué dirá el robot?» (`docs/MUNDO-12.md`, reto C): con unos ejemplos y el cesto al que va cada uno, a qué
 * cesto mandará el robot uno nuevo. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import type { Grade } from './grade';
import { CARD_SHAPES, cardKey, noRepeat, PAINTS, shape, some, THING_CARDS, traitOf, until, type Card, type TraitKind } from './robot-cards';

/** Color de un cesto. */
export type Basket = (typeof PAINTS)[number];

export interface Example {
  card: Card;
  basket: Basket;
  /** El robot probó y le dijeron que no. */
  no?: boolean;
}

export interface PredictChallenge {
  examples: Example[];
  fresh: Card;
  /** En qué se fija el robot. */
  by: TraitKind;
  options: Basket[];
  correct: number;
}

/** ¿Explica mirar solo el rasgo `by` todos los ejemplos? */
export function explains(examples: readonly Example[], by: TraitKind): boolean {
  const seen = new Map<string, Basket>();
  for (const e of examples) {
    const v = traitOf(e.card, by);
    if (v === undefined) return false;
    if (e.no) continue;
    if ((seen.get(v) ?? e.basket) !== e.basket) return false;
    seen.set(v, e.basket);
  }
  return examples.every((e) => !e.no || seen.get(traitOf(e.card, by)!) !== e.basket);
}

/** Cesto de `card` mirando el rasgo `by`. */
export function answerBy(examples: readonly Example[], by: TraitKind, card: Card): Basket | undefined {
  return examples.find((e) => !e.no && traitOf(e.card, by) === traitOf(card, by))?.basket;
}

const things = THING_CARDS.filter((c) => PAINTS.some((p) => p === c.color));

/** Cada cosa, al cesto de su color. */
function small(rng: Rng, grade: Grade): Omit<PredictChallenge, 'options' | 'correct'> | undefined {
  const [a, b] = some(rng, things, 2);
  if (a!.color === b!.color || a!.kin === b!.kin) return undefined;
  const examples = [a!, b!].map((card): Example => ({ card, basket: card.color as Basket }));
  const fresh = grade === 1 ? rng.pick([a!, b!]) : rng.pick(things);
  const like = examples.find((e) => e.card === fresh || traitOf(e.card, 'color') === fresh.color);
  if (!like) return undefined;
  if (grade > 1 && (fresh === a || fresh === b)) return undefined;
  // Nunca se parece al otro ejemplo: el color es lo único que cuenta. En el grado 3, a ninguno.
  const other = examples.find((e) => e !== like)!.card;
  if (traitOf(other, 'clase') === fresh.kin) return undefined;
  if (grade === 3 && traitOf(like.card, 'clase') === fresh.kin) return undefined;
  return { examples, fresh, by: 'color' };
}

/** Por clase de cosa: el mismo color va a dos cestos, así que el color no es. */
function medium(rng: Rng, grade: Grade): Omit<PredictChallenge, 'options' | 'correct'> | undefined {
  const [a, b, c, fresh] = some(rng, things, 4);
  const [one, two] = some(rng, PAINTS, 2);
  if (a!.kin !== b!.kin || a!.kin === c!.kin || a!.color === b!.color || c!.color !== a!.color) return undefined;
  const examples = rng.shuffle<Example>([{ card: a!, basket: one! }, { card: b!, basket: one! }, { card: c!, basket: two! }]);
  const last = grade === 1 ? rng.pick([a!, b!, c!]) : fresh!;
  if (last.kin !== a!.kin && last.kin !== c!.kin) return undefined;
  if (grade === 2 && !examples.some((e) => e.basket === (last.kin === a!.kin ? one : two) && traitOf(e.card, 'color') === last.color)) return undefined;
  // En el 3, su color solo está en el otro grupo o en ninguno.
  if (grade === 3 && examples.some((e) => traitOf(e.card, 'clase') === last.kin && traitOf(e.card, 'color') === last.color)) return undefined;
  return { examples, fresh: last, by: 'clase' };
}

/** Por forma o por color; el ejemplo que dice que no descarta lo otro. */
function big(rng: Rng, grade: Grade): Omit<PredictChallenge, 'options' | 'correct'> | undefined {
  const by = rng.pick(['forma', 'color'] as const);
  const [s1, s2] = some(rng, CARD_SHAPES, 2);
  const [c1, c2, c3, c4] = some(rng, PAINTS, 4);
  const free = [c3!, c4!];
  const [one, two] = rng.shuffle(free);
  const yes1: Example = { card: shape(s1!, c1!), basket: one! };
  const yes2: Example = { card: shape(s2!, c2!), basket: two! };
  // Comparte con el primero lo que no importa, y allí no va.
  const no: Example = { card: by === 'forma' ? shape(s2!, c1!) : shape(s1!, c2!), basket: one!, no: true };
  const third = by === 'forma' ? rng.pick(free) : rng.pick(CARD_SHAPES.filter((s) => s !== s1 && s !== s2));
  const fresh: Card =
    grade === 1 ? rng.pick([yes1.card, yes2.card])
    : grade === 2 ? (by === 'forma' ? shape(rng.pick([s1!, s2!]), third as Basket) : shape(third as (typeof CARD_SHAPES)[number], rng.pick([c1!, c2!])))
    : by === 'forma' ? shape(s1!, c2!) : shape(s2!, c1!);
  return { examples: [yes1, yes2, no], fresh, by };
}

const MAKE = { small, medium, big } as const;

export function predictChallenge(band: AgeBand, rng: Rng, grade: Grade = 2): PredictChallenge {
  const made = until(() => MAKE[band](rng, grade));
  const right = answerBy(made.examples, made.by, made.fresh)!;
  const used = [...new Set(made.examples.map((e) => e.basket))];
  const options = rng.shuffle(band === 'small' ? used : [...used, rng.pick(PAINTS.filter((p) => !used.includes(p)))]);
  return { ...made, options, correct: options.indexOf(right) };
}

/** Viajes de un nivel: dos seguidos no preguntan por lo mismo. */
export const predictions = (band: AgeBand, rng: Rng): ((grade?: Grade) => PredictChallenge) => noRepeat((grade?: Grade) => predictChallenge(band, rng, grade), (c) => `${cardKey(c.fresh)} ${c.options[c.correct]}`);
