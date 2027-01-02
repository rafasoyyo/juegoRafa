/** Altas del mundo 11 (pruebas): sus tipos y sus dibujos. Sin importar valores: `types.ts` lo carga. */

import type { Board } from '../../../challenges/arrow-robot';
import type { Light } from '../../../challenges/ship-lights';
import type { Alien, Clue } from '../../../challenges/shuttle';
import type { Dir, GridCell, Visual as AnyVisual } from '../../types';

/** Tipos de prueba de la bandera del mundo 11. Cada uno necesita su entrada en `quizzes.ts`. */
export const QUIZ_KINDS = ['rocket-way', 'light-sequence', 'robot-program', 'astronaut-sides', 'planet-row', 'who-is-alien', 'copy-constellation', 'launch-strip', 'sort-one-box', 'ship-from-above', 'comet-maze', 'space-review'] as const;

/** Señales que no se confunden: planeta con anillo, estrella, media luna y cohete. */
export type Mark = 'planeta' | 'estrella' | 'luna' | 'cohete';
/** Cosas de la estación. La sombra, de las siete primeras; desde arriba, de las cinco de `TOPS`. */
export type Obj = 'cohete' | 'satelite' | 'modulo' | 'telescopio' | 'radar' | 'patrulla' | 'nave' | 'caja' | 'deposito' | 'lanzadera';
export type PieceShape = 'redonda' | 'cuadrada' | 'triangular';
export type PieceColor = 'roja' | 'azul' | 'verde';
export type PlanetColor = 'rojo' | 'azul' | 'violeta' | 'dorado';
/** Un punto de una constelación, en casillas. */
export type Spot = readonly [col: number, row: number];

type WordVisual = Extract<AnyVisual, { type: 'word' }>;

/** Dibujos nuevos: una unión de `{ type: '…'; … }`. Su `type` empieza por el prefijo del mundo. */
export type Visual =
  /** El cohete en el centro y el planeta hacia `to`. */
  | { type: 'universo-route'; to: Dir; color: PlanetColor }
  /** El cohete apunta a `from` y gira `turns` cuartos de vuelta hacia la derecha (negativo, a la izquierda). */
  | { type: 'universo-turn'; from: Dir; turns: -1 | 1 | 2 }
  | { type: 'universo-arrow'; dir: Dir }
  /** Panel con una secuencia; con `back`, se busca del revés. */
  | { type: 'universo-panel'; lights: Light[]; back?: true }
  | { type: 'universo-lights'; lights: Light[] }
  /** Cuadrícula del robot con señales en sus casillas y, si lo lleva, el programa que va a hacer. */
  | { type: 'universo-board'; board: Pick<Board, 'rows' | 'cols' | 'start' | 'craters'> & { goal?: GridCell }; marks: { at: GridCell; mark: Mark }[]; program?: Dir[]; words?: WordVisual[] }
  | { type: 'universo-program'; dirs: Dir[] }
  | { type: 'universo-mark'; mark: Mark }
  /** La nave con una señal encima o debajo. */
  | { type: 'universo-ship'; mark: Mark; above: boolean }
  /** Astronauta con una mano encendida, la de la izquierda o la derecha de la pantalla. De espaldas o de frente. */
  | { type: 'universo-astronaut'; front: boolean; side: 'left' | 'right' }
  /** Astronauta de espaldas entre dos señales; la flecha dice de qué lado se pregunta. */
  | { type: 'universo-between'; left: Mark; right: Mark; ask: 'left' | 'right' }
  /** Tres círculos con el más grande, o el más pequeño, encendido: qué planeta se busca. */
  | { type: 'universo-wanted'; size: 'grande' | 'pequeno' }
  /** Planeta de tamaño `size` (1 a 4). */
  | { type: 'universo-planet'; size: number; color: PlanetColor; rings: number }
  /** Dibujos en fila, del primero al último; `null`, un hueco. Con `tap`, se toca uno de ellos; con `grows`, los huecos crecen. */
  | { type: 'universo-row'; items: (AnyVisual | null)[]; tap?: true; grows?: true }
  | { type: 'universo-alien'; alien: Alien }
  /** Pistas dibujadas y, al empezar a leer, escritas. */
  | { type: 'universo-clues'; clues: Clue[]; words?: WordVisual[] }
  | { type: 'universo-clue'; clue: Clue }
  /** Una constelación: sus estrellas van unidas en su orden. */
  | { type: 'universo-figure'; stars: Spot[] }
  /** La de la izquierda, copiada a la derecha sin la estrella `missing`; `holes`, los huecos que se pueden tocar. */
  | { type: 'universo-copy'; stars: Spot[]; missing: number; holes: Spot[] }
  /** Cuadrícula con una señal por columna y una luz por fila: se pide la casilla `at`. */
  | { type: 'universo-cross'; cols: Mark[]; rows: Light[]; at: Spot; holes: Spot[] }
  /** Viñeta `n` del despegue (1 a 4). */
  | { type: 'universo-vignette'; n: number }
  /** Torre de la cuenta atrás con `left` luces encendidas de cuatro. */
  | { type: 'universo-countdown'; left: number }
  | { type: 'universo-piece'; shape: PieceShape; color: PieceColor }
  /** Caja con su marca: un color o una forma. */
  | { type: 'universo-box'; color: PieceColor }
  | { type: 'universo-box'; shape: PieceShape }
  /** Dos cajas que se cruzan, una por color y otra por forma, y la pieza que hay que guardar. */
  | { type: 'universo-venn'; color: PieceColor; shape: PieceShape; piece: { shape: PieceShape; color: PieceColor } }
  | { type: 'universo-obj'; obj: Obj; from?: 'arriba' }
  | { type: 'universo-shadow'; obj: Obj }
  | { type: 'universo-top'; obj: Obj }
  /** Módulos de la estación: `cubes[fila][columna]` es su altura. Se enseña lo que se ve desde arriba y desde delante. */
  | { type: 'universo-plan'; cubes: number[][] }
  | { type: 'universo-cubes'; cubes: number[][] }
  /** Caminos que se cruzan: el `i` acaba en la salida `to[i]`; el cometa está en la salida `comet`. */
  | { type: 'universo-maze'; to: number[]; comet: number }
  /** Todos llegan al cometa, con una señal en cada tramo: vale el que solo pasa por `rule`. */
  | { type: 'universo-rule'; lanes: Mark[][]; rule: Mark }
  /** Cosas que se cuentan: una luz de la torre, una luna o una pieza. */
  | { type: 'universo-thing'; thing: 'luz' | 'luna' | 'pieza' }
  /** Sitio de un dibujo que se toca: la vista lo coloca. */
  | { type: 'universo-spot'; at: number };

