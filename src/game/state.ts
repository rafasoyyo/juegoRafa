/**
 * Estado del juego en memoria: progreso de cada mundo, galletas y complementos.
 * TypeScript puro (sin Phaser) para poder probarlo y, en la fase 3, guardarlo en Firestore.
 *
 * Un nivel se identifica por su mundo y su número dentro de él (1..`levelCount`). Las galletas y los
 * complementos son del perfil, compartidos por todos los mundos.
 */

import { createDen, type Den } from './den/den';
import { isItem, ITEMS, itemPrice, SLOTS, START_OUTFIT, withItem, type ItemId, type Outfit, type Slot } from './outfit';

/** Identificador de un mundo (p. ej. `arcoiris`); los mundos se registran en `src/game/worlds/`. */
export type WorldId = string;

/** Lo que el progreso necesita saber de un mundo: su id y cuántos niveles tiene. */
export interface WorldShape {
  id: WorldId;
  levelCount: number;
}


/** `open`: se puede jugar sin ser el que toca (con todo abierto o tras jugar salteado). */
export type LevelStatus = 'done' | 'pending' | 'current' | 'open' | 'locked';

/** Progreso de un mundo. */
export interface WorldProgress {
  /** Mejor puntuación en estrellas de cada nivel completado (1..3). Un nivel está hecho si está aquí. */
  stars: Map<number, number>;
  /** Niveles jugados hasta la bandera sin superar su prueba. Nunca contiene un nivel hecho. */
  pending: Set<number>;
  /** Medalla del castillo del mundo: se gana al terminar el castillo y no se pierde. */
  medal: boolean;
}

export interface GameState {
  /** Progreso de cada mundo jugado; un mundo sin entrada no se ha empezado. */
  worlds: Map<WorldId, WorldProgress>;
  cookies: number;
  /** Complementos conseguidos en cada hueco. */
  owned: Record<Slot, Set<ItemId>>;
  /** Lo que Rufo lleva puesto; siempre son complementos conseguidos. */
  outfit: Outfit;
  /** Escenas de historia ya vistas (p. ej. `prologo:arcoiris`): solo una marca por escena. */
  seen: Set<string>;
  /** Amigos encontrados en cada mundo, por su nombre (`friends/friends.ts`). */
  friends: Map<WorldId, Set<string>>;
  /** Muebles de la madriguera: conseguidos y colocados. */
  den: Den;
  /**
   * Todo abierto con el gesto oculto de la pantalla de inicio. Es del juego en marcha, no del perfil: ni se
   * guarda ni cambia al elegir otro, y al recargar vuelve a `false`.
   */
  openAll: boolean;
}

export function createWorldProgress(): WorldProgress {
  return { stars: new Map(), pending: new Set(), medal: false };
}

/** Lo que se tiene desde el principio: lo gratis de cada hueco. */
function startOwned(): Record<Slot, Set<ItemId>> {
  const free = (slot: Slot): [Slot, Set<ItemId>] => [slot, new Set(ITEMS[slot].filter((id) => itemPrice(slot, id) === 0))];
  return Object.fromEntries(SLOTS.map(free)) as Record<Slot, Set<ItemId>>;
}

export function createGameState(): GameState {
  return { worlds: new Map(), cookies: 0, owned: startOwned(), outfit: { ...START_OUTFIT }, seen: new Set(), friends: new Map(), den: createDen(), openAll: false };
}

/** Progreso del mundo `world`; si aún no tiene, se crea vacío y se guarda en el estado. */
export function worldProgress(state: GameState, world: WorldId): WorldProgress {
  let progress = state.worlds.get(world);
  if (!progress) {
    progress = createWorldProgress();
    state.worlds.set(world, progress);
  }
  return progress;
}

/** Progreso de un mundo para leerlo, sin crearlo si aún no existe. */
function read(state: GameState, world: WorldId): WorldProgress {
  return state.worlds.get(world) ?? createWorldProgress();
}

/** Un nivel está jugado si está hecho o pendiente. */
function reached(progress: WorldProgress, level: number): boolean {
  return progress.stars.has(level) || progress.pending.has(level);
}

/**
 * Nivel del mundo en el que se pone el zorro: el primero sin jugar; si todos se han jugado, el primer
 * pendiente; `null` si están todos hechos.
 */
export function currentLevel(state: GameState, world: WorldShape): number | null {
  const progress = read(state, world.id);
  for (let level = 1; level <= world.levelCount; level++) {
    if (!reached(progress, level)) return level;
  }
  for (let level = 1; level <= world.levelCount; level++) {
    if (progress.pending.has(level)) return level;
  }
  return null;
}

