/** Altas del mundo 12: los datos de sus mecánicas. TypeScript puro (sin Phaser). */

import type { Ambient } from '../../levels/ambients';
import { hz, tone } from '../../audio/layers';
import { motionEnemy } from '../../enemies/motions/motions';
import type { AmbientDefs, EnemyLayouts, FeatureShapes, SfxRecipes, SvgAsset, TrackSources } from '../entry';
import { companions } from './companion';
import { CLAW_ARM, GLITCH_BUG, LOST_DRONE, SPARK, VACUUM_BOT, WINGED_MAIL } from './enemies';
import type { AMBIENT_IDS, ENEMY_KINDS, EnemySpawn, FEATURE_KINDS, SFX_NAMES, TRACK_IDS } from './kinds';
import { photoSpots } from './photo';
import { waking } from './wake';

export { CHALLENGES } from './shapes';

/** Escala en la que suenan las respuestas del robot, de grave a aguda. */
const SCALE = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'];
const note = (index: number): number => hz(SCALE[Math.min(SCALE.length - 1, Math.max(0, Math.round(index)))]!);

/** Colocación y alcance de cada enemigo. */
export const ENEMIES: EnemyLayouts<(typeof ENEMY_KINDS)[number], EnemySpawn> = {
  'glitch-bug': motionEnemy('glitch-bug', GLITCH_BUG),
  'winged-mail': motionEnemy('winged-mail', WINGED_MAIL),
  spark: motionEnemy('spark', SPARK),
  'lost-drone': motionEnemy('lost-drone', LOST_DRONE),
  'vacuum-bot': motionEnemy('vacuum-bot', VACUUM_BOT),
  'claw-arm': motionEnemy('claw-arm', CLAW_ARM),
};

/** Lectura, reglas y salto de cada novedad de nivel. */
export const FEATURES: FeatureShapes<(typeof FEATURE_KINDS)[number]> = { companero: companions, fotos: photoSpots, despertar: waking };

type Plants = readonly (readonly [name: string, every: number, scale: number])[];

/**
 * Un recuerdo: dos tonos suaves, como una foto antigua, y en `plants` (sin el prefijo del mundo) lo que lleva el único
 * color vivo.
 */
const memory = <K extends (typeof AMBIENT_IDS)[number]>(
  id: K,
  sky: readonly [string, string],
  hillLight: number,
  hill: number,
  grass: number,
  grassDark: number,
  earth: number,
  { plants, ...look }: { plants: Plants } & Partial<Pick<Ambient, 'cloud' | 'decor' | 'ground'>>,
): Ambient & { id: K } => ({
  id,
  sky: [[0, sky[0]], [1, sky[1]]],
  hillLight,
  hill,
  grass,
  grassDark,
  earth,
  cloud: { tint: 0xf4f1e4, alpha: 0.75 },
  decor: 'plain',
  ground: 'sand',
  platform: 'slab',
  slab: { mid: 0xc8934a, dark: 0x8e6128 },
  plants: plants.map(([name, every, scale]) => ({ key: `ia-${name}`, every, scale })),
  ...look,
});

const NIGHT_CLOUD = { tint: 0x9aa4d0, alpha: 0.25 } as const;

