/**
 * Gran reloj del mapa de los inventos (`docs/MUNDO-10.md`, «Meta en el mapa»): cada nivel terminado devuelve su hora a
 * la esfera. TypeScript puro (sin Phaser).
 */

export const HOURS = 12;

/** Radio de la esfera en fracciones del tamaño de la meta. */
export const CLOCK_R = 0.5;

/** Sitio de la hora `level` (1 a 12) desde el centro, para un radio `r`; `undefined` fuera de rango. */
export function hourAt(level: number, r: number): { x: number; y: number } | undefined {
  if (!Number.isInteger(level) || level < 1 || level > HOURS) return undefined;
  const a = (level / HOURS) * Math.PI * 2 - Math.PI / 2;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r };
}

/** ¿Han vuelto todas las horas? */
export const allHours = (done: readonly number[], count = HOURS): boolean => new Set(done.filter((l) => l >= 1 && l <= count)).size >= count;
