/** Altas del mundo 11: los datos de sus mecánicas. TypeScript puro (sin Phaser). */

import type { Ambient } from '../../levels/ambients';
import { hz, tone } from '../../audio/layers';
import { motionEnemy } from '../../enemies/motions/motions';
import type { AmbientDefs, EnemyLayouts, FeatureShapes, SfxRecipes, SvgAsset, TrackSources } from '../entry';
import { constellations } from './constellations';
import { CARGO_ROVER, EYE_PROBE, LITTLE_COMET, METEOR, PATROL_BOT, SATELLITE } from './enemies';
import { floats } from './floats';
import { gravity } from './gravity';
import type { AMBIENT_IDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, SFX_NAMES, TRACK_IDS } from './kinds';
import { takeoff } from './takeoff';

export { CHALLENGES } from './shapes';

/** Notas de las estrellas, de grave a agudo. */
const STARS = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6', 'A6', 'C7', 'D7'];
const note = (index: number): number => hz(STARS[Math.min(STARS.length - 1, Math.max(0, Math.round(index)))]!);
/** Las cuatro luces de la nave: bien separadas, para reconocerlas de oído. */
const LIGHTS = ['C4', 'E4', 'G4', 'C5'];

/** Colocación y alcance de cada enemigo. */
export const ENEMIES: EnemyLayouts<(typeof ENEMY_KINDS)[number], EnemySpawn> = {
  'cargo-rover': motionEnemy('cargo-rover', CARGO_ROVER),
  'eye-probe': motionEnemy('eye-probe', EYE_PROBE),
  satellite: motionEnemy('satellite', SATELLITE),
  meteor: motionEnemy('meteor', METEOR),
  'patrol-bot': motionEnemy('patrol-bot', PATROL_BOT),
  'little-comet': motionEnemy('little-comet', LITTLE_COMET),
};

/** Lectura, reglas y salto de cada novedad de nivel. */
export const FEATURES: FeatureShapes<(typeof FEATURE_KINDS)[number]> = { gravedad: gravity, flotantes: floats, constelaciones: constellations, despegue: takeoff };

type Plants = readonly (readonly [name: string, every: number, scale: number])[];

/**
 * Paisaje de este mundo: cielo oscuro con estrellas y lo suyo entre las colinas (`plants`, sin el prefijo del mundo).
 * `look` lleva lo que cambie de lo común.
 */
const space = <K extends (typeof AMBIENT_IDS)[number]>(
  id: K,
  sky: readonly [string, string, string],
  hillLight: number,
  hill: number,
  grass: number,
  grassDark: number,
  earth: number,
  { plants, ...look }: { plants: Plants } & Partial<Pick<Ambient, 'cloud' | 'ground' | 'slab'>>,
): Ambient & { id: K } => ({
  id,
  sky: [[0, sky[0]], [0.6, sky[1]], [1, sky[2]]],
  hillLight,
  hill,
  grass,
  grassDark,
  earth,
  // Sin nubes: solo estrellas.
  cloud: { tint: 0xffffff, alpha: 0 },
  decor: 'stars',
  ground: 'sand',
  platform: 'slab',
  slab: { mid: 0x8e8aa8, dark: 0x5b5887 },
  pit: 'ice',
  plants: plants.map(([name, every, scale]) => ({ key: `universo-${name}`, every, scale })),
  ...look,
});

