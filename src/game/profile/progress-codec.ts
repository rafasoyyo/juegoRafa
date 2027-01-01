/**
 * Convierte el progreso de `GameState` a un objeto JSON y de vuelta, validando lo leído.
 *
 * Cada mundo guarda su progreso bajo su id. El progreso guardado antes de que hubiera varios mundos
 * (estrellas y pendientes sueltos) pasa al mundo en el que se jugó, `LEGACY_WORLD`.
 */

import { DEN_SLOTS, isDenItem, placeItem, type DenSlot } from '../den/den';
import { isItem, SLOTS, type Slot } from '../outfit';
import { createGameState, wearItem, worldProgress, type GameState, type WorldShape } from '../state';
import { LEGACY_WORLD, WORLDS } from '../worlds/registry';

export interface SavedWorldProgress {
  /** Pares [nivel, estrellas]. */
  stars: [number, number][];
  /** Niveles pendientes (jugados sin superar la prueba). */
  pending: number[];
  /** Medalla del castillo; falta si no se ha ganado (o en lo guardado antes del castillo). */
  medal?: boolean;
}

export interface SavedProgress {
  /** Progreso de cada mundo, por su id. Falta en el progreso guardado antes de los mundos. */
  worlds?: Record<string, SavedWorldProgress>;
  /** Formato antiguo, de antes de los mundos: pares [nivel, estrellas] del primer mundo. */
  stars?: [number, number][];
  /** Formato antiguo: niveles pendientes del primer mundo. Falta en el guardado antes de las pruebas. */
  pending?: number[];
  cookies: number;
  /** Gorros, sueltos desde antes de que hubiera más complementos. */
  ownedHats: string[];
  hat: string;
  /** Los demás complementos: conseguidos y puesto en cada hueco. Falta en lo guardado antes de ellos. */
  wardrobe?: Partial<Record<Slot, { owned: string[]; worn: string }>>;
  /** Escenas de historia ya vistas; falta si no hay ninguna (o en lo guardado antes de ellas). */
  seen?: string[];
  /** Amigos encontrados en cada mundo; falta si no hay ninguno (o en lo guardado antes de ellos). */
  friends?: Record<string, string[]>;
  /** Muebles de la madriguera: conseguidos y colocado en cada hueco. Falta en lo guardado antes de ella. */
  den?: Partial<Record<DenSlot, { owned: string[]; placed: string }>>;
}

export function encodeProgress(state: GameState): SavedProgress {
  const worlds: Record<string, SavedWorldProgress> = {};
  for (const [id, progress] of state.worlds) {
    worlds[id] = { stars: [...progress.stars], pending: [...progress.pending], ...(progress.medal ? { medal: true } : {}) };
  }
  const wardrobe: SavedProgress['wardrobe'] = {};
  for (const slot of SLOTS) if (slot !== 'hat') wardrobe[slot] = { owned: [...state.owned[slot]], worn: state.outfit[slot] };
  const friends = Object.fromEntries([...state.friends].filter(([, found]) => found.size > 0).map(([id, found]) => [id, [...found]]));
  const den: SavedProgress['den'] = {};
  for (const slot of DEN_SLOTS) den[slot] = { owned: [...state.den.owned[slot]], placed: state.den.placed[slot] };
  return {
    worlds,
    cookies: state.cookies,
    ownedHats: [...state.owned.hat],
    hat: state.outfit.hat,
    wardrobe,
    den,
    ...(state.seen.size > 0 ? { seen: [...state.seen] } : {}),
    ...(Object.keys(friends).length > 0 ? { friends } : {}),
  };
}

/** Lee los complementos de un hueco; lo que no esté en el catálogo se ignora. */
function decodeSlot(state: GameState, slot: Slot, owned: unknown, worn: unknown): void {
  if (Array.isArray(owned)) for (const id of owned as unknown[]) if (isItem(slot, id)) state.owned[slot].add(id);
  if (isItem(slot, worn)) wearItem(state, slot, worn);
}

/** Nombres cortos: lo demás es basura. */
const isName = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= 64;

