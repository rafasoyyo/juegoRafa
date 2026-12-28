/**
 * Finales de los mundos. Los dos primeros son de los mundos 1 (`rain`, la lluvia hace nacer el río) y 3
 * (`hatch`, el huevo se abre); los demás los da de alta cada mundo en `mechanics/mundo-N/`. TypeScript puro.
 */

import { WORLD_FINALE_KINDS } from '../mechanics/kinds';

export const FINALE_KINDS = ['rain', 'hatch', ...WORLD_FINALE_KINDS] as const;
export type FinaleKind = (typeof FINALE_KINDS)[number];