export const AMBIENTS: AmbientDefs<(typeof AMBIENT_IDS)[number]> = {
  // La plataforma junto al taller, al alba.
  'base-lanzamiento': space('base-lanzamiento', ['#34376E', '#7A628F', '#B98A97'], 0x6c5a78, 0x57496a, 0xa99a92, 0x7a6b70, 0x5c4f5e, { plants: [['torre', 860, 0.95], ['hangar', 620, 0.8], ['antena', 480, 0.75]] }),
  // La estación espacial.
  'estacion-espacial': space('estacion-espacial', ['#2B2D5E', '#3E4078', '#565A98'], 0x4a4d86, 0x3f4278, 0xb9b6cc, 0x8e8aa8, 0x5e5b7c, { plants: [['ventana', 640, 0.95], ['modulos', 760, 0.8], ['cajas', 430, 0.75]] }),
  // El invernadero.
  'invernadero-espacial': space('invernadero-espacial', ['#1F3A52', '#2F5E68', '#4E8A80'], 0x3c6f6c, 0x31605f, 0x8fbfae, 0x5f9484, 0x4b6b70, { plants: [['cupula', 820, 0.95], ['tomatera', 420, 0.8], ['brotes', 380, 0.8]] }),
  // Los cráteres de la luna.
  'crateres-luna': space('crateres-luna', ['#1E2145', '#343466', '#54548A'], 0x6a6790, 0x5b587f, 0xd2d0e2, 0xa3a0be, 0x7d7a9c, { plants: [['modulo-lunar', 760, 0.9], ['rocas-luna', 430, 0.85], ['bandera-luna', 620, 0.8]] }),
  // La cara oculta: más oscura, con la Tierra saliendo.
  'cara-oculta': space('cara-oculta', ['#12142F', '#24254F', '#3B3A6C'], 0x45436f, 0x393862, 0x8a88b4, 0x626091, 0x4a4874, { plants: [['tierra', 900, 1], ['radar', 520, 0.85], ['rocas-luna', 470, 0.7]] }),
  // Los asteroides.
  asteroides: space('asteroides', ['#211F48', '#43386F', '#6B5490'], 0x5d5284, 0x4e4673, 0x9a93b4, 0x716a90, 0x585174, { plants: [['asteroides', 520, 0.95], ['asteroide', 640, 0.8], ['boya', 560, 0.8]] }),
  // El planeta rojo.
  'planeta-rojo': space('planeta-rojo', ['#3B2C58', '#6E4666', '#93606C'], 0x8a5560, 0x754653, 0xb9786c, 0x8d5450, 0x6d4148, { slab: { mid: 0xa5665c, dark: 0x6d4148 }, plants: [['mesa', 700, 0.95], ['rocas-rojas', 430, 0.85], ['dunas', 540, 0.8]] }),
  // La luna de hielo.
  'luna-hielo': space('luna-hielo', ['#243061', '#3F5E93', '#6F9CC2'], 0x6c9ab8, 0x5886a8, 0xd9eef6, 0x9ccbe2, 0x6d9cba, { ground: 'snow', slab: { mid: 0x9ccbe2, dark: 0x5b88a8 }, plants: [['picos', 560, 0.95], ['geiser', 480, 0.85], ['cristales', 420, 0.8]] }),
  // El planeta de los anillos.
  'planeta-anillos': space('planeta-anillos', ['#251F4E', '#4A3A74', '#7B5E92'], 0x6d5488, 0x5c4877, 0xa78fc0, 0x7a6498, 0x5b4a78, { plants: [['saturno', 760, 0.95], ['roca-anillos', 500, 0.85], ['lunitas', 560, 0.8]] }),
  // La nebulosa.
  nebulosa: space('nebulosa', ['#261B50', '#553A7C', '#7F4F92'], 0x6b4488, 0x593a78, 0x8f82c8, 0x665a9e, 0x4d4180, { plants: [['nebulosa', 620, 1], ['nebulosa-azul', 560, 0.95], ['estrella-nueva', 440, 0.8]] }),
  // La cola del cometa.
  'cola-cometa': space('cola-cometa', ['#16294F', '#2C5577', '#4A8A98'], 0x417c8c, 0x356a7d, 0xbfe6ea, 0x86bcc8, 0x527f95, { ground: 'snow', slab: { mid: 0x86bcc8, dark: 0x4a7488 }, plants: [['cometa', 740, 1], ['hielo-cometa', 460, 0.85], ['cristales', 560, 0.75]] }),
  // La puerta de las constelaciones.
  'puerta-constelaciones': space('puerta-constelaciones', ['#171638', '#332C66', '#584A92'], 0x504686, 0x423a74, 0xa9a2d4, 0x7770ac, 0x57508c, { plants: [['arco', 680, 0.95], ['columna', 400, 0.85], ['telescopio', 580, 0.8]] }),
};

