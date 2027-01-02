/**
 * Pirámide del mapa de Egipto (`docs/MUNDO-5.md`, «El mapa»): 12 bloques en tres hiladas, uno por nivel, de
 * abajo arriba y de izquierda a derecha. La punta dorada solo se ve con los 12. TypeScript puro (sin Phaser).
 */

/** Bloques de cada hilada, desde abajo. */
export const ROWS = [6, 4, 2] as const;
export const BLOCKS = ROWS.reduce((a, b) => a + b, 0);

/** Medidas en fracciones del alto de la pirámide con su punta. */
export const BLOCK = { w: 0.27, h: 0.22 } as const;
export const TIP = { w: 0.5, h: 0.32 } as const;

export interface PyramidBlock {
  /** Centro, en fracciones del alto, desde el centro del pie (la `y` hacia abajo). */
  x: number;
  y: number;
}

export const PYRAMID_BLOCKS: readonly PyramidBlock[] = ROWS.flatMap((n, row) =>
  Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * BLOCK.w, y: -(row + 0.5) * BLOCK.h })),
);

/** Pie de la punta: la cara de arriba de la última hilada. */
export const TIP_Y = -ROWS.length * BLOCK.h;

/** Bloque del nivel `level` (1 a 12); `undefined` fuera de rango. */
export function pyramidBlock(level: number): PyramidBlock | undefined {
  return PYRAMID_BLOCKS[level - 1];
}

/** ¿Lleva la punta? Solo con todos los bloques puestos. */
export function crowned(placed: readonly number[], count = BLOCKS): boolean {
  return new Set(placed.filter((l) => l >= 1 && l <= count)).size >= count;
}
