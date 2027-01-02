/**
 * Reto «Los lienzos» (`docs/MUNDO-9.md`, reto D): se pisan los cuadros con el objeto del pedestal, aunque se vea más
 * lejos o por otro lado. Medidas en baldosas, desde la orilla de salida. TypeScript puro.
 */

import type { Rng } from '../quiz/rng';
import type { AgeBand } from '../quiz/types';
import { badPattern } from './geyser';
import type { Grade } from './grade';

export const MODELS = ['jarra', 'jarra2', 'copa', 'laud', 'viola', 'silla', 'taburete', 'candil', 'vela'] as const;
export type Model = (typeof MODELS)[number];
/** Por delante, por detrás o de lado. */
export type View = 'f' | 'b' | 's';
export type CanvasSize = 0.6 | 0.8 | 1;

export interface Canvas {
  object: Model;
  view: View;
  size: CanvasSize;
  /** Centro. */
  x: number;
  width: number;
  good: boolean;
}

export interface CanvasesChallenge {
  /** Objeto del pedestal. */
  model: Model;
  /** De izquierda a derecha. */
  canvases: Canvas[];
}

/** Ancho del patio inundado, y hueco entre cuadro y cuadro. */
export const PATIO = 15.8;
const GAP = 0.5;
/** Un cuadro malo se salta con comodidad. */
const BAD_W = 1.4;
const COUNTS: Record<AgeBand, { good: number; bad: number }> = { small: { good: 4, bad: 2 }, medium: { good: 4, bad: 2 }, big: { good: 5, bad: 3 } };
const SIZES: readonly CanvasSize[] = [0.6, 0.8, 1];
const VIEWS: readonly View[] = ['f', 'b', 's'];

/** El que más se le parece. La copa no tiene pareja: no sale de modelo en el grado 3. */
export const ALIKE: Readonly<Partial<Record<Model, Model>>> = {
  jarra: 'jarra2', jarra2: 'jarra', laud: 'viola', viola: 'laud', silla: 'taburete', taburete: 'silla', candil: 'vela', vela: 'candil',
};
/** Los que cambian al mirarlos por otro lado: los modelos de 7 y 8 años. */
const TURNING: readonly Model[] = ['jarra', 'laud', 'viola', 'silla', 'candil'];
/** De lado, las dos jarras se ven iguales: la que no es nunca sale de lado. */
const sideways = (o: Model): boolean => o !== 'jarra' && o !== 'jarra2';

/** `avoid`: el modelo anterior, que no se repite. */
export function canvasesChallenge(band: AgeBand, rng: Rng, grade: Grade = 2, avoid?: Model): CanvasesChallenge {
  const models = (band === 'big' ? TURNING : MODELS).filter((m) => m !== avoid && (grade < 3 || ALIKE[m]));
  const model = rng.pick(models);
  const others = MODELS.filter((m) => m !== model && (grade !== 1 || m !== ALIKE[model]));
  const { good, bad } = COUNTS[band];
  const views = rng.shuffle(VIEWS);
  const sizes = rng.shuffle(SIZES);
  const width = (PATIO - GAP * (good + bad + 1) - BAD_W * bad) / good;
  let from = GAP;
  let g = 0;
  let b = 0;
  const canvases = badPattern(good + bad, bad, rng).map((isBad): Canvas => {
    const w = isBad ? BAD_W : width;
    const x = from + w / 2;
    from += w + GAP;
    const n = isBad ? b++ : g++;
    const object = !isBad ? model : grade === 3 || (grade === 2 && n === 0 && ALIKE[model]) ? ALIKE[model]! : rng.pick(others);
    const view = band !== 'big' ? 'f' : !isBad ? views[n % 3]! : rng.pick(VIEWS.filter((v) => v !== 's' || sideways(object)));
    const size = band === 'medium' ? (isBad ? rng.pick(SIZES) : sizes[n % 3]!) : 1;
    return { object, view, size, x, width: w, good: !isBad };
  });
  return { model, canvases };
}

/** Patios de un nivel: dos seguidos no tienen el mismo modelo. */
export function canvasPatios(band: AgeBand, rng: Rng): (grade?: Grade) => CanvasesChallenge {
  let last: Model | undefined;
  return (grade) => {
    const next = canvasesChallenge(band, rng, grade, last);
    last = next.model;
    return next;
  };
}
