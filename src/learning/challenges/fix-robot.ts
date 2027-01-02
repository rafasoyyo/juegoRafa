/**
 * Reto «¿Dónde se ha equivocado?» (`docs/MUNDO-12.md`, reto B): el robot ha puesto juntas unas tarjetas y una no cumple
 * lo que tienen en común las demás. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import type { Grade } from './grade';
import { CARD_SHAPES, common, fits, isThing, noRepeat, oddOnes, PAINTS, shape, some, THING_CARDS, until, type Card, type CardSize, type Trait } from './robot-cards';

/** Tarjetas del puente: una por tabla. */
export const FIX_ROW = 4;

export interface FixChallenge {
  /** De izquierda a derecha. */
  row: Card[];
  rule: Trait[];
  /** Sitio de la mal puesta. */
  bad: number;
  /** La que entra en su lugar. */
  fix: Card;
  /** Sitios que señalan los bloques, de izquierda a derecha. */
  options: number[];
  correct: number;
}

const SIZES: readonly CardSize[] = ['grande', 'pequeno'];
const SHAPE_CARDS: readonly Card[] = CARD_SHAPES.flatMap((s) => PAINTS.flatMap((c) => SIZES.map((z) => shape(s, c, z))));
const KINDS = ['animal', 'fruta', 'vehiculo'] as const;

/** Una fila con su intrusa: `n` tarjetas en total y otra buena de repuesto. */
export function rowWithOdd(band: AgeBand, rng: Rng, grade: Grade, n: number): { row: Card[]; rule: Trait[]; bad: number; fix: Card } {
  return until(() => {
    let rule: Trait[];
    let pool: readonly Card[] = THING_CARDS;
    if (band !== 'big') rule = [{ is: 'clase', v: rng.pick(KINDS) }];
    else if (rng.pick([true, false])) rule = [{ is: 'clase', v: rng.pick(['animal', 'vehiculo'] as const) }, { is: 'color', v: rng.pick(PAINTS) }];
    else {
      rule = [{ is: 'color', v: rng.pick(PAINTS) }, { is: 'tamano', v: rng.pick(SIZES) }];
      pool = SHAPE_CARDS;
    }
    const good = some(rng, pool.filter((c) => fits(c, rule)), n);
    // Con dos rasgos no siempre hay bastantes cosas del mismo color.
    if (good.length < n) return undefined;
    const [fix, ...rest] = good as [Card, ...Card[]];
    if (common(rest).length !== rule.length) return undefined;
    const odd = rng.pick(pool.filter((c) => !fits(c, rule)));
    const half = rule.filter((t) => fits(odd, [t])).length;
    const alike = band === 'big' ? half === 1 : rest.some((c) => isThing(c) && isThing(odd) && c.color !== undefined && c.color === odd.color);
    if (grade === 1 ? alike : grade === 3 && !alike) return undefined;
    const row = rng.shuffle([...rest, odd]);
    const found = oddOnes(row);
    if (found.length !== 1) return undefined;
    return { row, rule, bad: found[0]!, fix };
  });
}

export function fixChallenge(band: AgeBand, rng: Rng, grade: Grade = 2): FixChallenge {
  const made = rowWithOdd(band, rng, grade, FIX_ROW);
  const others = some(rng, made.row.map((_, i) => i).filter((i) => i !== made.bad), band === 'small' ? 1 : 2);
  const options = [made.bad, ...others].sort((a, b) => a - b);
  return { ...made, options, correct: options.indexOf(made.bad) };
}

/** Puentes de un nivel: dos seguidos no tienen la misma regla. */
export const fixings = (band: AgeBand, rng: Rng): ((grade?: Grade) => FixChallenge) => noRepeat((grade?: Grade) => fixChallenge(band, rng, grade), (c) => c.rule.map((t) => t.v).join());
