/** Altas del mundo 5 (pruebas): sus tipos y sus dibujos. Sin importar valores: `types.ts` lo carga. */

import type { Sign } from '../../../challenges/egypt-signs';

/** Tipos de prueba de la bandera del mundo 5. Cada uno necesita su entrada en `quizzes.ts`. */
export const QUIZ_KINDS = ['sign-pairs', 'sign-legend', 'egypt-count', 'sign-order', 'missing-sign', 'boat-load'] as const;

/** Dibujos nuevos: una unión de `{ type: '…'; … }`. Su `type` empieza por el prefijo del mundo. */
export type Visual =
  /** Signos grabados o los dibujos de lo que significan. `slab`: sobre una losa de caliza; `turn`: girados. */
  | { type: 'egipto-signs'; signs: Sign[]; as: 'sign' | 'thing'; slab?: boolean; turn?: 90 | -90 }
  /** La leyenda, de arriba abajo, y a su lado la losa con el mensaje. */
  | { type: 'egipto-legend'; legend: Sign[]; message: Sign[] }
  /** Mensaje que se lee de izquierda a derecha: con su flecha, o con cada signo encima de su respuesta. */
  | { type: 'egipto-message'; signs: Sign[]; mark: 'arrow' | 'columns' }
  /** Casilla vacía con su signo encima. */
  | { type: 'egipto-slot'; sign: Sign }
  /** Número de palitos (1) y asas (10). */
  | { type: 'egipto-number'; n: number }
  /** `n` piedras: las decenas, en cestas. */
  | { type: 'egipto-stones'; n: number }
  /** Losa con la carga que se pide, y cuántas si lleva palitos, junto a la barca vacía. */
  | { type: 'egipto-boat'; message: Sign[]; count?: number }
  /** Dibujo de una palabra que no es un signo. */
  | { type: 'egipto-word-picture'; of: 'mono' | 'manta' };

/** Clave de cada dibujo: dos dibujos con la misma clave se ven igual. */
export const VISUAL_KEYS: { readonly [K in Visual['type']]: (v: Extract<Visual, { type: K }>) => string } = {
  'egipto-signs': (v) => `${v.type}:${v.as}:${v.signs.join('.')}:${v.slab ?? false}:${v.turn ?? 0}`,
  'egipto-legend': (v) => `${v.type}:${v.legend.join('.')}:${v.message.join('.')}`,
  'egipto-message': (v) => `${v.type}:${v.signs.join('.')}:${v.mark}`,
  'egipto-slot': (v) => `${v.type}:${v.sign}`,
  'egipto-number': (v) => `${v.type}:${v.n}`,
  'egipto-stones': (v) => `${v.type}:${v.n}`,
  'egipto-boat': (v) => `${v.type}:${v.message.join('.')}:${v.count ?? ''}`,
  'egipto-word-picture': (v) => `${v.type}:${v.of}`,
};

/** Datos de las escenas de sus pruebas con vista propia: una unión de `{ kind: '…'; … }`. */
export type Scene = never;

/** Pistas propias (la del segundo fallo) que no están en `HintKind`. */
export type Hint = never;
