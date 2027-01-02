/**
 * Partes de un redondo y de un cuadrado, para los retos y pruebas de los caballeros (`docs/MUNDO-8.md`). Las de
 * un redondo se miden en doceavos de vuelta: así la mitad, el tercio y el cuarto son enteros. TypeScript puro.
 */

export const WHOLE = 12;
export const HALF = 6;
export const THIRD = 4;
export const QUARTER = 3;

/** Trozos de un redondo, en doceavos y en el sentido del reloj. */
export type Cut = readonly number[];

export const sum = (cut: Cut): number => cut.reduce((a, b) => a + b, 0);

/** ¿Está partido, y en partes iguales? */
export const isFair = (cut: Cut): boolean => cut.length > 1 && cut.every((n) => n === cut[0]);

/** `n` trozos iguales. */
export const fair = (n: number): Cut => Array.from({ length: n }, () => WHOLE / n);

type Point = readonly [x: number, y: number];
type Part = readonly Point[];

const rect = (x0: number, y0: number, x1: number, y1: number): Part => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/** Tiras de pie cortadas en `at`. */
const upright = (...at: number[]): Part[] => [0, ...at].map((x, i) => rect(x, 0, at[i] ?? 1, 1));
const lying = (...at: number[]): Part[] => [0, ...at].map((y, i) => rect(0, y, 1, at[i] ?? 1));
const cross = (x: number, y: number): Part[] => [rect(0, 0, x, y), rect(x, 0, 1, y), rect(x, y, 1, 1), rect(0, y, x, 1)];

/** Formas de partir un cuadrado de lado 1, con el vértice de cada parte. */
const CUTS = {
  entero: [rect(0, 0, 1, 1)],
  'mitad-vertical': upright(1 / 2),
  'mitad-horizontal': lying(1 / 2),
  'mitad-diagonal': [[[0, 0], [1, 0], [0, 1]], [[1, 0], [1, 1], [0, 1]]],
  'dos-vertical': upright(0.24),
  'dos-horizontal': lying(0.76),
  'dos-casi': upright(0.36),
  'tercio-vertical': upright(1 / 3, 2 / 3),
  'tercio-horizontal': lying(1 / 3, 2 / 3),
  'tres-vertical': upright(0.2, 0.42),
  'tres-horizontal': lying(0.56, 0.8),
  'cuarto-cruz': cross(1 / 2, 1 / 2),
  'cuarto-diagonal': [[[0, 0], [1, 0], [0.5, 0.5]], [[1, 0], [1, 1], [0.5, 0.5]], [[1, 1], [0, 1], [0.5, 0.5]], [[0, 1], [0, 0], [0.5, 0.5]]],
  'cuarto-vertical': upright(1 / 4, 1 / 2, 3 / 4),
  'cuatro-cruz': cross(0.3, 0.34),
  'cuatro-vertical': upright(0.14, 0.44, 0.62),
} as const satisfies Record<string, readonly Part[]>;

export type SquareCut = keyof typeof CUTS;
export const SQUARE_CUTS = Object.keys(CUTS) as SquareCut[];

export const partsOf = (cut: SquareCut): readonly Part[] => CUTS[cut];

/** Lo que ocupa una parte; el cuadrado entero, 1. */
export const areaOf = (part: Part): number =>
  Math.abs(part.reduce((a, [x, y], i) => a + x * part[(i + 1) % part.length]![1] - part[(i + 1) % part.length]![0] * y, 0)) / 2;

/** En cuántas partes iguales está partido; 0 si son desiguales y 1 si está entero. */
export function fairParts(cut: SquareCut): number {
  const areas = partsOf(cut).map(areaOf);
  return areas.every((a) => Math.abs(a - areas[0]!) < 1e-9) ? areas.length : 0;
}
