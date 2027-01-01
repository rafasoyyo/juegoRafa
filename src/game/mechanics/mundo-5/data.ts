/** Altas del mundo 5: los datos de sus mecánicas. TypeScript puro (sin Phaser). */

import { hz, tone } from '../../audio/layers';
import { motionEnemy } from '../../enemies/motions/motions';
import { huecoShape, paredShape, piedrasShape, transporteShape } from '../../challenges/pieces/geometry';
import type { AmbientDefs, ChallengeShapes, EnemyLayouts, FeatureShapes, SfxRecipes, SvgAsset, TrackSources } from '../entry';
import type { AMBIENT_IDS, CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, SFX_NAMES, TRACK_IDS } from './kinds';
import { COBRA, DUST_DEVIL, NILE_CROC, NILE_KITE, PIED_KINGFISHER, SCARAB } from './enemies';
import { NILE_BOAT } from './nile-boat';
import { pushables } from './pushables';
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
export const ENEMIES: EnemyLayouts<(typeof ENEMY_KINDS)[number], EnemySpawn> = {
  'nile-croc': motionEnemy('nile-croc', NILE_CROC),
  'pied-kingfisher': motionEnemy('pied-kingfisher', PIED_KINGFISHER),
  scarab: motionEnemy('scarab', SCARAB),
  cobra: motionEnemy('cobra', COBRA),
  'dust-devil': motionEnemy('dust-devil', DUST_DEVIL),
  'nile-kite': motionEnemy('nile-kite', NILE_KITE),
};

/** Lectura, reglas y salto de cada novedad de nivel. */
export const FEATURES: FeatureShapes<(typeof FEATURE_KINDS)[number]> = { empujables: pushables };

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
  // El cesto tiembla: mimbre que cruje tres veces, cada vez más seguido.
  'egipto-cesto': () => ({
    layers: [0, 0.2, 0.36].map((start) => ({ kind: 'noise' as const, start, dur: 0.09, attack: 0.008, gain: 0.2, filterHz: 1700, q: 1.4 })),
  }),
  // El milano llama antes de bajar: silbido suave que cae.
  'egipto-silbido': () => ({
    layers: [tone(0, 0.42, 'sine', [[0, 1500], [0.12, 1750], [0.4, 1150]], 0.16, 0.03)],
  }),
  // Un trozo del roce del sillar por su carril: se repite mientras se empuja.
  'egipto-arrastre': () => ({
    layers: [{ kind: 'noise', start: 0, dur: 0.3, attack: 0.06, gain: 0.14, filterHz: 320, q: 0.9 }],
  }),
  // El sillar da en el tope: golpe grave y seco.
  'egipto-tope': () => ({
    layers: [
      tone(0, 0.2, 'triangle', [[0, 170], [0.15, 95]], 0.5, 0.005),
      { kind: 'noise', start: 0, dur: 0.08, attack: 0.005, gain: 0.22, filterHz: 700, q: 1 },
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
  { file: 'egipto-cocodrilo', width: 280, height: 80 },
  { file: 'egipto-martin', width: 184, height: 78 },
  { file: 'egipto-martin-ala', width: 44, height: 90 },
  { file: 'egipto-martin-ala-lejos', width: 78, height: 86 },
  { file: 'egipto-escarabajo', width: 264, height: 116 },
  { file: 'egipto-bola', width: 100, height: 100 },
  { file: 'egipto-cesto', width: 144, height: 88 },
  { file: 'egipto-cobra', width: 82, height: 154 },
  { file: 'egipto-remolino', width: 144, height: 202 },
  { file: 'egipto-remolino-rayas', width: 160, height: 202 },
  { file: 'egipto-milano', width: 239, height: 81 },
  { file: 'egipto-milano-ala', width: 70, height: 125 },
  { file: 'egipto-milano-ala-lejos', width: 117, height: 122 },
  { file: 'egipto-mono', width: 200, height: 200 },
  { file: 'egipto-manta', width: 200, height: 200 },
  // El icono del selector se ve desde otros mundos.
  { file: 'egipto-piramide', width: 192, common: true },
];