export const AMBIENTS: AmbientDefs<(typeof AMBIENT_IDS)[number]> = {
  // La colina donde empezó todo.
  'recuerdo-arcoiris': memory('recuerdo-arcoiris', ['#9FB3A6', '#E9E4CF'], 0xb4c2a8, 0x8fa387, 0xa9b78c, 0x86966e, 0x6f8069, { ground: 'grass', plants: [['arco', 900, 0.95], ['arbol', 420, 0.85], ['flores', 560, 0.7]] }),
  // El río y su molino.
  'recuerdo-rio': memory('recuerdo-rio', ['#93A9BC', '#E8E1D2'], 0xa9b7be, 0x8b9ba3, 0xb9b79d, 0x94937d, 0x71777a, { ground: 'grass', plants: [['molino', 760, 0.9], ['juncos', 360, 0.75], ['arbol-pardo', 590, 0.8]] }),
  // La isla del volcán.
  'recuerdo-volcan': memory('recuerdo-volcan', ['#6E6A86', '#D9B9B0'], 0x7f7a90, 0x5d5c74, 0x8b8795, 0x67657a, 0x474759, { plants: [['volcan', 860, 0.95], ['helecho', 380, 0.8]] }),
  // El valle nevado, con su hoguera.
  'recuerdo-hoguera': memory('recuerdo-hoguera', ['#8C9BB8', '#E6E2EA'], 0xc2cad8, 0xa9b4c8, 0xf1f4f8, 0xc4cddd, 0x7c86a0, { plants: [['cabana', 820, 0.85], ['hoguera', 610, 0.7], ['pino', 300, 0.85]] }),
  // El Nilo y sus pirámides.
  'recuerdo-nilo': memory('recuerdo-nilo', ['#CDB48C', '#F3E5C6'], 0xd6be94, 0xbfa277, 0xe3ce9f, 0xbfa675, 0x8e7654, { plants: [['piramide', 780, 0.95], ['palmera', 400, 0.9], ['juncos', 620, 0.65]] }),
  // El acueducto.
  'recuerdo-arcos': memory('recuerdo-arcos', ['#B9A08E', '#F0DCC6'], 0xc3ad97, 0xa39079, 0xc9bc93, 0xa39770, 0x76694f, { plants: [['acueducto', 700, 1], ['cipres', 330, 0.9]] }),
  // El jardín de los azulejos.
  'recuerdo-azulejos': memory('recuerdo-azulejos', ['#A9BDB8', '#EFE7D3'], 0xc7cbb9, 0x9fafa6, 0xd8d0b8, 0xada68f, 0x7c8780, { plants: [['patio', 780, 0.9], ['naranjo', 400, 0.85], ['cipres', 560, 0.75]] }),
  // El reino, con sus estandartes.
  'recuerdo-castillo': memory('recuerdo-castillo', ['#8A9399', '#DDD8CC'], 0x9ba39f, 0x7b877d, 0xa3ac93, 0x7e886f, 0x5c655c, { ground: 'grass', plants: [['reino', 800, 0.95], ['estandarte', 380, 0.8], ['arbol-pardo', 560, 0.85]] }),
  // La ciudad de los talleres.
  'recuerdo-talleres': memory('recuerdo-talleres', ['#C7AE8F', '#F4E8D0'], 0xcdb89a, 0xb29a7c, 0xd5c4a3, 0xae9b78, 0x80694f, { plants: [['talleres', 800, 0.95], ['planeador', 640, 0.75], ['cipres', 360, 0.85]] }),
  // El gran reloj.
  'recuerdo-reloj': memory('recuerdo-reloj', ['#7F7F88', '#D6C8BB'], 0x8f8a8e, 0x6f6b72, 0xa39a95, 0x7a726f, 0x4f4b53, { plants: [['torre', 720, 0.95], ['chimeneas', 430, 0.8]] }),
  // El cielo de estrellas.
  'recuerdo-estrellas': memory('recuerdo-estrellas', ['#23264F', '#6B639A'], 0x3e3d73, 0x33335f, 0x77739f, 0x55527f, 0x2b2b52, { decor: 'night', cloud: NIGHT_CLOUD, plants: [['cohete', 760, 0.85], ['planeta', 440, 0.8], ['telescopio', 620, 0.65]] }),
  // El observatorio, de noche.
  'sala-observatorio': memory('sala-observatorio', ['#131D3A', '#3A4D7C'], 0x26355c, 0x1d2a4c, 0x4a5b86, 0x34446c, 0x1c2747, { decor: 'night', cloud: NIGHT_CLOUD, plants: [['observatorio', 760, 0.95], ['telescopio', 430, 0.7], ['pino', 340, 0.6]] }),
};

