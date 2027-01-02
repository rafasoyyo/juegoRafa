/** Altas del mundo 5: los datos de sus mecánicas. TypeScript puro (sin Phaser). */

import type { Ambient } from '../../levels/ambients';
import { hz, tone } from '../../audio/layers';
import { motionEnemy } from '../../enemies/motions/motions';
import { huecoShape, paredShape, piedrasShape, transporteShape } from '../../challenges/pieces/geometry';
import type { AmbientDefs, ChallengeShapes, EnemyLayouts, FeatureShapes, SfxRecipes, SvgAsset, TrackSources } from '../entry';
import type { AMBIENT_IDS, CHALLENGE_KINDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, SFX_NAMES, TRACK_IDS } from './kinds';
import { COBRA, DUST_DEVIL, NILE_CROC, NILE_KITE, PIED_KINGFISHER, SCARAB } from './enemies';
import { NILE_BOAT } from './nile-boat';
import { pushables } from './pushables';
import { scribe } from './scribe';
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
export const FEATURES: FeatureShapes<(typeof FEATURE_KINDS)[number]> = { empujables: pushables, escriba: scribe };

type Plants = readonly (readonly [name: string, every: number, scale: number])[];

/**
 * Paisaje de este mundo: caliza dorada bajo los pies y lo suyo entre las colinas (`plants`, sin el prefijo del
 * mundo). `look` lleva lo que cambie de lo común.
 */
const sandy = <K extends (typeof AMBIENT_IDS)[number]>(
  id: K,
  sky: readonly [string, string, string],
  hillLight: number,
  hill: number,
  grass: number,
  grassDark: number,
  earth: number,
  { plants, ...look }: { plants: Plants } & Partial<Pick<Ambient, 'cloud' | 'decor'>>,
): Ambient & { id: K } => ({
  id,
  sky: [[0, sky[0]], [0.6, sky[1]], [1, sky[2]]],
  hillLight,
  hill,
  grass,
  grassDark,
  earth,
  cloud: { tint: 0xfffaf0, alpha: 0.8 },
  decor: 'plain',
  platform: 'slab',
  ground: 'sand',
  plants: plants.map(([name, every, scale]) => ({ key: `egipto-${name}`, every, scale })),
  ...look,
});

/** Bajo techo no hay nubes. */
const INDOORS: Pick<Ambient, 'cloud'> = { cloud: { tint: 0xffffff, alpha: 0 } };

