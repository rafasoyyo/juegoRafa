/**
 * Catálogo de movimientos de enemigo (spec `level-enemies`): patrulla, patrulla con parada, fila en ondas,
 * asoma, cae, rueda, picado y gira. Cada uno es una función del tiempo con sus valores, así que un enemigo
 * nuevo es un movimiento, unos números y un dibujo (`motion-view.ts`). TypeScript puro.
 *
 * Tiempo en ms y medidas en px. La altura `up` va del suelo a la base de la caja del enemigo.
 */

import { BODY_INSET, type Reach, type Rng, type Stretch } from '../spawn';
import type { Rect } from '../enemy-motion';

/** Lo que dura, como poco, el aviso de los que caen, asoman, ruedan o bajan en picado. */
export const WARN_MIN_MS = 600;

/** Sitio de un enemigo en su tramo. */
export interface Placement {
  stretch: Stretch;
  /** Centro de su movimiento y lo que se aparta de él a cada lado, sin contar el cuerpo. */
  x: number;
  travel: number;
  /** Punto del ciclo en que empieza, de 0 a 1. */
  phase: number;
  /** Cuántos van juntos, y la distancia entre ellos en una fila. */
  of: number;
  spacing: number;
}

export type MotionPose = 'move' | 'stop' | 'hide' | 'warn' | 'strike' | 'recover';

/** Estado en un momento. La vista lo reutiliza en cada fotograma. */
export interface MotionState {
  x: number;
  up: number;
  facing: 1 | -1;
  pose: MotionPose;
  /** Avance de la postura, de 0 a 1. En `warn` es lo que falta para el peligro. */
  progress: number;
  /** Pincha si toca al zorro. */
  danger: boolean;
  /** Radianes girados: para dibujar la rueda o el brazo. */
  turn: number;
}

export interface Motion {
  readonly box: { readonly w: number; readonly h: number };
  /** Lo que tarda en repetirse. */
  periodMs(p: Placement): number;
  /** Escribe en `out` el estado de `part` (0 a `of`−1) en `timeMs`. */
  state(timeMs: number, p: Placement, part: number, out: MotionState): void;
  place(stretch: Stretch, rng: Rng): Placement;
  reach(p: Placement): Reach;
}

interface Body {
  /** Caja de choque, algo menor que el dibujo. */
  box: { w: number; h: number };
  /** Medio dibujo: lo que se deja libre a cada lado. Por defecto, 50. */
  half?: number;
}

const TAU = Math.PI * 2;
const frac = (v: number): number => v - Math.floor(v);
const smooth = (u: number): number => u * u * (3 - 2 * u);

export function emptyState(): MotionState {
  return { x: 0, up: 0, facing: 1, pose: 'move', progress: 0, danger: false, turn: 0 };
}

/** Caja de choque de un estado; vacía y bajo el suelo si no pincha. */
export function boxOf(motion: Motion, s: MotionState, groundY: number, out: Rect): void {
  const { w, h } = motion.box;
  out.x = s.x - w / 2;
  out.y = s.danger ? groundY - s.up - h : groundY;
  out.w = s.danger ? w : 0;
  out.h = s.danger ? h : 0;
}

/** Coloca el movimiento en el tramo, con hasta `travel` px a cada lado y menos si no cabe. */
function placeIn(stretch: Stretch, half: number, travel: number, rng: Rng, of = 1, spacing = 0): Placement {
  const lo = stretch.from + half;
  const room = Math.max(0, stretch.to - half - lo);
  const t = Math.min(travel, room / 2);
  return { stretch, x: lo + t + rng() * (room - 2 * t), travel: t, phase: rng(), of, spacing };
}

function motion(body: Body, travel: number, rest: Pick<Motion, 'periodMs' | 'state'> & Partial<Motion>): Motion {
  const half = body.half ?? BODY_INSET;
  return {
    box: body.box,
    place: (stretch, rng) => placeIn(stretch, half, travel, rng),
    reach: (p) => ({ from: p.x - p.travel, to: p.x + p.travel, half }),
    ...rest,
  };
}

function set(out: MotionState, x: number, up: number, facing: 1 | -1, pose: MotionPose, progress: number, danger: boolean, turn = 0): void {
  out.x = x;
  out.up = up;
  out.facing = facing;
  out.pose = pose;
  out.progress = progress;
  out.danger = danger;
  out.turn = turn;
}

/** Ida y vuelta a velocidad constante: `u` es la fracción del ciclo. */
const back = (u: number): boolean => u >= 0.5;
const shuttle = (p: Placement, u: number): number => p.x - p.travel + 2 * p.travel * (back(u) ? 2 - 2 * u : 2 * u);
const shuttleMs = (p: Placement, speed: number): number => Math.max(1, ((4 * p.travel) / speed) * 1000);

