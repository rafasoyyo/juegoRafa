/**
 * Hogar del mapa de la prehistoria (`docs/MUNDO-4.md`, «El mapa»): 12 piedras en círculo, visto algo desde
 * arriba, y una por nivel, que se enciende cuando su nivel está hecho o pendiente (`paintedBands`). La leña del
 * centro solo arde con las 12. TypeScript puro (sin Phaser).
 */

export const STONES = 12;

export interface HearthStone {
  /** Centro, en fracciones del alto del hogar, desde su centro (la `y` hacia abajo). */
  x: number;
  y: number;
}

/** Radios del círculo y de cada piedra, en fracciones del alto. */
export const RING = { x: 0.66, y: 0.36 } as const;
export const STONE_R = { x: 0.135, y: 0.1 } as const;

/** Las 12 piedras, en el orden en que se encienden: desde arriba, como las agujas del reloj. */
export const HEARTH_STONES: readonly HearthStone[] = Array.from({ length: STONES }, (_, i) => {
  const a = -Math.PI / 2 + (i / STONES) * Math.PI * 2;
  return { x: RING.x * Math.cos(a), y: RING.y * Math.sin(a) };
});

/** Piedra del nivel `level` (1 a 12); `undefined` fuera de rango. */
export function hearthStone(level: number): HearthStone | undefined {
  return HEARTH_STONES[level - 1];
}

/** ¿Arde la leña? Solo con todas las piedras encendidas. */
export function burns(lit: readonly number[], count = STONES): boolean {
  return new Set(lit.filter((l) => l >= 1 && l <= count)).size >= count;
}
