/** Altas del mundo 10: los datos de sus mecánicas. TypeScript puro (sin Phaser). */

import type { Ambient } from '../../levels/ambients';
import { hz, tone } from '../../audio/layers';
import { motionEnemy } from '../../enemies/motions/motions';
import type { AmbientDefs, EnemyLayouts, FeatureShapes, SfxRecipes, SvgAsset, TrackSources } from '../entry';
import { belts } from './belts';
import { driver } from './driver';
import { DROP_HAMMER, IRON_BULL, LAMP_MOTH, STEAM_CART, VALVE, WINDUP_MOUSE } from './enemies';
import type { AMBIENT_IDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, SFX_NAMES, TRACK_IDS } from './kinds';
import { streetClocks } from './street-clock';
import { wheels } from './wheels';

export { CHALLENGES } from './shapes';

/** Notas de las campanas, de grave a agudo. */
const BELLS = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6'];
const note = (index: number): number => hz(BELLS[Math.min(BELLS.length - 1, Math.max(0, Math.round(index)))]!);

/** Colocación y alcance de cada enemigo. */
export const ENEMIES: EnemyLayouts<(typeof ENEMY_KINDS)[number], EnemySpawn> = {
  'windup-mouse': motionEnemy('windup-mouse', WINDUP_MOUSE),
  'lamp-moth': motionEnemy('lamp-moth', LAMP_MOTH),
  'steam-cart': motionEnemy('steam-cart', STEAM_CART),
  valve: motionEnemy('valve', VALVE),
  'drop-hammer': motionEnemy('drop-hammer', DROP_HAMMER),
  'iron-bull': motionEnemy('iron-bull', IRON_BULL),
};

/** Lectura, reglas y salto de cada novedad de nivel. */
export const FEATURES: FeatureShapes<(typeof FEATURE_KINDS)[number]> = { cintas: belts, ruedas: wheels, relojes: streetClocks, maquinista: driver };

type Plants = readonly (readonly [name: string, every: number, scale: number])[];

/**
 * Paisaje de este mundo: hierba o adoquín bajo los pies y lo suyo entre las colinas (`plants`, sin el prefijo del
 * mundo). `look` lleva lo que cambie de lo común.
 */
const works = <K extends (typeof AMBIENT_IDS)[number]>(
  id: K,
  sky: readonly [string, string, string],
  hillLight: number,
  hill: number,
  grass: number,
  grassDark: number,
  earth: number,
  { plants, ...look }: { plants: Plants } & Partial<Pick<Ambient, 'cloud' | 'decor' | 'ground'>>,
): Ambient & { id: K } => ({
  id,
  sky: [[0, sky[0]], [0.6, sky[1]], [1, sky[2]]],
  hillLight,
  hill,
  grass,
  grassDark,
  earth,
  cloud: { tint: 0xf4f1ea, alpha: 0.85 },
  decor: 'plain',
  ground: 'grass',
  platform: 'slab',
  slab: { mid: 0xc77b45, dark: 0x8e4f2b },
  plants: plants.map(([name, every, scale]) => ({ key: `inventos-${name}`, every, scale })),
  ...look,
});

