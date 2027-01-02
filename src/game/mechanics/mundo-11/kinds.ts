/** Altas del mundo 11: los nombres de sus mecánicas. Sin importar valores: los tipos comunes lo cargan. */

import type { MotionSpawn } from '../../enemies/motions/motions';

/** Retos del recorrido. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const CHALLENGE_KINDS = ['arrow-robot', 'ship-lights', 'shuttle', 'asteroids'] as const;

/** Enemigos. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const ENEMY_KINDS = ['cargo-rover', 'eye-probe', 'satellite', 'meteor', 'patrol-bot', 'little-comet'] as const;

/** Enemigo colocado en el nivel: una unión de `MotionSpawn<'…'>` (`enemies/motions/motions.ts`), uno por enemigo. */
export type EnemySpawn = { [K in (typeof ENEMY_KINDS)[number]]: MotionSpawn<K> }[(typeof ENEMY_KINDS)[number]];

/** Novedades de nivel (`features/feature.ts`): cada nombre es su clave en el JSON del nivel. Con su entrada en `data.ts` y en `views.ts`. */
export const FEATURE_KINDS = ['gravedad', 'flotantes', 'constelaciones', 'despegue'] as const;

/** Paisajes. Cada uno necesita su entrada en `data.ts`. */
export const AMBIENT_IDS = ['base-lanzamiento', 'estacion-espacial', 'invernadero-espacial', 'crateres-luna', 'cara-oculta', 'asteroides', 'planeta-rojo', 'luna-hielo', 'planeta-anillos', 'nebulosa', 'cola-cometa', 'puerta-constelaciones'] as const;

/** Metas del mapa y finales, con el prefijo del mundo. Cada uno necesita su entrada en `views.ts`. */
export const GOAL_KINDS = ['universo-constellation'] as const;
export const FINALE_KINDS = ['universo-constellation'] as const;

/** Efectos de sonido, con el prefijo del mundo. Cada uno necesita su receta en `data.ts`. */
export const SFX_NAMES = ['universo-paso', 'universo-bateria', 'universo-luz', 'universo-apaga', 'universo-pista', 'universo-saludo', 'universo-motor', 'universo-fuuu', 'universo-flota', 'universo-pitido', 'universo-estrella', 'universo-despegue', 'universo-polvo'] as const;

/** Melodías del nivel, con el prefijo del mundo. Cada una necesita su partitura en `data.ts`; la elige `music` en la definición del mundo. */
export const TRACK_IDS = ['universo-nivel'] as const;
