/**
 * Reto «Enséñale al robot» (`docs/MUNDO-12.md`, reto A): los ejemplos tienen algo en común y hay que dar otro que
 * también lo tenga: el color (3-4 años), la clase de cosa (5-6) o dos rasgos a la vez (7-8). TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import type { Grade } from './grade';
import { CARD_SHAPES, cardKey, common, fits, isThing, noRepeat, PAINTS, shape, shared, some, THING_CARDS, until, type Card, type CardSize, type ThingCard, type Trait } from './robot-cards';

export interface TeachChallenge {
  examples: Card[];
  /** Lo que comparten los ejemplos. */
  rule: Trait[];
  options: Card[];
  correct: number;
}

const isPaint = (c: ThingCard): boolean => PAINTS.some((p) => p === c.color);
const distinct = (cards: readonly ThingCard[], of: (c: ThingCard) => unknown): boolean => new Set(cards.map(of)).size === cards.length;
/** El mayor parecido de `c` con un ejemplo. */
const near = (c: Card, examples: readonly Card[]): number => Math.max(...examples.map((e) => shared(c, e)));

function smallCards(rng: Rng, grade: Grade): { examples: Card[]; right: Card; wrong: Card[] } | undefined {
  const color = rng.pick(PAINTS);
  const [a, b, right] = some(rng, THING_CARDS.filter((c) => c.color === color), 3);
  if (!distinct([a!, b!, right!], (c) => c.base) || a!.kin === b!.kin) return undefined;
  const wrong = rng.pick(THING_CARDS.filter((c) => isPaint(c) && c.color !== color));
  const alike = [a!, b!].some((e) => e.base === wrong.base);
  const far = near(wrong, [a!, b!]) === 0;
  if (grade === 1 ? !far : grade === 3 && !alike) return undefined;
  return { examples: [a!, b!], right: right!, wrong: [wrong] };
}

function mediumCards(rng: Rng, grade: Grade): { examples: Card[]; right: Card; wrong: Card[] } | undefined {
  const kin = rng.pick(['animal', 'fruta', 'vehiculo'] as const);
  const own = some(rng, THING_CARDS.filter((c) => c.kin === kin), 4);
  if (own.length < 4 || !distinct(own, (c) => c.thing) || new Set(own.map((c) => c.base)).size < 2) return undefined;
  const [right, ...examples] = own as [ThingCard, ...ThingCard[]];
  if (common(examples).length !== 1) return undefined;
  const wrong = some(rng, THING_CARDS.filter((c) => c.kin !== kin), 2);
  if (wrong[0]!.base === wrong[1]!.base) return undefined;
  const alike = wrong.filter((w) => near(w, examples) > 0).length;
  if (alike !== (grade === 1 ? 0 : grade === 2 ? 1 : 2)) return undefined;
  return { examples, right, wrong };
}

function bigCards(rng: Rng, grade: Grade): { examples: Card[]; right: Card; wrong: Card[] } | undefined {
  // Animales o vehículos de un color, o formas de un color y un tamaño.
  const things = rng.pick([true, false]);
  const color = rng.pick(PAINTS);
  let own: Card[];
  let pool: Card[];
  if (things) {
    const kin = rng.pick(['animal', 'vehiculo'] as const);
    own = some(rng, THING_CARDS.filter((c) => c.kin === kin && c.color === color), 3);
    pool = THING_CARDS.filter((c) => isPaint(c));
  } else {
    const size = rng.pick(['grande', 'pequeno'] as const);
    own = some(rng, CARD_SHAPES, 3).map((s) => shape(s, color, size));
    pool = CARD_SHAPES.flatMap((s) => PAINTS.flatMap((c) => (['grande', 'pequeno'] as CardSize[]).map((z) => shape(s, c, z))));
  }
  if (own.length < 3) return undefined;
  const [right, ...examples] = own as [Card, ...Card[]];
  const rule = common(examples);
  if (rule.length !== 2) return undefined;
  const wrong = some(rng, pool.filter((c) => !fits(c, rule)), 2);
  const half = wrong.map((w) => rule.filter((t) => fits(w, [t])));
  const alike = half.filter((h) => h.length > 0).length;
  if (alike !== (grade === 1 ? 0 : grade === 2 ? 1 : 2)) return undefined;
  // Cada mala falla en un rasgo distinto: hay que mirar los dos.
  if (grade === 3 && half[0]![0]!.is === half[1]![0]!.is) return undefined;
  if (isThing(wrong[0]!) && isThing(wrong[1]!) && wrong[0]!.base === wrong[1]!.base) return undefined;
  return { examples, right, wrong };
}

const MAKE = { small: smallCards, medium: mediumCards, big: bigCards } as const;

export function teachChallenge(band: AgeBand, rng: Rng, grade: Grade = 2): TeachChallenge {
  const { examples, right, wrong } = until(() => MAKE[band](rng, grade));
  const options = rng.shuffle([right, ...wrong]);
  return { examples, rule: common(examples), options, correct: options.indexOf(right) };
}

/** Puertas de un nivel: dos seguidas no tienen la misma regla. */
export const teachings = (band: AgeBand, rng: Rng): ((grade?: Grade) => TeachChallenge) =>
  noRepeat((grade?: Grade) => teachChallenge(band, rng, grade), (c) => c.rule.map((t) => t.v).join() || cardKey(c.examples[0]!));