export const AMBIENTS: AmbientDefs<(typeof AMBIENT_IDS)[number]> = {
  // El molino de agua, por la mañana.
  'molino-agua': works('molino-agua', ['#8CC3D6', '#C5D1C6', '#F3DDB8'], 0xaab289, 0x879d72, 0x7f9f58, 0x5c7a42, 0x86664a, { plants: [['molino', 760, 0.8], ['arbol', 430, 0.8], ['flores', 560, 0.6]] }),
  // La mina, a la luz de los faroles.
  mina: works('mina', ['#4C4650', '#7A6863', '#A08472'], 0x766256, 0x625148, 0x8a7566, 0x675549, 0x564840, { ground: 'sand', cloud: { tint: 0xc8b6a6, alpha: 0 }, plants: [['mina', 820, 0.8], ['farol-mina', 360, 0.75], ['vagoneta', 540, 0.7]] }),
  // La vía entre campos dorados.
  'via-tren': works('via-tren', ['#79B4CF', '#BDC8B7', '#F5D9A4'], 0xb2a770, 0x928e57, 0xa9a350, 0x827c38, 0x8a6a46, { plants: [['tren-campo', 900, 0.75], ['arbol-otono', 420, 0.85], ['senal', 680, 0.75]] }),
  // La estación.
  estacion: works('estacion', ['#7FA9BC', '#BEBAA9', '#F2C79A'], 0xbaa187, 0x9f8e7e, 0xb6a897, 0x8d8072, 0x74685e, { ground: 'sand', plants: [['estacion', 840, 0.85], ['farola', 420, 0.75], ['senal', 650, 0.75]] }),
  // La fábrica de telas.
  'fabrica-telas': works('fabrica-telas', ['#8FB0B8', '#C2BAAB', '#EBC3A0'], 0xab8771, 0x8c6a59, 0xb08e78, 0x876856, 0x6e5548, { ground: 'sand', plants: [['telares', 780, 0.85], ['rollos', 460, 0.7], ['chimenea', 600, 0.75]] }),
  // Los altos hornos, de noche.
  'altos-hornos': works('altos-hornos', ['#171C2C', '#3E2937', '#5E3340'], 0x4a2f37, 0x402d33, 0x6b5a5c, 0x4d3f43, 0x3e3236, { ground: 'sand', cloud: { tint: 0xc98a78, alpha: 0.35 }, plants: [['horno', 740, 0.85], ['chimenea', 480, 0.85], ['crisol', 620, 0.7]] }),
  // El canal y sus esclusas.
  esclusas: works('esclusas', ['#86BACB', '#BCCEC6', '#E9DFC2'], 0xa4a895, 0x828d7f, 0x82a066, 0x5e7a4c, 0x7c6a54, { plants: [['esclusa', 760, 0.8], ['barcaza', 560, 0.75], ['arbol', 420, 0.75]] }),
  // El gran puente de hierro.
  'puente-hierro': works('puente-hierro', ['#6E9FB5', '#B6B7AB', '#F0CBA2'], 0xa5927d, 0x80776b, 0x9c968c, 0x77726a, 0x646059, { ground: 'sand', plants: [['puente', 640, 0.95], ['farola', 480, 0.7], ['barcaza', 860, 0.65]] }),
  // El invernadero de cristal.
  'invernadero-cristal': works('invernadero-cristal', ['#94C7C6', '#C9D8C2', '#F4E5BF'], 0xa6b18a, 0x80986f, 0x7ea55c, 0x5b7f44, 0x7e6348, { plants: [['invernadero', 780, 0.85], ['helecho', 360, 0.75], ['flores', 470, 0.65]] }),
  // La central eléctrica, al caer la tarde.
  'central-electrica': works('central-electrica', ['#3F5768', '#99806E', '#E3A273'], 0x96725c, 0x705b51, 0x8f7f76, 0x6b5e58, 0x584c48, { ground: 'sand', cloud: { tint: 0xf4d2b8, alpha: 0.75 }, plants: [['central', 800, 0.85], ['torre-cables', 460, 0.85], ['dinamo', 640, 0.75]] }),
  // La ciudad, con sus luces.
  'ciudad-iluminada': works('ciudad-iluminada', ['#1C2440', '#483958', '#6C4B6B'], 0x503f55, 0x423a4a, 0x66617a, 0x4a4660, 0x3d3a4e, { ground: 'sand', cloud: { tint: 0xa89cc4, alpha: 0.35 }, plants: [['ciudad', 700, 0.9], ['farola', 380, 0.8], ['torre-cables', 940, 0.7]] }),
  // El taller del cohete, al anochecer.
  'taller-cohete': works('taller-cohete', ['#232B4A', '#7D5958', '#C77E63'], 0x7c6052, 0x57514a, 0x6c7a74, 0x4e5a57, 0x454c4b, { ground: 'sand', cloud: { tint: 0xe8b49c, alpha: 0.6 }, plants: [['taller', 820, 0.85], ['grua', 560, 0.8], ['andamio', 700, 0.7], ['engranajes', 450, 0.45]] }),
};

