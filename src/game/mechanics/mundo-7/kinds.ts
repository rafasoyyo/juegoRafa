/** Altas del mundo 7: los nombres de sus mecánicas. Sin importar valores: los tipos comunes lo cargan. */

import type { MotionSpawn } from '../../enemies/motions/motions';

/** Retos del recorrido. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const CHALLENGE_KINDS = ['souk-scale', 'coin-gate', 'caravan', 'wooden-caravan', 'fountain-tiles'] as const;

/** Enemigos. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const ENEMY_KINDS = ['jerboa', 'locust', 'scorpion', 'brazier', 'falcon', 'water-peacock'] as const;

/** Enemigo colocado en el nivel: una unión de `MotionSpawn<'…'>` (`enemies/motions/motions.ts`), uno por enemigo. */
export type EnemySpawn = { [K in (typeof ENEMY_KINDS)[number]]: MotionSpawn<K> }[(typeof ENEMY_KINDS)[number]];

/** Novedades de nivel (`features/feature.ts`): cada nombre es su clave en el JSON del nivel. Con su entrada en `data.ts` y en `views.ts`. */
export const FEATURE_KINDS = ['surtidores', 'melodia', 'sabia'] as const;

/** Paisajes. Cada uno necesita su entrada en `data.ts`. */
export const AMBIENT_IDS = ['dunas', 'oasis', 'camino-caravanas', 'murallas-rojas', 'zoco', 'callejas-noche', 'huerta-norias', 'patio-naranjos', 'taller-azulejos', 'jardin-surtidores', 'observatorio-estrellas', 'patio-cupula'] as const;

/** Metas del mapa y finales, con el prefijo del mundo. Cada uno necesita su entrada en `views.ts`. */
export const GOAL_KINDS = ['arabes-star'] as const;
export const FINALE_KINDS = ['arabes-dome'] as const;

/** Efectos de sonido, con el prefijo del mundo. Cada uno necesita su receta en `data.ts`. */
export const SFX_NAMES = [
  'arabes-laud',
  'arabes-agua',
  'arabes-borboteo',
  'arabes-chapuzon',
  'arabes-moneda',
  'arabes-monedas',
  'arabes-cascabel',
  'arabes-brasas',
  'arabes-halcon',
  'arabes-pavo',
] as const;

/** Melodías del nivel, con el prefijo del mundo. Cada una necesita su partitura en `data.ts`; la elige `music` en la definición del mundo. */
export const TRACK_IDS = ['arabes-nivel'] as const;
