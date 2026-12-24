/** Altas del mundo 11: los nombres de sus mecánicas. Sin importar valores: los tipos comunes lo cargan. */

/** Retos del recorrido. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const CHALLENGE_KINDS = [] as const;

/** Enemigos. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const ENEMY_KINDS = [] as const;

/** Enemigo colocado en el nivel: una unión de `{ kind: '…'; stretch: Stretch; … }`. */
export type EnemySpawn = never;

/** Paisajes. Cada uno necesita su entrada en `data.ts`. */
export const AMBIENT_IDS = [] as const;

/** Metas del mapa y finales, con el prefijo del mundo. Cada uno necesita su entrada en `views.ts`. */
export const GOAL_KINDS = [] as const;
export const FINALE_KINDS = [] as const;

/** Efectos de sonido, con el prefijo del mundo. Cada uno necesita su receta en `data.ts`. */
export const SFX_NAMES = [] as const;
