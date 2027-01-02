/**
 * Novedad «Surtidores que elevan» (`docs/MUNDO-7.md`): un chorro de agua sube despacio, lleva a Rufo arriba, lo
 * sostiene un momento y baja. Siempre al mismo ritmo, y antes de subir borbotea. En el JSON,
 * `"surtidores": [{ "x": 40, "height": 3 }]`, en baldosas: su centro y lo que sube. TypeScript puro.
 */

import { feature } from '../../features/feature';
import type { JumpProfile } from '../../levels/jump';
import { TILE } from '../../levels/types';

export interface Jet {
  x: number;
  height: number;
}

/** Ancho del chorro, en baldosas: cabe Rufo con holgura. */
export const JET_W = 1.3;
export const JET_MIN = 1;
export const JET_MAX = 3;
/** Lo que ocupa su pilón a cada lado, en baldosas. */
export const JET_SIDE = 1.1;
/** Hasta dónde llega, a cada lado, quien salta desde el chorro. */
const JET_REACH = 4.5;

/** Ritmo, en ms. El borboteo avisa antes de cada subida. */
export const JET = { rest: 1100, warn: 800, rise: 1000, hold: 2000, fall: 1100 } as const;
export const JET_PERIOD = JET.rest + JET.warn + JET.rise + JET.hold + JET.fall;
/** Desfase de un surtidor al siguiente: los que van seguidos suben en ola. */
export const JET_LAG = 700;

/** Lo más deprisa que lleva a Rufo, en px/s: algo más que el agua, para alcanzarla. */
export const LIFT_MAX = 420;

export type JetPhase = 'rest' | 'warn' | 'rise' | 'hold' | 'fall';
export interface JetState {
  phase: JetPhase;
  /** De 0 a 1: cuánto ha subido. */
  up: number;
}

const ease = (t: number): number => (1 - Math.cos(Math.PI * t)) / 2;

/** Estado del surtidor `index` en `timeMs`; escribe en `out` para no crear objetos en cada fotograma. */
export function jetState(timeMs: number, index: number, out: JetState): JetState {
  let t = (((timeMs - index * JET_LAG) % JET_PERIOD) + JET_PERIOD) % JET_PERIOD;
  out.up = 0;
  if (t < JET.rest) out.phase = 'rest';
  else if ((t -= JET.rest) < JET.warn) out.phase = 'warn';
  else if ((t -= JET.warn) < JET.rise) {
    out.phase = 'rise';
    out.up = ease(t / JET.rise);
  } else if ((t -= JET.rise) < JET.hold) {
    out.phase = 'hold';
    out.up = 1;
  } else {
    out.phase = 'fall';
    out.up = 1 - ease((t - JET.hold) / JET.fall);
  }
  return out;
}

/**
 * Velocidad vertical (px/s, negativa al subir) con la que el agua lleva a quien tiene los pies a `feet` px del suelo
 * cuando el chorro llega a `top`, o `undefined` si no lo toca. Se mueve con velocidad, no con posición, y no lo lanza:
 * al acercarse al tope frena. Quien salta (`vy` muy negativa) sale del agua sin que lo sujete.
 */
export function liftSpeed(feet: number, top: number, vy: number, dtS: number): number | undefined {
  if (top < 6 || feet > top + 24 || vy < -LIFT_MAX - 60) return undefined;
  const want = (top - feet) / Math.max(dtS, 0.05);
  return -Math.max(-LIFT_MAX, Math.min(LIFT_MAX, want));
}

/** `jumpAt` se pregunta en cada fotograma: un salto por altura y por salto de partida. */
const raised = new WeakMap<Readonly<JumpProfile>, Map<number, JumpProfile>>();
function fromJet(jump: Readonly<JumpProfile>, height: number): JumpProfile {
  let by = raised.get(jump);
  if (!by) raised.set(jump, (by = new Map()));
  let out = by.get(height);
  if (!out) by.set(height, (out = { ...jump, rise: jump.rise + height * TILE }));
  return out;
}

export const jets = feature<Jet[]>({
  parse: (json, read) => read.list(json, 'surtidores', ['x', 'height']),
  zones: (data) => data.map((j, i) => ({ name: `surtidores[${i}]`, from: j.x - JET_SIDE, to: j.x + JET_SIDE })),
  // El salto es el de siempre: se llega más alto porque se sale desde el agua.
  jumpAt(data, x, jump) {
    let height = 0;
    for (const j of data) if (Math.abs(x - j.x) <= JET_REACH && j.height > height) height = j.height;
    return height > 0 ? fromJet(jump, height) : jump;
  },
  validate(data, level) {
    const errors: { where: string; problem: string }[] = [];
    data.forEach((j, i) => {
      const err = (problem: string): void => void errors.push({ where: `surtidores[${i}]`, problem });
      if (j.height < JET_MIN || j.height > JET_MAX) err(`sube ${j.height} baldosas (entre ${JET_MIN} y ${JET_MAX})`);
      const hits = (from: number, to: number): boolean => from < j.x + JET_SIDE && to > j.x - JET_SIDE;
      for (const s of level.steps) if (hits(s.x, s.x + s.width)) err(`está dentro del escalón de ${s.x}`);
      for (const z of level.spikes) if (hits(z.x, z.x + z.width)) err(`está sobre el foso de ${z.x}`);
      for (const p of level.platforms) if (p.x < j.x + JET_W / 2 && p.x + p.width > j.x - JET_W / 2) err(`choca con la plataforma de ${p.x}`);
      for (const b of level.blocks) if (hits(b.x - 0.6, b.x + 0.6)) err(`tiene encima el bloque de ${b.x}`);
      data.forEach((o, k) => {
        if (k > i && Math.abs(o.x - j.x) < 2 * JET_SIDE) err(`se monta con surtidores[${k}]`);
      });
    });
    return errors;
  },
  // Con calma se espera a que suba.
  seconds: (data) => ({ fast: 0, calm: 1.5 * data.length }),
});
