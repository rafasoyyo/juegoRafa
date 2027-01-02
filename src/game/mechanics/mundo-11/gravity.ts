/**
 * Novedad «Gravedad baja» (`docs/MUNDO-11.md`): en la luna, Rufo salta un tercio más alto y está vez y media en el aire.
 * Vale para todo el nivel, también en los retos, que se miden con este salto. En el JSON, `"gravedad": [{ "demo": 1 }]`;
 * con `demo`, Lalo enseña el salto largo nada más empezar. TypeScript puro.
 */

import { feature } from '../../features/feature';
import { NORMAL_JUMP, type JumpProfile } from '../../levels/jump';

export interface Gravity {
  demo: number;
}

/** Cuánto más alto sube y cuánto más está en el aire. */
export const HIGHER = 4 / 3;
export const LONGER = 1.5;

const moonJumps = new WeakMap<Readonly<JumpProfile>, JumpProfile>();

/** El salto `jump` en la luna; siempre el mismo objeto, para que la escena sepa que no ha cambiado. */
export function onTheMoon(jump: Readonly<JumpProfile>): JumpProfile {
  let out = moonJumps.get(jump);
  if (!out) {
    const speed = HIGHER / LONGER;
    out = { ...jump, speed: jump.speed * speed, gravity: (jump.gravity * speed) / LONGER, rise: Math.floor(jump.rise * HIGHER) };
    moonJumps.set(jump, out);
  }
  return out;
}

export const MOON_JUMP: Readonly<JumpProfile> = onTheMoon(NORMAL_JUMP);

export const gravity = feature<Gravity[]>({
  parse: (json, read) => read.list(json, 'gravedad', ['demo']),
  everywhere: true,
  zones: () => [],
  jumpAt: (_data, _x, jump) => onTheMoon(jump),
  validate: (data) => (data.length === 1 && [0, 1].includes(data[0]!.demo) ? [] : [{ where: 'gravedad', problem: 'lleva un solo elemento, con `demo` a 0 o a 1' }]),
});
