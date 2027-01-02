/**
 * Contrato de una novedad de nivel (spec `level-features`): lo que cada mundo añade a la manera de jugar
 * (cuevas a oscuras, surtidores, caballo…). Tiene dos partes, como los retos: la pura, aquí, y la que se
 * dibuja, en `feature-view.ts`. `example/` tiene una mínima para copiar su forma. TypeScript puro.
 */

import type { JumpProfile } from '../levels/jump';
import type { LevelData } from '../levels/types';

/** Tramo que ocupa una pieza de la novedad, en baldosas; `name` la nombra en los errores, p. ej. `muelles[0]`. */
export interface FeatureZone {
  name: string;
  from: number;
  to: number;
}

/** Lector de los datos de la novedad en el JSON; `fail` corta con el nivel y el sitio del error. */
export interface FeatureReader {
  fail(where: string, problem: string): never;
  /** Lista de objetos con campos numéricos: `list(json, 'surtidores', ['x', 'height'])`. */
  list<K extends string>(json: unknown, where: string, keys: readonly K[]): Record<K, number>[];
}

/** Parte pura de una novedad con sus datos `D`. */
export interface FeatureShape<D = unknown> {
  /** Lee lo que hay en su clave del JSON del nivel. */
  parse(json: unknown, read: FeatureReader): D;
  /**
   * Cambia el salto en todo el nivel, también en los retos: su mundo hace los huecos y las puertas a su
   * medida. Sin esto, la novedad tiene que quedar a `FEATURE_CLEAR` baldosas o más de cualquier reto.
   */
  everywhere?: boolean;
  /** Tramos que ocupa: sin enemigos y lejos de los retos. */
  zones(data: D, level: LevelData): readonly FeatureZone[];
  /** Salto en `x` (baldosas) a partir del que habría sin ella. Por defecto, el mismo. */
  jumpAt?(data: D, x: number, jump: JumpProfile): JumpProfile;
  /** Reglas propias: cada error, con el elemento y su problema. */
  validate?(data: D, level: LevelData): readonly { where: string; problem: string }[];
  /** Segundos que cambia la duración, a tope y con calma. */
  seconds?(data: D, level: LevelData): { fast: number; calm: number };
  /** Bloques «?» que cuentan para las estrellas, si no son todos (p. ej. los que van por parejas). */
  blocksTotal?(data: D, level: LevelData): number;
}

/** Mantiene el tipo de los datos dentro de la entrada y lo borra hacia fuera. */
export function feature<D>(shape: FeatureShape<D>): FeatureShape {
  return shape as FeatureShape;
}

/** Separación mínima entre una novedad y un reto, en baldosas: ninguna sirve para saltárselo. */
export const FEATURE_CLEAR = 3;
