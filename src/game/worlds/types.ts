/**
 * Definición de un mundo: todo lo que el motor necesita saber de él. Cada mundo vive en su carpeta
 * (`src/game/worlds/<id>/` y `content/levels/<id>/`) y se da de alta en `registry.ts`; el motor
 * (escenas, física, enemigos, pruebas, castillo y selector) es común y no conoce ningún mundo concreto.
 * TypeScript puro (sin Phaser).
 */

import type { TrackId } from '../audio/score';
import type { QuizKind, QuizSkills } from '../../learning/quiz';
import type { CastleDef } from '../castle/castle';
import type { FriendId } from '../friends/friends';
import type { EnemyRules } from '../enemies/enemy-layout';
import type { DurationLimits } from '../levels/duration';
import type { LevelData } from '../levels/types';
import type { GoalPlace } from '../map/goal-kinds';
import type { SkyStop } from '../map/map-sky';
import type { WorldPower } from '../power/world-power';
import type { WorldId, WorldShape } from '../state';
import type { FinaleKind } from '../story/finale-kinds';

export type { WorldId };

/** Reglas de diseño de los recorridos del mundo, que se comprueban en las pruebas de su contenido. */
export interface CourseRules {
  /** Bloques «?» que puede tener el nivel `level`. */
  blockLimits(level: number): { min: number; max: number };
  /** Zonas de pinchos de cada nivel (`spikesPerLevel[0]` es el nivel 1). */
  spikesPerLevel: readonly number[];
  /** Hasta este nivel las zonas de pinchos miden solo 1 baldosa. */
  narrowSpikesUntil: number;
  /** Duración que debe tener el nivel `level`. */
  durationLimits(level: number): DurationLimits;
}

/** Adorno del fondo del mapa: posición en el artboard, textura y tamaño (0 = el de la textura). */
export interface MapDecor {
  at: readonly [number, number];
  key: string;
  size: number;
  /** Al tocarlo se abre el nivel 1 con el prólogo del mundo (la madriguera del mundo 1). */
  prologue?: boolean;
}

/** Aspecto del mapa del mundo, en el artboard de diseño de `MapScene` (pantallas de 1180×820). */
export interface WorldMap {
  /** Textura del cielo (la crea `BootScene`); si hay `skyline`, solo se usa de reserva. */
  sky: string;
  /**
   * Paisaje que cambia a lo ancho del camino: paradas en x del artboard (de 0 a 1180 × `screens`), cada
   * una con el cielo y la tierra de un ambiente (`map/map-sky.ts`). Sin él, el cielo `sky` fijo.
   */
  skyline?: readonly SkyStop[];
  /**
   * Meta: un dibujo con una pieza por nivel, que aparece al hacerlo (`map/goals.ts`). Sin ella, el mapa solo
   * tiene su camino.
   */
  goal?: GoalPlace;
  /** Pantallas de ancho que mide el camino. */
  screens: number;
  /** Posición de cada nivel (`nodes[0]` es el nivel 1) y, tras el último, la del castillo si lo hay. */
  nodes: readonly (readonly [number, number])[];
  /**
   * Río que acompaña al camino por debajo, desde `from` hasta `to` pasando junto a cada parada, `offset`
   * px más abajo que ella. Sin él, el camino va solo.
   */
  river?: { from: readonly [number, number]; to: readonly [number, number]; offset: number };
  decor: readonly MapDecor[];
  /** Nubes del fondo: `x` en pantallas, `y` en px lógicos y escala. */
  clouds: readonly { x: number; y: number; scale: number }[];
}

/** Botón del mundo en el selector del mapa. */
export interface SelectorButton {
  color: number;
  shadow: number;
  label?: string;
  icon?: string;
  iconSize?: number;
}

/**
 * Cuándo se abre un mundo desde el selector. Sin puerta, siempre. Con `devOnly`, solo con
 * `npm run dev` y en las previews (`drafts.ts`), donde se abre sin candado: en el juego publicado se ve como un mundo que aún no existe (es el interruptor del mundo en
 * construcción, en su propia definición). Si no, con la edad `openAge` o más, o al llegar (hecho o
 * pendiente) al nivel `after.level` del mundo `after.world`.
 */
export interface WorldGate {
  devOnly?: boolean;
  openAge?: number;
  after?: { world: WorldId; level: number };
}

/** Lo que llevan puesto Rufo y Lalo en un mundo: texturas del casco y de las gafas. */
export interface WorldSuit {
  helmet: string;
  goggles: string;
}

export interface WorldDef extends WorldShape {
  /** Recorridos en orden (`levels[0]` es el nivel 1). */
  levels: readonly LevelData[];
  /** Tipo de prueba de la bandera de cada nivel (siempre el mismo). */
  quizFor(level: number): QuizKind;
  /** Cuentas y lectura que admite la tercera pregunta de sus pruebas. Sin él, ninguna. */
  quizSkills?: QuizSkills;
  enemies: EnemyRules;
  /**
   * Dificultad que sube (`difficulty.ts`), obligatoria desde el mundo 4 al publicarlo: sus retos reciben un grado
   * según el nivel, con 3-4 años hay un tope de enemigos y las pruebas vigilan que nada baje.
   */
  risingDifficulty?: true;
  /** Melodía de sus niveles y de su castillo. Sin ella, la de siempre (`level`). */
  music?: TrackId;
  course: CourseRules;
  /** Arcoíris del horizonte que crece de nivel en nivel (`horizon-rainbow.ts`). */
  horizonRainbow: boolean;
  /**
   * Prólogo al empezar el nivel 1 la primera vez (`story/prologue.ts`): Rufo sale de la madriguera y
   * Lalo le señala el arcoíris. Sin él, el nivel 1 empieza sin más.
   */
  prologue?: boolean;
  /**
   * Final al volver al mapa con todos los niveles jugados, una vez por perfil (`story/finales.ts`). Abre con
   * una animación los mundos cuya puerta depende de terminar este (`gate.after`).
   */
  finale?: FinaleKind;
  map: WorldMap;
  selector: SelectorButton;
  gate?: WorldGate;
  /** Amigo escondido en cada nivel, en orden (`friends/`). Obligatorio al publicarlo, sin repetir los de otro mundo. */
  friends?: readonly FriendId[];
  /** Colores de las matas donde se esconden; sin ellos, los del suelo. */
  bush?: { leaf: number; dark: number };
  /** Poder que sale de un bloque «?» de cada nivel (`power/world-power.ts`). Obligatorio al publicarlo y distinto del de otro mundo. */
  power?: WorldPower;
  /** Lo que llevan puesto en este mundo, sin tocar el vestidor: el casco de Rufo y las gafas de Lalo (`ui/characters.ts`). */
  suit?: WorldSuit;
  /** Castillo tras el último nivel: sus retos y su paisaje. Sin él, el mapa acaba en el último nivel. */
  castle?: CastleDef;
}
