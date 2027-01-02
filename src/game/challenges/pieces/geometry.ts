/**
 * Medidas de las cuatro piezas de los retos (spec `course-challenges`): puerta (`pared`), hueco,
 * transporte y piedras. En todas, el `x` del reto es el borde izquierdo de lo que corta el paso; antes van
 * los bloques y la muestra. Todo en baldosas salvo que se diga. TypeScript puro.
 */

import type { ChallengeShape } from '../../levels/challenge-shapes';
import type { JumpProfile } from '../../levels/jump';
import { maxGapJump } from '../../levels/spikes';
import { BOAT_LAKE, BOAT_LENGTH, BRIDGE_GAP, ROW_BASE, TILE } from '../../levels/types';

/** Separación entre bloques, y del último a lo que corta el paso. */
export const BLOCK_STEP = 1.5;
const SAMPLE_MARGIN = 1.5;
/** Alto (px) desde el que se salta al subirse a un bloque del reto. */
const BLOCK_TOP = ROW_BASE.low + TILE;

/** Centro de cada uno de los `n` bloques respecto al `x` del reto. */
export function blockXs(n: number): number[] {
  return Array.from({ length: n }, (_, i) => (i - n) * BLOCK_STEP);
}

/** Centro de la muestra (cartel, mensaje…), a la izquierda del primer bloque. */
export function sampleX(blocks: number): number {
  return -(blocks + 1) * BLOCK_STEP;
}

/** Comienzo de la zona del reto. */
const zoneFrom = (blocks: number): number => sampleX(blocks) - SAMPLE_MARGIN;

/** Lo que cada reto elige de su pieza; el mismo objeto va a su zona (`data.ts`) y a su mecánica (`views.ts`). */
interface PieceSize {
  /** Segundos extra que cuesta resolverlo con calma. */
  calmSeconds: number;
  /** Bloques en la franja que más tiene. Por defecto, 3. */
  blocks?: number;
  /** Suelo libre tras la pieza. Por defecto, 1. */
  after?: number;
}

/** Puerta: de `x` a `x + WALL_WIDTH`. */
export const WALL_WIDTH = 2;
/** Alto (px): más de lo que llega un salto normal desde encima de un bloque. */
export const WALL_HEIGHT = 450;

export interface WallSize extends PieceSize {
  height?: number;
}

export function paredShape(size: WallSize): ChallengeShape {
  return {
    zone: (x) => ({ from: x + zoneFrom(size.blocks ?? 3), to: x + WALL_WIDTH + (size.after ?? 1) }),
    calmSeconds: size.calmSeconds,
    holds: (jump) => BLOCK_TOP + (jump.speed * jump.speed) / (2 * jump.gravity) < (size.height ?? WALL_HEIGHT),
  };
}

export interface GapSize extends PieceSize {
  /** El hueco más estrecho y el más ancho que puede salir. Por defecto, siempre 4,5. */
  minWidth?: number;
  maxWidth?: number;
}

/** ¿Es `width` más que el salto más apurado, también desde el último bloque? */
function gapHolds(width: number, jump: JumpProfile): boolean {
  const fromBlock = (BLOCK_STEP - 0.5) * TILE;
  return width * TILE > maxGapJump(0, jump) && width * TILE + fromBlock > maxGapJump(BLOCK_TOP, jump);
}

/** Ancho del hueco de una partida, dentro de lo que declara su medida. */
export function gapWidth(size: GapSize, width: number = BRIDGE_GAP): number {
  const min = size.minWidth ?? BRIDGE_GAP;
  return Math.min(Math.max(width, min), Math.max(size.maxWidth ?? BRIDGE_GAP, min));
}

export function huecoShape(size: GapSize): ChallengeShape {
  return {
    zone: (x) => ({ from: x + zoneFrom(size.blocks ?? 3), to: x + gapWidth(size, Infinity) + (size.after ?? 1) }),
    calmSeconds: size.calmSeconds,
    holds: (jump) => gapHolds(gapWidth(size, 0), jump),
  };
}

export interface RideSize extends PieceSize {
  /** Ancho de lo que se cruza y de la plataforma que lleva a Rufo, que espera en la orilla izquierda. */
  lake?: number;
  deck?: number;
}

export const rideLake = (size: RideSize): number => size.lake ?? BOAT_LAKE;
export const rideDeck = (size: RideSize): number => size.deck ?? BOAT_LENGTH;

export function transporteShape(size: RideSize): ChallengeShape {
  const free = rideLake(size) - rideDeck(size);
  return {
    zone: (x) => ({ from: x + zoneFrom(size.blocks ?? 3), to: x + rideLake(size) + (size.after ?? 1) }),
    calmSeconds: size.calmSeconds,
    // Desde el último bloque se llega antes a la plataforma que al agua: basta con el salto desde ella.
    holds: (jump) => free * TILE > maxGapJump(0, jump) && (rideLake(size) + BLOCK_STEP - 0.5) * TILE > maxGapJump(BLOCK_TOP, jump),
  };
}

export interface StonesSize {
  calmSeconds: number;
  /** Ancho de lo que se cruza. */
  lake: number;
  /** Suelo libre antes (con la muestra) y después. Por defecto, 4 y 1. */
  before?: number;
  after?: number;
}

/** Centro de la muestra de las piedras respecto al `x` del reto. */
export const STONES_SAMPLE_X = -2.5;

export function piedrasShape(size: StonesSize): ChallengeShape {
  return {
    zone: (x) => ({ from: x - (size.before ?? 4), to: x + size.lake + (size.after ?? 1) }),
    calmSeconds: size.calmSeconds,
    holds: (jump) => size.lake * TILE > maxGapJump(0, jump),
  };
}