/** Va de un lado a otro sin parar; se salta. */
export function patrulla(v: Body & { speed: number; travel: number }): Motion {
  return motion(v, v.travel, {
    periodMs: (p) => shuttleMs(p, v.speed),
    state(t, p, _part, out) {
      const u = frac(t / shuttleMs(p, v.speed) + p.phase);
      set(out, shuttle(p, u), 0, back(u) ? -1 : 1, 'move', u, true);
    },
  });
}

/** Camina y cada poco se para `stopMs`: entonces se salta. */
export function patrullaConParada(v: Body & { speed: number; travel: number; walkMs: number; stopMs: number }): Motion {
  const cycle = v.walkMs + v.stopMs;
  return motion(v, v.travel, {
    // Se repite cuando coinciden el paso y la ida y vuelta: para mirar un ciclo basta con el paso.
    periodMs: () => cycle,
    state(t, p, _part, out) {
      const at = Math.max(0, t + p.phase * cycle);
      const k = Math.floor(at / cycle);
      const inside = at - k * cycle;
      const u = frac((k * v.walkMs + Math.min(inside, v.walkMs)) / shuttleMs(p, v.speed));
      const walking = inside < v.walkMs;
      set(out, shuttle(p, u), 0, back(u) ? -1 : 1, walking ? 'move' : 'stop', walking ? inside / v.walkMs : (inside - v.walkMs) / v.stopMs, true);
    },
  });
}

/** Fila de dos o tres que sube y baja como una ola entre `low` y `high`; se pasa por debajo. */
export function filaEnOndas(v: Body & { low: number; high: number; periodMs: number; spacing: number; drift: number; lag?: number }): Motion {
  const half = v.half ?? BODY_INSET;
  const lag = v.lag ?? 0.08;
  return motion(v, v.drift, {
    periodMs: () => v.periodMs,
    state(t, p, part, out) {
      const wave = (1 + Math.sin(TAU * (t / v.periodMs + p.phase - part * lag))) / 2;
      const sway = TAU * (t / (2 * v.periodMs) + p.phase);
      set(out, p.x + (part - (p.of - 1) / 2) * p.spacing + p.travel * Math.sin(sway), v.low + (v.high - v.low) * wave, Math.cos(sway) >= 0 ? 1 : -1, 'move', wave, true);
    },
    place(stretch, rng) {
      const room = Math.max(0, stretch.to - stretch.from - 2 * half);
      const of = room >= 2 * v.spacing + 2 * v.drift && rng() < 0.5 ? 3 : 2;
      const spacing = Math.min(v.spacing, room / (of - 1));
      const row = ((of - 1) * spacing) / 2;
      return placeIn(stretch, half + row, v.drift, rng, of, spacing);
    },
    reach: (p) => {
      const out = ((p.of - 1) * p.spacing) / 2 + p.travel;
      return { from: p.x - out, to: p.x + out, half };
    },
  });
}

/** Escondido, avisa y sale hacia arriba siempre en el mismo sitio, a `rise` px como mucho. Se pasa mientras se esconde. */
export function asoma(v: Body & { hideMs: number; warnMs: number; outMs: number; rise?: number }): Motion {
  const warnMs = Math.max(WARN_MIN_MS, v.warnMs);
  const cycle = v.hideMs + warnMs + v.outMs;
  return motion(v, 0, {
    periodMs: () => cycle,
    state(t, p, _part, out) {
      const at = frac(t / cycle + p.phase) * cycle;
      if (at < v.hideMs) set(out, p.x, -v.box.h, 1, 'hide', at / v.hideMs, false);
      else if (at < v.hideMs + warnMs) set(out, p.x, -v.box.h, 1, 'warn', (at - v.hideMs) / warnMs, false);
      else {
        const u = (at - v.hideMs - warnMs) / v.outMs;
        // Sale deprisa, se queda y vuelve a entrar.
        const shown = smooth(Math.min(1, u / 0.2, (1 - u) / 0.25));
        set(out, p.x, -v.box.h * (1 - shown) + (v.rise ?? 0) * shown, 1, 'strike', u, shown > 0.15);
      }
    },
  });
}

/**
 * Cuelga a `height` px, avisa, cae en su columna y vuelve. Con `breaks` se rompe en el suelo y vuelve a
 * crecer arriba sin pinchar; sin él, se queda `downMs` y sube despacio. Se pasa mientras está arriba.
 */
