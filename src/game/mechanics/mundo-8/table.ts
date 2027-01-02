/**
 * Mesa redonda del mapa de los caballeros (`docs/MUNDO-8.md`, «Meta en el mapa»): partida en 12 sitios iguales, uno
 * por nivel, en el sentido del reloj desde arriba. TypeScript puro (sin Phaser).
 */

export const SEATS = 12;
/** Radio de la mesa y distancia del centro a los estandartes, en fracciones del tamaño de la meta. */
export const TABLE = { r: 0.5, seat: 0.4, banner: 0.17 } as const;

/** Sitio del nivel `level` (1 a 12) desde el centro de la mesa, en fracciones; `undefined` fuera de rango. */
export function seatAt(level: number, radius: number = TABLE.seat): { x: number; y: number } | undefined {
  if (!Number.isInteger(level) || level < 1 || level > SEATS) return undefined;
  const a = ((level - 0.5) / SEATS) * Math.PI * 2 - Math.PI / 2;
  return { x: Math.cos(a) * radius, y: Math.sin(a) * radius };
}

/** ¿Está la mesa completa? */
export function fullTable(placed: readonly number[], count = SEATS): boolean {
  return new Set(placed.filter((l) => l >= 1 && l <= count)).size >= count;
}
