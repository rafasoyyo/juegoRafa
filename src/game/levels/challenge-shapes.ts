/** Zona y tiempo de cada tipo de reto del recorrido. TypeScript puro (sin Phaser). */

import { WORLD_CHALLENGES } from '../mechanics/data';
import type { JumpProfile } from './jump';
import {
  BOAT_DOCK,
  BOAT_LAKE,
  BOAT_MARGIN,
  BRIDGE_LENGTH,
  BRIDGE_MARGIN,
  CHALLENGE_ZONE,
  DOOR_EXTRA,
  GEYSER_AFTER,
  GEYSER_BEFORE,
  GEYSER_LAKE,
  type ChallengeKind,
} from './types';

/** Lo que la validación y la duración necesitan de cada tipo de reto, en baldosas y segundos. */
export interface ChallengeShape {
  /** Tramo que ocupa el reto cuyo `x` es `x`. */
  zone(x: number): { from: number; to: number };
  /** Segundos extra que cuesta resolverlo con calma. */
  calmSeconds: number;
  /** ¿Corta el paso también con este salto? Lo comprueba `validateLevel`; los retos de las piezas lo dan hecho. */
  holds?(jump: JumpProfile): boolean;
}

const COUNT_ZONE = (x: number): { from: number; to: number } => ({ from: x + CHALLENGE_ZONE.from, to: x + CHALLENGE_ZONE.to });
const BRIDGE_ZONE = (x: number): { from: number; to: number } => ({ from: x - BRIDGE_MARGIN, to: x + BRIDGE_LENGTH + BRIDGE_MARGIN });
const BOAT_ZONE = (x: number): { from: number; to: number } => ({ from: x - BOAT_DOCK, to: x + BOAT_LAKE + BOAT_MARGIN });

/**
 * Registro puro de los tipos de reto: una entrada por tipo (spec `world-isolation`). La mecánica de juego
 * de cada tipo (plan, huecos y vista) está en `src/game/challenges/registry.ts`.
 */
export const CHALLENGE_SHAPES: Readonly<Record<ChallengeKind, ChallengeShape>> = {
  count: { zone: COUNT_ZONE, calmSeconds: 8 },
  bridge: { zone: BRIDGE_ZONE, calmSeconds: 10 },
  boat: { zone: BOAT_ZONE, calmSeconds: 12 },
  footprints: { zone: BRIDGE_ZONE, calmSeconds: 10 },
  door: { zone: (x) => ({ from: COUNT_ZONE(x).from, to: COUNT_ZONE(x).to + DOOR_EXTRA }), calmSeconds: 9 },
  brachio: { zone: BOAT_ZONE, calmSeconds: 13 },
  geyser: { zone: (x) => ({ from: x - GEYSER_BEFORE, to: x + GEYSER_LAKE + GEYSER_AFTER }), calmSeconds: 10 },
  ...WORLD_CHALLENGES,
};

/** Tramo que ocupa un reto, en baldosas. */
export function challengeZone(c: { kind: ChallengeKind; x: number }): { from: number; to: number } {
  return CHALLENGE_SHAPES[c.kind].zone(c.x);
}
