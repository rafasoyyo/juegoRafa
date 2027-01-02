/** Altas del mundo 12: los nombres de sus mecánicas. Sin importar valores: los tipos comunes lo cargan. */

import type { MotionSpawn } from '../../enemies/motions/motions';

/** Retos del recorrido. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const CHALLENGE_KINDS = ['teach-robot', 'fix-robot', 'predict-robot', 'secret-rule'] as const;

/** Enemigos. Cada uno necesita su entrada en `data.ts` y en `views.ts`. */
export const ENEMY_KINDS = ['glitch-bug', 'winged-mail', 'spark', 'lost-drone', 'vacuum-bot', 'claw-arm'] as const;

/** Enemigo colocado en el nivel: una unión de `MotionSpawn<'…'>` (`enemies/motions/motions.ts`), uno por enemigo. */
export type EnemySpawn = { [K in (typeof ENEMY_KINDS)[number]]: MotionSpawn<K> }[(typeof ENEMY_KINDS)[number]];

/** Novedades de nivel (`features/feature.ts`): cada nombre es su clave en el JSON del nivel. Con su entrada en `data.ts` y en `views.ts`. */
export const FEATURE_KINDS = ['companero', 'fotos', 'despertar'] as const;

/** Paisajes. Cada uno necesita su entrada en `data.ts`. */
export const AMBIENT_IDS = [
  'recuerdo-arcoiris', 'recuerdo-rio', 'recuerdo-volcan', 'recuerdo-hoguera', 'recuerdo-nilo', 'recuerdo-arcos',
  'recuerdo-azulejos', 'recuerdo-castillo', 'recuerdo-talleres', 'recuerdo-reloj', 'recuerdo-estrellas', 'sala-observatorio',
] as const;

/** Metas del mapa y finales, con el prefijo del mundo. Cada uno necesita su entrada en `views.ts`. */
export const GOAL_KINDS = ['ia-memories'] as const;
export const FINALE_KINDS = ['ia-rainbow'] as const;

/** Efectos de sonido, con el prefijo del mundo. Cada uno necesita su receta en `data.ts`. */
export const SFX_NAMES = ['ia-pitido', 'ia-duda', 'ia-gracias', 'ia-recuerdo', 'ia-tarjeta', 'ia-luz', 'ia-dron', 'ia-foto', 'ia-boton', 'ia-chispa', 'ia-garra', 'ia-hundir'] as const;

/** Melodías del nivel, con el prefijo del mundo. Cada una necesita su partitura en `data.ts`; la elige `music` en la definición del mundo. */
export const TRACK_IDS = ['ia-nivel'] as const;
