/** Salto del zorro como dato: las novedades de nivel (`features/`) lo cambian por tramos. TypeScript puro. */

import { GRAVITY, JUMP_SPEED, MAX_VELOCITY } from '../level-course';
import { RUN_SPEED } from './types';

export interface JumpProfile {
  /** Impulso vertical del salto (px/s) y gravedad (px/s²). */
  speed: number;
  gravity: number;
  /** Velocidad de carrera, también en el aire (px/s). */
  run: number;
  /** Velocidad máxima de caída (px/s). */
  maxFall: number;
  /** Subida máxima entre superficies que se da por alcanzable (px): algo menos de lo que levanta los pies. */
  rise: number;
}

/** El salto de siempre: levanta los pies ~193 px y se da por alcanzable 126 (2 peldaños o 1,5 baldosas). */
export const NORMAL_JUMP: Readonly<JumpProfile> = { speed: JUMP_SPEED, gravity: GRAVITY, run: RUN_SPEED, maxFall: MAX_VELOCITY.y, rise: 126 };

/** Lo que recorre el zorro en horizontal con un salto a la misma altura, corriendo, en px. */
export function reachOf(jump: JumpProfile): number {
  return jump.run * airSeconds(jump);
}

/** Segundos en el aire hasta caer `drop` px por debajo del despegue (con `drop` negativo, por encima). */
export function airSeconds(jump: JumpProfile, drop = 0): number {
  const rise = jump.speed / jump.gravity;
  const top = Math.max(0, (jump.speed * rise) / 2 + drop);
  // Bajada: acelera hasta `maxFall` y, si llega, sigue a esa velocidad.
  const accel = jump.maxFall / jump.gravity;
  const accelDrop = (jump.maxFall * accel) / 2;
  const fall = accelDrop >= top ? Math.sqrt((2 * top) / jump.gravity) : accel + (top - accelDrop) / jump.maxFall;
  return rise + fall;
}
