/**
 * Amigos escondidos (spec `hidden-friends`): cada mundo da los suyos, uno por nivel y en orden, en su definición.
 * El dibujo de cada uno es `public/assets/svg/friends/<mundo>/<amigo>.svg`. TypeScript puro (sin Phaser).
 */

import type { GameState, WorldId } from '../state';

/** Nombre del animal: el de su archivo y lo que se guarda en el perfil. */
export type FriendId = string;

/** Lado en px con que se carga el dibujo de un amigo. */
export const FRIEND_TEXTURE = 180;

export const friendKey = (world: WorldId, friend: FriendId): string => `friend-${world}-${friend}`;
export const friendFile = (world: WorldId, friend: FriendId): string => `friends/${world}/${friend}`;

export function hasFriend(state: GameState, world: WorldId, friend: FriendId): boolean {
  return state.friends.get(world)?.has(friend) ?? false;
}

/** Apunta un amigo encontrado. Devuelve `false` si ya estaba. */
export function addFriend(state: GameState, world: WorldId, friend: FriendId): boolean {
  if (hasFriend(state, world, friend)) return false;
  const found = state.friends.get(world) ?? new Set<FriendId>();
  state.friends.set(world, found.add(friend));
  return true;
}

/** Todos los amigos encontrados de los mundos `worlds`, en el orden del álbum. */
export function foundFriends(state: GameState, worlds: readonly { id: WorldId; friends?: readonly FriendId[] }[]): { world: WorldId; friend: FriendId }[] {
  return worlds.flatMap((w) => (w.friends ?? []).filter((f) => hasFriend(state, w.id, f)).map((friend) => ({ world: w.id, friend })));
}