/** El nivel 1 de cada mundo siempre está desbloqueado; los demás, si el anterior está hecho o pendiente (o con todo abierto). */
export function isUnlocked(state: GameState, world: WorldShape, level: number): boolean {
  if (level < 1 || level > world.levelCount) return false;
  return state.openAll || level === 1 || reached(read(state, world.id), level - 1);
}

export function levelStatus(state: GameState, world: WorldShape, level: number): LevelStatus {
  const progress = read(state, world.id);
  if (progress.stars.has(level)) return 'done';
  if (currentLevel(state, world) === level) return 'current';
  if (progress.pending.has(level)) return 'pending';
  return isUnlocked(state, world, level) ? 'open' : 'locked';
}

export function canPlay(state: GameState, world: WorldShape, level: number): boolean {
  return levelStatus(state, world, level) !== 'locked';
}

/**
 * Estado del castillo de un mundo: cerrado hasta jugar (hecho o pendiente) el último nivel, salvo
 * con todo abierto; abierto hasta ganar la medalla y, después, hecho (se puede volver a jugar).
 */
export type CastleStatus = 'locked' | 'open' | 'done';

export function castleStatus(state: GameState, world: WorldShape): CastleStatus {
  const progress = read(state, world.id);
  if (progress.medal) return 'done';
  return state.openAll || reached(progress, world.levelCount) ? 'open' : 'locked';
}

/** Castillo terminado: siempre da la medalla del mundo (sin estrellas) y suma las galletas. */
export function winMedal(state: GameState, world: WorldId, cookies: number): void {
  worldProgress(state, world).medal = true;
  state.cookies += Math.max(0, Math.floor(cookies));
}

/** Guarda la mejor puntuación en estrellas, suma las galletas y deja el nivel hecho (ya no pendiente). */
export function completeLevel(state: GameState, world: WorldId, level: number, stars: number, cookies: number): void {
  const progress = worldProgress(state, world);
  const clamped = Math.max(1, Math.min(3, Math.round(stars)));
  progress.stars.set(level, Math.max(progress.stars.get(level) ?? 0, clamped));
  progress.pending.delete(level);
  state.cookies += Math.max(0, Math.floor(cookies));
}

/**
 * Fase terminada sin ninguna estrella: solo se suman las galletas. El nivel no queda hecho ni pendiente
 * y no desbloquea el siguiente; si ya estaba hecho, conserva su mejor resultado.
 */
export function finishWithoutStars(state: GameState, cookies: number): void {
  state.cookies += Math.max(0, Math.floor(cookies));
}

/** Se pone un complemento ya conseguido. Devuelve `false` si no lo tiene. */
export function wearItem(state: GameState, slot: Slot, id: ItemId): boolean {
  if (!isItem(slot, id) || !state.owned[slot].has(id)) return false;
  state.outfit = withItem(state.outfit, slot, id);
  return true;
}

/**
 * Parte del precio de un complemento que ya cubren las galletas, de 0 a 1. Con 1 se puede comprar (o ya se
 * tiene); la tienda la dibuja como una píldora que se llena.
 */
export function savedShare(state: GameState, slot: Slot, id: ItemId): number {
  if (state.owned[slot].has(id)) return 1;
  const price = itemPrice(slot, id);
  return price <= 0 ? 1 : Math.min(1, state.cookies / price);
}

/** Si hay galletas para algún complemento que todavía no se tiene (el mapa lo avisa). */
export function canBuySomething(state: GameState): boolean {
  return SLOTS.some((slot) => ITEMS[slot].some((id) => !state.owned[slot].has(id) && savedShare(state, slot, id) >= 1));
}

/**
 * Compra (si hace falta) y se pone un complemento. Si ya lo tiene, solo se lo pone.
 * Devuelve `false`, sin cambiar nada, si no hay galletas suficientes.
 */
export function buyItem(state: GameState, slot: Slot, id: ItemId): boolean {
  if (!isItem(slot, id)) return false;
  if (!state.owned[slot].has(id)) {
    const price = itemPrice(slot, id);
    if (state.cookies < price) return false;
    state.cookies -= price;
    state.owned[slot].add(id);
  }
  return wearItem(state, slot, id);
}

/** Instancia única compartida por las escenas mientras la aplicación siga abierta. */
export const session: GameState = createGameState();
