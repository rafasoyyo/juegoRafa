/**
 * Reto «El taller de pintura» (`docs/MUNDO-9.md`, reto A): el bote que da el color del cuadro; desde los 5 años,
 * mezclado con la pintura que ya hay en la paleta. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { byGrade, type Grade } from './grade';

/** Amarillo, azul, rojo, verde, naranja, morado, blanco y oscuro. */
export type Pot = 'y' | 'b' | 'r' | 'g' | 'o' | 'm' | 'w' | 'n';
/** Los de los botes y los que salen al aclarar (2) y al oscurecer (0). */
export type Paint = Pot | 'y2' | 'b2' | 'r2' | 'g2' | 'y0' | 'b0' | 'r0' | 'g0';
export type Base = 'y' | 'b' | 'r';

const BASES: readonly Base[] = ['y', 'b', 'r'];
const PLAIN: readonly Pot[] = ['y', 'b', 'r', 'g', 'o', 'm'];
const MIXING: readonly Pot[] = ['y', 'b', 'r', 'w', 'n'];

const MIXES: Readonly<Record<string, Paint>> = { by: 'g', ry: 'o', br: 'm', wy: 'y2', bw: 'b2', rw: 'r2', gw: 'g2', ny: 'y0', bn: 'b0', nr: 'r0', gn: 'g0' };

/** Lo que sale de juntar dos pinturas, como en un taller de verdad; `undefined` si no es una mezcla del juego. */
export function mix(a: Paint, b: Paint): Paint | undefined {
  return a === b ? a : MIXES[[a, b].sort().join('')];
}

/** Sitio en la rueda de color y claridad, para saber cuánto se parecen dos pinturas. */
const WHEEL: Readonly<Record<Paint, readonly [hue: number, light: number]>> = {
  r: [0, 0], o: [1, 0], y: [2, 0], g: [3, 0], b: [4, 0], m: [5, 0], w: [2, 2], n: [4, -2],
  r2: [0, 1.5], y2: [2, 1.5], g2: [3, 1.5], b2: [4, 1.5], r0: [0, -1.5], y0: [2, -1.5], g0: [3, -1.5], b0: [4, -1.5],
};

/** 0: el mismo color; 1: vecinos, como el naranja y el rojo; 3 o más: se distinguen de lejos. */
export function paintDistance(a: Paint, b: Paint): number {
  const [[ha, la], [hb, lb]] = [WHEEL[a], WHEEL[b]];
  const turn = Math.abs(ha - hb);
  return Math.min(turn, 6 - turn) + Math.abs(la - lb);
}

export interface PaintStudioChallenge {
  /** Color del cuadro. */
  target: Paint;
  /** Pintura que ya hay en la paleta. Sin ella, el bote lleva el color tal cual. */
  base?: Base;
  options: Pot[];
  correct: number;
}

/** El color que da el bote `pot` en este taller. */
export const paintOf = (c: Pick<PaintStudioChallenge, 'base'>, pot: Pot): Paint => (c.base ? mix(c.base, pot)! : pot);

/** `avoid`: el color del cuadro anterior, que no se repite. */
export function paintStudioChallenge(band: AgeBand, rng: Rng, grade: Grade = 2, avoid?: Paint): PaintStudioChallenge {
  const pairs: { base?: Base; pot: Pot }[] =
    band === 'small' ? PLAIN.map((pot) => ({ pot })) : BASES.flatMap((base) => (band === 'medium' ? BASES : MIXING).filter((pot) => pot !== base).map((pot) => ({ base, pot })));
  // A los mayores les toca más veces aclarar u oscurecer: es lo nuevo de su edad.
  const fresh = pairs.filter((p) => paintOf(p, p.pot) !== avoid);
  const shade = fresh.filter((p) => p.pot === 'w' || p.pot === 'n');
  const { base, pot } = rng.pick(band === 'big' && rng.next() < 0.5 ? shade : fresh);
  const studio = base ? { base } : {};
  const target = paintOf(studio, pot);
  const gap = (p: Pot): number => paintDistance(paintOf(studio, p), target);
  const pots = (band === 'small' ? PLAIN : MIXING).filter((p) => p !== pot);
  const near = band === 'small' ? pots.filter((p) => (grade === 1 ? gap(p) >= 2 : grade === 3 ? gap(p) === 1 : true)) : pots;
  const options = rng.shuffle([pot, ...byGrade(rng.shuffle(near), gap, grade).slice(0, band === 'small' ? 1 : 2)]);
  return { target, ...studio, options, correct: options.indexOf(pot) };
}

/** Cuadros de un nivel: dos seguidos no son del mismo color. */
export function paintStudios(band: AgeBand, rng: Rng): (grade?: Grade) => PaintStudioChallenge {
  let last: Paint | undefined;
  return (grade) => {
    const next = paintStudioChallenge(band, rng, grade, last);
    last = next.target;
    return next;
  };
}
