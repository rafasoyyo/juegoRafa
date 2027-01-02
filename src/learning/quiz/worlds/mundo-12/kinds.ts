/** Altas del mundo 12 (pruebas): sus tipos y sus dibujos. Sin importar valores: `types.ts` lo carga. */

/** Tipos de prueba de la bandera del mundo 12. Cada uno necesita su entrada en `quizzes.ts`. */
export const QUIZ_KINDS = [] as const;

/** Dibujos nuevos: una unión de `{ type: '…'; … }`. Su `type` empieza por el prefijo del mundo. */
export type Visual = never;

/** Clave de cada dibujo: dos dibujos con la misma clave se ven igual. */
export const VISUAL_KEYS: { readonly [K in Visual['type']]: (v: Extract<Visual, { type: K }>) => string } = {};

/** Datos de las escenas de sus pruebas con vista propia: una unión de `{ kind: '…'; … }`. */
export type Scene = never;

/** Pistas propias (la del segundo fallo) que no están en `HintKind`. */
export type Hint = never;
