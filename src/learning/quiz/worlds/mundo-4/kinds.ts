/** Altas del mundo 4 (pruebas): sus tipos y sus dibujos. Sin importar valores: `types.ts` lo carga. */

/** Tipos de prueba de la bandera del mundo 4. Cada uno necesita su entrada en `quizzes.ts`. */
export const QUIZ_KINDS = ['cave-fit', 'longest-stick', 'whose-print', 'hand-spans', 'tool-row', 'who-is-taller'] as const;

export type AnimalId = 'mammoth' | 'deer' | 'smilodon' | 'hare';

/** Animal con su tamaño: la cría es igual, más pequeña. */
export interface Animal {
  animal: AnimalId;
  young: boolean;
}

/** Consigna dibujada: el más largo, el más corto, el más grande, el que está fuera de sitio o el más alto. */
export type Ask = 'longest' | 'shortest' | 'biggest' | 'misplaced' | 'tallest';

/**
 * Dibujos nuevos: una unión de `{ type: '…'; … }`. Su `type` empieza por el prefijo del mundo. Las medidas
 * van en px lógicos, las mismas en el modelo y en las respuestas: si no, no se podrían comparar.
 */
export type Visual =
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
};

/** Datos de las escenas de sus pruebas con vista propia: una unión de `{ kind: '…'; … }`. */
export type Scene = never;

/** Pistas propias (la del segundo fallo) que no están en `HintKind`. */
export type Hint = never;
