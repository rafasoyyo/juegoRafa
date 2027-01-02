/** Altas del mundo 7 (pruebas): sus tipos y sus dibujos. Sin importar valores: `types.ts` lo carga. */

/** Tipos de prueba de la bandera del mundo 7. Cada uno necesita su entrada en `quizzes.ts`. */
export const QUIZ_KINDS = ['one-more', 'scale-equal', 'pay-exact', 'camels-left', 'join-baskets', 'hidden-dates', 'missing-tile', 'chess-path', 'double-lamp', 'market-story', 'make-number', 'garden-review'] as const;

/** Cosas del zoco y de la huerta que se cuentan, se compran o se leen. */
export type Thing = 'naranja' | 'datil' | 'cesta' | 'saco' | 'jarra' | 'farol' | 'camello' | 'noria' | 'surtidor' | 'palmera' | 'cipres' | 'estrella8' | 'horno' | 'caballo';

/** Dibujo de un azulejo, por su número en la paleta. */
export type TileLook = 0 | 1 | 2 | 3;
/** Casilla del tablero: clara (0) o azul (1). */
export type Square = 0 | 1;

/** Dibujos nuevos: una unión de `{ type: '…'; … }`. Su `type` empieza por el prefijo del mundo. */
export type Visual =
  /** `n` dátiles en un plato y los que llegan (`by` > 0) o se van. De diez en diez, con sacos. */
  | { type: 'arabes-change'; n: number; by: number }
  | { type: 'arabes-weight'; n: number; digits: boolean }
  /** Balanza: en un plato `have` (0, vacío) y el hueco de la que falta; en el otro, `full`. */
  | { type: 'arabes-balance'; have: number; full: number; digits: boolean }
  | { type: 'arabes-coins'; coins: number[] }
  /** Una cosa con su precio en puntos. */
  | { type: 'arabes-price'; thing: Thing; price: number }
  /** `n` camellos, de los que se van `leave`. */
  | { type: 'arabes-camels'; n: number; leave: number }
  /** Dos cestas de naranjas que se juntan. */
  | { type: 'arabes-baskets'; a: number; b: number }
  /** Había `total` dátiles y se ven `seen`: los demás están bajo la tela. */
  | { type: 'arabes-cover'; total: number; seen: number; digits: boolean }
  | { type: 'arabes-tile'; look: TileLook }
  /** Cenefa con un hueco al final o, con `tap`, los azulejos de una pared que se tocan. */
  | { type: 'arabes-tiles'; tiles: TileLook[]; tap?: boolean }
  /** Estrella de ocho piezas a la que le falta la de `at` (0, arriba; en el sentido del reloj). */
  | { type: 'arabes-star-gap'; at: number }
  /** Pieza de la estrella, colocada como la de `at`; `color` alterna, como en la estrella. */
  | { type: 'arabes-piece'; at: number; color: Square }
  /** Fila del tablero con una casilla por poner (`null`). */
  | { type: 'arabes-strip'; cells: (Square | null)[] }
  | { type: 'arabes-square'; color: Square }
  /** Fila de ocho casillas con el caballo en `start` y lo que avanza o retrocede. */
  | { type: 'arabes-path'; start: number; moves: number[]; digits: boolean }
  | { type: 'arabes-cell'; at: number }
  /** Faroles con sus luces; `null`, apagado y con «?». Con `split`, el primero se reparte entre los demás. */
  | { type: 'arabes-lamps'; lamps: (number | null)[]; digits: boolean; split?: boolean }
  /** Camellos que vienen al puesto o que se van. */
  | { type: 'arabes-market'; dir: 'come' | 'go' }
  | { type: 'arabes-tent'; dir: 'come' | 'go' }
  /** Dos grupos de puntos con una flecha entre ellos: se juntan. */
  | { type: 'arabes-join'; a: number; b: number }
  /** `a` naranjas a las que llegan (`come`) o se les van (`go`) `b`. */
  | { type: 'arabes-oranges'; a: number; b: number; dir: 'come' | 'go' }
  /** Operación escrita. */
  | { type: 'arabes-signs'; op: 'add' | 'sub'; a: number; b: number }
  | { type: 'arabes-make'; n: number; digits: boolean }
  /** Un azulejo partido en grupos: cada uno con sus puntos o su cifra. */
  | { type: 'arabes-groups'; parts: number[]; digits: boolean }
  | { type: 'arabes-thing'; thing: Thing };

/** Clave de cada dibujo: dos dibujos con la misma clave se ven igual. */
export const VISUAL_KEYS: { readonly [K in Visual['type']]: (v: Extract<Visual, { type: K }>) => string } = {
  'arabes-change': (v) => `${v.type}:${v.n}:${v.by}`,
  'arabes-weight': (v) => `${v.type}:${v.n}:${v.digits}`,
  'arabes-balance': (v) => `${v.type}:${v.have}:${v.full}:${v.digits}`,
  'arabes-coins': (v) => `${v.type}:${[...v.coins].sort((a, b) => b - a).join('.')}`,
  'arabes-price': (v) => `${v.type}:${v.thing}:${v.price}`,
  'arabes-camels': (v) => `${v.type}:${v.n}:${v.leave}`,
  'arabes-baskets': (v) => `${v.type}:${v.a}:${v.b}`,
  'arabes-cover': (v) => `${v.type}:${v.total}:${v.seen}:${v.digits}`,
  'arabes-tile': (v) => `${v.type}:${v.look}`,
  'arabes-tiles': (v) => `${v.type}:${v.tiles.join('')}:${v.tap ?? false}`,
  'arabes-star-gap': (v) => `${v.type}:${v.at}`,
  'arabes-piece': (v) => `${v.type}:${v.at}:${v.color}`,
  'arabes-strip': (v) => `${v.type}:${v.cells.map((c) => c ?? '-').join('')}`,
  'arabes-square': (v) => `${v.type}:${v.color}`,
  'arabes-path': (v) => `${v.type}:${v.start}:${v.moves.join('.')}`,
  'arabes-cell': (v) => `${v.type}:${v.at}`,
  'arabes-lamps': (v) => `${v.type}:${v.lamps.map((n) => n ?? '-').join('.')}:${v.digits}:${v.split ?? false}`,
  'arabes-market': (v) => `${v.type}:${v.dir}`,
  'arabes-tent': (v) => `${v.type}:${v.dir}`,
  'arabes-join': (v) => `${v.type}:${v.a}:${v.b}`,
  'arabes-oranges': (v) => `${v.type}:${v.a}:${v.b}:${v.dir}`,
  'arabes-signs': (v) => `${v.type}:${v.op}:${v.a}:${v.b}`,
  'arabes-make': (v) => `${v.type}:${v.n}:${v.digits}`,
  'arabes-groups': (v) => `${v.type}:${[...v.parts].sort((a, b) => b - a).join('.')}`,
  'arabes-thing': (v) => `${v.type}:${v.thing}`,
};

/** Datos de las escenas de sus pruebas con vista propia: una unión de `{ kind: '…'; … }`. */
export type Scene = never;

/** Pistas propias (la del segundo fallo) que no están en `HintKind`. */
export type Hint = never;