export const SFX: SfxRecipes<(typeof SFX_NAMES)[number]> = {
  // Pitido suave del robot. `index`: más agudo.
  'ia-pitido': ({ index = 2 }) => ({ layers: [tone(0, 0.11, 'triangle', note(index), 0.2, 0.01), tone(0.09, 0.13, 'sine', note(index + 1), 0.16, 0.01)] }),
  // Duda: dos notas que bajan y se quedan en el aire.
  'ia-duda': () => ({ layers: [tone(0, 0.16, 'triangle', hz('E5'), 0.18, 0.02), tone(0.17, 0.3, 'triangle', [[0, hz('D5')], [0.28, hz('C5')]], 0.16, 0.02)] }),
  // Da las gracias.
  'ia-gracias': () => ({ layers: ['G5', 'C6', 'E6'].map((n, k) => tone(k * 0.1, 0.24, 'sine' as const, hz(n), 0.2, 0.01)) }),
  // Un recuerdo que vuelve. `index`: cada vez más agudo.
  'ia-recuerdo': ({ index = 0 }) => ({ layers: [0, 2, 4].map((d, k) => tone(k * 0.09, 0.5, 'sine' as const, note((index % 4) + d), 0.2, 0.02)) }),
  // Una tarjeta que se pone en su sitio.
  'ia-tarjeta': () => ({ layers: [{ kind: 'noise', start: 0, dur: 0.05, attack: 0.005, gain: 0.14, filterHz: 2400, q: 1 }, tone(0.02, 0.1, 'triangle', [[0, 520], [0.08, 390]], 0.22, 0.005)] }),
  // Se enciende una luz.
  'ia-luz': ({ index = 0 }) => ({ layers: [tone(0, 0.4, 'sine', note(index), 0.2, 0.02), tone(0.02, 0.4, 'sine', note(index) * 2, 0.06, 0.03)] }),
  // Las hélices del dron.
  'ia-dron': ({ index = 0 }) => ({ layers: [tone(0, 0.34, 'triangle', [[0, 150 + (index % 2) * 14], [0.3, 172]], 0.12, 0.08), { kind: 'noise', start: 0, dur: 0.34, attack: 0.08, gain: 0.05, filterHz: 900, q: 0.7 }] }),
  // Clic de la cámara y su destello.
  'ia-foto': () => ({ layers: [{ kind: 'noise', start: 0, dur: 0.04, attack: 0.006, gain: 0.24, filterHz: 2900, q: 1.1 }, { kind: 'noise', start: 0.08, dur: 0.05, attack: 0.006, gain: 0.18, filterHz: 1900, q: 1.1 }, tone(0.12, 0.5, 'sine', [[0, 1600], [0.4, 2300]], 0.07, 0.02)] }),
  // Botón que se hunde.
  'ia-boton': () => ({ layers: [tone(0, 0.08, 'triangle', [[0, 300], [0.07, 190]], 0.32, 0.005), tone(0.09, 0.3, 'sine', hz('G5'), 0.2, 0.01)] }),
  // Chisporroteo.
  'ia-chispa': () => ({ layers: [0, 0.07, 0.13, 0.22].map((start, k) => ({ kind: 'noise' as const, start, dur: 0.05, attack: 0.005, gain: 0.17 - k * 0.03, filterHz: 3300 - k * 350, q: 1.4 })) }),
  // Motor de la garra.
  'ia-garra': () => ({ layers: [tone(0, 0.3, 'triangle', [[0, 120], [0.28, 210]], 0.2, 0.03), tone(0, 0.3, 'triangle', [[0, 181], [0.28, 316]], 0.08, 0.03)] }),
  // Una plataforma que se apaga y se hunde.
  'ia-hundir': () => ({ layers: [tone(0, 0.4, 'sine', [[0, 420], [0.38, 130]], 0.22, 0.01), tone(0.05, 0.34, 'triangle', [[0, 315], [0.3, 98]], 0.09, 0.01)] }),
};

/** Partitura de cada melodía: bucle de compases de 4 pulsos en Do mayor pentatónico (`audio/score.ts`). */
export const TRACKS: TrackSources<(typeof TRACK_IDS)[number]> = {
  // Una caja de música que recuerda: cada frase empieza como la anterior y llega un poco más lejos.
  'ia-nivel': {
    bpm: 124,
    loop: true,
    lead: [
      'C5/.5 E5/.5 G5/1 E5/.5 G5/.5 A5/1',
      'G5/1 E5/.5 D5/.5 C5/1 -/1',
      'C5/.5 E5/.5 G5/1 E5/.5 G5/.5 C6/1',
      'A5/1 G5/.5 E5/.5 D5/1 -/1',
      'A4/.5 C5/.5 E5/1 D5/.5 E5/.5 G5/1',
      'E5/1 D5/.5 C5/.5 A4/1 -/1',
      'C5/.5 E5/.5 G5/.5 A5/.5 C6/1 A5/.5 G5/.5',
      'E5/.5 G5/.5 D5/.5 E5/.5 C5/2',
    ].join(' '),
    bass: [
      'C3/1 G3/1 C3/1 G3/1',
      'C3/1 G3/1 A2/1 E3/1',
      'C3/1 G3/1 C3/1 G3/1',
      'A2/1 E3/1 G2/1 D3/1',
      'A2/1 E3/1 A2/1 E3/1',
      'C3/1 G3/1 A2/1 E3/1',
      'C3/1 G3/1 A2/1 E3/1',
      'G2/1 D3/1 C3/1 -/1',
    ].join(' '),
    drums: { kick: [0, 2], hat: [1, 1.5, 3, 3.5] },
  },
};

