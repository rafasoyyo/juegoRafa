/** Altas del mundo 10: los nombres de sus mecánicas. Sin importar valores: los tipos comunes lo cargan. */

import type { MotionSpawn } from '../../enemies/motions/motions';

/** Retos del recorrido. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const CHALLENGE_KINDS = ['gears', 'light-bridge', 'steam-train', 'factory-belt'] as const;

/** Enemigos. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const ENEMY_KINDS = ['windup-mouse', 'lamp-moth', 'steam-cart', 'valve', 'drop-hammer', 'iron-bull'] as const;

/** Enemigo colocado en el nivel: una unión de `MotionSpawn<'…'>` (`enemies/motions/motions.ts`), uno por enemigo. */
export type EnemySpawn = { [K in (typeof ENEMY_KINDS)[number]]: MotionSpawn<K> }[(typeof ENEMY_KINDS)[number]];

/** Novedades de nivel (`features/feature.ts`): cada nombre es su clave en el JSON del nivel. Con su entrada en `data.ts` y en `views.ts`. */
export const FEATURE_KINDS = ['cintas', 'ruedas', 'relojes', 'maquinista'] as const;

/** Paisajes. Cada uno necesita su entrada en `data.ts`. */
export const AMBIENT_IDS = ['molino-agua', 'mina', 'via-tren', 'estacion', 'fabrica-telas', 'altos-hornos', 'esclusas', 'puente-hierro', 'invernadero-cristal', 'central-electrica', 'ciudad-iluminada', 'taller-cohete'] as const;

/** Metas del mapa y finales, con el prefijo del mundo. Cada uno necesita su entrada en `views.ts`. */
export const GOAL_KINDS = ['inventos-clock'] as const;
export const FINALE_KINDS = ['inventos-strikes'] as const;

/** Efectos de sonido, con el prefijo del mundo. Cada uno necesita su receta en `data.ts`. */
export const SFX_NAMES = ['inventos-engranaje', 'inventos-encaja', 'inventos-corriente', 'inventos-chispa', 'inventos-luz', 'inventos-tictac', 'inventos-silbato', 'inventos-vapor', 'inventos-campana', 'inventos-martillo', 'inventos-chapuzon'] as const;

/** Melodías del nivel, con el prefijo del mundo. Cada una necesita su partitura en `data.ts`; la elige `music` en la definición del mundo. */
export const TRACK_IDS = ['inventos-nivel'] as const;