export function cae(v: Body & { height: number; restMs: number; warnMs: number; fallMs: number; downMs: number; backMs: number; breaks?: boolean }): Motion {
  const warnMs = Math.max(WARN_MIN_MS, v.warnMs);
  const cycle = v.restMs + warnMs + v.fallMs + v.downMs + v.backMs;
  return motion(v, 0, {
    periodMs: () => cycle,
    state(t, p, _part, out) {
      let at = frac(t / cycle + p.phase) * cycle;
      if (at < v.restMs) return set(out, p.x, v.height, 1, 'hide', at / v.restMs, false);
      at -= v.restMs;
      if (at < warnMs) return set(out, p.x, v.height, 1, 'warn', at / warnMs, false);
      at -= warnMs;
      if (at < v.fallMs) return set(out, p.x, v.height * (1 - (at / v.fallMs) ** 2), 1, 'strike', at / v.fallMs, true);
      at -= v.fallMs;
      if (at < v.downMs) return set(out, p.x, 0, 1, 'recover', 0, !v.breaks);
      const u = (at - v.downMs) / v.backMs;
      return set(out, p.x, v.breaks ? v.height : v.height * u, 1, 'recover', u, !v.breaks);
    },
  });
}

/** Quieto en un extremo, se balancea (el aviso) y rueda hasta el otro. Quieto no pincha; rodando, se salta. */
export function rueda(v: Body & { speed: number; travel: number; restMs: number; warnMs: number }): Motion {
  const warnMs = Math.max(WARN_MIN_MS, v.warnMs);
  const rollMs = (p: Placement): number => Math.max(1, ((2 * p.travel) / v.speed) * 1000);
  const radius = v.box.h / 2;
  return motion(v, v.travel, {
    periodMs: (p) => 2 * (v.restMs + warnMs + rollMs(p)),
    state(t, p, _part, out) {
      const leg = v.restMs + warnMs + rollMs(p);
      const u = frac(t / (2 * leg) + p.phase) * 2;
      const facing = u < 1 ? 1 : -1;
      const at = frac(u) * leg;
      const roll = Math.max(0, (at - v.restMs - warnMs) / rollMs(p));
      const x = p.x + facing * p.travel * (2 * smooth(roll) - 1);
      const turn = (x - p.x) / radius;
      if (at < v.restMs) set(out, x, 0, facing, 'hide', at / v.restMs, false, turn);
      else if (roll === 0) set(out, x, 0, facing, 'warn', (at - v.restMs) / warnMs, false, turn);
      else set(out, x, 0, facing, 'strike', roll, true, turn);
    },
  });
}

/** Espera en lo alto, su sombra crece, baja cruzando el tramo, pasa rozando y sube al otro lado. Se pasa mientras espera. */
export function picado(v: Body & { height: number; low?: number; travel: number; restMs: number; warnMs: number; diveMs: number }): Motion {
  const warnMs = Math.max(WARN_MIN_MS, v.warnMs);
  const leg = v.restMs + warnMs + v.diveMs;
  const low = v.low ?? 0;
  return motion(v, v.travel, {
    periodMs: () => 2 * leg,
    state(t, p, _part, out) {
      const u = frac(t / (2 * leg) + p.phase) * 2;
      const facing = u < 1 ? 1 : -1;
      const at = frac(u) * leg;
      const dive = Math.max(0, (at - v.restMs - warnMs) / v.diveMs);
      const x = p.x + facing * p.travel * (2 * dive - 1);
      const up = low + (v.height - low) * (2 * dive - 1) ** 2;
      if (at < v.restMs) set(out, x, up, facing, 'hide', at / v.restMs, false);
      else if (dive === 0) set(out, x, up, facing, 'warn', (at - v.restMs) / warnMs, false);
      else set(out, x, up, facing, 'strike', dive, true);
    },
  });
}

/**
 * Da vueltas a `radius` px de un punto a `centre` px del suelo. Con dos brazos, uno es el reflejo del otro:
 * los dos están arriba a la vez. Se pasa cuando están arriba.
 */
export function gira(v: Body & { radius: number; centre: number; periodMs: number; arms?: 1 | 2 }): Motion {
  return motion(v, v.radius, {
    periodMs: () => v.periodMs,
    state(t, p, part, out) {
      const a = TAU * (t / v.periodMs + p.phase);
      const side = part === 0 ? 1 : -1;
      set(out, p.x + side * p.travel * Math.cos(a), v.centre + v.radius * Math.sin(a) - v.box.h / 2, side * Math.sin(a) >= 0 ? -1 : 1, 'move', frac(a / TAU), true, side > 0 ? -a : a + Math.PI);
    },
    place: (stretch, rng) => ({ ...placeIn(stretch, v.half ?? BODY_INSET, v.radius, rng), of: v.arms ?? 1 }),
  });
}

/** Lo que un mundo pone en `kinds.ts` para un enemigo del catálogo. */
export type MotionSpawn<K extends string> = Placement & { kind: K };

/** Entrada de `data.ts` de un enemigo del catálogo. */
export function motionEnemy<K extends string>(kind: K, m: Motion): { spawn(stretch: Stretch, lo: number, hi: number, rng: Rng): MotionSpawn<K>; reach(e: Placement): Reach } {
  return { spawn: (stretch, _lo, _hi, rng) => ({ kind, ...m.place(stretch, rng) }), reach: (e) => m.reach(e) };
}
