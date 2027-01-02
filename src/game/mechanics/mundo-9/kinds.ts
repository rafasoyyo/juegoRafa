/** Altas del mundo 9: los nombres de sus mecánicas. Sin importar valores: los tipos comunes lo cargan. */

import type { MotionSpawn } from '../../enemies/motions/motions';

/** Retos del recorrido. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const CHALLENGE_KINDS = ['paint-studio', 'mirror-bridge', 'flying-machine', 'canvases'] as const;

/** Enemigos. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const ENEMY_KINDS = ['lizard', 'air-screw', 'pigeon', 'paint-pot', 'clock-lion', 'roof-cat'] as const;

/** Enemigo colocado en el nivel: una unión de `MotionSpawn<'…'>` (`enemies/motions/motions.ts`), uno por enemigo. */
export type EnemySpawn = { [K in (typeof ENEMY_KINDS)[number]]: MotionSpawn<K> }[(typeof ENEMY_KINDS)[number]];

/** Novedades de nivel (`features/feature.ts`): cada nombre es su clave en el JSON del nivel. Con su entrada en `data.ts` y en `views.ts`. */
export const FEATURE_KINDS = ['alas', 'bocetos', 'pintor'] as const;

/** Paisajes. Cada uno necesita su entrada en `data.ts`. */
export const AMBIENT_IDS = ['colinas-cipreses', 'camino-carros', 'puerta-ciudad', 'mercado-colores', 'talleres', 'canal', 'puente-casas', 'jardin-setos', 'plaza-estatuas', 'tejados', 'andamios', 'cupula'] as const;

/** Metas del mapa y finales, con el prefijo del mundo. Cada uno necesita su entrada en `views.ts`. */
export const GOAL_KINDS = ['renacimiento-notebook'] as const;
export const FINALE_KINDS = ['renacimiento-gears'] as const;

/** Efectos de sonido, con el prefijo del mundo. Cada uno necesita su receta en `data.ts`. */
export const SFX_NAMES = ['renacimiento-pincel', 'renacimiento-verter', 'renacimiento-campana', 'renacimiento-madera', 'renacimiento-lona', 'renacimiento-cuerda', 'renacimiento-papel', 'renacimiento-helice', 'renacimiento-burbuja', 'renacimiento-chapuzon'] as const;

/** Melodías del nivel, con el prefijo del mundo. Cada una necesita su partitura en `data.ts`; la elige `music` en la definición del mundo. */
export const TRACK_IDS = ['renacimiento-nivel'] as const;
