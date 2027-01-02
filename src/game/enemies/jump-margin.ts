/**
 * Margen para saltar a un enemigo (spec `level-enemies`): durante cuántos ms puede despegar Rufo, corriendo
 * hacia él, y pasar por encima sin tocarlo. Avanza fotograma a fotograma, como el motor. TypeScript puro.
 */

import { FOX_BODY } from '../fox-body';
import { GRAVITY, JUMP_SPEED, VARIABLE_JUMP_CUT, VARIABLE_JUMP_MIN } from '../level-course';
import { RUN_SPEED } from '../levels/types';

/** Mínimo con el salto entero, venga como venga el enemigo. */
export const JUMP_MARGIN_MS = 200;
/** Mínimo con un toque corto y el enemigo parado. */
export const TAP_MARGIN_MS = 80;
/** Lo que dura un toque corto. */
export const TAP_MS = 100;

const FRAME_S = 1 / 60;
/** Distancia entre un despegue y el siguiente que se prueba, en px. */
const STEP = 1;

/** Despegando a `gap` px de la caja, ¿pasa al otro lado antes de aterrizar y sin tocarla? */
function clears(box: { w: number; h: number }, closing: number, gap: number, holdMs: number): boolean {
  let up = 0;
  let vy = JUMP_SPEED;
  let ahead = gap;
  for (let t = FRAME_S; ; t += FRAME_S) {
    vy -= GRAVITY * FRAME_S;
    up += vy * FRAME_S;
    ahead -= closing * FRAME_S;
    if (ahead <= -(box.w + FOX_BODY.width)) return true;
    if (up <= 0 || (ahead < 0 && up < box.h)) return false;
    if (t * 1000 >= holdMs && vy > VARIABLE_JUMP_MIN) vy *= VARIABLE_JUMP_CUT;
  }
}

/**
 * Margen en ms ante la caja `box`. `away` es la velocidad del enemigo en px/s: positiva si se aleja de
 * Rufo, negativa si viene de frente. `holdMs` es lo que se mantiene pulsado el botón.
 */
export function jumpMarginMs(box: { w: number; h: number }, away = 0, holdMs = Infinity): number {
  const closing = RUN_SPEED - away;
  let px = 0;
  for (let gap = 0; gap < closing; gap += STEP) if (clears(box, closing, gap, holdMs)) px += STEP;
  return (px / closing) * 1000;
}
