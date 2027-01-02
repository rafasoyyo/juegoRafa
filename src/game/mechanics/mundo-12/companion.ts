/**
 * El robot que imita (`docs/MUNDO-12.md`, «La novedad»): camina por su propio piso, por encima de Rufo, y repite lo que
 * hace medio segundo después. Si Rufo salta en la marca del suelo, el robot pulsa su botón y baja un escalón de luz
 * hacia un piso alto con bloques. No choca, no se cae y no cierra el paso. En el JSON, `"companero": [{ "x": 40,
 * "width": 8, "boton": 45 }]`. TypeScript puro.
 */

import { feature } from '../../features/feature';
import { NORMAL_JUMP, type JumpProfile } from '../../levels/jump';
import { TILE } from '../../levels/types';

export interface Companion {
  /** Borde izquierdo del piso del robot y su ancho, en baldosas. */
  x: number;
  width: number;
  /** Centro del botón. */
  boton: number;
}

/** Retraso con el que repite, en ms. */
export const ECHO_MS = 500;
/** Piso del robot sobre el suelo, su alto y lo que salta, en px. */
export const FLOOR_UP = 262;
export const ROBOT_H = 104;
export const ROBOT_JUMP = 0.5;
/** Base del botón sobre el piso del robot. */
export const BUTTON_UP = ROBOT_H + 26;
/** Saltos sin acertar antes de que lo pulse Lalo. */
export const TRIES = 3;
/** Medio ancho del botón, en px: con 3 y 4 años, más. */
export const BUTTON_HALF = { small: 110, medium: 66, big: 54 } as const;

/** Escalón de luz: tras el piso del robot, su ancho y su altura al bajar, en baldosas. */
export const STEP_GAP = 0.3;
export const STEP_W = 2;
export const STEP_LOW = 1.45;
/** Hueco entre el escalón y el piso alto. */
export const HIGH_GAP = 0.2;

export const stepX = (c: Companion): number => c.x + c.width + STEP_GAP;
/** Dónde empieza el piso alto. */
export const highX = (c: Companion): number => stepX(c) + STEP_W + HIGH_GAP;

/** ¿Da en el botón el robot en `x` (px), levantado `up` px de su piso? */
export function pushes(c: Companion, x: number, up: number, half: number): boolean {
  return Math.abs(x - c.boton * TILE) <= half && ROBOT_H + up >= BUTTON_UP;
}

/** Sitio del robot, en px, cuando Rufo estaba en `foxX`: no se sale de su piso. */
export function robotX(c: Companion, foxX: number): number {
  return Math.min((c.x + c.width) * TILE - 46, Math.max(c.x * TILE + 46, foxX));
}

/** Salto desde el escalón de luz. `jumpAt` se pregunta en cada fotograma, así que se guarda. */
const lifted = new WeakMap<JumpProfile, JumpProfile>();
function fromStep(jump: JumpProfile): JumpProfile {
  let out = lifted.get(jump);
  if (!out) lifted.set(jump, (out = { ...jump, rise: jump.rise + STEP_LOW * TILE }));
  return out;
}
/** Hasta dónde se llega desde el escalón, tras el borde del piso alto. */
const HIGH_REACH = 5;

export const companions = feature<Companion[]>({
  parse: (json, read) => read.list(json, 'companero', ['x', 'width', 'boton']),
  zones: (data) => data.map((c, i) => ({ name: `companero[${i}]`, from: c.x, to: highX(c) })),
  jumpAt(data, x, jump) {
    for (const c of data) if (x >= stepX(c) && x <= highX(c) + HIGH_REACH) return fromStep(jump);
    return jump;
  },
  validate(data, level) {
    const errors: { where: string; problem: string }[] = [];
    data.forEach((c, i) => {
      const err = (problem: string): void => void errors.push({ where: `companero[${i}]`, problem });
      if (c.width < 6) err(`mide ${c.width} (mínimo 6)`);
      if (c.boton < c.x + 2 || c.boton > c.x + c.width - 1) err(`el botón de ${c.boton} queda fuera del piso del robot`);
      const to = stepX(c) + STEP_W;
      for (const s of level.steps) if (s.x < to + 0.5 && s.x + s.width > c.x) err(`hay un escalón en ${s.x}`);
      for (const z of level.spikes) if (z.x < to + 1 && z.x + z.width > c.x - 1) err(`hay un foso en ${z.x}`);
      for (const b of level.blocks) if (b.x - 0.5 < to && b.x + 0.5 > c.x) err(`hay un bloque en ${b.x}`);
      for (const p of level.platforms) if (p.x < to && p.x + p.width > c.x) err(`hay una plataforma en ${p.x}`);
      const high = level.platforms.find((p) => Math.abs(p.x - highX(c)) < 0.05);
      if (!high) err(`falta el piso alto en ${highX(c).toFixed(2)}`);
      else {
        if (high.height * TILE <= NORMAL_JUMP.rise) err('al piso alto se llega sin el robot');
        if ((high.height - STEP_LOW) * TILE > NORMAL_JUMP.rise) err('al piso alto no se llega ni con el escalón');
      }
    });
    return errors;
  },
});
