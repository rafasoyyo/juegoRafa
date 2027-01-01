/**
 * Mundo 4, «La hoguera del clan» (`docs/MUNDO-4.md`), en construcción: 12 tramos de la cueva de las
 * pinturas al campamento del clan, con los retos del recorrido (A «El tronco del barranco», B «La puerta de las
 * manos», C «El mamut» y D «Las placas de hielo»), una prueba de la bandera por nivel, el hogar de 12 piedras en
 * el mapa y el gran hogar como castillo. TypeScript puro (sin Phaser).
 */

import type { QuizKind } from '../../../learning/quiz';
import type { CastleDef } from '../../castle/castle';
import type { EnemyRules } from '../../enemies/enemy-layout';
import { levelsFrom } from '../load-levels';
import type { CourseRules, WorldDef, WorldMap } from '../types';

const LEVELS = levelsFrom('prehistoria', import.meta.glob('../../../../content/levels/prehistoria/nivel-*.json', { eager: true, import: 'default' }));

const ENEMIES: EnemyRules = {
  perLevel: [2, 3, 4, 5, 6, 7, 8, 8, 9, 10, 10, 11],
  kinds: [
    { kind: 'woolly-rhino', fromLevel: 1 },
    // El nivel 1 es una cueva: el cuervo espera al aire libre.
    { kind: 'raven', fromLevel: 2 },
    { kind: 'icicle', fromLevel: 3 },
    { kind: 'cave-bat', fromLevel: 5 },
    { kind: 'sabertooth', fromLevel: 7 },
  ],
};

const COURSE: CourseRules = {
  blockLimits: () => ({ min: 12, max: 25 }),
  // Grietas desde el nivel 4; anchas, desde el 7.
  spikesPerLevel: [0, 0, 0, 2, 2, 3, 3, 4, 4, 4, 5, 6],
  narrowSpikesUntil: 6,
  durationLimits: () => ({ minFastS: 35, minCalmS: 90, maxCalmS: 150 }),
};

/** Prueba de la bandera de cada nivel, siempre la misma. */
const QUIZZES: readonly QuizKind[] = ['cave-fit', 'longest-stick', 'whose-print', 'hand-spans', 'tool-row', 'who-is-taller', 'holds-more', 'sinking-raft', 'rolled-rope', 'lasts-longer', 'shortest-path', 'clan-review'];

/**
 * Castillo: el gran hogar, una cabaña de pieles y huesos junto a la hoguera del clan. Uno de cada reto A, B y C y
 * dos preguntas de las pruebas de la bandera de este mundo (sin el repaso), distintas entre sí. Da la medalla de la mano.
 */
const CASTLE_QUIZZES = QUIZZES.filter((kind) => kind !== 'clan-review');

export const CASTLE: CastleDef = {
  ambient: 'campamento-clan',
  steps: [{ challenge: 'trunk' }, { challenge: 'hand-door' }, { challenge: 'mammoth' }, { quiz: CASTLE_QUIZZES }, { quiz: CASTLE_QUIZZES }],
  medal: 'prehistoria-medalla',
  icon: 'prehistoria-gran-hogar',
};

/**
 * Mapa del valle helado (`docs/MUNDO-4.md`, «El mapa»): dos pantallas en las que el camino sale de la cueva de
 * las pinturas y cruza los doce paisajes, en orden, hasta el campamento del clan. La última parada es la del
 * castillo. Encima de los niveles del medio, el hogar de 12 piedras.
 */
const MAP: WorldMap = {
  sky: 'sky-map',
  skyline: [
    { x: 0, ambient: 'cueva-pinturas' },
    { x: 120, ambient: 'cueva-pinturas' },
    { x: 330, ambient: 'tundra' },
    { x: 520, ambient: 'abedules' },
    { x: 690, ambient: 'rio-helado' },
    { x: 870, ambient: 'pradera-mamuts' },
    { x: 1050, ambient: 'abrigo-roca' },
    { x: 1230, ambient: 'ventisca' },
    { x: 1400, ambient: 'glaciar' },
    { x: 1570, ambient: 'cueva-hielo' },
    { x: 1740, ambient: 'cantera-silex' },
    { x: 1910, ambient: 'desfiladero' },
    { x: 2060, ambient: 'campamento-clan' },
    { x: 2360, ambient: 'campamento-clan' },
  ],
  screens: 2,
  nodes: [
    [180, 540],
    [350, 460],
    [520, 530],
    [700, 440],
    [870, 520],
    [1050, 450],
    [1230, 530],
    [1400, 440],
    [1570, 530],
    [1740, 450],
    [1910, 530],
    [2060, 440],
    // El gran hogar, junto a las cabañas.
    [2240, 510],
  ],
  goal: { kind: 'prehistoria-hearth-stones', center: [1230, 210], size: 220 },
  decor: [
    { at: [440, 400], key: 'prehistoria-pico', size: 330 },
    { at: [860, 400], key: 'prehistoria-pico', size: 300 },
    { at: [1590, 400], key: 'prehistoria-pico', size: 320 },
    { at: [1930, 410], key: 'prehistoria-pico', size: 280 },
    { at: [112, 506], key: 'prehistoria-cueva', size: 205 },
    { at: [262, 408], key: 'prehistoria-reno', size: 92 },
    { at: [450, 445], key: 'prehistoria-abedul', size: 170 },
    { at: [505, 430], key: 'prehistoria-abedul', size: 140 },
    { at: [590, 450], key: 'prehistoria-abedul', size: 160 },
    { at: [900, 430], key: 'prehistoria-mamut', size: 150 },
    { at: [780, 410], key: 'prehistoria-mamut', size: 90 },
    { at: [1500, 440], key: 'prehistoria-glaciar', size: 150 },
    { at: [1650, 690], key: 'prehistoria-glaciar', size: 110 },
    { at: [2160, 390], key: 'prehistoria-choza', size: 120 },
    { at: [2280, 430], key: 'prehistoria-choza', size: 170 },
  ],
  clouds: [
    { x: 0.45, y: 130, scale: 1 },
    { x: 1.55, y: 120, scale: 0.8 },
  ],
};

export const PREHISTORIA: WorldDef = {
  id: 'prehistoria',
  levels: LEVELS,
  levelCount: LEVELS.length,
  quizFor: (level) => QUIZZES[level - 1] ?? 'clan-review',
  quizSkills: { sums: 'add', reading: 'words', max: { medium: 5, big: 10 } },
  enemies: ENEMIES,
  risingDifficulty: true,
  music: 'prehistoria-nivel',
  course: COURSE,
  horizonRainbow: false,
  // Al encender la última piedra: la brasa llega al hogar y el clan se acerca a calentarse.
  finale: 'prehistoria-hearth',
  friends: ['lobezno', 'perdiz', 'oso', 'foca', 'mamut', 'marmota', 'buho-nival', 'lemming', 'gloton', 'bisonte', 'ciervo', 'caballo'],
  bush: { leaf: 0x7d9a86, dark: 0x5a7868 },
  power: { effect: 'calm', item: 'antorcha' },
  map: MAP,
  selector: { color: 0xf1ecfb, shadow: 0xd9cfe0, icon: 'icon-campfire', iconSize: 72 },
  castle: CASTLE,
  // En construcción: sin candado en desarrollo y en las previews. Al quitar `devOnly` se abrirá al llegar al
  // nivel 12 de la isla, sin atajo por edad.
  gate: { devOnly: true, after: { world: 'isla', level: 12 } },
};
