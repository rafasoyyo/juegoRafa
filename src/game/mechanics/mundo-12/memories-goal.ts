/**
 * Los recuerdos del robot en el mapa (`docs/MUNDO-12.md`, «Meta en el mapa»): cada nivel terminado enciende el suyo en
 * la pantalla. TypeScript puro (sin Phaser).
 */

export const MEMORIES = 12;
const COLS = 4;
const ROWS = MEMORIES / COLS;

/** La cabeza del robot mide 108 × 76 unidades y su pantalla, 72 × 46, con el centro en (54, 40). */
export const HEAD = { w: 108, h: 76, screenW: 72, screenH: 46, cx: 54, cy: 40 } as const;
/** Ancho de la cabeza respecto al tamaño de la meta. */
export const HEAD_K = 1.36;

/** Sitio del recuerdo `level` (1 a 12) desde el centro de la pantalla, en fracciones de ella; `undefined` fuera de rango. */
export function memoryAt(level: number): { x: number; y: number } | undefined {
  if (!Number.isInteger(level) || level < 1 || level > MEMORIES) return undefined;
  const i = level - 1;
  return { x: ((i % COLS) + 0.5) / COLS - 0.5, y: (Math.floor(i / COLS) + 0.5) / ROWS - 0.5 };
}

/** ¿Han vuelto todos? */
export const allMemories = (done: readonly number[], count = MEMORIES): boolean => new Set(done.filter((l) => l >= 1 && l <= count)).size >= count;

/** Dibujos del repaso del final: lo que Rufo trajo de cada mundo: río, huevo, hoguera, pirámide, acueducto, estrella, mesa, cuaderno, reloj y constelación. */
export const TRIP = ['recuerdo-2', 'repaso-huevo', 'recuerdo-4', 'recuerdo-5', 'recuerdo-6', 'recuerdo-7', 'repaso-mesa', 'repaso-cuaderno', 'recuerdo-10', 'recuerdo-11'] as const;