export const SFX: SfxRecipes<(typeof SFX_NAMES)[number]> = {
  // Dos dientes que se pasan el giro. `index`: la rueda, cada vez más aguda.
  'inventos-engranaje': ({ index = 0 }) => {
    const f = 300 + (Math.max(0, Math.round(index)) % 6) * 60;
    return { layers: [0, 0.08].map((start) => tone(start, 0.06, 'triangle' as const, [[0, f * 1.5], [0.05, f]], 0.22, 0.005)) };
  },
  // Una pieza que entra en su sitio.
  'inventos-encaja': () => ({
    layers: [{ kind: 'noise', start: 0, dur: 0.05, attack: 0.005, gain: 0.16, filterHz: 1800, q: 1.2 }, tone(0.01, 0.12, 'triangle', [[0, 420], [0.1, 210]], 0.3, 0.005), tone(0.1, 0.3, 'sine', 880, 0.16, 0.01)],
  }),
  // La corriente avanza. `index`: la casilla.
  'inventos-corriente': ({ index = 0 }) => {
    const f = 260 + Math.max(0, Math.round(index)) * 55;
    return { layers: [tone(0, 0.17, 'triangle', [[0, f], [0.16, f * 1.25]], 0.16, 0.02), tone(0, 0.17, 'sine', f * 3, 0.05, 0.02)] };
  },
  // Chispa corta: el cable no llega.
  'inventos-chispa': () => ({
    layers: [0, 0.06, 0.14].map((start, k) => ({ kind: 'noise' as const, start, dur: 0.05, attack: 0.005, gain: 0.2 - k * 0.04, filterHz: 3600 - k * 500, q: 1.4 })),
  }),
  // Todo se enciende: un acorde que se abre con su zumbido.
  'inventos-luz': () => ({
    layers: [...['C5', 'E5', 'G5', 'C6'].map((n, k) => tone(k * 0.06, 0.6, 'sine' as const, hz(n), 0.18, 0.03)), tone(0, 0.7, 'triangle', 131, 0.1, 0.1)],
  }),
  // Tic y tac. `index` alterna.
  'inventos-tictac': ({ index }) => ({
    layers: (index === undefined ? [0, 1] : [index % 2]).map((k, i) => tone(i * 0.16, 0.05, 'triangle' as const, [[0, k ? 1250 : 1650], [0.04, k ? 800 : 1100]], 0.22, 0.005)),
  }),
  // Silbato de tren: dos notas juntas, cortas y luego largas.
  'inventos-silbato': () => ({
    layers: [[0, 0.16], [0.22, 0.5]].flatMap(([start, dur]) => [tone(start!, dur!, 'triangle' as const, hz('E5'), 0.16, 0.03), tone(start!, dur!, 'triangle' as const, hz('G5'), 0.13, 0.03), { kind: 'noise' as const, start: start!, dur: dur!, attack: 0.03, gain: 0.05, filterHz: 2400, q: 0.8 }]),
  }),
  // Resoplido de vapor.
  'inventos-vapor': ({ index = 0 }) => ({
    layers: [{ kind: 'noise', start: 0, dur: 0.24, attack: 0.02, gain: 0.16, filterHz: index % 2 ? 1500 : 1150, q: 0.6 }],
  }),
  // Campana. `index`: más aguda.
  'inventos-campana': ({ index = 0 }) => {
    const f = note(index) * 2;
    return { layers: [tone(0, 0.9, 'sine', f, 0.3, 0.005), tone(0, 0.5, 'sine', f * 2.01, 0.1, 0.005), tone(0, 0.24, 'triangle', f * 3.02, 0.05, 0.005)] };
  },
  // Golpe de hierro, grave y sin estridencia.
  'inventos-martillo': () => ({
    layers: [tone(0, 0.22, 'sine', [[0, 150], [0.2, 62]], 0.4, 0.005), tone(0, 0.28, 'triangle', 540, 0.08, 0.005)],
  }),
  // Una placa que se hunde en el canal.
  'inventos-chapuzon': () => ({
    layers: [{ kind: 'noise', start: 0, dur: 0.34, gain: 0.25, attack: 0.012, filterHz: 560, q: 0.7 }, tone(0.18, 0.12, 'sine', [[0, 210], [0.1, 340]], 0.14, 0.01), tone(0.33, 0.12, 'sine', [[0, 270], [0.1, 430]], 0.1, 0.01)],
  }),
};

