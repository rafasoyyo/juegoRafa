/**
 * Novedad de ejemplo, solo para las pruebas y para copiar su forma: muelles, tramos cortos de suelo en los
 * que el salto sube más. No está dada de alta: ningún nivel del juego la usa.
 */

import { feature } from '../feature';

/** Muelle con el borde izquierdo en `x`, en baldosas. */
export interface Spring {
  x: number;
  width: number;
}

const SPEED = 1.3;

export const springs = feature<Spring[]>({
  parse: (json, read) => read.list(json, 'muelles', ['x', 'width']),
  zones: (data) => data.map((s, i) => ({ name: `muelles[${i}]`, from: s.x, to: s.x + s.width })),
  // El alcance crece con el impulso y la subida, con su cuadrado.
  jumpAt: (data, x, jump) => (data.some((s) => x >= s.x && x < s.x + s.width) ? { ...jump, speed: jump.speed * SPEED, rise: jump.rise * SPEED * SPEED } : jump),
  validate: (data) => data.flatMap((s, i) => (s.width > 3 ? [{ where: `muelles[${i}]`, problem: `mide ${s.width} baldosas (máximo 3)` }] : [])),
  seconds: (data) => ({ fast: 0, calm: 2 * data.length }),
});
