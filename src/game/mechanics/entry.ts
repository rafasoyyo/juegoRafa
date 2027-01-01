/** Forma de las altas de un mundo que no dependen de Phaser (`mundo-N/data.ts`). */

import type { Recipe } from '../audio/layers';
import type { TrackSource } from '../audio/score';
import type { SfxOptions } from '../audio/sfx';
import type { Reach, Spawner } from '../enemies/enemy-layout';
import type { FeatureShape } from '../features/feature';
import type { Ambient } from '../levels/ambients';
import type { ChallengeShape } from '../levels/challenge-shapes';
import type { TouchDropId } from '../levels/touch-drops';

export type ChallengeShapes<K extends string> = Readonly<Record<K, ChallengeShape>>;

export type EnemyLayouts<K extends string, S extends { kind: string }> = {
  readonly [T in K]: {
    /** Coloca el enemigo en un tramo libre. */
    spawn: Spawner<Extract<S, { kind: T }>>;
    /** Lo que puede ocupar en algún momento. */
    reach(e: Extract<S, { kind: T }>): Reach;
  };
};

/** Cada entrada se crea con `feature` (`features/feature.ts`). */
export type FeatureShapes<K extends string> = Readonly<Record<K, FeatureShape>>;

/** El `id` se comprueba en las pruebas: es la propia clave. */
export type AmbientDefs<K extends string> = Readonly<Record<K, Ambient>>;

export type SfxRecipes<K extends string> = Readonly<Record<K, (opts: SfxOptions) => Recipe>>;

export type TrackSources<K extends string> = Readonly<Record<K, TrackSource>>;

/** Dibujo de `public/assets/svg/<file>.svg`; su textura se llama `key` (por defecto, como el archivo). */
export interface SvgAsset {
  file: string;
  key?: string;
  width: number;
  height?: number;
  /** Se ve también fuera de su mundo (la medalla y el icono del selector): se carga al arrancar. */
  common?: boolean;
  /** Lo que suelta al tocarlo, si es del paisaje (`levels/touch-drops.ts`). */
  drop?: TouchDropId;
}
