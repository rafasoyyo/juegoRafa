/** Altas del mundo 5: los datos de sus mecánicas. TypeScript puro (sin Phaser). */

import { hz, tone } from '../../audio/layers';
import { huecoShape, paredShape, piedrasShape, transporteShape } from '../../challenges/pieces/geometry';
import type { AmbientDefs, ChallengeShapes, EnemyLayouts, FeatureShapes, SfxRecipes, SvgAsset, TrackSources } from '../entry';
import type { AMBIENT_IDS, CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, SFX_NAMES, TRACK_IDS } from './kinds';
import { NILE_BOAT } from './nile-boat';
import { SCRIBE_BRIDGE } from './scribe-bridge';
import { SIGN_DOOR } from './sign-door';
import { TEMPLE_SLABS } from './temple-slabs';

/** Cuerdas del arpa: cada signo que se enciende, una más aguda. */
const HARP_NOTES = ['C5', 'D5', 'E5', 'G5', 'A5'];

/** Zona y tiempo de calma de cada reto. */
export const CHALLENGES: ChallengeShapes<(typeof CHALLENGE_KINDS)[number]> = {
  'sign-door': paredShape(SIGN_DOOR),
  'scribe-bridge': huecoShape(SCRIBE_BRIDGE),
  'nile-boat': transporteShape(NILE_BOAT),
  'temple-slabs': piedrasShape(TEMPLE_SLABS),
};

/** Colocación y alcance de cada enemigo. */
export const ENEMIES: EnemyLayouts<(typeof ENEMY_KINDS)[number], EnemySpawn> = {};

/** Lectura, reglas y salto de cada novedad de nivel. */
export const FEATURES: FeatureShapes<(typeof FEATURE_KINDS)[number]> = {};

export const AMBIENTS: AmbientDefs<(typeof AMBIENT_IDS)[number]> = {
  // El delta al amanecer: papiros verdes a lo lejos y caliza clara bajo los pies.
  'delta-nilo': {
    id: 'delta-nilo',
    sky: [[0, '#7DB6D6'], [0.55, '#F5DCC4'], [1, '#FCE3A6']],
    hillLight: 0xc3cf8f,
    hill: 0x9bb86c,
    grass: 0xf8e2af,
    grassDark: 0xdbb673,
    earth: 0xb9854a,
    cloud: { tint: 0xfff3e2, alpha: 0.8 },
    decor: 'plain',
    platform: 'slab',
    ground: 'sand',
  },
};

export const SFX: SfxRecipes<(typeof SFX_NAMES)[number]> = {
  // Cuerda de arpa. `index`: el signo que se enciende (0, 1, 2…).
  'egipto-arpa': ({ index = 0 }) => {
    const f = hz(HARP_NOTES[Math.max(0, Math.min(HARP_NOTES.length - 1, Math.round(index)))]!);
    return { layers: [tone(0, 0.5, 'triangle', f, 0.32, 0.006), tone(0, 0.22, 'sine', f * 2, 0.14, 0.006)] };
  },
  // La vela sube y se hincha: roce de lona y un soplo de viento.
  'egipto-vela': () => ({
    layers: [
      { kind: 'noise', start: 0, dur: 0.75, gain: 0.2, attack: 0.2, filterHz: 900, q: 0.8 },
      { kind: 'noise', start: 0.6, dur: 0.4, gain: 0.26, attack: 0.03, filterHz: 420, q: 0.7 },
    ],
  }),
  // Una losa que se hunde: el golpe en el agua y dos burbujas.
  'egipto-chapuzon': () => ({
    layers: [
      { kind: 'noise', start: 0, dur: 0.35, gain: 0.26, attack: 0.012, filterHz: 700, q: 0.7 },
      tone(0.2, 0.12, 'sine', [[0, 260], [0.1, 420]], 0.14, 0.01),
      tone(0.34, 0.12, 'sine', [[0, 320], [0.1, 520]], 0.1, 0.01),
    ],
  }),
};

/** Partitura de cada melodía: bucle de compases de 4 pulsos en Do mayor pentatónico (`audio/score.ts`). */
export const TRACKS: TrackSources<(typeof TRACK_IDS)[number]> = {};

/** Dibujos de `public/assets/svg/` que solo usa este mundo, con el tamaño en que se cargan. */
export const SVGS: readonly SvgAsset[] = [
  { file: 'egipto-signos', width: 768, height: 512 },
  { file: 'egipto-barca', width: 504, height: 189 },
  { file: 'egipto-vela', width: 225, height: 141 },
  { file: 'egipto-barquero', width: 154, height: 330 },
  { file: 'egipto-barquero-cabeza', width: 75, height: 95 },
  // El icono del selector se ve desde otros mundos.
  { file: 'egipto-piramide', width: 192, common: true },
];
