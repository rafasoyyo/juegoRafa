/** Altas del mundo 6 (pruebas): sus tipos y sus dibujos. Sin importar valores: `types.ts` lo carga. */

import type { RomanSign } from '../../../challenges/road-slabs';
import type { OperationVisual } from '../../sums';

/** Tipos de prueba de la bandera del mundo 6. Cada uno necesita su entrada en `quizzes.ts`. */
export const QUIZ_KINDS = ['equal-rows', 'count-pairs', 'fives', 'same-boxes', 'tens-ones', 'how-many-groups', 'arch-pattern', 'mosaic-count', 'leftover', 'roman-signs', 'water-jars', 'roman-review'] as const;

/** Lo que se agrupa y se cuenta. */
export type Thing = 'soldado' | 'sandalia' | 'granada' | 'anfora' | 'cubo' | 'mano' | 'oca' | 'buey' | 'jabali' | 'perro' | 'barco' | 'casa' | 'pino' | 'templo' | 'columna';

/** Color de una pieza de mosaico. */
export type Tile = 'azul' | 'rojo' | 'ocre';

/** Dibujos nuevos: una unión de `{ type: '…'; … }`. Su `type` empieza por el prefijo del mundo. */
export type Visual =
  /** `n` cosas iguales, sin marco. */
  | { type: 'roma-things'; thing: Thing; n: number }
  /** Cosas sueltas en fila, cada una la suya. */
  | { type: 'roma-parade'; things: Thing[] }
  /** Filas de soldados que empiezan a la misma altura. `gaps`: a trazos, los sitios vacíos hasta la fila más larga. */
  | { type: 'roma-ranks'; rows: number[]; gaps?: boolean }
  /** `groups` grupos de `size`, cada uno con su marco, y `loose` sueltas. */
  | { type: 'roma-groups'; thing: Thing; groups: number; size: number; loose: number }
  /** Manos abiertas, cada una en su marco de cinco, y `loose` cosas sueltas. */
  | { type: 'roma-hands'; hands: number; loose: number }
  /** Cajas de madera con lo que lleva cada una. */
  | { type: 'roma-crates'; thing: Thing; counts: number[] }
  /** Un montón y las cajas vacías entre las que se reparte. */
  | { type: 'roma-deal'; thing: Thing; total: number; boxes: number }
  | { type: 'roma-baskets'; n: number; each: number }
  /** Una fila de cosas con el primer grupo de `size` dentro de su marco. */
  | { type: 'roma-ring'; thing: Thing; n: number; size: number }
  /** Arco sobre `courses` hiladas de `stones` piedras. `label`: con su cantidad debajo. */
  | { type: 'roma-arch'; courses: number; stones: 2 | 5; label?: boolean }
  | { type: 'roma-mosaic'; rows: Tile[][] }
  /** Signos I, V y X con su cantidad debajo. */
  | { type: 'roma-signs'; signs: RomanSign[] }
  /** Jarra con agua hasta `level` de 4. */
  | { type: 'roma-jar'; level: number }
  /** Una jarra con agua y otra vacía que tiene que quedar igual. */
  | { type: 'roma-jar-pair'; level: number }
  /** Los cubos que llenan una jarra y, al lado, los cubos o las jarras de la pregunta. */
  | { type: 'roma-pour'; per: number; buckets?: number; jars?: number }
  /** Suma con sus dibujos encima: parejas de sandalias (todas de dos), una mano y unos dedos, o signos. */
  | { type: 'roma-sum'; look: 'twos' | 'hand' | 'signs'; sum: OperationVisual };

/** Clave de cada dibujo: dos dibujos con la misma clave se ven igual. */
export const VISUAL_KEYS: { readonly [K in Visual['type']]: (v: Extract<Visual, { type: K }>) => string } = {
  'roma-things': (v) => `${v.type}:${v.thing}:${v.n}`,
  'roma-parade': (v) => `${v.type}:${v.things.join('.')}`,
  'roma-ranks': (v) => `${v.type}:${v.rows.join('.')}:${v.gaps ?? false}`,
  'roma-groups': (v) => `${v.type}:${v.thing}:${v.groups}:${v.size}:${v.loose}`,
  'roma-hands': (v) => `${v.type}:${v.hands}:${v.loose}`,
  'roma-crates': (v) => `${v.type}:${v.thing}:${v.counts.join('.')}`,
  'roma-deal': (v) => `${v.type}:${v.thing}:${v.total}:${v.boxes}`,
  'roma-baskets': (v) => `${v.type}:${v.n}:${v.each}`,
  'roma-ring': (v) => `${v.type}:${v.thing}:${v.n}:${v.size}`,
  'roma-arch': (v) => `${v.type}:${v.courses}:${v.stones}:${v.label ?? false}`,
  'roma-mosaic': (v) => `${v.type}:${v.rows.map((r) => r.join('.')).join('/')}`,
  'roma-signs': (v) => `${v.type}:${v.signs.join('')}`,
  'roma-jar': (v) => `${v.type}:${v.level}`,
  'roma-jar-pair': (v) => `${v.type}:${v.level}`,
  'roma-pour': (v) => `${v.type}:${v.per}:${v.buckets ?? ''}:${v.jars ?? ''}`,
  'roma-sum': (v) => `${v.type}:${v.look}:${v.sum.a}:${v.sum.b}`,
};

/** Datos de las escenas de sus pruebas con vista propia: una unión de `{ kind: '…'; … }`. */
export type Scene = never;

/** Pistas propias (la del segundo fallo) que no están en `HintKind`. */
export type Hint = never;
