/** Altas del mundo 8: los nombres de sus mecánicas. Sin importar valores: los tipos comunes lo cargan. */

import type { MotionSpawn } from '../../enemies/motions/motions';

/** Retos del recorrido. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const CHALLENGE_KINDS = ['split-shield', 'drawbridge', 'feast-cake', 'giant-board'] as const;

/** Enemigos. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const ENEMY_KINDS = ['ram', 'dragonfly', 'dummy', 'hay-bale', 'dragon-kite', 'walking-armor'] as const;

/** Enemigo colocado en el nivel: una unión de `MotionSpawn<'…'>` (`enemies/motions/motions.ts`), uno por enemigo. */
export type EnemySpawn = { [K in (typeof ENEMY_KINDS)[number]]: MotionSpawn<K> }[(typeof ENEMY_KINDS)[number]];

/** Novedades de nivel (`features/feature.ts`): cada nombre es su clave en el JSON del nivel. Con su entrada en `data.ts` y en `views.ts`. */
export const FEATURE_KINDS = ['caballo', 'escudero'] as const;

/** Paisajes. Cada uno necesita su entrada en `data.ts`. */
export const AMBIENT_IDS = ['aldea-medieval', 'molino-viento', 'prado-torneo', 'bosque-robles', 'puente-piedra', 'posada-noche', 'vinedos', 'ruinas-niebla', 'taller-estandartes', 'cocinas', 'muralla', 'patio-armas'] as const;

/** Metas del mapa y finales, con el prefijo del mundo. Cada uno necesita su entrada en `views.ts`. */
export const GOAL_KINDS = ['caballeros-round-table'] as const;
export const FINALE_KINDS = ['caballeros-banquet'] as const;

/** Efectos de sonido, con el prefijo del mundo. Cada uno necesita su receta en `data.ts`. */
export const SFX_NAMES = ['caballeros-casco', 'caballeros-relincho', 'caballeros-trompeta', 'caballeros-laud', 'caballeros-cadena', 'caballeros-anilla', 'caballeros-tela', 'caballeros-lata', 'caballeros-chapuzon'] as const;

/** Melodías del nivel, con el prefijo del mundo. Cada una necesita su partitura en `data.ts`; la elige `music` en la definición del mundo. */
export const TRACK_IDS = ['caballeros-nivel'] as const;
