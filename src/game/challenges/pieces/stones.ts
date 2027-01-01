/**
 * Camino de la pieza de piedras: qué piedras hay, cuál toca y si siempre se puede cruzar con el salto del
 * nivel. TypeScript puro. Medidas en baldosas, desde la orilla de salida.
 */

import { airSeconds, NORMAL_JUMP, type JumpProfile } from '../../levels/jump';
import { TILE } from '../../levels/types';

/** Subida de la fila de arriba sobre la de abajo, que está a ras del suelo. */
export const STONE_LEVEL = 1.5;
/** Piedra más estrecha: al caer entre dos, el rebote deja a Rufo encima de una. */
export const MIN_STONE = 1.25;
/** Hueco mínimo entre piedras de arriba: con menos, Rufo pasa andando de una a otra y no puede bajar. */
export const HIGH_GAP = 1.25;
/** Parte del salto más largo que se le pide al niño entre piedra y piedra. */
const EASY = 0.8;

export interface Stone {
  /** Centro. */
  x: number;
  width: number;
  /** Fila de arriba. */
  high?: boolean;
  /** Se puede pisar. Si el reto va en orden, la posición que le toca (0 es la primera). */
  good: boolean;
  order?: number;
}

const topOf = (s: Stone | undefined): number => (s?.high ? STONE_LEVEL * TILE : 0);

/** ¿Aguanta la piedra `s` si la última buena pisada en orden es `last` (−1: ninguna)? Volver atrás vale. */
export function standsOn(s: Stone, last: number): boolean {
  return s.good && (s.order === undefined || s.order <= last + 1);
}

/** Un salto cómodo de `a` a `b`; `undefined` son las orillas. */
function canJump(a: Stone | undefined, b: Stone | undefined, lake: number, jump: JumpProfile): boolean {
  const from = a ? a.x + a.width / 2 : 0;
  const to = b ? b.x - b.width / 2 : lake;
  const rise = topOf(b) - topOf(a);
  return rise <= jump.rise && (to - from) * TILE <= jump.run * airSeconds(jump, -rise) * EASY;
}

/** Problemas de un reto de piedras; vacío si siempre hay un camino de piedras buenas. */
export function stoneErrors(stones: readonly Stone[], lake: number, jump: JumpProfile = NORMAL_JUMP): string[] {
  const errors: string[] = [];
  stones.forEach((s, i) => {
    if (s.width < MIN_STONE) errors.push(`la piedra ${i} mide ${s.width} (mínimo ${MIN_STONE})`);
    if (s.x - s.width / 2 < 0 || s.x + s.width / 2 > lake) errors.push(`la piedra ${i} se sale del agua`);
    for (const o of stones.slice(i + 1)) {
      if (!!o.high === !!s.high && Math.abs(o.x - s.x) < (o.width + s.width) / 2) errors.push(`la piedra ${i} pisa a otra`);
      else if (o.high && s.high && Math.abs(o.x - s.x) - (o.width + s.width) / 2 < HIGH_GAP) errors.push(`la piedra ${i} está a menos de ${HIGH_GAP} de otra de arriba`);
    }
  });
  const good = stones.filter((s) => s.good);
  const ordered = good.filter((s) => s.order !== undefined).sort((a, b) => a.order! - b.order!);
  if (ordered.length > 0) {
    // En orden hay un solo camino: todas, una detrás de otra.
    if (ordered.length !== good.length || ordered.some((s, i) => s.order !== i)) errors.push('el orden de las piedras buenas no va de 0 en adelante');
    const path = [undefined, ...ordered, undefined];
    for (let i = 1; i < path.length; i++) if (!canJump(path[i - 1], path[i], lake, jump)) errors.push(`no se llega al paso ${i}`);
    return errors;
  }
  const reached = new Set<Stone | undefined>([undefined]);
  for (const from of reached) {
    if (from && canJump(from, undefined, lake, jump)) return errors;
    for (const s of good) if ((!from || s.x > from.x) && canJump(from, s, lake, jump)) reached.add(s);
  }
  return [...errors, 'no hay camino de piedras buenas'];
}

/** Agua (baldosas) entre las piedras de abajo que no se han hundido del todo. */
export function waterBetween(stones: readonly { x: number; width: number; high?: boolean }[], lake: number): { x: number; width: number }[] {
  const out: { x: number; width: number }[] = [];
  let from = 0;
  for (const s of stones.filter((o) => !o.high).sort((a, b) => a.x - b.x)) {
    const left = s.x - s.width / 2;
    if (left > from) out.push({ x: from, width: left - from });
    from = Math.max(from, s.x + s.width / 2);
  }
  if (lake > from) out.push({ x: from, width: lake - from });
  return out;
}
