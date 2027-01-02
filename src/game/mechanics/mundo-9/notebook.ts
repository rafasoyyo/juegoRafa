/**
 * Cuaderno del mapa del Renacimiento (`docs/MUNDO-9.md`, «El mapa»): dos páginas abiertas con 12 dibujos, seis en cada
 * una, en el orden de los niveles. TypeScript puro (sin Phaser).
 */

export const PAGES = 12;
/** Ancho y alto del cuaderno abierto y lado de cada dibujo, en fracciones del tamaño de la meta. */
export const BOOK = { w: 1.24, h: 0.92, drawing: 0.27 } as const;

const COLS = 2;
const ROWS = 3;

/** Sitio del dibujo del nivel `level` (1 a 12) desde el centro del cuaderno, en fracciones; `undefined` fuera de rango. */
export function drawingAt(level: number): { x: number; y: number } | undefined {
  if (!Number.isInteger(level) || level < 1 || level > PAGES) return undefined;
  const i = (level - 1) % (COLS * ROWS);
  const page = level > COLS * ROWS ? 1 : -1;
  return { x: page * BOOK.w * 0.25 + ((i % COLS) - 0.5) * BOOK.w * 0.215, y: (Math.floor(i / COLS) - 1) * BOOK.h * 0.29 };
}

/** ¿Están todos los dibujos? */
export function fullBook(placed: readonly number[], count = PAGES): boolean {
  return new Set(placed.filter((l) => l >= 1 && l <= count)).size >= count;
}
