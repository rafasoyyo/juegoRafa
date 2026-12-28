/**
 * Novedad «Bloques que se empujan» (`docs/MUNDO-5.md`): un sillar corre por su carril hacia la derecha mientras
 * Rufo anda contra él, se para en el tope y sirve de peldaño para una plataforma alta. En el JSON,
 * `"empujables": [{ "x": 40, "tope": 43, "alto": 1 }]`: borde izquierdo al empezar y en el tope, y alto, en
 * baldosas. TypeScript puro.
 */

import { feature } from '../../features/feature';
import { NORMAL_JUMP, type JumpProfile } from '../../levels/jump';
import { RUN_SPEED, TILE, type LevelData } from '../../levels/types';

export interface Pushable {
  x: number;
  tope: number;
  alto: number;
}

/** Ancho del sillar, en baldosas. */
export const PUSH_W = 1.2;
/** Velocidad a la que se empuja, en px/s: menos de la mitad que corriendo, porque pesa. */
export const PUSH_SPEED = RUN_SPEED * 0.45;
/** Recorrido y alto que puede tener, en baldosas. El alto se sube de un salto desde el suelo. */
export const PUSH_LIMITS = { travel: { min: 1.5, max: 5 }, height: { min: 0.75, max: 1.5 } } as const;
/** Suelo libre antes del sillar, para llegar y empujar, y después del tope, para salir por el otro lado. */
export const PUSH_BEFORE = 2;
export const PUSH_AFTER = 2;
/** Lo que se tarda en entenderlo y subir, además de empujar, en segundos. */
const CALM = 3;

/** Un parón largo no hace saltar el sillar lejos de Rufo. */
const MAX_DELTA_MS = 50;
/** Holgura del contacto, en px. */
const TOUCH = 4;

/** Nuevo borde izquierdo (px) tras empujar `deltaMs`: nunca más allá de `stop`. */
export function pushedTo(left: number, stop: number, deltaMs: number): number {
  return Math.min(stop, left + (PUSH_SPEED * Math.min(deltaMs, MAX_DELTA_MS)) / 1000);
}

interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** El zorro está pegado a la cara izquierda del sillar y a su altura (ni encima ni al otro lado). */
export function pushing(fox: Box, slab: Box): boolean {
  return Math.abs(slab.left - fox.right) <= TOUCH && fox.bottom > slab.top + TOUCH && fox.top < slab.bottom;
}

/** Lo que levantan los pies con el salto normal, en px. */
const LIFT = NORMAL_JUMP.speed ** 2 / (2 * NORMAL_JUMP.gravity);

/** Salto desde el suelo contando con el sillar. Se guarda: `jumpAt` se pregunta en cada fotograma. */
const raised = new Map<number, JumpProfile>();
function withSlab(jump: Readonly<JumpProfile>, alto: number): JumpProfile {
  if (jump !== NORMAL_JUMP) return { ...jump, rise: jump.rise + alto * TILE };
  let out = raised.get(alto);
  if (!out) raised.set(alto, (out = { ...jump, rise: jump.rise + alto * TILE }));
  return out;
}

/** Lo que estorbaría al carril: `from` y `to` son sus bordes. */
function obstacles(level: LevelData): { name: string; from: number; to: number }[] {
  return [
    ...(['steps', 'spikes'] as const).flatMap((key) => level[key].map((o, i) => ({ name: `${key}[${i}]`, from: o.x, to: o.x + o.width }))),
    ...level.blocks.flatMap((b, i) => (level.platforms.some((p) => b.x > p.x && b.x < p.x + p.width) ? [] : [{ name: `blocks[${i}]`, from: b.x - 0.5, to: b.x + 0.5 }])),
  ];
}

export const pushables = feature<Pushable[]>({
  parse: (json, read) => read.list(json, 'empujables', ['x', 'tope', 'alto']),
  zones: (data) => data.map((p, i) => ({ name: `empujables[${i}]`, from: p.x - PUSH_BEFORE, to: p.tope + PUSH_W + PUSH_AFTER })),
  // El salto es el de siempre; en el tope se llega más alto porque se despega desde el sillar.
  jumpAt(data, x, jump) {
    for (const p of data) if (x >= p.tope && x <= p.tope + PUSH_W) return withSlab(jump, p.alto);
    return jump;
  },
  validate(data, level) {
    const errors: { where: string; problem: string }[] = [];
    const blocking = obstacles(level);
    const { travel, height } = PUSH_LIMITS;
    data.forEach((p, i) => {
      const err = (problem: string): void => void errors.push({ where: `empujables[${i}]`, problem });
      const run = p.tope - p.x;
      if (run < travel.min || run > travel.max) err(`se empuja ${Math.round(run * 100) / 100} baldosas (entre ${travel.min} y ${travel.max})`);
      if (p.alto < height.min || p.alto > height.max) err(`mide ${p.alto} baldosas de alto (entre ${height.min} y ${height.max})`);
      const from = p.x - PUSH_BEFORE;
      const to = p.tope + PUSH_W + PUSH_AFTER;
      for (const o of blocking) if (from < o.to && o.from < to) err(`tiene ${o.name} en su carril o junto a él (necesita suelo libre de ${from} a ${to})`);
      data.forEach((q, j) => {
        if (j < i && from < q.tope + PUSH_W + PUSH_AFTER && q.x - PUSH_BEFORE < to) err(`se cruza con empujables[${j}]`);
      });
      level.platforms.forEach((o, j) => {
        if (from < o.x + o.width && o.x < p.tope) err(`tiene platforms[${j}] encima del carril (puede empezar a partir del tope)`);
      });
      const goal = level.platforms.some((o) => o.x >= p.tope && o.x <= p.tope + PUSH_W + 0.5 && o.height * TILE > LIFT && (o.height - p.alto) * TILE <= NORMAL_JUMP.rise);
      if (!goal) err('no sube a ninguna plataforma: junto al tope hace falta una a la que no se llegue desde el suelo y sí desde el bloque');
    });
    return errors;
  },
  seconds: (data) => ({ fast: 0, calm: data.reduce((s, p) => s + CALM + ((p.tope - p.x) * TILE) / PUSH_SPEED, 0) }),
});
