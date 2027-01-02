/**
 * Novedad «Tramos a caballo» (`docs/MUNDO-8.md`): Rufo monta al llegar al caballo, corre y salta más lejos con el
 * mismo botón, ensarta anillas con su lanza de torneo y baja solo al pasar el poste. En el JSON,
 * `"caballo": [{ "inicio": 60, "fin": 84 }]`, en baldosas. TypeScript puro.
 */

import { feature } from '../../features/feature';
import type { ChallengeShape } from '../../levels/challenge-shapes';
import { airSeconds, NORMAL_JUMP, type JumpProfile } from '../../levels/jump';
import { TILE } from '../../levels/types';
import { CHALLENGES } from './shapes';

export interface HorseRide {
  inicio: number;
  fin: number;
}

/** Cuánto más corre, y por tanto cuánto más lejos salta: igual de alto. */
export const HORSE_RUN = 1.3;
/** Del poste a la zona del reto siguiente, en baldosas: ni con la fresa, saltando justo antes, se llega. */
export const POST_CLEAR = 8;
/** Tramo más corto: que dé tiempo a cabalgar. */
const MIN_RIDE = 16;
/** Lo que sube el dibujo de Rufo sobre la silla, en px. */
export const SADDLE = 74;
/** Punta de la lanza respecto a Rufo: por delante de él y a esta altura sobre sus pies, en px. */
export const LANCE = { ahead: 96, up: SADDLE + 42 } as const;
/** Una anilla se ensarta si la punta pasa a esta distancia, o si la cruza el jinete. */
export const RING_REACH = { x: 44, y: 70 } as const;

/** Anilla: su sitio en px y su altura sobre el suelo. */
export interface Ring {
  x: number;
  up: number;
}

const inside = (r: HorseRide, x: number): boolean => x >= r.inicio && x <= r.fin;

/** `jumpAt` se pregunta en cada fotograma: el salto a caballo se guarda. */
const ridden = new WeakMap<Readonly<JumpProfile>, JumpProfile>();
function onHorse(jump: Readonly<JumpProfile>): JumpProfile {
  let out = ridden.get(jump);
  if (!out) ridden.set(jump, (out = { ...jump, run: jump.run * HORSE_RUN }));
  return out;
}

/** Separación entre anillas a ras de jinete, y hueco que se deja a las de un foso, en px. */
const EVERY = 3 * TILE;
const ARC_CLEAR = 2.6 * TILE;

/** Anillas de un tramo: tres en arco sobre cada foso y, entre ellos, unas a la altura de la lanza y otras que piden saltar. */
export function ringsFor(ride: HorseRide, pits: readonly { x: number; width: number }[]): Ring[] {
  const jump = onHorse(NORMAL_JUMP);
  const air = airSeconds(jump);
  const mine = pits.filter((p) => p.x > ride.inicio && p.x < ride.fin).sort((a, b) => a.x - b.x);
  const rings: Ring[] = [];
  const arcs = mine.map((p) => {
    // Un buen salto deja el foso en medio.
    const takeoff = (p.x + p.width / 2) * TILE - (jump.run * air) / 2;
    for (const part of [0.22, 0.5, 0.78]) {
      const t = air * part;
      rings.push({ x: takeoff + jump.run * t + LANCE.ahead, up: jump.speed * t - (jump.gravity * t * t) / 2 + LANCE.up });
    }
    return { from: takeoff + LANCE.ahead - ARC_CLEAR / 2, to: takeoff + jump.run * air + LANCE.ahead + ARC_CLEAR / 2 };
  });
  let k = 0;
  for (let x = (ride.inicio + 3) * TILE; x < (ride.fin - 1) * TILE; x += EVERY) {
    if (arcs.some((a) => x > a.from && x < a.to)) continue;
    // De cada tres, la última pide saltar.
    rings.push({ x, up: k++ % 3 === 2 ? LANCE.up + 130 : LANCE.up });
  }
  return rings.sort((a, b) => a.x - b.x);
}

/** ¿Ensarta la anilla quien tiene el centro en `x`, los pies a `feet` px del suelo y mira hacia `side`? */
export function spears(ring: Ring, x: number, feet: number, side: 1 | -1): boolean {
  if (Math.abs(ring.up - feet - LANCE.up) > RING_REACH.y) return false;
  const along = (ring.x - x) * side;
  return along > -RING_REACH.x && along < LANCE.ahead + RING_REACH.x / 2;
}

export const horse = feature<HorseRide[]>({
  parse: (json, read) => read.list(json, 'caballo', ['inicio', 'fin']),
  zones: (data) => data.map((r, i) => ({ name: `caballo[${i}]`, from: r.inicio - 1, to: r.fin + 1 })),
  jumpAt(data, x, jump) {
    for (const r of data) if (inside(r, x)) return onHorse(jump);
    return jump;
  },
  validate(data, level) {
    const errors: { where: string; problem: string }[] = [];
    data.forEach((r, i) => {
      const err = (problem: string): void => void errors.push({ where: `caballo[${i}]`, problem });
      if (r.fin - r.inicio < MIN_RIDE) err(`mide ${r.fin - r.inicio} baldosas (mínimo ${MIN_RIDE})`);
      const hit = (from: number, to: number): boolean => to > r.inicio - 1 && from < r.fin + 1;
      for (const b of level.blocks) if (hit(b.x - 0.5, b.x + 0.5)) err(`tiene un bloque en ${b.x}: a caballo no se golpean`);
      for (const s of [...level.steps, ...level.platforms]) if (hit(s.x, s.x + s.width)) err(`tiene un escalón o una plataforma en ${s.x}`);
      for (const c of level.challenges) {
        const from = (CHALLENGES as Partial<Record<string, ChallengeShape>>)[c.kind]?.zone(c.x).from;
        if (from !== undefined && from > r.inicio && from - r.fin < POST_CLEAR) err(`acaba a ${Math.round((from - r.fin) * 10) / 10} baldosas de un reto (mínimo ${POST_CLEAR}): con la fresa se llegaría saltando`);
      }
      if (!level.spikes.some((z) => inside(r, z.x))) err('no tiene ningún foso que saltar');
    });
    return errors;
  },
  // Se va más deprisa, pero la fiesta del poste y montar llevan su tiempo.
  seconds: (data) => ({ fast: 0, calm: data.length * 3 }),
});
