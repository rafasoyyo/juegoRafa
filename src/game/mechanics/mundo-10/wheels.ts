/**
 * Novedad «Ruedas» (`docs/MUNDO-10.md`): una rueda de engranaje con plataformas colgadas que siempre van planas. Pasan
 * junto al suelo, recogen a Rufo y lo suben a donde no llega saltando. En el JSON, `"ruedas": [{ "x": 40, "radius":
 * 1.4, "dir": 1 }]`, en baldosas. El sitio de cada plataforma solo depende del tiempo. TypeScript puro.
 */

import { feature } from '../../features/feature';
import type { JumpProfile } from '../../levels/jump';
import { TILE } from '../../levels/types';

export interface Wheel {
  x: number;
  radius: number;
  /** 1, como las agujas del reloj; −1, al revés. */
  dir: number;
}

export const WHEEL_MIN = 1.2;
export const WHEEL_MAX = 1.6;
export const SEATS = 5;
export const WHEEL_PERIOD = 12000;
/** Ancho de una plataforma, en px, y altura sobre el suelo de su punto más bajo. */
export const SEAT_W = 1.3 * TILE;
export const SEAT_LOW = 28;
/** Lo que sube de un paso quien está al pie, en px. */
export const STEP_UP = 42;
/** Lo que ocupa a cada lado, además del radio, en baldosas. */
const SIDE = 0.8;
/** Hasta dónde llega, desde su centro, quien salta desde arriba, en baldosas. */
const REACH = 5;

export interface SeatState {
  x: number;
  /** Altura de su cara de arriba sobre el suelo, en px. */
  up: number;
}

/** Plataforma `seat` de la rueda en `timeMs`, en px; escribe en `out`. */
export function seatAt(w: Wheel, seat: number, timeMs: number, out: SeatState): SeatState {
  const a = (w.dir * (timeMs / WHEEL_PERIOD) + seat / SEATS) * Math.PI * 2;
  const r = w.radius * TILE;
  out.x = w.x * TILE + Math.sin(a) * r;
  out.up = SEAT_LOW + r + Math.cos(a) * r;
  return out;
}

/**
 * ¿La plataforma recoge a quien tiene los pies a `feet` px, y los tenía a `before`? Sí al caer sobre ella; y, si está
 * en el suelo, cuando pasa a la altura de un paso. Quien sube saltando la atraviesa.
 */
export function boards(feet: number, before: number, top: number, topBefore: number, vy: number, grounded: boolean): boolean {
  if (vy < -50) return false;
  if (grounded) return top >= feet - 2 && top - feet <= STEP_UP;
  return before >= topBefore - 3 && feet <= top + 3;
}

const raised = new WeakMap<Readonly<JumpProfile>, Map<number, JumpProfile>>();
/** El salto desde la rueda: el de siempre, saliendo de media altura. */
function fromWheel(jump: Readonly<JumpProfile>, radius: number): JumpProfile {
  let by = raised.get(jump);
  if (!by) raised.set(jump, (by = new Map()));
  let out = by.get(radius);
  if (!out) by.set(radius, (out = { ...jump, rise: jump.rise + SEAT_LOW + radius * TILE }));
  return out;
}

export const wheels = feature<Wheel[]>({
  parse: (json, read) => read.list(json, 'ruedas', ['x', 'radius', 'dir']),
  zones: (data) => data.map((w, i) => ({ name: `ruedas[${i}]`, from: w.x - w.radius - SIDE, to: w.x + w.radius + SIDE })),
  jumpAt(data, x, jump) {
    let radius = 0;
    for (const w of data) if (Math.abs(x - w.x) <= REACH && w.radius > radius) radius = w.radius;
    return radius > 0 ? fromWheel(jump, radius) : jump;
  },
  validate(data, level) {
    const errors: { where: string; problem: string }[] = [];
    data.forEach((w, i) => {
      const err = (problem: string): void => void errors.push({ where: `ruedas[${i}]`, problem });
      if (w.radius < WHEEL_MIN || w.radius > WHEEL_MAX) err(`tiene ${w.radius} baldosas de radio (entre ${WHEEL_MIN} y ${WHEEL_MAX})`);
      if (w.dir !== 1 && w.dir !== -1) err(`gira hacia ${w.dir} (1 o -1)`);
      const side = w.radius + SIDE;
      const hits = (from: number, to: number): boolean => from < w.x + side && to > w.x - side;
      for (const s of level.steps) if (hits(s.x, s.x + s.width)) err(`está sobre el escalón de ${s.x}`);
      for (const z of level.spikes) if (hits(z.x, z.x + z.width)) err(`está sobre el foso de ${z.x}`);
      for (const p of level.platforms) if (hits(p.x, p.x + p.width)) err(`choca con la plataforma de ${p.x}`);
      for (const b of level.blocks) if (hits(b.x - 0.6, b.x + 0.6)) err(`choca con el bloque de ${b.x}`);
      data.forEach((o, k) => {
        if (k > i && Math.abs(o.x - w.x) < side + o.radius + SIDE) err(`se monta con ruedas[${k}]`);
      });
    });
    return errors;
  },
  // Con calma se da media vuelta.
  seconds: (data) => ({ fast: 0, calm: (WHEEL_PERIOD / 2000) * data.length }),
});
