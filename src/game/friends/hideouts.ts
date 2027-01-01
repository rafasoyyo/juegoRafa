/**
 * Matas donde se esconde el amigo de cada nivel (spec `hidden-friends`): tres, una en cada tercio del recorrido.
 * Salen del propio recorrido, así que un nivel nuevo las tiene sin hacer nada. TypeScript puro (sin Phaser).
 */

import { challengeZone } from '../levels/challenge-shapes';
import { TILE, yAbove, type WorldLevel } from '../levels/types';

export const HIDEOUTS = 3;
/** Medio ancho de la mata y lo que se deja libre alrededor, en px. */
export const BUSH_HALF = 66;
const CLEAR = { block: 1.4 * TILE, pit: 0.6 * TILE, zone: 0.6 * TILE, start: 5 * TILE, flag: 3 * TILE } as const;
/** Una plataforma más alta que esto no se alcanza de un salto: pide otra cosa antes, como un bloque que se empuja. */
const MAX_RISE = 1.5 * TILE;

export interface Hideout {
  x: number;
  /** `y` de la superficie en la que está. */
  y: number;
}

interface Ledge {
  from: number;
  to: number;
  height: number;
  /** Cuanto más arriba, más gracia tiene buscar. */
  worth: number;
}

/** Sitios de las matas de un recorrido, de izquierda a derecha: el mejor de cada tercio. */
export function hideouts(world: WorldLevel): Hideout[] {
  const ledges: Ledge[] = [
    ...world.platforms.map((p) => ({ from: p.x, to: p.x + p.width, height: p.height, worth: p.height - p.base > MAX_RISE ? -1 : 2 })),
    ...world.steps.map((s) => ({ from: s.x, to: s.x + s.width, height: s.height, worth: 1 })),
  ];
  const zones = [
    ...world.spikes.map((z) => ({ from: z.x - CLEAR.pit, to: z.x + z.width + CLEAR.pit })),
    ...world.featureZones.map((z) => ({ from: z.from - CLEAR.zone, to: z.to + CLEAR.zone })),
    ...world.challenges.map((c) => {
      const zone = challengeZone({ kind: c.kind, x: c.x / TILE });
      return { from: zone.from * TILE - CLEAR.zone, to: zone.to * TILE + CLEAR.zone };
    }),
  ];

  /** Lo que vale esconderse en `x`, o `undefined` si ahí no cabe la mata. */
  const spot = (x: number): (Hideout & { worth: number }) | undefined => {
    const from = x - BUSH_HALF;
    const to = x + BUSH_HALF;
    if (zones.some((z) => from < z.to && to > z.from) || world.blocks.some((b) => Math.abs(b.x - x) < CLEAR.block)) return undefined;
    const under = ledges.filter((l) => l.from < to && l.to > from);
    const top = under.reduce<Ledge>((a, b) => (b.height > a.height ? b : a), { from: -Infinity, to: Infinity, height: 0, worth: 0 });
    // Entera sobre una sola superficie y a su alcance.
    if (top.worth < 0 || top.from > from || top.to < to) return undefined;
    return { x, y: yAbove(top.height), worth: top.worth };
  };

  const first = world.startX + CLEAR.start;
  const third = (world.flagX - CLEAR.flag - first) / HIDEOUTS;
  return Array.from({ length: HIDEOUTS }, (_, i) => {
    const middle = first + third * (i + 0.5);
    let best: (Hideout & { worth: number }) | undefined;
    // Del centro del tercio hacia fuera, sin llegar al borde para que no queden dos juntas: a igual sitio, gana el más centrado.
    for (let d = 0; d <= third * 0.42; d += TILE / 4) {
      for (const x of [middle + d, middle - d]) {
        const found = spot(x);
        if (found && (!best || found.worth > best.worth)) best = found;
      }
    }
    return best && { x: best.x, y: best.y };
  }).filter((h): h is Hideout => h !== undefined);
}