/** Clave de cada dibujo: dos dibujos con la misma clave se ven igual. */
const json = (v: object): string => JSON.stringify(v);
export const VISUAL_KEYS: { readonly [K in Visual['type']]: (v: Extract<Visual, { type: K }>) => string } = {
  'universo-route': (v) => `${v.type}:${v.to}:${v.color}`,
  'universo-turn': (v) => `${v.type}:${v.from}:${v.turns}`,
  'universo-arrow': (v) => `${v.type}:${v.dir}`,
  'universo-panel': (v) => `${v.type}:${v.lights.join('.')}:${v.back ?? ''}`,
  'universo-lights': (v) => `${v.type}:${v.lights.join('.')}`,
  'universo-board': json,
  'universo-program': (v) => `${v.type}:${v.dirs.join('.')}`,
  'universo-mark': (v) => `${v.type}:${v.mark}`,
  'universo-ship': (v) => `${v.type}:${v.mark}:${v.above}`,
  'universo-astronaut': (v) => `${v.type}:${v.front}:${v.side}`,
  'universo-between': (v) => `${v.type}:${v.left}:${v.right}:${v.ask}`,
  'universo-wanted': (v) => `${v.type}:${v.size}`,
  'universo-planet': (v) => `${v.type}:${v.size}:${v.color}:${v.rings}`,
  'universo-row': json,
  'universo-alien': (v) => `${v.type}:${v.alien.color}:${v.alien.eyes}:${v.alien.antennae}:${v.alien.skin}`,
  'universo-clues': json,
  'universo-clue': json,
  'universo-figure': (v) => `${v.type}:${v.stars.join(';')}`,
  'universo-copy': json,
  'universo-cross': json,
  'universo-vignette': (v) => `${v.type}:${v.n}`,
  'universo-countdown': (v) => `${v.type}:${v.left}`,
  'universo-piece': (v) => `${v.type}:${v.shape}:${v.color}`,
  'universo-box': json,
  'universo-venn': json,
  'universo-obj': (v) => `${v.type}:${v.obj}:${v.from ?? ''}`,
  'universo-shadow': (v) => `${v.type}:${v.obj}`,
  'universo-top': (v) => `${v.type}:${v.obj}`,
  'universo-plan': (v) => `${v.type}:${v.cubes.join(';')}`,
  'universo-cubes': (v) => `${v.type}:${v.cubes.join(';')}`,
  'universo-maze': (v) => `${v.type}:${v.to.join('')}:${v.comet}`,
  'universo-rule': (v) => `${v.type}:${v.lanes.join(';')}:${v.rule}`,
  'universo-thing': (v) => `${v.type}:${v.thing}`,
  'universo-spot': (v) => `${v.type}:${v.at}`,
};

/** Datos de las escenas de sus pruebas con vista propia: una unión de `{ kind: '…'; … }`. */
export type Scene = never;

/** Pistas propias (la del segundo fallo) que no están en `HintKind`. */
export type Hint = never;
