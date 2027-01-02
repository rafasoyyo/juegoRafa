/**
 * Novedad «Cintas» (`docs/MUNDO-10.md`): un tramo de suelo que se mueve y lleva a Rufo en el sentido de sus flechas,
 * también si está quieto. En el JSON, `"cintas": [{ "x": 40, "width": 6, "dir": 1 }]`, en baldosas. TypeScript puro.
 */

import { feature } from '../../features/feature';
import { RUN_SPEED, TILE } from '../../levels/types';

export interface Belt {
  /** Borde izquierdo y ancho, en baldosas. */
  x: number;
  width: number;
  /** 1, hacia la derecha; −1, hacia la izquierda. */
  dir: number;
}

/** Menos de la mitad de la carrera: contra ella se avanza siempre. */
export const BELT_SPEED = 0.4 * RUN_SPEED;
export const BELT_MIN = 3;
export const BELT_MAX = 8;
/** Suelo firme y sin enemigos tras el final, en baldosas: la cinta no lleva a ningún peligro. */
export const BELT_EXIT = 2;
/** A partir de aquí puede haber un foso. */
const PIT_CLEAR = 3;

/** Lo que mueve la cinta en `dtMs` a quien pisa en `x` (px), en px. */
export function beltShift(belts: readonly Belt[], x: number, dtMs: number): number {
  for (const b of belts) if (x >= b.x * TILE && x <= (b.x + b.width) * TILE) return (b.dir * BELT_SPEED * dtMs) / 1000;
  return 0;
}

const exit = (b: Belt): { from: number; to: number } => (b.dir > 0 ? { from: b.x, to: b.x + b.width + BELT_EXIT } : { from: b.x - BELT_EXIT, to: b.x + b.width });

export const belts = feature<Belt[]>({
  parse: (json, read) => read.list(json, 'cintas', ['x', 'width', 'dir']),
  zones: (data) => data.map((b, i) => ({ name: `cintas[${i}]`, ...exit(b) })),
  validate(data, level) {
    const errors: { where: string; problem: string }[] = [];
    data.forEach((b, i) => {
      const err = (problem: string): void => void errors.push({ where: `cintas[${i}]`, problem });
      const end = b.x + b.width;
      if (b.dir !== 1 && b.dir !== -1) err(`va hacia ${b.dir} (1 o -1)`);
      if (b.width < BELT_MIN || b.width > BELT_MAX) err(`mide ${b.width} baldosas (entre ${BELT_MIN} y ${BELT_MAX})`);
      for (const s of level.steps) if (s.x < end && s.x + s.width > b.x) err(`está dentro del escalón de ${s.x}`);
      for (const z of level.spikes) if (z.x < end + PIT_CLEAR && z.x + z.width > b.x - PIT_CLEAR) err(`lleva al foso de ${z.x}`);
      data.forEach((o, k) => {
        if (k > i && o.x < end && o.x + o.width > b.x) err(`se monta con cintas[${k}]`);
      });
    });
    return errors;
  },
  // A favor se tarda menos y en contra, más.
  seconds(data) {
    let extra = 0;
    for (const b of data) extra += (b.width * TILE) / (RUN_SPEED + b.dir * BELT_SPEED) - (b.width * TILE) / RUN_SPEED;
    return { fast: extra, calm: extra };
  },
});