/** Dibujos de `public/assets/svg/` que solo usa este mundo, con el tamaño en que se cargan. */
export const SVGS: readonly SvgAsset[] = [
  { file: 'ia-arco', width: 440, height: 244, drop: 'notes' },
  { file: 'ia-molino', width: 340, height: 259, drop: 'water' },
  { file: 'ia-volcan', width: 430, height: 305, drop: 'pebbles' },
  { file: 'ia-cabana', width: 280, height: 228, drop: 'snow' },
  { file: 'ia-piramide', width: 420, height: 213, drop: 'pebbles' },
  { file: 'ia-acueducto', width: 440, height: 226, drop: 'water' },
  { file: 'ia-patio', width: 400, height: 218, drop: 'water' },
  { file: 'ia-reino', width: 380, height: 346, drop: 'petals' },
  { file: 'ia-talleres', width: 430, height: 261, drop: 'pebbles' },
  { file: 'ia-torre', width: 420, height: 305, drop: 'notes' },
  { file: 'ia-cohete', width: 180, height: 405, drop: 'sparks' },
  { file: 'ia-observatorio', width: 420, height: 317, drop: 'sparks' },
  { file: 'ia-arbol', width: 190, height: 235, drop: 'green-leaves' },
  { file: 'ia-arbol-pardo', width: 190, height: 235, drop: 'dry-leaves' },
  { file: 'ia-naranjo', width: 190, height: 235, drop: 'green-leaves' },
  { file: 'ia-flores', width: 190, height: 113, drop: 'petals' },
  { file: 'ia-juncos', width: 150, height: 171, drop: 'water' },
  { file: 'ia-helecho', width: 170, height: 123, drop: 'green-leaves' },
  { file: 'ia-pino', width: 170, height: 255, drop: 'snow' },
  { file: 'ia-hoguera', width: 150, height: 143, drop: 'sparks' },
  { file: 'ia-palmera', width: 190, height: 273, drop: 'green-leaves' },
  { file: 'ia-cipres', width: 90, height: 302, drop: 'green-leaves' },
  { file: 'ia-estandarte', width: 110, height: 306, drop: 'petals' },
  { file: 'ia-planeador', width: 330, height: 151, drop: 'notes' },
  { file: 'ia-chimeneas', width: 220, height: 239, drop: 'snow' },
  { file: 'ia-planeta', width: 200, height: 221, drop: 'sparks' },
  { file: 'ia-telescopio', width: 290, height: 267, drop: 'sparks' },
  { file: 'ia-robot-down', width: 280, height: 340 },
  { file: 'ia-robot-point', width: 280, height: 340 },
  { file: 'ia-robot-up', width: 280, height: 340 },
  { file: 'ia-robot-tray', width: 280, height: 340 },
  { file: 'ia-robot-salta', width: 280, height: 340 },
  { file: 'ia-robot-cabeza', width: 216, height: 152 },
  { file: 'ia-icono', width: 192, height: 192, common: true },
  { file: 'ia-medalla', width: 48, height: 60, common: true },
  { key: 'ia-medalla-l', file: 'ia-medalla', width: 200, height: 250, common: true },
  { file: 'ia-dron', width: 450, height: 108 },
  { file: 'ia-bicho', width: 240, height: 160 },
  { file: 'ia-correo', width: 240, height: 160 },
  { file: 'ia-garra', width: 240, height: 160 },
  { file: 'ia-chispas-base', width: 144, height: 30 },
  { file: 'ia-chispa', width: 120, height: 99 },
  { file: 'ia-dron-perdido', width: 186, height: 117 },
  { file: 'ia-aspirador', width: 220, height: 102 },
  { file: 'ia-obj-pajaro-rojo', width: 150, height: 150 },
  { file: 'ia-obj-pajaro-azul', width: 150, height: 150 },
  { file: 'ia-obj-pajaro-amarillo', width: 150, height: 150 },
  { file: 'ia-obj-pajaro-verde', width: 150, height: 150 },
  { file: 'ia-obj-pez-rojo', width: 150, height: 150 },
  { file: 'ia-obj-pez-azul', width: 150, height: 150 },
  { file: 'ia-obj-pez-amarillo', width: 150, height: 150 },
  { file: 'ia-obj-pez-verde', width: 150, height: 150 },
  { file: 'ia-obj-mariposa-rojo', width: 150, height: 150 },
  { file: 'ia-obj-mariposa-azul', width: 150, height: 150 },
  { file: 'ia-obj-mariposa-amarillo', width: 150, height: 150 },
  { file: 'ia-obj-mariposa-verde', width: 150, height: 150 },
  { file: 'ia-obj-barco-rojo', width: 150, height: 150 },
  { file: 'ia-obj-barco-azul', width: 150, height: 150 },
  { file: 'ia-obj-barco-amarillo', width: 150, height: 150 },
  { file: 'ia-obj-barco-verde', width: 150, height: 150 },
  { file: 'ia-obj-coche-rojo', width: 150, height: 150 },
  { file: 'ia-obj-coche-azul', width: 150, height: 150 },
  { file: 'ia-obj-coche-amarillo', width: 150, height: 150 },
  { file: 'ia-obj-coche-verde', width: 150, height: 150 },
  { file: 'ia-obj-pelota-rojo', width: 150, height: 150 },
  { file: 'ia-obj-pelota-azul', width: 150, height: 150 },
  { file: 'ia-obj-pelota-amarillo', width: 150, height: 150 },
  { file: 'ia-obj-pelota-verde', width: 150, height: 150 },
  { file: 'ia-obj-gato', width: 150, height: 150 },
  { file: 'ia-obj-gato-pardo', width: 150, height: 150 },
  { file: 'ia-obj-gato-negro', width: 150, height: 150 },
  { file: 'ia-obj-tortuga', width: 150, height: 150 },
  { file: 'ia-obj-manzana', width: 150, height: 150 },
  { file: 'ia-obj-pera', width: 150, height: 150 },
  { file: 'ia-obj-platano', width: 150, height: 150 },
  { file: 'ia-obj-naranja', width: 150, height: 150 },
  { file: 'ia-obj-camion', width: 150, height: 150 },
  { file: 'ia-obj-hoja', width: 150, height: 150 },
  { file: 'ia-obj-martillo', width: 150, height: 150 },
  { file: 'ia-obj-jarra', width: 150, height: 150 },
  { file: 'ia-obj-pelota-naranja', width: 150, height: 150 },
  { file: 'ia-obj-semilla', width: 150, height: 150 },
  { file: 'ia-obj-riego', width: 150, height: 150 },
  { file: 'ia-obj-flor', width: 150, height: 150 },
  { file: 'ia-obj-naranja-abierta', width: 150, height: 150 },
  { file: 'ia-obj-manzana-abierta', width: 150, height: 150 },
  { file: 'ia-obj-pera-abierta', width: 150, height: 150 },
  { file: 'ia-obj-zumo', width: 150, height: 150 },
  { file: 'ia-obj-torre-1', width: 150, height: 150 },
  { file: 'ia-obj-torre-2', width: 150, height: 150 },
  { file: 'ia-obj-torre-3', width: 150, height: 150 },
  { file: 'ia-obj-papel', width: 150, height: 150 },
  { file: 'ia-obj-llave', width: 150, height: 150 },
  { file: 'ia-obj-casa', width: 150, height: 150 },
  { file: 'ia-dibujo-gato', width: 170, height: 185 },
  { file: 'ia-dibujo-pez-azul', width: 170, height: 185 },
  { file: 'ia-dibujo-barco-rojo', width: 170, height: 185 },
  { file: 'ia-dibujo-manzana', width: 170, height: 185 },
  { file: 'ia-foto-gato', width: 170, height: 185 },
  { file: 'ia-cuadro-gato', width: 170, height: 185 },
  { file: 'ia-foto-pez-azul', width: 170, height: 185 },
  { file: 'ia-cuadro-pez-azul', width: 170, height: 185 },
  { file: 'ia-foto-barco-rojo', width: 170, height: 185 },
  { file: 'ia-cuadro-barco-rojo', width: 170, height: 185 },
  { file: 'ia-foto-manzana', width: 170, height: 185 },
  { file: 'ia-cuadro-manzana', width: 170, height: 185 },
  { file: 'ia-mayor', width: 170, height: 229 },
  { file: 'ia-nino', width: 170, height: 229 },
  { file: 'ia-recuerdo-1', width: 160, height: 160 },
  { file: 'ia-recuerdo-2', width: 160, height: 160 },
  { file: 'ia-recuerdo-3', width: 160, height: 160 },
  { file: 'ia-recuerdo-4', width: 160, height: 160 },
  { file: 'ia-recuerdo-5', width: 160, height: 160 },
  { file: 'ia-recuerdo-6', width: 160, height: 160 },
  { file: 'ia-recuerdo-7', width: 160, height: 160 },
  { file: 'ia-recuerdo-8', width: 160, height: 160 },
  { file: 'ia-recuerdo-9', width: 160, height: 160 },
  { file: 'ia-recuerdo-10', width: 160, height: 160 },
  { file: 'ia-recuerdo-11', width: 160, height: 160 },
  { file: 'ia-recuerdo-12', width: 160, height: 160 },
  { file: 'ia-repaso-huevo', width: 150, height: 150 },
  { file: 'ia-repaso-mesa', width: 150, height: 150 },
  { file: 'ia-repaso-cuaderno', width: 150, height: 150 },
];
