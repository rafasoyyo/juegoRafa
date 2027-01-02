/**
 * Reto «La regla secreta» (`docs/MUNDO-12.md`, reto D): qué plataformas cumplen la regla que enseñan un ejemplo que sí
 * y otro que no. De 5 a 6 años la regla cambia a mitad de camino, en una plataforma de descanso. Medidas en baldosas,
 * desde la orilla de salida. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { badPattern } from './geyser';
import type { Grade } from './grade';
import { CARD_SHAPES, cardKey, fits, noRepeat, PAINTS, shape, type CardShape, type CardSize, type ShapeCard, type Trait } from './robot-cards';

export interface SecretStone {
  /** Sin tarjeta: la de descanso. */
  card?: ShapeCard;
  /** Centro. */
  x: number;
  width: number;
  good: boolean;
  /** Regla que le toca. */
  part: number;
}

export interface SecretPart {
  rule: Trait[];
  yes: ShapeCard;
  /** Uno por rasgo de la regla: falla solo en ese. */
  no: ShapeCard[];
}

export interface SecretChallenge {
  /** Una regla, o dos seguidas. */
  parts: SecretPart[];
  /** De izquierda a derecha. */
  stones: SecretStone[];
}

/** Ancho del foso, y aire entre una plataforma y otra. */
export const SECRET_LAKE = 15.8;
const GAP = 0.5;
/** Una mala se salta con comodidad. */
const BAD_W = 1.4;
const SIZES: readonly CardSize[] = ['grande', 'pequeno'];

const other = <T>(rng: Rng, list: readonly T[], ...not: T[]): T => rng.pick(list.filter((v) => !not.includes(v)));

/** Regla de un solo rasgo, con sus `good` buenas y sus malas. */
function onePart(rng: Rng, by: 'color' | 'forma', good: number, bad: number, grade: Grade): { part: SecretPart; yes: ShapeCard[]; no: ShapeCard[] } {
  const yes = shape(rng.pick(CARD_SHAPES), rng.pick(PAINTS));
  const no = by === 'color' ? shape(yes.shape, other(rng, PAINTS, yes.color)) : shape(other(rng, CARD_SHAPES, yes.shape), yes.color);
  // Las buenas solo repiten lo que cuenta; en el grado 1, son iguales al ejemplo.
  const fine = Array.from({ length: good }, (_, i): ShapeCard => {
    if (grade === 1 || i === 0) return yes;
    return by === 'color' ? shape(rng.pick(CARD_SHAPES), yes.color) : shape(yes.shape, rng.pick(PAINTS));
  });
  const wrong = Array.from({ length: bad }, (): ShapeCard => {
    const s: CardShape = by === 'forma' || grade === 1 ? other(rng, CARD_SHAPES, yes.shape) : grade === 3 ? yes.shape : rng.pick(CARD_SHAPES);
    const c = by === 'color' || grade === 1 ? other(rng, PAINTS, yes.color) : grade === 3 ? yes.color : rng.pick(PAINTS);
    return shape(s, c);
  });
  return { part: { rule: [by === 'color' ? { is: 'color', v: yes.color } : { is: 'forma', v: yes.shape }], yes, no: [no] }, yes: rng.shuffle(fine), no: wrong };
}

/** Color y tamaño a la vez. */
function twoTraits(rng: Rng, good: number, bad: number, grade: Grade): { part: SecretPart; yes: ShapeCard[]; no: ShapeCard[] } {
  const yes = shape(rng.pick(CARD_SHAPES), rng.pick(PAINTS), rng.pick(SIZES));
  const flip: CardSize = yes.size === 'grande' ? 'pequeno' : 'grande';
  const offColor = (s: CardShape): ShapeCard => shape(s, other(rng, PAINTS, yes.color), yes.size);
  const offSize = (s: CardShape): ShapeCard => shape(s, yes.color, flip);
  const fine = Array.from({ length: good }, (_, i): ShapeCard => shape(grade === 1 || i === 0 ? yes.shape : rng.pick(CARD_SHAPES), yes.color, yes.size));
  const wrong = Array.from({ length: bad }, (_, i): ShapeCard => {
    const s = grade === 1 ? other(rng, CARD_SHAPES, yes.shape) : grade === 3 ? yes.shape : rng.pick(CARD_SHAPES);
    if (grade === 1) return shape(s, other(rng, PAINTS, yes.color), flip);
    return i % 2 ? offColor(s) : offSize(s);
  });
  return { part: { rule: [{ is: 'color', v: yes.color }, { is: 'tamano', v: yes.size }], yes, no: [offSize(yes.shape), offColor(yes.shape)] }, yes: rng.shuffle(fine), no: rng.shuffle(wrong) };
}

export function secretChallenge(band: AgeBand, rng: Rng, grade: Grade = 2): SecretChallenge {
  const sides =
    band === 'small' ? [{ ...onePart(rng, 'color', 4, 2, grade) }]
    : band === 'medium' ? [onePart(rng, 'color', 2, 1, grade), onePart(rng, 'forma', 2, 1, grade)]
    : [twoTraits(rng, 4, 2, grade)];
  const row: Omit<SecretStone, 'x' | 'width'>[] = [];
  sides.forEach((s, part) => {
    if (part > 0) row.push({ good: true, part });
    const [yes, no] = [[...s.yes], [...s.no]];
    for (const bad of badPattern(yes.length + no.length, no.length, rng)) {
      const card = (bad ? no : yes).pop()!;
      row.push({ card, good: fits(card, s.part.rule), part });
    }
  });
  const bad = row.filter((s) => !s.good).length;
  const width = (SECRET_LAKE - GAP * (row.length + 1) - BAD_W * bad) / (row.length - bad);
  let from = GAP;
  const stones = row.map((s): SecretStone => {
    const w = s.good ? width : BAD_W;
    const x = from + w / 2;
    from += w + GAP;
    return { ...s, x, width: w };
  });
  return { parts: sides.map((s) => s.part), stones };
}

/** Fosos de un nivel: dos seguidos no tienen la misma regla. */
export const secrets = (band: AgeBand, rng: Rng): ((grade?: Grade) => SecretChallenge) => noRepeat((grade?: Grade) => secretChallenge(band, rng, grade), (c) => cardKey(c.parts[0]!.yes));
