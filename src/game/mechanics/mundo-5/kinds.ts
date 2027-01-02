/** Altas del mundo 5: los nombres de sus mecánicas. Sin importar valores: los tipos comunes lo cargan. */

import type { MotionSpawn } from '../../enemies/motions/motions';

/** Retos del recorrido. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const CHALLENGE_KINDS = ['sign-door', 'scribe-bridge', 'nile-boat', 'temple-slabs'] as const;

/** Enemigos. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const ENEMY_KINDS = ['nile-croc', 'pied-kingfisher', 'scarab', 'cobra', 'dust-devil', 'nile-kite'] as const;

/** Enemigo colocado en el nivel: una unión de `MotionSpawn<'…'>` (`enemies/motions/motions.ts`), uno por enemigo. */
export type EnemySpawn = { [K in (typeof ENEMY_KINDS)[number]]: MotionSpawn<K> }[(typeof ENEMY_KINDS)[number]];

/** Novedades de nivel (`features/feature.ts`): cada nombre es su clave en el JSON del nivel. Con su entrada en `data.ts` y en `views.ts`. */
export const FEATURE_KINDS = ['empujables', 'escriba'] as const;

/** Paisajes. Cada uno necesita su entrada en `data.ts`. */
export const AMBIENT_IDS = ['delta-nilo', 'papiros', 'aldea-adobe', 'palmeral', 'cantera-caliza', 'embarcadero-nilo', 'desierto-rojo', 'templo-columnas', 'jardin-templo', 'taller-escriba', 'rampa-obra', 'pie-piramide'] as const;

/** Metas del mapa y finales, con el prefijo del mundo. Cada uno necesita su entrada en `views.ts`. */
export const GOAL_KINDS = ['egipto-pyramid-blocks'] as const;
export const FINALE_KINDS = ['egipto-pyramid'] as const;

/** Efectos de sonido, con el prefijo del mundo. Cada uno necesita su receta en `data.ts`. */
export const SFX_NAMES = ['egipto-arpa', 'egipto-vela', 'egipto-chapuzon', 'egipto-cesto', 'egipto-silbido', 'egipto-arrastre', 'egipto-tope'] as const;

/** Melodías del nivel, con el prefijo del mundo. Cada una necesita su partitura en `data.ts`; la elige `music` en la definición del mundo. */
export const TRACK_IDS = ['egipto-nivel'] as const;
