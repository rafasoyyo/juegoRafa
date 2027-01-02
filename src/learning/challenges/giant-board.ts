/**
 * Reto «El tablero gigante» (`docs/MUNDO-8.md`, reto D): se pisan las casillas partidas como enseña el estandarte.
 * Medidas en baldosas, desde la orilla de salida. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { fairParts, SQUARE_CUTS, type SquareCut } from './fractions';
import { badPattern } from './geyser';
import type { Grade } from './grade';

export interface BoardTile {
  cut: SquareCut;
  /** Centro. */
  x: number;
  width: number;
  good: boolean;
}

export interface GiantBoardChallenge {
  /** Partes iguales que tienen las casillas buenas. */
  parts: number;
  /** Cómo está partida la del estandarte. */
  banner: SquareCut;
  /** De izquierda a derecha. */
  tiles: BoardTile[];
}

/** Ancho del foso, y hueco entre casilla y casilla. */
export const BOARD_LAKE = 15.8;
export const BOARD_GAP = 0.5;
/** Una casilla mala se salta con comodidad. */
const BAD_W = 1.4;

const COUNTS: Record<AgeBand, { good: number; bad: number }> = { small: { good: 4, bad: 2 }, medium: { good: 4, bad: 2 }, big: { good: 5, bad: 3 } };

const withParts = (n: number): SquareCut[] => SQUARE_CUTS.filter((c) => fairParts(c) === n);
const UNEVEN: Readonly<Record<number, readonly SquareCut[]>> = {
  2: ['dos-vertical', 'dos-horizontal', 'dos-casi'],
  3: ['tres-vertical', 'tres-horizontal'],
  4: ['cuatro-cruz', 'cuatro-vertical'],
};

/** Casillas malas para `parts` partes: a los pequeños, enteras; en el grado 1 cambia el número de partes. */
function strangers(band: AgeBand, parts: number, grade: Grade): readonly SquareCut[] {
  if (band === 'small') return ['entero'];
  const others = [1, 2, 3, 4].filter((n) => n !== parts).flatMap(withParts);
  if (grade === 1) return others.filter((c) => Math.abs(fairParts(c) - parts) >= (parts === 3 ? 1 : 2) || fairParts(c) === 1);
  return grade === 3 ? UNEVEN[parts]! : [...others, ...UNEVEN[parts]!];
}

/** `avoid`: las partes del tablero anterior, que los mayores no repiten. */
export function giantBoardChallenge(band: AgeBand, rng: Rng, grade: Grade = 2, avoid?: number): GiantBoardChallenge {
  const parts = band === 'big' ? rng.pick([2, 3, 4].filter((n) => n !== avoid)) : 2;
  const forms = rng.shuffle(withParts(parts));
  const banner = forms[0]!;
  const { good, bad } = COUNTS[band];
  const wrong = strangers(band, parts, grade);
  let g = 0;
  // En el grado 3 hay casillas buenas partidas de otra manera que la del estandarte.
  const goodCut = (): SquareCut => (grade === 1 ? banner : grade === 2 ? (g++ % 2 ? rng.pick(forms) : banner) : forms[g++ % forms.length]!);
  const width = (BOARD_LAKE - BOARD_GAP * (good + bad + 1) - BAD_W * bad) / good;
  let from = BOARD_GAP;
  const tiles = badPattern(good + bad, bad, rng).map((isBad): BoardTile => {
    const w = isBad ? BAD_W : width;
    const x = from + w / 2;
    from += w + BOARD_GAP;
    return { cut: isBad ? rng.pick(wrong) : goodCut(), x, width: w, good: !isBad };
  });
  return { parts, banner, tiles };
}

/** Tableros de un nivel: a los mayores no les sale dos veces seguidas el mismo número de partes. */
export function giantBoards(band: AgeBand, rng: Rng): (grade?: Grade) => GiantBoardChallenge {
  let last: number | undefined;
  return (grade) => {
    const next = giantBoardChallenge(band, rng, grade, last);
    last = next.parts;
    return next;
  };
}