/** Partitura de cada melodía: bucle de compases de 4 pulsos en Do mayor pentatónico (`audio/score.ts`). */
export const TRACKS: TrackSources<(typeof TRACK_IDS)[number]> = {
  // Un tren en marcha: el bajo no para y la melodía se engancha por encima, como las ruedas.
  'inventos-nivel': {
    bpm: 138,
    loop: true,
    lead: [
      'E5/.5 G5/.5 -/.5 E5/.5 C5/1 D5/1',
      'E5/.5 G5/.5 -/.5 A5/.5 G5/2',
      'A5/.5 A5/.5 -/.5 G5/.5 E5/1 D5/1',
      'C5/.5 D5/.5 E5/.5 G5/.5 D5/2',
      'E5/.5 G5/.5 -/.5 E5/.5 C5/1 A4/1',
      'C5/.5 E5/.5 -/.5 G5/.5 A5/2',
      'G5/.5 E5/.5 -/.5 D5/.5 E5/.5 D5/.5 C5/1',
      'A4/.5 C5/.5 D5/.5 E5/.5 C5/1 -/1',
    ].join(' '),
    bass: [
      'C3/.5 G3/.5 C3/.5 G3/.5 C3/.5 G3/.5 C3/.5 G3/.5',
      'C3/.5 G3/.5 C3/.5 G3/.5 C3/.5 G3/.5 C3/.5 G3/.5',
      'A2/.5 E3/.5 A2/.5 E3/.5 A2/.5 E3/.5 A2/.5 E3/.5',
      'G2/.5 D3/.5 G2/.5 D3/.5 G2/.5 D3/.5 G2/.5 D3/.5',
      'A2/.5 E3/.5 A2/.5 E3/.5 A2/.5 E3/.5 A2/.5 E3/.5',
      'C3/.5 G3/.5 C3/.5 G3/.5 C3/.5 G3/.5 C3/.5 G3/.5',
      'G2/.5 D3/.5 G2/.5 D3/.5 G2/.5 D3/.5 G2/.5 D3/.5',
      'C3/.5 G3/.5 G2/.5 G3/.5 C3/1 -/1',
    ].join(' '),
    drums: { kick: [0, 2], hat: [0.5, 1, 1.5, 2.5, 3, 3.5] },
  },
};

