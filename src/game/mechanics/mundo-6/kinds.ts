/** Altas del mundo 6: los nombres de sus mecánicas. Sin importar valores: los tipos comunes lo cargan. */

import type { MotionSpawn } from '../../enemies/motions/motions';

/** Retos del recorrido. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const CHALLENGE_KINDS = ['legion-rows', 'arch-stones', 'market-cart', 'market-boat', 'road-slabs'] as const;

/** Enemigos. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const ENEMY_KINDS = ['harbor-rat', 'magpie', 'goose', 'amphora', 'boar', 'guard-dog'] as const;

/** Enemigo colocado en el nivel: una unión de `MotionSpawn<'…'>` (`enemies/motions/motions.ts`), uno por enemigo. */
export type EnemySpawn = { [K in (typeof ENEMY_KINDS)[number]]: MotionSpawn<K> }[(typeof ENEMY_KINDS)[number]];

/** Novedades de nivel (`features/feature.ts`): cada nombre es su clave en el JSON del nivel. Con su entrada en `data.ts` y en `views.ts`. */
export const FEATURE_KINDS = ['caminos', 'ingeniera'] as const;

/** Paisajes. Cada uno necesita su entrada en `data.ts`. */
export const AMBIENT_IDS = ['puerto-romano', 'calzada', 'mercado-romano', 'olivares', 'campamento', 'alfareria', 'puente-romano', 'acueducto-obras', 'colina-pinos', 'termas', 'foro', 'plaza-fuente'] as const;

/** Metas del mapa y finales, con el prefijo del mundo. Cada uno necesita su entrada en `views.ts`. */
export const GOAL_KINDS = ['roma-aqueduct'] as const;
export const FINALE_KINDS = ['roma-fountain'] as const;

/** Efectos de sonido, con el prefijo del mundo. Cada uno necesita su receta en `data.ts`. */
export const SFX_NAMES = ['roma-tambor', 'roma-flauta', 'roma-martillo', 'roma-agua', 'roma-gota', 'roma-chapuzon', 'roma-graznido', 'roma-grunido'] as const;

/** Melodías del nivel, con el prefijo del mundo. Cada una necesita su partitura en `data.ts`; la elige `music` en la definición del mundo. */
export const TRACK_IDS = ['roma-nivel'] as const;
