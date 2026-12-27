/** Altas del mundo 4: los nombres de sus mecánicas. Sin importar valores: los tipos comunes lo cargan. */

/** Retos del recorrido. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const CHALLENGE_KINDS = ['trunk', 'hand-door', 'mammoth', 'ice-floes'] as const;

/** Enemigos. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const ENEMY_KINDS = [] as const;

/** Enemigo colocado en el nivel: una unión de `MotionSpawn<'…'>` (`enemies/motions/motions.ts`), uno por enemigo. */
export type EnemySpawn = never;

/** Novedades de nivel (`features/feature.ts`): cada nombre es su clave en el JSON del nivel. Con su entrada en `data.ts` y en `views.ts`. */
export const FEATURE_KINDS = ['penumbra'] as const;

/** Paisajes. Cada uno necesita su entrada en `data.ts`. */
export const AMBIENT_IDS = [] as const;

/** Metas del mapa y finales, con el prefijo del mundo. Cada uno necesita su entrada en `views.ts`. */
export const GOAL_KINDS = [] as const;
export const FINALE_KINDS = [] as const;

/** Efectos de sonido, con el prefijo del mundo. Cada uno necesita su receta en `data.ts`. */
export const SFX_NAMES = ['prehistoria-madera', 'prehistoria-palmo', 'prehistoria-soplo', 'prehistoria-hierba', 'prehistoria-resoplido', 'prehistoria-mamut', 'prehistoria-hielo', 'prehistoria-nieve', 'prehistoria-llama'] as const;
