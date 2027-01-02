/** Altas del mundo 9 (pruebas): sus tipos y sus dibujos. Sin importar valores: `types.ts` lo carga. */

/** Tipos de prueba de la bandera del mundo 9. Cada uno necesita su entrada en `quizzes.ts`. */
export const QUIZ_KINDS = ['mix-colors', 'light-dark', 'art-mirror', 'near-far', 'top-view', 'shadow-artist', 'half-face', 'pattern-tiles', 'blueprint', 'who-sees', 'spot-difference', 'workshop-review'] as const;

/** De dónde viene la luz. */
export type Light = 'izq' | 'der' | 'alto';
/** Quién mira: Rufo desde la izquierda, la inventora desde la derecha y Lalo desde arriba. */
export type Viewer = 'fox' | 'inventora' | 'lalo';
/** Partes de un cuadro que pueden cambiar. */
export type Detail = 'sol' | 'nube' | 'pajaro' | 'cipres' | 'puerta' | 'bandera' | 'flor';
/** Sitios de una máquina del plano. */
export type Spot = 'rueda' | 'ala' | 'cola';
/** Una cosa en un camino: `depth` va de 0 (cerca) a 2 (lejos) y `x`, de 0 a 1. */
export interface OnRoad {
  art: string;
  depth: number;
  x: number;
}

/**
 * Dibujos nuevos: una unión de `{ type: '…'; … }`. Su `type` empieza por el prefijo del mundo. Los `art` son casillas de
 * las hojas de dibujos (`game/mechanics/mundo-9/sheets.ts`).
 */
export type Visual =
  /** Una casilla, girada `angle` grados, vuelta de lado (`flip`) o reflejada en el agua (`water`). */
  | { type: 'renacimiento-art'; art: string; angle?: number; flip?: boolean; water?: 'espejo' | 'igual' }
  /** Varias casillas en fila. `plan`: sobre un prado, vistas desde arriba. `ground`: posadas en el suelo. */
  | { type: 'renacimiento-row'; arts: string[]; on?: 'plan' | 'suelo' }
  /** Media cosa a la izquierda del espejo y el sitio de la otra mitad, o un barco y el sitio de su reflejo. */
  | { type: 'renacimiento-mirror'; art: string; axis: 'lado' | 'agua' }
  /** Cuerda de `n` telas: `dark` dice si empieza por la oscura. */
  | { type: 'renacimiento-line'; n: number; dark: boolean }
  /** Una cosa con la luz, con su sombra o con las dos. */
  | { type: 'renacimiento-shadow'; art: string; light: Light; show: 'luz' | 'sombra' }
  /** Una cosa que miran los `viewers`; `hidden`, la que tapa un muro; `drawing`, el dibujo que ha hecho uno de ellos. */
  | { type: 'renacimiento-look'; arts: string[]; viewers: Viewer[]; hidden?: string; drawing?: string }
  /** Cómo ve Rufo una cosa: desde arriba, desde abajo, de lejos o tapada. */
  | { type: 'renacimiento-view'; from: 'arriba' | 'abajo' | 'lejos' | 'tapada' }
  | { type: 'renacimiento-road'; items: OnRoad[] }
  /** El cuadro de la casa, sin las partes de `gone` y con las de `changed` distintas. */
  | { type: 'renacimiento-picture'; gone: Detail[]; changed: Detail[] }
  /** Sitios que se tocan dentro de la escena: los dibuja la vista. */
  | { type: 'renacimiento-item'; n: number }
  | { type: 'renacimiento-spot'; spot: Spot }
  | { type: 'renacimiento-detail'; detail: Detail };

/** Clave de cada dibujo: dos dibujos con la misma clave se ven igual. */
export const VISUAL_KEYS: { readonly [K in Visual['type']]: (v: Extract<Visual, { type: K }>) => string } = {
  'renacimiento-art': (v) => `${v.type}:${v.art}:${v.angle ?? 0}:${v.flip ?? false}:${v.water ?? ''}`,
  'renacimiento-row': (v) => `${v.type}:${v.arts.join('.')}:${v.on ?? ''}`,
  'renacimiento-mirror': (v) => `${v.type}:${v.art}:${v.axis}`,
  'renacimiento-line': (v) => `${v.type}:${v.n}:${v.dark}`,
  'renacimiento-shadow': (v) => `${v.type}:${v.art}:${v.light}:${v.show}`,
  'renacimiento-look': (v) => `${v.type}:${v.arts.join('.')}:${v.viewers.join('.')}:${v.hidden ?? ''}:${v.drawing ?? ''}`,
  'renacimiento-view': (v) => `${v.type}:${v.from}`,
  'renacimiento-road': (v) => `${v.type}:${v.items.map((i) => `${i.art}@${i.depth}@${i.x}`).join('.')}`,
  'renacimiento-picture': (v) => `${v.type}:${v.gone.join('.')}:${v.changed.join('.')}`,
  'renacimiento-item': (v) => `${v.type}:${v.n}`,
  'renacimiento-spot': (v) => `${v.type}:${v.spot}`,
  'renacimiento-detail': (v) => `${v.type}:${v.detail}`,
};

/** Datos de las escenas de sus pruebas con vista propia: una unión de `{ kind: '…'; … }`. */
export type Scene =
  /** Camino con carros y puestos. `order`: hay que tocarlos todos, de cerca a lejos o al revés. */
  | { kind: 'near-far'; items: OnRoad[]; order?: 'acercar' | 'alejar' }
  /** Plano al que le falta la pieza `missing`; `flip`, vuelto de lado. */
  | { kind: 'blueprint'; missing: Spot; flip: boolean }
  /** El cuadro y su copia, con lo que falta (`gone`) y lo que es distinto (`changed`). */
  | { kind: 'spot-difference'; gone: Detail[]; changed: Detail[] };

/** Pistas propias (la del segundo fallo) que no están en `HintKind`. */
export type Hint = never;
