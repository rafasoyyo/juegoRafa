/**
 * Texturas que necesita cada mundo, sacadas de su definición: los enemigos, el castillo, los paisajes de sus
 * niveles, los adornos del mapa y sus dibujos propios (`mechanics/mundo-N/data.ts`, que llevan su prefijo).
 * Un mundo no tiene que declarar nada más. TypeScript puro.
 */

import { castleTexture } from '../castle/castle';
import type { EnemyKind } from '../enemies/enemy-layout';
import { AMBIENTS, DECOR_TEXTURES, DECOR_USES, type DecorTexture } from '../levels/ambients';
import type { AmbientId } from '../levels/types';
import { WORLD_SVGS } from '../mechanics/data';
import type { SvgAsset } from '../mechanics/entry';
import type { WorldDef } from './types';

/** Dibujos que usan algunos mundos y que no se cargan al arrancar. Cualquier mundo puede usarlos. */
const LIBRARY: readonly SvgAsset[] = [
  { file: 'crab', width: 96, height: 62 },
  { file: 'trex', width: 280, height: 136 },
  { file: 'ptero', width: 150, height: 45 },
  { file: 'volcano-small', width: 120, height: 66 },
  { file: 'lava-rock', width: 56 },
  { file: 'castle', width: 260, height: 240 },
  { file: 'nest', width: 260, height: 240 },
];

/** Los que usa un enemigo de los mundos 1 a 3. El erizo, la abeja y la rana salen también en las pruebas: son comunes. */
const ENEMY_TEXTURES: Partial<Record<EnemyKind, readonly string[]>> = {
  crab: ['crab'],
  trex: ['trex'],
  ptero: ['ptero'],
  volcano: ['volcano-small', 'lava-rock'],
};

export interface WorldTextures {
  svgs: SvgAsset[];
  decor: DecorTexture[];
  /** Cielos de sus paisajes. */
  skies: AmbientId[];
}

export const svgKey = (a: SvgAsset): string => a.key ?? a.file;

const isDecor = (key: string): key is DecorTexture => (DECOR_TEXTURES as readonly string[]).includes(key);

export function worldTextures(def: WorldDef): WorldTextures {
  const skies = [...new Set([...def.levels.map((l) => l.ambient), ...(def.castle ? [def.castle.ambient] : [])])];
  const keys = new Set<string>([castleTexture(def.castle), ...def.map.decor.map((d) => d.key)]);
  for (const { kind } of def.enemies.kinds) for (const key of ENEMY_TEXTURES[kind] ?? []) keys.add(key);
  if (def.horizonRainbow) keys.add('decor-rainbow');
  if (def.prologue) keys.add('decor-burrow');
  for (const id of skies) {
    const ambient = AMBIENTS[id];
    for (const key of DECOR_USES[ambient.decor]) keys.add(key);
    if (ambient.volcano) keys.add('decor-volcano');
    for (const plant of ambient.plants ?? []) keys.add(plant.key);
  }
  const own = WORLD_SVGS.filter((a) => !a.common && svgKey(a).startsWith(`${def.id}-`));
  return { svgs: [...LIBRARY.filter((a) => keys.has(svgKey(a))), ...own], decor: [...keys].filter(isDecor), skies };
}
