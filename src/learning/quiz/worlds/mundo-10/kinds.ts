/** Altas del mundo 10 (pruebas): sus tipos y sus dibujos. Sin importar valores: `types.ts` lo carga. */

import type { Piece, Toy } from '../../../challenges/factory-belt';
import type { Spin } from '../../../challenges/gears';
import type { Side, Wire } from '../../../challenges/light-bridge';
import type { Moment } from '../../../challenges/steam-train';
import type { Visual as AnyVisual } from '../../types';

/** Tipos de prueba de la bandera del mundo 10. Cada uno necesita su entrada en `quizzes.ts`. */
export const QUIZ_KINDS = ['what-moves', 'gear-size', 'day-night', 'oclock', 'before-after', 'circuit', 'spin-way', 'assembly', 'cause-effect', 'train-times', 'levers', 'clock-review'] as const;

/** Cosas de sus historias. */
export type Obj =
  | 'pelota' | 'domino' | 'campana' | 'carro' | 'casa' | 'arbolito' | 'mano' | 'oveja' | 'ovillo' | 'bufanda' | 'lluvia' | 'paraguas' | 'hervidor' | 'silba' | 'fuego' | 'interruptor' | 'rueda' | 'vaso' | 'volcado' | 'hoja'
  | 'saco' | 'piedra' | 'luna' | 'sol' | 'pila' | 'pan' | 'trigo' | 'harina' | 'huevo' | 'pollito' | 'gallina' | 'vela-1' | 'vela-2' | 'vela-3' | 'vela-4'
  /** Estos se dibujan con las piezas de los retos. */
  | 'encendida' | 'apagada' | 'noria' | 'engranaje' | 'tren' | 'viajero' | 'cable-roto';
export type TrainColor = 'verde' | 'roja' | 'azul';

/** Dibujos nuevos: una unión de `{ type: '…'; … }`. Su `type` empieza por el prefijo del mundo. */
export type Visual =
  | { type: 'inventos-obj'; obj: Obj }
  | { type: 'inventos-sky'; moment: Moment }
  /** Reloj de agujas; con `numbers`, las doce cifras. */
  | { type: 'inventos-clock'; h: number; m: number; numbers?: boolean }
  /** La campana que da `n` golpes, con su cifra; `half`, y media. */
  | { type: 'inventos-strikes'; n: number; half: boolean }
  /** Dibujos en fila, del primero al último; `null`, un hueco. Con `tap`, se toca uno de ellos. */
  | { type: 'inventos-row'; items: (AnyVisual | null)[]; tap?: boolean }
  /** La mano que empuja, y el hueco de lo que se mueve. */
  | { type: 'inventos-push' }
  /** Una bola y sus piezas en fila: `done` ya se han movido, y tras la pieza `gap` hay demasiado sitio. */
  | { type: 'inventos-chain'; items: Obj[]; done: number; gap?: number; ask: 'next' | 'last' }
  /** Ruedas en fila por sus dientes; `null`, la que falta. `first`: hacia dónde gira la primera. `apart`: la última no toca. */
  | { type: 'inventos-gears'; teeth: (number | null)[]; hole?: number; first?: Spin; apart?: boolean; speed?: 'rapida' | 'lenta' }
  | { type: 'inventos-gear'; teeth: number }
  | { type: 'inventos-spin'; spin: Spin }
  /** ¿Gira? Una rueda con su flecha o una rueda quieta. */
  | { type: 'inventos-turns'; yes: boolean }
  /** Pila, cable y bombilla: `flaw`, el cable está roto. Encendido solo se ve al resolver. */
  | { type: 'inventos-circuit'; bend: -1 | 0 | 1; flaw: boolean }
  /** El circuito al que le falta un trozo entre dos lados. */
  | { type: 'inventos-board'; need: [Side, Side] }
  | { type: 'inventos-wire'; wire: Wire }
  /** Tres cables que se cruzan: el `i` acaba en la bombilla `to[i]`. Solo uno está entero. */
  | { type: 'inventos-tangle'; to: number[]; whole: number }
  /** Juguete con sus `pieces`; `missing`, la que falta. */
  | { type: 'inventos-toy'; toy: Toy; pieces: Piece[]; missing?: Piece }
  | { type: 'inventos-piece'; piece: Piece }
  /** Trenes en una vía, del último al primero según el sentido `dir`; al final, la estación. */
  | { type: 'inventos-track'; trains: TrainColor[]; dir: -1 | 1 }
  /** Un tren y la hora a la que sale. */
  | { type: 'inventos-departure'; train: TrainColor; h: number }
  /** Ahora es `now` y el tren sale a las `h`. */
  | { type: 'inventos-wait'; now: number; h: number }
  /** Palanca con un saco a cada lado, por su tamaño. */
  | { type: 'inventos-seesaw'; left: number; right: number }
  /** Palanca con una roca en un extremo: se elige dónde empujar. */
  | { type: 'inventos-lift'; rock: 'left' | 'right' }
  /** Palanca con pesas a un lado y el hueco del contrapeso. */
  | { type: 'inventos-balance'; weights: number[]; side: 'left' | 'right' }
  | { type: 'inventos-weight'; n: number }
  /** Sitio de un dibujo que se toca: la vista lo coloca. */
  | { type: 'inventos-spot'; at: number };

/** Clave de cada dibujo: dos dibujos con la misma clave se ven igual. */
const json = (v: object): string => JSON.stringify(v);
export const VISUAL_KEYS: { readonly [K in Visual['type']]: (v: Extract<Visual, { type: K }>) => string } = {
  'inventos-obj': (v) => `${v.type}:${v.obj}`,
  'inventos-sky': (v) => `${v.type}:${v.moment}`,
  'inventos-clock': (v) => `${v.type}:${v.h}:${v.m}`,
  'inventos-strikes': (v) => `${v.type}:${v.n}:${v.half}`,
  'inventos-row': json,
  'inventos-push': (v) => v.type,
  'inventos-chain': json,
  'inventos-gears': json,
  'inventos-gear': (v) => `${v.type}:${v.teeth}`,
  'inventos-spin': (v) => `${v.type}:${v.spin}`,
  'inventos-turns': (v) => `${v.type}:${v.yes}`,
  'inventos-circuit': (v) => `${v.type}:${v.bend}:${v.flaw}`,
  'inventos-board': (v) => `${v.type}:${v.need.join('')}`,
  'inventos-wire': (v) => `${v.type}:${[v.wire.a, v.wire.b].sort().join('')}:${v.wire.flaw ?? ''}`,
  'inventos-tangle': (v) => `${v.type}:${v.to.join('')}:${v.whole}`,
  'inventos-toy': json,
  'inventos-piece': (v) => `${v.type}:${v.piece}`,
  'inventos-track': (v) => `${v.type}:${v.trains.join('.')}:${v.dir}`,
  'inventos-departure': (v) => `${v.type}:${v.train}:${v.h}`,
  'inventos-wait': (v) => `${v.type}:${v.now}:${v.h}`,
  'inventos-seesaw': (v) => `${v.type}:${v.left}:${v.right}`,
  'inventos-lift': (v) => `${v.type}:${v.rock}`,
  'inventos-balance': (v) => `${v.type}:${v.weights.join('.')}:${v.side}`,
  'inventos-weight': (v) => `${v.type}:${v.n}`,
  'inventos-spot': (v) => `${v.type}:${v.at}`,
};

/** Datos de las escenas de sus pruebas con vista propia: una unión de `{ kind: '…'; … }`. */
export type Scene = never;

/** Pistas propias (la del segundo fallo) que no están en `HintKind`. */
export type Hint = never;