/** Dibujos de `public/assets/svg/` que solo usa este mundo, con el tamaño en que se cargan. */
export const SVGS: readonly SvgAsset[] = [
  { file: 'inventos-molino', width: 400, height: 348, drop: 'water' },
  { file: 'inventos-mina', width: 400, height: 348, drop: 'pebbles' },
  { file: 'inventos-estacion', width: 400, height: 348, drop: 'notes' },
  { file: 'inventos-telares', width: 400, height: 348, drop: 'petals' },
  { file: 'inventos-horno', width: 400, height: 348, drop: 'sparks' },
  { file: 'inventos-esclusa', width: 400, height: 348, drop: 'water' },
  { file: 'inventos-puente', width: 400, height: 348, drop: 'pebbles' },
  { file: 'inventos-invernadero', width: 400, height: 348, drop: 'petals' },
  { file: 'inventos-central', width: 400, height: 348, drop: 'sparks' },
  { file: 'inventos-ciudad', width: 400, height: 348, drop: 'sparks' },
  { file: 'inventos-taller', width: 400, height: 348, drop: 'notes' },
  { file: 'inventos-tren-campo', width: 450, height: 180, drop: 'notes' },
  { file: 'inventos-senal', width: 144, height: 368, drop: 'sparks' },
  { file: 'inventos-farola', width: 128, height: 416, drop: 'sparks' },
  { file: 'inventos-farol-mina', width: 112, height: 304, drop: 'sparks' },
  { file: 'inventos-vagoneta', width: 208, height: 154, drop: 'pebbles' },
  { file: 'inventos-arbol', width: 208, height: 272, drop: 'apples' },
  { file: 'inventos-arbol-otono', width: 208, height: 272, drop: 'dry-leaves' },
  { file: 'inventos-chimenea', width: 176, height: 480, drop: 'snow' },
  { file: 'inventos-rollos', width: 304, height: 176, drop: 'petals' },
  { file: 'inventos-crisol', width: 224, height: 208, drop: 'sparks' },
  { file: 'inventos-barcaza', width: 368, height: 176, drop: 'water' },
  { file: 'inventos-helecho', width: 208, height: 192, drop: 'green-leaves' },
  { file: 'inventos-flores', width: 240, height: 192, drop: 'petals' },
  { file: 'inventos-torre-cables', width: 272, height: 480, drop: 'sparks' },
  { file: 'inventos-dinamo', width: 272, height: 208, drop: 'sparks' },
  { file: 'inventos-grua', width: 300, height: 395, drop: 'pebbles' },
  { file: 'inventos-andamio', width: 272, height: 432, drop: 'pebbles' },
  { file: 'inventos-engranajes', width: 342, height: 339, drop: 'sparks' },
  { file: 'inventos-castillo', width: 440, height: 949, drop: 'notes' },
  { file: 'inventos-maquinista', width: 160, height: 352, drop: 'notes' },
  { file: 'inventos-relojero', width: 160, height: 352, drop: 'notes' },
  { file: 'inventos-electricista', width: 160, height: 352, drop: 'sparks' },
  { file: 'inventos-jefe', width: 160, height: 352, drop: 'notes' },
  { file: 'inventos-locomotora', width: 420, height: 209 },
  { file: 'inventos-vagon', width: 346, height: 192 },
  { file: 'inventos-raton', width: 250, height: 125 },
  { file: 'inventos-llave', width: 90, height: 84 },
  { file: 'inventos-polilla', width: 180, height: 195 },
  { file: 'inventos-polilla-alas', width: 200, height: 149 },
  { file: 'inventos-carretilla', width: 200, height: 142 },
  { file: 'inventos-valvula', width: 180, height: 115 },
  { file: 'inventos-vapor', width: 90, height: 149 },
  { file: 'inventos-martillo', width: 150, height: 105 },
  { file: 'inventos-toro', width: 250, height: 167 },
  { file: 'inventos-cohete', width: 180, height: 253 },
  { file: 'inventos-reloj', width: 384, height: 384 },
  { file: 'inventos-estrellita', width: 80, height: 80 },
  { file: 'inventos-cielo-manana', width: 300, height: 225 },
  { file: 'inventos-cielo-mediodia', width: 300, height: 225 },
  { file: 'inventos-cielo-noche', width: 300, height: 225 },
  { file: 'inventos-cielo-tarde', width: 300, height: 225 },
  { file: 'inventos-obj-arbolito', width: 200, height: 160 },
  { file: 'inventos-obj-bufanda', width: 200, height: 160 },
  { file: 'inventos-obj-campana', width: 200, height: 160 },
  { file: 'inventos-obj-carro', width: 200, height: 160 },
  { file: 'inventos-obj-casa', width: 200, height: 160 },
  { file: 'inventos-obj-domino', width: 200, height: 160 },
  { file: 'inventos-obj-fuego', width: 200, height: 160 },
  { file: 'inventos-obj-gallina', width: 200, height: 160 },
  { file: 'inventos-obj-harina', width: 200, height: 160 },
  { file: 'inventos-obj-hervidor', width: 200, height: 160 },
  { file: 'inventos-obj-hoja', width: 200, height: 160 },
  { file: 'inventos-obj-huevo', width: 200, height: 160 },
  { file: 'inventos-obj-interruptor', width: 200, height: 160 },
  { file: 'inventos-obj-lluvia', width: 200, height: 160 },
  { file: 'inventos-obj-luna', width: 200, height: 160 },
  { file: 'inventos-obj-mano', width: 200, height: 160 },
  { file: 'inventos-obj-oveja', width: 200, height: 160 },
  { file: 'inventos-obj-ovillo', width: 200, height: 160 },
  { file: 'inventos-obj-pan', width: 200, height: 160 },
  { file: 'inventos-obj-paraguas', width: 200, height: 160 },
  { file: 'inventos-obj-pelota', width: 200, height: 160 },
  { file: 'inventos-obj-piedra', width: 200, height: 160 },
  { file: 'inventos-obj-pila', width: 200, height: 160 },
  { file: 'inventos-obj-pollito', width: 200, height: 160 },
  { file: 'inventos-obj-rueda', width: 200, height: 160 },
  { file: 'inventos-obj-saco', width: 200, height: 160 },
  { file: 'inventos-obj-silba', width: 200, height: 160 },
  { file: 'inventos-obj-sol', width: 200, height: 160 },
  { file: 'inventos-obj-trigo', width: 200, height: 160 },
  { file: 'inventos-obj-vaso', width: 200, height: 160 },
  { file: 'inventos-obj-vela-1', width: 200, height: 160 },
  { file: 'inventos-obj-vela-2', width: 200, height: 160 },
  { file: 'inventos-obj-vela-3', width: 200, height: 160 },
  { file: 'inventos-obj-vela-4', width: 200, height: 160 },
  { file: 'inventos-obj-volcado', width: 200, height: 160 },
  { file: 'inventos-pieza-bandera', width: 200, height: 180 },
  { file: 'inventos-pieza-cabina', width: 200, height: 180 },
  { file: 'inventos-pieza-caja', width: 200, height: 180 },
  { file: 'inventos-pieza-casco', width: 200, height: 180 },
  { file: 'inventos-pieza-chimenea', width: 200, height: 180 },
  { file: 'inventos-pieza-ruedas', width: 200, height: 180 },
  { file: 'inventos-pieza-techo', width: 200, height: 180 },
  { file: 'inventos-pieza-vela', width: 200, height: 180 },
  { file: 'inventos-puesta-bandera', width: 190, height: 199 },
  { file: 'inventos-puesta-cabina', width: 190, height: 199 },
  { file: 'inventos-puesta-caja', width: 190, height: 199 },
  { file: 'inventos-puesta-casco', width: 190, height: 199 },
  { file: 'inventos-puesta-chimenea', width: 190, height: 199 },
  { file: 'inventos-puesta-ruedas', width: 190, height: 199 },
  { file: 'inventos-puesta-techo', width: 190, height: 199 },
  { file: 'inventos-puesta-vela', width: 190, height: 199 },
  { file: 'inventos-trencito-azul', width: 116, height: 100 },
  { file: 'inventos-trencito-roja', width: 116, height: 100 },
  { file: 'inventos-trencito-verde', width: 116, height: 100 },
  // La medalla del castillo, pequeña y grande, y el icono del selector se ven también desde otros mundos.
  { file: 'inventos-medalla', width: 48, height: 60, common: true },
  { key: 'inventos-medalla-l', file: 'inventos-medalla', width: 200, height: 250, common: true },
  { file: 'inventos-icono', width: 192, common: true },
];
