/** Tipos y medidas de la colocación de enemigos, sin nada de los mundos: los usan el reparto y el catálogo de movimientos. */

export interface Stretch {
  from: number;
  to: number;
}

export type Rng = () => number;

/** Intervalo que puede ocupar el centro del enemigo en algún momento, y su medio cuerpo. */
export type Reach = { from: number; to: number; half: number };

/** Lo que se descuenta del tramo para que el cuerpo del enemigo no salga de él (medio cuerpo por lado). */
export const BODY_INSET = 50;
