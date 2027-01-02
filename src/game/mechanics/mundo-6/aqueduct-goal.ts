/**
 * Acueducto del mapa de Roma (`docs/MUNDO-6.md`, «Meta en el mapa»): 12 arcos en fila, uno por nivel, de izquierda
 * a derecha. El agua solo corre por encima con los 12. TypeScript puro (sin Phaser).
 */

export const ARCHES = 12;
/** Medidas en fracciones del tamaño de la meta. */
export const ARCH = { w: 0.19, h: 0.66 } as const;

/** Centro del arco del nivel `level` (1 a 12), desde el centro de la meta; `undefined` fuera de rango. */
export function archX(level: number): number | undefined {
  return Number.isInteger(level) && level >= 1 && level <= ARCHES ? (level - (ARCHES + 1) / 2) * ARCH.w : undefined;
}

/** ¿Corre el agua? Solo con todos los arcos puestos. */
export function flowing(placed: readonly number[], count = ARCHES): boolean {
  return new Set(placed.filter((l) => l >= 1 && l <= count)).size >= count;
}