export const AMBIENTS: AmbientDefs<(typeof AMBIENT_IDS)[number]> = {
  // El delta al amanecer: marismas verdes, garzas e ibis.
  'delta-nilo': sandy('delta-nilo', ['#7DB6D6', '#F5DCC4', '#FCE3A6'], 0xc3cf8f, 0x9bb86c, 0xf8e2af, 0xdbb673, 0xb9854a, { cloud: { tint: 0xfff3e2, alpha: 0.8 }, plants: [['papiros', 420, 0.6], ['ibis', 760, 0.5], ['velero', 1300, 0.8]] }),
  // La orilla de papiros: todo verde.
  'papiros': sandy('papiros', ['#58B3C6', '#BFE6DC', '#E6F2CF'], 0x9ccb86, 0x6fae62, 0xefdda6, 0xc9ae6c, 0xa67a47, { plants: [['papiros', 190, 0.9], ['ibis', 900, 0.6]] }),
  // La aldea de adobe.
  'aldea-adobe': sandy('aldea-adobe', ['#5FB9D0', '#CDE9E4', '#FBEBC0'], 0xe9c98b, 0xdbb271, 0xf7dfa8, 0xd6af6a, 0xb07c45, { plants: [['adobe', 430, 0.8], ['palmera', 520, 0.7]] }),
  // El palmeral, con sombra verde.
  'palmeral': sandy('palmeral', ['#4FAFC4', '#B5E1D2', '#F3EFC4'], 0xb5cd84, 0x8cb560, 0xf3dca0, 0xcfad62, 0xa97844, { plants: [['palmera', 210, 0.8], ['papiros', 900, 0.5]] }),
  // La cantera de caliza, blanca de sol.
  'cantera-caliza': sandy('cantera-caliza', ['#6FC3DA', '#DDF0EC', '#FFF6DC'], 0xf3dfb2, 0xe6cb92, 0xfcf0cf, 0xe0c68c, 0xb8935c, { plants: [['cantera', 640, 0.9], ['sillares', 560, 0.6], ['obrero', 1100, 0.5]] }),
  // El embarcadero: veleros y cestas.
  'embarcadero-nilo': sandy('embarcadero-nilo', ['#4BA9C8', '#A9DDE2', '#DDF1E4'], 0x86c9c6, 0x4fb0b2, 0xf1dba9, 0xcbab6d, 0x9a7044, { plants: [['velero', 620, 0.9], ['muelle', 900, 0.7], ['papiros', 800, 0.5]] }),
  // El desierto rojo.
  'desierto-rojo': sandy('desierto-rojo', ['#5FB0BE', '#D9E4CB', '#FAE0B8'], 0xdb9a72, 0xc77a55, 0xf4d3ac, 0xcf9a72, 0x9c5a41, { plants: [['penasco', 520, 0.7]] }),
  // Dentro del templo: columnas pintadas y muros con signos.
  'templo-columnas': sandy('templo-columnas', ['#A98A63', '#C9AC80', '#E4CDA2'], 0xbe9a68, 0xa98456, 0xf5e2b6, 0xcbab72, 0x8f6b44, { ...INDOORS, plants: [['templo', 300, 1]] }),
  // El jardín del templo, con su estanque de lotos.
  'jardin-templo': sandy('jardin-templo', ['#56B6CE', '#C2E8DF', '#EEF4D2'], 0xa7cf8e, 0x7dbb78, 0xf0e0b0, 0xc8b274, 0xa58150, { plants: [['estanque', 560, 0.8], ['columna', 480, 0.7], ['palmera', 620, 0.7]] }),
  // El taller de papiro: hojas puestas a secar.
  'taller-escriba': sandy('taller-escriba', ['#8DB8B4', '#DCE3CB', '#F7EBCB'], 0xdcc598, 0xc8ac78, 0xf6e6c0, 0xd0b47c, 0x99744a, { plants: [['papel', 470, 0.8], ['rollos', 620, 0.8], ['palmera', 1100, 0.6]] }),
  // La rampa de la obra.
  'rampa-obra': sandy('rampa-obra', ['#63A9CB', '#D3E2DC', '#FDEFC9'], 0xe5c58a, 0xd2ab6b, 0xf9e6b9, 0xd8b878, 0xac8250, { plants: [['obra', 860, 0.8], ['sillares', 600, 0.6], ['obrero', 760, 0.5]] }),
  // Al pie de la gran pirámide, al atardecer.
  'pie-piramide': sandy('pie-piramide', ['#4C6F98', '#C79AA0', '#F8D2B4'], 0xc99a86, 0xb07f70, 0xf2d8b4, 0xc79f80, 0x85594a, { cloud: { tint: 0xffe3cf, alpha: 0.7 }, plants: [['gran-piramide', 1150, 0.8], ['palmera', 480, 0.7]] }),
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
export const TRACKS: TrackSources<(typeof TRACK_IDS)[number]> = {
  // Remo por el Nilo: el arpa sube y baja como el agua y descansa en Re; el pandero, a contratiempo.
  'egipto-nivel': {
    bpm: 116,
    loop: true,
    lead: [
      'D5/.5 E5/.5 G5/1 E5/.5 D5/.5 C5/1',
      'D5/1 A4/.5 C5/.5 D5/2',
      'G5/.5 A5/.5 G5/1 E5/.5 G5/.5 E5/1',
      'D5/.5 C5/.5 A4/1 D5/2',
      'A5/1 G5/.5 E5/.5 G5/1 D5/1',
      'E5/.5 G5/.5 E5/.5 D5/.5 C5/2',
      'A4/.5 C5/.5 D5/1 E5/.5 D5/.5 C5/1',
      'A4/.5 C5/.5 D5/2 -/1',
    ].join(' '),
    bass: [
      'D3/1 A3/1 D3/1 A3/1',
      'D3/1 A3/1 G2/1 A2/1',
      'C3/1 G3/1 C3/1 G3/1',
      'D3/1 A3/1 D3/2',
      'A2/1 E3/1 G2/1 D3/1',
      'C3/1 G3/1 C3/2',
      'A2/1 E3/1 C3/1 G2/1',
      'D3/1 A3/1 D3/2',
    ].join(' '),
    drums: { kick: [0, 2], hat: [1, 1.5, 3] },
  },
};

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
  { file: 'egipto-papiros', width: 206, height: 260, drop: 'green-leaves' },
  { file: 'egipto-ibis', width: 150, height: 160, drop: 'petals' },
  { file: 'egipto-palmera', width: 201, height: 375, drop: 'dates' },
  { file: 'egipto-adobe', width: 300, height: 278, drop: 'pebbles' },
  { file: 'egipto-velero', width: 403, height: 190, drop: 'water' },
  { file: 'egipto-escriba', width: 155, height: 437 },
  { file: 'egipto-obrero', width: 144, height: 381, drop: 'notes' },
  { file: 'egipto-bolsa', width: 76, height: 78 },
  { file: 'egipto-cantera', width: 420, height: 300, drop: 'pebbles' },
  { file: 'egipto-sillares', width: 220, height: 168, drop: 'pebbles' },
  { file: 'egipto-penasco', width: 420, height: 260, drop: 'pebbles' },
  { file: 'egipto-templo', width: 420, height: 640, drop: 'petals' },
  { file: 'egipto-columna', width: 105, height: 450, drop: 'petals' },
  { file: 'egipto-estanque', width: 360, height: 130, drop: 'water' },
  { file: 'egipto-papel', width: 360, height: 300, drop: 'notes' },
  { file: 'egipto-rollos', width: 220, height: 120, drop: 'notes' },
  { file: 'egipto-obra', width: 620, height: 330, drop: 'pebbles' },
  { file: 'egipto-gran-piramide', width: 760, height: 470, drop: 'sparks' },
  { file: 'egipto-muelle', width: 340, height: 150, drop: 'water' },
  { file: 'egipto-punta', width: 100, height: 80 },
  { file: 'egipto-trigo', width: 270, height: 243 },
  { file: 'egipto-arcos', width: 263, height: 150 },
  { file: 'egipto-taller', width: 480, height: 222 },
  // La medalla del castillo, pequeña y grande, y el icono del selector se ven también desde otros mundos.
  { file: 'egipto-medalla', width: 48, height: 69, common: true },
  { key: 'egipto-medalla-l', file: 'egipto-medalla', width: 200, height: 288, common: true },
  { file: 'egipto-piramide', width: 192, common: true },
];