export const SFX: SfxRecipes<(typeof SFX_NAMES)[number]> = {
  // Un paso de robot, o un asteroide pisado. `index`: cada vez más agudo.
  'universo-paso': ({ index = 0 }) => {
    const f = 330 * 1.122 ** Math.max(0, Math.min(12, Math.round(index)));
    return { layers: [tone(0, 0.1, 'triangle', [[0, f], [0.08, f * 1.18]], 0.26, 0.005), tone(0.02, 0.05, 'sine', f * 2, 0.08, 0.005)] };
  },
  // La batería: tres notas que suben y se quedan.
  'universo-bateria': () => ({ layers: ['G4', 'C5', 'G5'].map((n, k) => tone(k * 0.08, 0.34 - k * 0.04, 'triangle' as const, hz(n), 0.22, 0.01)) }),
  // Una luz de la nave. `index`: cuál (de 0 a 3).
  'universo-luz': ({ index = 0 }) => {
    const f = hz(LIGHTS[Math.min(3, Math.max(0, Math.round(index)))]!);
    return { layers: [tone(0, 0.34, 'triangle', f, 0.32, 0.01), tone(0, 0.3, 'sine', f * 2, 0.12, 0.01)] };
  },
  // Algo se apaga: un pitido grave que cae, sin asustar.
  'universo-apaga': () => ({ layers: [tone(0, 0.3, 'triangle', [[0, 262], [0.28, 165]], 0.24, 0.01)] }),
  // Una pista mirada. `index`: la segunda, más aguda.
  'universo-pista': ({ index = 0 }) => ({ layers: [tone(0, 0.16, 'sine', note(index * 2), 0.24, 0.005), tone(0.07, 0.18, 'sine', note(index * 2 + 1), 0.16, 0.005)] }),
  // El alienígena saluda: dos silabitas redondas.
  'universo-saludo': () => ({ layers: [tone(0, 0.16, 'sine', [[0, 420], [0.08, 640], [0.15, 560]], 0.3, 0.01), tone(0.18, 0.24, 'sine', [[0, 560], [0.1, 840], [0.22, 700]], 0.3, 0.01)] }),
  // Motor suave de una compuerta o de la lanzadera.
  'universo-motor': () => ({ layers: [tone(0, 0.7, 'triangle', [[0, 110], [0.3, 165], [0.68, 147]], 0.2, 0.08), { kind: 'noise', start: 0, dur: 0.7, attack: 0.1, gain: 0.05, filterHz: 700, q: 0.7 }] }),
  // «Fuuu»: un salto largo en la luna.
  'universo-fuuu': () => ({ layers: [{ kind: 'noise', start: 0, dur: 0.75, attack: 0.12, gain: 0.1, filterHz: 900, q: 1.1 }, tone(0, 0.8, 'sine', [[0, 300], [0.4, 620], [0.78, 440]], 0.13, 0.06)] }),
  // Una roca que cede flotando.
  'universo-flota': () => ({ layers: [tone(0, 0.34, 'sine', [[0, 330], [0.32, 196]], 0.24, 0.02), tone(0.05, 0.3, 'triangle', [[0, 165], [0.28, 98]], 0.14, 0.03)] }),
  // Pitido del robot. `index`: más agudo.
  'universo-pitido': ({ index = 0 }) => {
    const f = 620 * (1 + 0.25 * index);
    return { layers: [tone(0, 0.08, 'triangle', f, 0.18, 0.005), tone(0.13, 0.12, 'triangle', f * 1.33, 0.18, 0.005)] };
  },
  // Una estrella que se enciende. `index`: cuál.
  'universo-estrella': ({ index = 0 }) => {
    const f = note(index);
    return { layers: [tone(0, 0.55, 'sine', f, 0.22, 0.005), tone(0.02, 0.3, 'sine', f * 2.01, 0.07, 0.005)] };
  },
  // El cohete despega: un rumor que crece.
  'universo-despegue': () => ({
    layers: [{ kind: 'noise', start: 0, dur: 1.9, attack: 0.5, gain: 0.24, filterHz: 420, q: 0.6 }, tone(0.1, 1.7, 'triangle', [[0, 70], [1.6, 190]], 0.2, 0.4)],
  }),
  // Polvo de luna al caer.
  'universo-polvo': () => ({ layers: [{ kind: 'noise', start: 0, dur: 0.26, attack: 0.02, gain: 0.12, filterHz: 620, q: 0.6 }] }),
};

