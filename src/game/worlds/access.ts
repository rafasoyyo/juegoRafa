/**
 * Si un mundo se puede abrir desde el selector: según el interruptor de desarrollo, la edad del perfil
 * y el progreso en otro mundo. TypeScript puro (sin Phaser).
 */

import type { GameState } from '../state';
import { WORLDS } from './registry';
import type { WorldDef } from './types';

/** `open`: se abre al tocarlo. `locked`: con candado. `soon`: aún no existe para el niño. */
export type WorldAccess = 'open' | 'locked' | 'soon';

/**
 * `dev`: con `npm run dev` y en las previews. Ahí, un mundo en construcción se abre sin candado, para
 * probarlo sin jugar antes los anteriores, y también uno cuyo mundo anterior no está en esta versión
 * (`worlds`). En el juego publicado siguen cerrados.
 * Con todo abierto (`state.openAll`), cualquier mundo terminado se abre.
 */
export function worldAccess(def: WorldDef, state: GameState, age: number | undefined, dev: boolean, worlds: readonly WorldDef[] = WORLDS): WorldAccess {
  const gate = def.gate;
  if (!gate) return 'open';
  if (gate.devOnly) return dev ? 'open' : 'soon';
  if (state.openAll) return 'open';
  if (gate.openAge !== undefined && age !== undefined && age >= gate.openAge) return 'open';
  if (gate.after) {
    const { world } = gate.after;
    if (dev && !worlds.some((w) => w.id === world)) return 'open';
    const progress = state.worlds.get(world);
    const level = gate.after.level;
    if (progress && (progress.stars.has(level) || progress.pending.has(level))) return 'open';
  }
  return 'locked';
}

/**
 * Si el mundo `def` se abre para este perfil justo al terminar el mundo `world` (con su final): su
 * puerta depende de terminar `world`, no está tras un interruptor apagado y la edad no lo había abierto ya.
 */
export function opensAfter(def: WorldDef, world: string, age: number | undefined, dev: boolean): boolean {
  const gate = def.gate;
  if (!gate?.after || gate.after.world !== world) return false;
  if (gate.devOnly && !dev) return false;
  return !(gate.openAge !== undefined && age !== undefined && age >= gate.openAge);
}

/** Si en esta versión hay un mundo que siga al mundo `world`: decide si su final lo presenta. */
export function hasNextWorld(world: string, dev: boolean, worlds: readonly WorldDef[] = WORLDS): boolean {
  return worlds.some((w) => w.gate?.after?.world === world && (dev || !w.gate.devOnly));
}
