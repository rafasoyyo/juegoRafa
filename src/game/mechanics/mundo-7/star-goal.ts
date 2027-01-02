/**
 * Estrella de azulejos del mapa (`docs/MUNDO-7.md`, «Meta en el mapa»): 12 puntas, una por nivel, en el sentido del
 * reloj desde arriba. TypeScript puro (sin Phaser).
 */

export const POINTS = 12;
/** Radios de una punta en fracciones del radio de la estrella: por dentro, en los hombros y en la punta. */
export const KITE = { inner: 0.3, side: 0.62, tip: 1 } as const;

export interface Pt {
  x: number;
  y: number;
}

/** Ángulo de la punta `level` (1 a 12) en radianes, con 0 a la derecha; `undefined` fuera de rango. */
export function pointAngle(level: number): number | undefined {
  return Number.isInteger(level) && level >= 1 && level <= POINTS ? -Math.PI / 2 + ((level - 1) * 2 * Math.PI) / POINTS : undefined;
}

const at = (d: number, a: number): Pt => ({ x: Math.cos(a) * d, y: Math.sin(a) * d });

/** Cometa de `n` puntas en el ángulo `a`: dentro, hombro, punta y hombro. */
export function kite(a: number, r: number, n = POINTS, inner: number = KITE.inner, side: number = KITE.side): [Pt, Pt, Pt, Pt] {
  const h = Math.PI / n;
  return [at(r * inner, a), at(r * side, a - h), at(r, a), at(r * side, a + h)];
}

/** ¿Está entera? Una punta repetida no vale por la que falta. */
export const whole = (placed: readonly number[], count = POINTS): boolean => new Set(placed.filter((l) => l >= 1 && l <= count)).size >= count;