/** Partitura de cada melodía: bucle de compases de 4 pulsos en Do mayor pentatónico (`audio/score.ts`). */
export const TRACKS: TrackSources<(typeof TRACK_IDS)[number]> = {
  // Flotar: notas largas que suben y se quedan colgadas, sobre un arpegio que no para de girar.
  'universo-nivel': {
    bpm: 112,
    loop: true,
    lead: [
      'G4/1 C5/.5 D5/.5 G5/2',
      'E5/1 D5/.5 C5/.5 D5/2',
      'A4/1 C5/.5 E5/.5 A5/2',
      'G5/.5 E5/.5 D5/1 C5/2',
      'G5/1.5 A5/.5 C6/2',
      'A5/.5 G5/.5 E5/1 G5/2',
      'E5/.5 G5/.5 A5/1 G5/1 E5/1',
      'D5/.5 E5/.5 D5/.5 A4/.5 C5/2',
    ].join(' '),
    bass: [
      'C3/.5 G3/.5 C4/.5 G3/.5 E3/.5 G3/.5 C4/.5 G3/.5',
      'G2/.5 D3/.5 G3/.5 D3/.5 G2/.5 D3/.5 G3/.5 D3/.5',
      'A2/.5 E3/.5 A3/.5 E3/.5 C3/.5 E3/.5 A3/.5 E3/.5',
      'G2/.5 D3/.5 G3/.5 D3/.5 C3/.5 G3/.5 C4/.5 G3/.5',
      'C3/.5 G3/.5 C4/.5 G3/.5 E3/.5 G3/.5 C4/.5 G3/.5',
      'A2/.5 E3/.5 A3/.5 E3/.5 C3/.5 E3/.5 G3/.5 E3/.5',
      'A2/.5 E3/.5 A3/.5 E3/.5 G2/.5 D3/.5 G3/.5 D3/.5',
      'G2/.5 D3/.5 G3/.5 D3/.5 C3/.5 G3/.5 C3/1',
    ].join(' '),
    drums: { kick: [0], hat: [1, 2, 3] },
  },
};

