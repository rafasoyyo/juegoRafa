/**
 * Tarjetas del robot (`docs/MUNDO-12.md`): cosas y formas con rasgos que se ven (clase, color, forma y tamaño). Las
 * comparten los cuatro retos y las pruebas de la inteligencia artificial, y con ellas se comprueba que cada pregunta
 * tiene una sola solución. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';

export type CardColor = 'rojo' | 'azul' | 'amarillo' | 'verde' | 'naranja';
/** Los cuatro colores en los que se pintan las cosas y las formas; el naranja queda para la fruta y para dudar. */
export const PAINTS = ['rojo', 'azul', 'amarillo', 'verde'] as const;
export type Kin = 'animal' | 'fruta' | 'vehiculo' | 'cosa';
export type CardShape = 'circulo' | 'cuadrado' | 'triangulo' | 'estrella' | /** Entre círculo y cuadrado. */ 'redondeado';
export const CARD_SHAPES = ['circulo', 'cuadrado', 'triangulo', 'estrella'] as const;
export type CardSize = 'grande' | 'mediano' | 'pequeno';

/** Cosas que se pintan de cualquiera de los cuatro colores. */
const PAINTED = { pajaro: 'animal', pez: 'animal', mariposa: 'animal', barco: 'vehiculo', coche: 'vehiculo', pelota: 'cosa' } as const satisfies Record<string, Kin>;
export type Painted = keyof typeof PAINTED;
/** Cosas con su color de siempre; sin `color`, no cuenta para ninguna regla de color. */
const PLAIN = {
  gato: { kin: 'animal' },
  'gato-pardo': { kin: 'animal' },
  'gato-negro': { kin: 'animal' },
  tortuga: { kin: 'animal', color: 'verde' },
  manzana: { kin: 'fruta', color: 'rojo' },
  pera: { kin: 'fruta', color: 'verde' },
  platano: { kin: 'fruta', color: 'amarillo' },
  naranja: { kin: 'fruta', color: 'naranja' },
  camion: { kin: 'vehiculo', color: 'verde' },
  'pelota-naranja': { kin: 'cosa', color: 'naranja' },
  hoja: { kin: 'cosa', color: 'verde' },
  martillo: { kin: 'cosa' },
  jarra: { kin: 'cosa' },
} as const satisfies Record<string, { kin: Kin; color?: CardColor }>;
export type ThingName = keyof typeof PLAIN | `${Painted}-${(typeof PAINTS)[number]}`;

export interface ThingCard {
  thing: ThingName;
  kin: Kin;
  color?: CardColor;
  /** Lo que es, sin su color: dos gatos son la misma cosa. */
  base: string;
}
export interface ShapeCard {
  shape: CardShape;
  color: CardColor;
  size: CardSize;
}
export type Card = ThingCard | ShapeCard;
export const isThing = (c: Card): c is ThingCard => 'thing' in c;

/** Todas las cosas que tienen dibujo. */
export const THING_CARDS: readonly ThingCard[] = [
  ...Object.entries(PLAIN).map(([thing, v]: [string, { kin: Kin; color?: CardColor }]): ThingCard => ({ thing: thing as ThingName, ...v, base: thing.split('-')[0]! })),
  ...Object.entries(PAINTED).flatMap(([base, kin]) => PAINTS.map((color): ThingCard => ({ thing: `${base as Painted}-${color}`, kin, color, base }))),
];
export function thing(name: ThingName): ThingCard {
  return THING_CARDS.find((c) => c.thing === name)!;
}
export const shape = (s: CardShape, color: CardColor, size: CardSize = 'grande'): ShapeCard => ({ shape: s, color, size });

/** Un rasgo que se ve en una tarjeta: la regla del robot son uno o dos. */
export type Trait = { is: 'clase'; v: Kin } | { is: 'color'; v: CardColor } | { is: 'forma'; v: CardShape } | { is: 'tamano'; v: CardSize };
export type TraitKind = Trait['is'];

export function traitsOf(c: Card): Trait[] {
  if (isThing(c)) return [{ is: 'clase', v: c.kin }, ...(c.color ? [{ is: 'color', v: c.color } as const] : [])];
  return [{ is: 'forma', v: c.shape }, { is: 'color', v: c.color }, { is: 'tamano', v: c.size }];
}
export const traitOf = (c: Card, is: TraitKind): string | undefined => traitsOf(c).find((t) => t.is === is)?.v;
export const hasTrait = (c: Card, t: Trait): boolean => traitOf(c, t.is) === t.v;
export const fits = (c: Card, rule: readonly Trait[]): boolean => rule.every((t) => hasTrait(c, t));
/** Lo que tienen en común todas: la regla que se puede sacar de los ejemplos. */
export function common(cards: readonly Card[]): Trait[] {
  const [first, ...rest] = cards;
  return first ? traitsOf(first).filter((t) => rest.every((c) => hasTrait(c, t))) : [];
}
/** Cuántos rasgos comparten dos tarjetas. */
export const shared = (a: Card, b: Card): number => common([a, b]).length;
export const cardKey = (c: Card): string => (isThing(c) ? c.thing : `${c.shape}-${c.color}-${c.size}`);

/** Tarjetas de la fila que sobran: sin ella, las demás comparten algo que ella no tiene. */
export function oddOnes(row: readonly Card[]): number[] {
  return row.flatMap((c, i) => (common(row.filter((_, k) => k !== i)).some((t) => !hasTrait(c, t)) ? [i] : []));
}

/** Repite `make` hasta que sale algo que vale: las reglas son cortas y casi siempre vale a la primera. */
export function until<T>(make: () => T | undefined): T {
  for (let i = 0; i < 20000; i++) {
    const out = make();
    if (out !== undefined) return out;
  }
  throw new Error('robot-cards: no sale ninguna combinación');
}

/** `n` distintas de la lista. */
export const some = <T>(rng: Rng, list: readonly T[], n: number): T[] => rng.shuffle([...list]).slice(0, n);

/** Una serie en la que dos seguidas no tienen la misma clave. */
export function noRepeat<A extends unknown[], T>(make: (...args: A) => T, key: (t: T) => string): (...args: A) => T {
  let last = '';
  return (...args) => {
    const next = until(() => {
      const t = make(...args);
      return key(t) === last ? undefined : t;
    });
    last = key(next);
    return next;
  };
}
