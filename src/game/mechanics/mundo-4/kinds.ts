/** Altas del mundo 4: los nombres de sus mecánicas. Sin importar valores: los tipos comunes lo cargan. */

import type { MotionSpawn } from '../../enemies/motions/motions';

/** Retos del recorrido. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const CHALLENGE_KINDS = ['trunk', 'hand-door', 'mammoth', 'ice-floes'] as const;

/** Enemigos. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const ENEMY_KINDS = ['woolly-rhino', 'raven', 'icicle', 'cave-bat', 'sabertooth'] as const;

/** Enemigo colocado en el nivel: una unión de `MotionSpawn<'…'>` (`enemies/motions/motions.ts`), uno por enemigo. */
export type EnemySpawn = { [K in (typeof ENEMY_KINDS)[number]]: MotionSpawn<K> }[(typeof ENEMY_KINDS)[number]];

/** Novedades de nivel (`features/feature.ts`): cada nombre es su clave en el JSON del nivel. Con su entrada en `data.ts` y en `views.ts`. */
export const FEATURE_KINDS = ['penumbra'] as const;

/** Paisajes. Cada uno necesita su entrada en `data.ts`. */
export const AMBIENT_IDS = ['cueva-pinturas', 'tundra', 'abedules', 'rio-helado', 'pradera-mamuts', 'abrigo-roca', 'ventisca', 'glaciar', 'cueva-hielo', 'cantera-silex', 'desfiladero', 'campamento-clan'] as const;

/** Metas del mapa y finales, con el prefijo del mundo. Cada uno necesita su entrada en `views.ts`. */
export const GOAL_KINDS = ['prehistoria-hearth-stones'] as const;
export const FINALE_KINDS = ['prehistoria-hearth'] as const;

/** Efectos de sonido, con el prefijo del mundo. Cada uno necesita su receta en `data.ts`. */
export const SFX_NAMES = ['prehistoria-madera', 'prehistoria-palmo', 'prehistoria-soplo', 'prehistoria-hierba', 'prehistoria-resoplido', 'prehistoria-mamut', 'prehistoria-hielo', 'prehistoria-nieve', 'prehistoria-llama', 'prehistoria-crujido', 'prehistoria-rotura', 'prehistoria-olfateo'] as const;

/** Melodías del nivel, con el prefijo del mundo. Cada una necesita su partitura en `data.ts`; la elige `music` en la definición del mundo. */
export const TRACK_IDS = ['prehistoria-nivel'] as const;
