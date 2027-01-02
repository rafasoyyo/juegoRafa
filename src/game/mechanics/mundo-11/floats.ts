/**
 * Novedad «Asteroides que flotan» (`docs/MUNDO-11.md`, «Decisiones»): rocas que van y vienen o suben y bajan. Recogen a
 * Rufo y lo llevan por encima de un cráter o a un piso alto. En el JSON, `"flotantes": [{ "x": 40, "y": 1.4, "dx": 2,
 * "dy": 0 }]`, en baldosas: el centro, su altura más baja y lo que se aparta de lado y hacia arriba. TypeScript puro.
 */

import { feature } from '../../features/feature';
import type { JumpProfile } from '../../levels/jump';
import { TILE } from '../../levels/types';

export interface Float {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

export const FLOAT_PERIOD = 6400;
/** Ancho de la roca, en baldosas. */
export const FLOAT_W = 2.2;
const HALF = FLOAT_W / 2;
/** Hasta dónde llega, desde su centro, quien salta desde arriba, en baldosas. */
const REACH = 5;

export interface FloatState {
  x: number;
  /** Altura de su cara de arriba sobre el suelo, en px. */
  up: number;
}

/** Sitio de la roca en `timeMs`, en px; escribe en `out`. Solo depende del tiempo. */
export function floatAt(f: Float, timeMs: number, out: FloatState): FloatState {
  const a = (timeMs / FLOAT_PERIOD + f.x * 0.13) * Math.PI * 2;
  out.x = (f.x + f.dx * Math.sin(a)) * TILE;
  out.up = (f.y + (f.dy * (1 - Math.cos(a))) / 2) * TILE;
  return out;
}

/** ¿Recoge a quien cae con los pies a `feet` px, y los tenía a `before`? Quien sube saltando la atraviesa. */
export function lands(feet: number, before: number, top: number, topBefore: number, vy: number): boolean {
  return vy >= -50 && before >= topBefore - 3 && feet <= top + 3;
}

const raised = new WeakMap<Readonly<JumpProfile>, Map<number, JumpProfile>>();
/** El salto desde lo más alto de la roca. */
function from(jump: Readonly<JumpProfile>, height: number): JumpProfile {
  let by = raised.get(jump);
  if (!by) raised.set(jump, (by = new Map()));
  let out = by.get(height);
  if (!out) by.set(height, (out = { ...jump, rise: jump.rise + height * TILE }));
  return out;
}

export const floats = feature<Float[]>({
  parse: (json, read) => read.list(json, 'flotantes', ['x', 'y', 'dx', 'dy']),
  zones: (data) => data.map((f, i) => ({ name: `flotantes[${i}]`, from: f.x - f.dx - HALF, to: f.x + f.dx + HALF })),
  jumpAt(data, x, jump) {
    let height = 0;
    for (const f of data) if (Math.abs(x - f.x) <= f.dx + REACH) height = Math.max(height, f.y + f.dy);
    return height > 0 ? from(jump, height) : jump;
  },
  validate(data, level) {
    const errors: { where: string; problem: string }[] = [];
    data.forEach((f, i) => {
      const err = (problem: string): void => void errors.push({ where: `flotantes[${i}]`, problem });
      if (f.y < 1 || f.y > 1.9) err(`está a ${f.y} baldosas del suelo (entre 1 y 1,9)`);
      if (f.dx < 0 || f.dx > 2.5 || f.dy < 0 || f.dy > 1.6 || f.dx + f.dy === 0) err('se mueve de lado hasta 2,5 baldosas o sube hasta 1,6');
      const side = f.dx + HALF;
      const hits = (a: number, b: number): boolean => a < f.x + side && b > f.x - side;
      for (const s of level.steps) if (hits(s.x, s.x + s.width)) err(`está sobre el escalón de ${s.x}`);
      for (const p of level.platforms) if (hits(p.x, p.x + p.width)) err(`choca con la plataforma de ${p.x}`);
      for (const b of level.blocks) if (hits(b.x - 0.6, b.x + 0.6)) err(`choca con el bloque de ${b.x}`);
    });
    return errors;
  },
  // Con calma se espera a que vuelva.
  seconds: (data) => ({ fast: 0, calm: (FLOAT_PERIOD / 2000) * data.length }),
});
