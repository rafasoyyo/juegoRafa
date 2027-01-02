/**
 * Metas del mapa: un dibujo de una pieza por nivel, que se completa al hacer los niveles. Las dos primeras
 * son de los mundos 1 y 3; las demás las da de alta cada mundo en `mechanics/mundo-N/`. TypeScript puro.
 */

import { WORLD_GOAL_KINDS } from '../mechanics/kinds';

export const GOAL_KINDS = ['rainbow', 'egg', ...WORLD_GOAL_KINDS] as const;
export type GoalKind = (typeof GOAL_KINDS)[number];

/** Meta de un mundo en su mapa: centro en el artboard y tamaño en px del artboard, escalado con el alto. */
export interface GoalPlace {
  kind: GoalKind;
  center: readonly [number, number];
  size: number;
}
