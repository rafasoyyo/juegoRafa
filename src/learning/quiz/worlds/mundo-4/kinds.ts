/** Altas del mundo 4 (pruebas): sus tipos y sus dibujos. Sin importar valores: `types.ts` lo carga. */

/** Tipos de prueba de la bandera del mundo 4. Cada uno necesita su entrada en `quizzes.ts`. */
export const QUIZ_KINDS = ['cave-fit', 'longest-stick', 'whose-print', 'hand-spans', 'tool-row', 'who-is-taller', 'holds-more', 'sinking-raft', 'rolled-rope', 'lasts-longer', 'shortest-path', 'clan-review'] as const;

export type AnimalId = 'mammoth' | 'deer' | 'smilodon' | 'hare';

/** Animal con su tamaño: la cría es igual, más pequeña. */
export interface Animal {
  animal: AnimalId;
  young: boolean;
}

/** Consigna dibujada: lo que se pide de las respuestas. */
export type Ask = 'longest' | 'shortest' | 'biggest' | 'misplaced' | 'tallest' | 'fullest' | 'heaviest' | 'lasts' | 'quickest';

export type BasketShape = 'tall' | 'mid' | 'wide';

/** Cargas de las balsas. */
export type LoadId = 'hare' | 'hay' | 'furs' | 'deer' | 'rock' | 'mammoth';

/** Cosas que duran: un salto, un bocado, una hoguera, una noche y un invierno. */
export type TimeId = 'jump' | 'bite' | 'fire' | 'night' | 'winter';

/**
 * Dibujos de comparar tamaños (niveles 1 a 6): una unión de `{ type: '…'; … }`. Su `type` empieza por el prefijo del mundo. Las medidas
 * van en px lógicos, las mismas en el modelo y en las respuestas: si no, no se podrían comparar.
 */
export type SizeVisual =
  | ({ type: 'prehistoria-animal' } & Animal)
  /** Cueva con la entrada de `opening` de alto; con `biggest`, se pide el más grande de los que caben. */
  | { type: 'prehistoria-cave'; opening: number; biggest: boolean }
  | { type: 'prehistoria-ask'; ask: Ask }
  /** Bastón de pie, a `lift` del suelo. */
  | { type: 'prehistoria-stick'; length: number; lift: number }
  /** Huella a su tamaño; `beside`, junto al animal que la deja o junto a la otra huella de su especie. */
  | ({ type: 'prehistoria-print'; beside?: 'animal' | 'other' } & Animal)
  /** Palo de `hands` manos con las `painted` primeras pintadas debajo. */
  | { type: 'prehistoria-measure'; hands: number; painted: number; tone: number }
  /** Trozo de palo de una mano, con su mano: lo que se cuenta al sumar. */
  | { type: 'prehistoria-span' }
  | { type: 'prehistoria-axe'; size: number }
  /** Fila de hachas con el hueco `hole`. */
  | { type: 'prehistoria-axe-row'; sizes: number[]; hole: number }
  /** Persona del clan de `height` de alto, subida a una piedra de `stone`. */
  | { type: 'prehistoria-person'; height: number; stone: number };

/** Dibujos de capacidad, peso, tiempo y camino (niveles 7 a 11). */
export type AmountVisual =
  /** Cesto lleno hasta `fill` (0-1), con los cuencos que salen de él si se miden. */
  | { type: 'prehistoria-basket'; shape: BasketShape; fill: number; bowls: number }
  /** Balsa que se hunde según lo que pesa su carga. */
  | { type: 'prehistoria-raft'; load: LoadId }
  /** Casilla de una fila que hay que ordenar: cada paso, más hundido o más largo. */
  | { type: 'prehistoria-rank'; of: 'raft' | 'time'; step: number }
  /** Cuerda estirada, y la misma cuerda antes y después de enrollarla. */
  | { type: 'prehistoria-rope'; length: number }
  | { type: 'prehistoria-rolled'; length: number }
  /** Cuerda de `segments` tramos iguales que ocupa `width` de ancho: estirada o en zigzag. */
  | { type: 'prehistoria-knots'; segments: number; width: number }
  /** Tramo de cuerda suelto y huella de un paso: lo que se cuenta al restar y al sumar. */
  | { type: 'prehistoria-rope-piece' }
  | { type: 'prehistoria-step' }
  | { type: 'prehistoria-fire'; logs: number }
  /** `look` cambia un detalle del dibujo, no lo que dura. */
  | { type: 'prehistoria-time'; what: TimeId; look: number }
  /** Camino de Rufo a la hoguera por una cuadrícula: la altura de cada columna. Con `steps`, con sus pasos. */
  | { type: 'prehistoria-path'; heights: number[]; steps: boolean };

export type Visual = SizeVisual | AmountVisual;

/** Clave de cada dibujo: dos dibujos con la misma clave se ven igual. */
export const VISUAL_KEYS: { readonly [K in Visual['type']]: (v: Extract<Visual, { type: K }>) => string } = {
  'prehistoria-animal': (v) => `${v.type}:${v.animal}:${v.young}`,
  'prehistoria-cave': (v) => `${v.type}:${v.opening}:${v.biggest}`,
  'prehistoria-ask': (v) => `${v.type}:${v.ask}`,
  'prehistoria-stick': (v) => `${v.type}:${v.length}:${v.lift}`,
  'prehistoria-print': (v) => `${v.type}:${v.animal}:${v.young}:${v.beside ?? ''}`,
  'prehistoria-measure': (v) => `${v.type}:${v.hands}:${v.painted}:${v.tone}`,
  'prehistoria-span': (v) => v.type,
  'prehistoria-axe': (v) => `${v.type}:${v.size}`,
  'prehistoria-axe-row': (v) => `${v.type}:${v.sizes.join('.')}:${v.hole}`,
  'prehistoria-person': (v) => `${v.type}:${v.height}:${v.stone}`,
  'prehistoria-basket': (v) => `${v.type}:${v.shape}:${v.fill}:${v.bowls}`,
  'prehistoria-raft': (v) => `${v.type}:${v.load}`,
  'prehistoria-rank': (v) => `${v.type}:${v.of}:${v.step}`,
  'prehistoria-rope': (v) => `${v.type}:${v.length}`,
  'prehistoria-rolled': (v) => `${v.type}:${v.length}`,
  'prehistoria-knots': (v) => `${v.type}:${v.segments}:${v.width}`,
  'prehistoria-rope-piece': (v) => v.type,
  'prehistoria-step': (v) => v.type,
  'prehistoria-fire': (v) => `${v.type}:${v.logs}`,
  'prehistoria-time': (v) => `${v.type}:${v.what}:${v.look}`,
  'prehistoria-path': (v) => `${v.type}:${v.heights.join('.')}:${v.steps}`,
};

/** Datos de las escenas de sus pruebas con vista propia: una unión de `{ kind: '…'; … }`. */
export type Scene = never;

/** Pistas propias (la del segundo fallo) que no están en `HintKind`. */
export type Hint = never;
