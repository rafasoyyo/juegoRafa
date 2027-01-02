/** Altas del mundo 12 (pruebas): sus tipos y sus dibujos. Sin importar valores: `types.ts` lo carga. */

import type { Basket } from '../../../challenges/predict-robot';
import type { Card, Trait } from '../../../challenges/robot-cards';
import type { OperationVisual } from '../../sums';
import type { Visual as AnyVisual } from '../../types';

/** Tipos de prueba de la bandera del mundo 12. Cada uno necesita su entrada en `quizzes.ts`. */
export const QUIZ_KINDS = ['goes-with', 'odd-example', 'robot-guess', 'fix-label', 'find-rule', 'more-examples', 'sure-unsure', 'robot-steps', 'sort-boxes', 'real-or-picture', 'kind-choice', 'robot-review'] as const;

/** Lo que se ve en una tarjeta, una etiqueta o una respuesta. */
export type Pic =
  | { is: 'card'; card: Card }
  /** Dibujo de `public/assets/svg/ia-<key>.svg`. */
  | { is: 'svg'; key: string }
  | { is: 'basket'; color: Basket }
  /** Los rasgos de una regla. */
  | { is: 'rule'; rule: Trait[] }
  /** La luz del robot: llena, está seguro; a medias, duda. */
  | { is: 'gauge'; sure: boolean }
  /** Tableta que pide algo. */
  | { is: 'tablet'; key: string }
  /** Algo que hace falta: un abrazo, ordenar unas tarjetas o recoger el suelo. */
  | { is: 'task'; task: 'abrazo' | 'ordenar' | 'limpiar' }
  | { is: 'plates'; n: number };

/** Una tarjeta de la lección: su dibujo (`null`, el hueco), lo que lleva debajo y si el robot acertó con ella. */
export interface Cell {
  pic: AnyVisual | null;
  tag?: AnyVisual | null;
  mark?: 'yes' | 'no';
}

/** Dibujos nuevos: una unión de `{ type: '…'; … }`. Su `type` empieza por el prefijo del mundo. */
export type Visual =
  | { type: 'ia-pic'; pic: Pic }
  /**
   * El robot con sus tarjetas en fila. `rule`: lo que enseña con la pista y al acertar; `doubt`: las dos reglas entre
   * las que duda; `look`: las tarjetas que se iluminan con la pista. Con `tap` se toca una de ellas. `op`: la cuenta
   * que hay detrás, que solo se ve con la ayuda.
   */
  | { type: 'ia-lesson'; cells: Cell[]; rule?: Trait[]; doubt?: Trait[]; look?: number[]; tap?: boolean; op?: OperationVisual }
  /** Dos cajas que se montan una sobre otra: a la izquierda va lo de `a`, a la derecha lo de `b` y en medio lo de las dos. */
  | { type: 'ia-boxes'; a: AnyVisual; b: AnyVisual; item: AnyVisual }
  /** Sitio de un dibujo que se toca: la vista lo coloca. */
  | { type: 'ia-spot'; at: number };

/** Clave de cada dibujo: dos dibujos con la misma clave se ven igual. */
const json = (v: object): string => JSON.stringify(v);
export const VISUAL_KEYS: { readonly [K in Visual['type']]: (v: Extract<Visual, { type: K }>) => string } = {
  'ia-pic': json,
  'ia-lesson': json,
  'ia-boxes': json,
  'ia-spot': (v) => `${v.type}:${v.at}`,
};

/** Datos de las escenas de sus pruebas con vista propia: una unión de `{ kind: '…'; … }`. */
export type Scene = never;

/** Pistas propias (la del segundo fallo) que no están en `HintKind`. */
export type Hint = never;