/** Dibujos de `public/assets/svg/` que solo usa este mundo, con el tamaño en que se cargan. */
export const SVGS: readonly SvgAsset[] = [
  { file: 'universo-alien-verde', width: 156, height: 156 },
  { file: 'universo-alien-antenas-verde', width: 156, height: 156 },
  { file: 'universo-alien-ojos-1-verde', width: 156, height: 156 },
  { file: 'universo-alien-ojos-2-verde', width: 156, height: 156 },
  { file: 'universo-alien-ojos-3-verde', width: 156, height: 156 },
  { file: 'universo-alien-rayas-verde', width: 156, height: 156 },
  { file: 'universo-alien-manchas-verde', width: 156, height: 156 },
  { file: 'universo-alien-violeta', width: 156, height: 156 },
  { file: 'universo-alien-antenas-violeta', width: 156, height: 156 },
  { file: 'universo-alien-ojos-1-violeta', width: 156, height: 156 },
  { file: 'universo-alien-ojos-2-violeta', width: 156, height: 156 },
  { file: 'universo-alien-ojos-3-violeta', width: 156, height: 156 },
  { file: 'universo-alien-rayas-violeta', width: 156, height: 156 },
  { file: 'universo-alien-manchas-violeta', width: 156, height: 156 },
  { file: 'universo-alien-naranja', width: 156, height: 156 },
  { file: 'universo-alien-antenas-naranja', width: 156, height: 156 },
  { file: 'universo-alien-ojos-1-naranja', width: 156, height: 156 },
  { file: 'universo-alien-ojos-2-naranja', width: 156, height: 156 },
  { file: 'universo-alien-ojos-3-naranja', width: 156, height: 156 },
  { file: 'universo-alien-rayas-naranja', width: 156, height: 156 },
  { file: 'universo-alien-manchas-naranja', width: 156, height: 156 },
  { file: 'universo-alien-azul', width: 156, height: 156 },
  { file: 'universo-alien-antenas-azul', width: 156, height: 156 },
  { file: 'universo-alien-ojos-1-azul', width: 156, height: 156 },
  { file: 'universo-alien-ojos-2-azul', width: 156, height: 156 },
  { file: 'universo-alien-ojos-3-azul', width: 156, height: 156 },
  { file: 'universo-alien-rayas-azul', width: 156, height: 156 },
  { file: 'universo-alien-manchas-azul', width: 156, height: 156 },
  { file: 'universo-robot', width: 180, height: 184 },
  { file: 'universo-bateria', width: 88, height: 140 },
  { file: 'universo-cohete', width: 200, height: 412 },
  { file: 'universo-llama', width: 60, height: 92 },
  { file: 'universo-lanzadera', width: 668, height: 304 },
  { file: 'universo-deposito', width: 156, height: 204 },
  { file: 'universo-nave', width: 210, height: 90 },
  { file: 'universo-astro-espalda-izquierda', width: 224, height: 275 },
  { file: 'universo-astro-espalda-derecha', width: 224, height: 275 },
  { file: 'universo-astro-frente-izquierda', width: 224, height: 275 },
  { file: 'universo-astro-frente-derecha', width: 224, height: 275 },
  { file: 'universo-vineta-1', width: 210, height: 228 },
  { file: 'universo-vineta-2', width: 210, height: 228 },
  { file: 'universo-vineta-3', width: 210, height: 228 },
  { file: 'universo-vineta-4', width: 210, height: 228 },
  { file: 'universo-estrellita', width: 140, height: 140 },
  { file: 'universo-robot-12', width: 310, height: 450 },
  { file: 'universo-casco', width: 300, height: 262 },
  { file: 'universo-gafas', width: 180, height: 100 },
  { file: 'universo-carrito', width: 200, height: 158 },
  { file: 'universo-sonda', width: 200, height: 142 },
  { file: 'universo-cometita', width: 216, height: 154 },
  { file: 'universo-satelite', width: 220, height: 126 },
  { file: 'universo-meteorito', width: 144, height: 309 },
  { file: 'universo-patrulla', width: 200, height: 180 },
  { file: 'universo-patrulla-antena', width: 90, height: 43 },
  { file: 'universo-obj-cohete', width: 200, height: 206 },
  { file: 'universo-sombra-cohete', width: 200, height: 206 },
  { file: 'universo-obj-satelite', width: 200, height: 205 },
  { file: 'universo-sombra-satelite', width: 200, height: 205 },
  { file: 'universo-obj-modulo', width: 200, height: 206 },
  { file: 'universo-sombra-modulo', width: 200, height: 206 },
  { file: 'universo-obj-telescopio', width: 200, height: 206 },
  { file: 'universo-sombra-telescopio', width: 200, height: 206 },
  { file: 'universo-obj-radar', width: 200, height: 206 },
  { file: 'universo-sombra-radar', width: 200, height: 206 },
  { file: 'universo-obj-patrulla', width: 200, height: 206 },
  { file: 'universo-sombra-patrulla', width: 200, height: 206 },
  { file: 'universo-obj-nave', width: 200, height: 205 },
  { file: 'universo-sombra-nave', width: 200, height: 205 },
  { file: 'universo-arriba-deposito', width: 150, height: 150 },
  { file: 'universo-arriba-caja', width: 150, height: 150 },
  { file: 'universo-arriba-satelite', width: 150, height: 150 },
  { file: 'universo-arriba-cohete', width: 150, height: 150 },
  { file: 'universo-arriba-lanzadera', width: 150, height: 150 },
  { file: 'universo-obj-caja', width: 190, height: 167 },
  { file: 'universo-obj-deposito', width: 190, height: 164 },
  { file: 'universo-obj-lanzadera', width: 200, height: 150 },
  { file: 'universo-torre', width: 400, height: 520, drop: 'sparks' },
  { file: 'universo-hangar', width: 460, height: 265, drop: 'sparks' },
  { file: 'universo-antena', width: 300, height: 282, drop: 'sparks' },
  { file: 'universo-ventana', width: 440, height: 420, drop: 'sparks' },
  { file: 'universo-modulos', width: 420, height: 219, drop: 'notes' },
  { file: 'universo-cajas', width: 220, height: 203, drop: 'pebbles' },
  { file: 'universo-cupula', width: 500, height: 304, drop: 'green-leaves' },
  { file: 'universo-brotes', width: 300, height: 183, drop: 'green-leaves' },
  { file: 'universo-tomatera', width: 190, height: 328, drop: 'apples' },
  { file: 'universo-modulo-lunar', width: 300, height: 251, drop: 'pebbles' },
  { file: 'universo-bandera-luna', width: 210, height: 275, drop: 'pebbles' },
  { file: 'universo-rocas-luna', width: 330, height: 165, drop: 'pebbles' },
  { file: 'universo-tierra', width: 400, height: 208, drop: 'sparks' },
  { file: 'universo-radar', width: 300, height: 282, drop: 'notes' },
  { file: 'universo-asteroide', width: 360, height: 270, drop: 'pebbles' },
  { file: 'universo-asteroides', width: 320, height: 373, drop: 'pebbles' },
  { file: 'universo-boya', width: 170, height: 359, drop: 'sparks' },
  { file: 'universo-mesa', width: 440, height: 312, drop: 'dry-leaves' },
  { file: 'universo-rocas-rojas', width: 310, height: 196, drop: 'pebbles' },
  { file: 'universo-dunas', width: 420, height: 145, drop: 'dry-leaves' },
  { file: 'universo-picos', width: 420, height: 363, drop: 'snow' },
  { file: 'universo-geiser', width: 240, height: 377, drop: 'water' },
  { file: 'universo-cristales', width: 240, height: 156, drop: 'sparks' },
  { file: 'universo-saturno', width: 460, height: 326, drop: 'sparks' },
  { file: 'universo-roca-anillos', width: 330, height: 236, drop: 'pebbles' },
  { file: 'universo-lunitas', width: 280, height: 313, drop: 'sparks' },
  { file: 'universo-nebulosa', width: 460, height: 389, drop: 'sparks' },
  { file: 'universo-nebulosa-azul', width: 360, height: 295, drop: 'sparks' },
  { file: 'universo-estrella-nueva', width: 210, height: 332, drop: 'sparks' },
  { file: 'universo-cometa', width: 520, height: 329, drop: 'snow' },
  { file: 'universo-hielo-cometa', width: 330, height: 198, drop: 'snow' },
  { file: 'universo-arco', width: 380, height: 399, drop: 'sparks' },
  { file: 'universo-columna', width: 170, height: 359, drop: 'sparks' },
  { file: 'universo-telescopio', width: 300, height: 239, drop: 'notes' },
  { file: 'universo-castillo', width: 540, height: 588, drop: 'notes' },
  { file: 'universo-medalla', width: 48, height: 70, common: true },
  { key: 'universo-medalla-l', file: 'universo-medalla', width: 200, height: 292, common: true },
  { file: 'universo-icono', width: 192, height: 192, common: true },
];