/** Lee los amigos. Se guardan también los que esta versión no conoce (p. ej. de un mundo de otra rama). */
function decodeFriends(state: GameState, raw: unknown): void {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return;
  for (const [world, found] of Object.entries(raw)) {
    if (!isName(world) || !Array.isArray(found)) continue;
    const names = (found as unknown[]).filter(isName);
    if (names.length > 0) state.friends.set(world, new Set(names));
  }
}

/** Lee los muebles; lo que no esté en el catálogo se ignora. */
function decodeDen(state: GameState, raw: unknown): void {
  if (typeof raw !== 'object' || raw === null) return;
  const saved = raw as Partial<Record<DenSlot, { owned?: unknown; placed?: unknown } | null>>;
  for (const slot of DEN_SLOTS) {
    const owned = saved[slot]?.owned;
    const placed = saved[slot]?.placed;
    if (Array.isArray(owned)) for (const id of owned as unknown[]) if (isDenItem(slot, id)) state.den.owned[slot].add(id);
    if (isDenItem(slot, placed)) placeItem(state.den, slot, placed);
  }
}

const isLevel = (v: unknown, world: WorldShape): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= world.levelCount;

/** Lee estrellas, pendientes y medalla de un mundo; lo que no sea válido se ignora. */
function decodeWorld(state: GameState, world: WorldShape, stars: unknown, pending: unknown, medal?: unknown): void {
  const progress = worldProgress(state, world.id);
  if (Array.isArray(stars)) {
    for (const pair of stars) {
      if (!Array.isArray(pair)) continue;
      const [level, value] = pair as unknown[];
      if (!isLevel(level, world) || typeof value !== 'number' || !Number.isFinite(value)) continue;
      progress.stars.set(level, Math.max(1, Math.min(3, Math.round(value))));
    }
  }
  if (Array.isArray(pending)) {
    for (const level of pending) if (isLevel(level, world) && !progress.stars.has(level)) progress.pending.add(level);
  }
  progress.medal = medal === true;
  if (progress.stars.size === 0 && progress.pending.size === 0 && !progress.medal) state.worlds.delete(world.id);
}

/**
 * Mundos que no están en el registro (p. ej. uno que solo existe en otra rama de desarrollo): se
 * conserva su progreso, con este tope de niveles, para no perderlo al guardar.
 */
const UNKNOWN_WORLD_MAX_LEVEL = 99;

/**
 * Estado a partir de lo guardado, con los mundos `worlds` (los registrados). Lo que no sea válido se
 * ignora; con basura total sale un estado nuevo.
 */
export function decodeProgress(raw: unknown, worlds: readonly WorldShape[] = WORLDS): GameState {
  const state = createGameState();
  if (typeof raw !== 'object' || raw === null) return state;
  const r = raw as Record<string, unknown>;

  if (typeof r.worlds === 'object' && r.worlds !== null && !Array.isArray(r.worlds)) {
    const saved = r.worlds as Record<string, unknown>;
    for (const [id, w] of Object.entries(saved)) {
      if (typeof w !== 'object' || w === null) continue;
      const world = worlds.find((known) => known.id === id) ?? { id, levelCount: UNKNOWN_WORLD_MAX_LEVEL };
      const { stars, pending, medal } = w as Record<string, unknown>;
      decodeWorld(state, world, stars, pending, medal);
    }
  } else {
    const legacy = worlds.find((w) => w.id === LEGACY_WORLD);
    if (legacy) decodeWorld(state, legacy, r.stars, r.pending);
  }
  if (typeof r.cookies === 'number' && Number.isFinite(r.cookies)) state.cookies = Math.max(0, Math.floor(r.cookies));
  decodeSlot(state, 'hat', r.ownedHats, r.hat);
  if (typeof r.wardrobe === 'object' && r.wardrobe !== null) {
    const saved = r.wardrobe as Partial<Record<Slot, { owned?: unknown; worn?: unknown } | null>>;
    for (const slot of SLOTS) if (slot !== 'hat') decodeSlot(state, slot, saved[slot]?.owned, saved[slot]?.worn);
  }
  if (Array.isArray(r.seen)) for (const id of r.seen) if (isName(id)) state.seen.add(id);
  decodeFriends(state, r.friends);
  decodeDen(state, r.den);
  return state;
}
