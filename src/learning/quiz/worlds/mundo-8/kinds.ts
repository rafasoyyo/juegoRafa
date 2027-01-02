/** Altas del mundo 8 (pruebas): sus tipos y sus dibujos. Sin importar valores: `types.ts` lo carga. */

import type { SquareCut } from '../../../challenges/fractions';

/** Tipos de prueba de la bandera del mundo 8. Cada uno necesita su entrada en `quizzes.ts`. */
export const QUIZ_KINDS = ['half-or-whole', 'fair-share', 'other-half', 'half-group', 'banner-match', 'double-it', 'bigger-piece', 'round-seats', 'fold-it', 'ring-score', 'build-whole', 'knights-review'] as const;

/** Lo que se cuenta, se reparte y se empareja. */
export type Thing = 'manzana' | 'farol' | 'jarra' | 'yelmo' | 'anilla';
/** De qué es un redondo. `muestra` es el signo: la parte pintada de rojo es la que se pide. */
export type Round = 'tarta' | 'queso' | 'empanada' | 'vidriera' | 'muestra';
export type Cloth = 'rojo' | 'azul' | 'verde' | 'amarillo';
/** Telas y formas que salen al doblarlas. */
export type Shape =
  | 'cuadrado' | 'cuadrado-pequeno' | 'tira' | 'triangulo' | 'triangulo-pequeno' | 'apaisado' | 'apaisado-pequeno' | 'redondo' | 'medio-redondo' | 'cuarto-redondo' | 'pico' | 'medio-pico'
  | 'gallardete' | 'bota' | 'banderin' | 'torcido' | 'corazon' | 'cruz';
export type Fold = 'vertical' | 'horizontal' | 'diagonal' | 'cruz';

/** Dibujos nuevos: una unión de `{ type: '…'; … }`. Su `type` empieza por el prefijo del mundo. */
export type Visual =
  /** Redondo partido en `cut` (doceavos) desde `from`. `gaps`: los trozos que faltan. `apart`: con los trozos separados. */
  | { type: 'caballeros-round'; look: Round; cut: number[]; from: number; gaps?: number[]; apart?: boolean }
  /** Trozos sueltos, cada uno con su tamaño en doceavos, colocados como irían desde `from`. `loose`: sin colocar, para juntarlos con la imaginación. */
  | { type: 'caballeros-pieces'; look: Round; sizes: number[]; from: number; loose?: boolean }
  | { type: 'caballeros-things'; thing: Thing; n: number }
  /** Una cosa y el sitio de su pareja. */
  | { type: 'caballeros-pair'; thing: Thing }
  /** Dos barras (la gris, lo que hay; la roja, lo que se pide) y un grupo. */
  | { type: 'caballeros-ratio'; ratio: 'mitad' | 'doble'; thing: Thing; n: number }
  | { type: 'caballeros-deal'; thing: Thing; total: number; plates: number }
  | { type: 'caballeros-plate'; thing: Thing; n: number }
  | { type: 'caballeros-guests'; n: number }
  /** ¿Son iguales? Sí o no. */
  | { type: 'caballeros-equal'; same: boolean }
  /** Tres barras de mayor a menor, con la que se pide en rojo. */
  | { type: 'caballeros-bars'; ask: 'mayor' | 'menor' }
  /** Escalera de barras: el orden en que se tocan los trozos. */
  | { type: 'caballeros-stairs'; order: 'baja' | 'sube' }
  /** Uno de los 12 estandartes de la mesa, girado `angle` grados. */
  | { type: 'caballeros-banner'; n: number; angle: number }
  | { type: 'caballeros-cloth'; color: Cloth }
  /** Casilla partida con las `painted` primeras partes de color. */
  | { type: 'caballeros-square'; cut: SquareCut; painted: number; color: Cloth }
  /** Una tela con la línea por la que se dobla, o como queda. */
  | { type: 'caballeros-fold'; shape: Shape; fold?: Fold }
  /** Postes con sus anillas, de abajo arriba. */
  | { type: 'caballeros-posts'; posts: ('roja' | 'azul')[][] }
  /** Sitio de la mesa: la vista lo dibuja. */
  | { type: 'caballeros-seat'; n: number };

/** Clave de cada dibujo: dos dibujos con la misma clave se ven igual. */
export const VISUAL_KEYS: { readonly [K in Visual['type']]: (v: Extract<Visual, { type: K }>) => string } = {
  'caballeros-round': (v) => `${v.type}:${v.look}:${v.cut.join('.')}:${v.from}:${v.gaps?.join('.') ?? ''}:${v.apart ?? false}`,
  'caballeros-pieces': (v) => `${v.type}:${v.look}:${v.sizes.join('.')}:${v.from}:${v.loose ?? false}`,
  'caballeros-things': (v) => `${v.type}:${v.thing}:${v.n}`,
  'caballeros-pair': (v) => `${v.type}:${v.thing}`,
  'caballeros-ratio': (v) => `${v.type}:${v.ratio}:${v.thing}:${v.n}`,
  'caballeros-deal': (v) => `${v.type}:${v.thing}:${v.total}:${v.plates}`,
  'caballeros-plate': (v) => `${v.type}:${v.thing}:${v.n}`,
  'caballeros-guests': (v) => `${v.type}:${v.n}`,
  'caballeros-equal': (v) => `${v.type}:${v.same}`,
  'caballeros-bars': (v) => `${v.type}:${v.ask}`,
  'caballeros-stairs': (v) => `${v.type}:${v.order}`,
  'caballeros-banner': (v) => `${v.type}:${v.n}:${v.angle}`,
  'caballeros-cloth': (v) => `${v.type}:${v.color}`,
  'caballeros-square': (v) => `${v.type}:${v.cut}:${v.painted}:${v.color}`,
  'caballeros-fold': (v) => `${v.type}:${v.shape}:${v.fold ?? ''}`,
  'caballeros-posts': (v) => `${v.type}:${v.posts.map((p) => p.join('.')).join('/')}`,
  'caballeros-seat': (v) => `${v.type}:${v.n}`,
};

/** Datos de las escenas de sus pruebas con vista propia: una unión de `{ kind: '…'; … }`. */
export type Scene =
  /** Mesa de `seats` sitios. `taken`: los ocupados. `fox`: el de Rufo. `gap`: cada cuántos sitios se sienta alguien (pista). */
  { kind: 'round-seats'; seats: number; taken: number[]; fox?: number; gap?: number };

/** Pistas propias (la del segundo fallo) que no están en `HintKind`. */
export type Hint = never;
