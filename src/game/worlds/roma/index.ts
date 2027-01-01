/**
 * Mundo 6, «El agua de Roma» (`docs/MUNDO-6.md`), en construcción: 12 tramos del puerto a la plaza, con los retos
 * del recorrido (A «Las filas de la legión», B «Los arcos del puente», C «El carro del mercado» y D «Las losas de
 * la calzada»), tramos con dos caminos, una prueba de la bandera por nivel, el acueducto de 12 arcos en el mapa y
 * la casa del agua como castillo. TypeScript puro (sin Phaser).
 */

import type { QuizKind } from '../../../learning/quiz';
import type { CastleDef } from '../../castle/castle';
import type { EnemyRules } from '../../enemies/enemy-layout';
import { levelsFrom } from '../load-levels';
import type { CourseRules, WorldDef, WorldMap } from '../types';

const LEVELS = levelsFrom('roma', import.meta.glob('../../../../content/levels/roma/nivel-*.json', { eager: true, import: 'default' }));

/** Cuántos y cuáles en cada nivel: «Cómo sube la dificultad» de `docs/MUNDO-6.md`. */
const ENEMIES: EnemyRules = {
  perLevel: [3, 3, 4, 5, 6, 7, 8, 9, 9, 10, 11, 11],
  kinds: [
    { kind: 'harbor-rat', fromLevel: 1 },
    { kind: 'magpie', fromLevel: 2 },
    { kind: 'goose', fromLevel: 3 },
    { kind: 'amphora', fromLevel: 5 },
    { kind: 'boar', fromLevel: 7 },
    { kind: 'guard-dog', fromLevel: 10 },
  ],
};

/** Prueba de la bandera de cada nivel; en el último, el repaso. */
const QUIZZES: readonly QuizKind[] = ['equal-rows', 'count-pairs', 'fives', 'same-boxes', 'tens-ones', 'how-many-groups', 'arch-pattern', 'mosaic-count', 'leftover', 'roman-signs', 'water-jars'];

const COURSE: CourseRules = {
  blockLimits: () => ({ min: 12, max: 25 }),
  // Fosos desde el nivel 4; anchos, desde el 7.
  spikesPerLevel: [0, 0, 0, 2, 2, 3, 3, 4, 4, 5, 5, 6],
  narrowSpikesUntil: 6,
  // En los tres últimos, cinco retos y más fosos y rivales que en ningún mundo anterior.
  durationLimits: (level) => ({ minFastS: 35, minCalmS: 90, maxCalmS: level >= 10 ? 165 : 150 }),
};

/**
 * Castillo: la casa del agua, donde el acueducto entra en la ciudad. Uno de cada reto A, B y C (el carro va aquí en
 * barca, por el canal) y dos preguntas de las pruebas de este mundo, sin el repaso. Da la medalla del acueducto.
 */
export const CASTLE: CastleDef = {
  ambient: 'plaza-fuente',
  steps: [{ challenge: 'legion-rows' }, { challenge: 'arch-stones' }, { challenge: 'market-boat' }, { quiz: QUIZZES }, { quiz: QUIZZES }],
  medal: 'roma-medalla',
  icon: 'roma-casa-agua',
};

/**
 * Mapa de Roma: dos pantallas en las que el camino va del puerto a la ciudad, cruza los doce paisajes en orden y
 * termina en la casa del agua. Encima de los niveles del medio, el acueducto de 12 arcos.
 */
const MAP: WorldMap = {
  sky: 'sky-map',
  skyline: [
    { x: 0, ambient: 'puerto-romano' },
    { x: 180, ambient: 'puerto-romano' },
    { x: 350, ambient: 'calzada' },
    { x: 520, ambient: 'mercado-romano' },
    { x: 700, ambient: 'olivares' },
    { x: 870, ambient: 'campamento' },
    { x: 1050, ambient: 'alfareria' },
    { x: 1230, ambient: 'puente-romano' },
    { x: 1400, ambient: 'acueducto-obras' },
    { x: 1570, ambient: 'colina-pinos' },
    { x: 1740, ambient: 'termas' },
    { x: 1910, ambient: 'foro' },
    { x: 2060, ambient: 'plaza-fuente' },
    { x: 2360, ambient: 'plaza-fuente' },
  ],
  screens: 2,
  nodes: [
    [180, 530],
    [350, 450],
    [520, 530],
    [700, 450],
    [870, 530],
    [1050, 460],
    [1230, 530],
    [1400, 450],
    [1570, 530],
    [1740, 450],
    [1910, 530],
    [2060, 450],
    // La casa del agua, al entrar en la ciudad.
    [2240, 520],
  ],
  goal: { kind: 'roma-aqueduct', center: [1225, 205], size: 210 },
  decor: [
    { at: [110, 400], key: 'roma-barco', size: 190 },
    { at: [260, 480], key: 'roma-anforas', size: 70 },
    { at: [415, 375], key: 'roma-cipres', size: 120 },
    { at: [455, 385], key: 'roma-cipres', size: 100 },
    { at: [590, 430], key: 'roma-puesto', size: 120 },
    { at: [640, 375], key: 'roma-olivo', size: 100 },
    { at: [775, 390], key: 'roma-olivo', size: 120 },
    { at: [945, 440], key: 'roma-tienda', size: 120 },
    { at: [1125, 430], key: 'roma-horno', size: 110 },
    { at: [1310, 450], key: 'roma-arcos', size: 130 },
    { at: [1480, 420], key: 'roma-obra', size: 150 },
    { at: [1640, 430], key: 'roma-pino', size: 140 },
    { at: [1680, 390], key: 'roma-cipres', size: 110 },
    { at: [1825, 420], key: 'roma-termas', size: 150 },
    { at: [1970, 405], key: 'roma-columna', size: 130 },
    { at: [1995, 405], key: 'roma-columna', size: 130 },
    { at: [2160, 380], key: 'roma-templo', size: 190 },
  ],
  clouds: [
    { x: 0.35, y: 120, scale: 1 },
    { x: 1.5, y: 110, scale: 0.8 },
  ],
};

export const ROMA: WorldDef = {
  id: 'roma',
  levels: LEVELS,
  levelCount: LEVELS.length,
  quizFor: (level) => QUIZZES[level - 1] ?? 'roman-review',
  quizSkills: { sums: 'add', reading: 'words', max: { medium: 10, big: 20 } },
  enemies: ENEMIES,
  risingDifficulty: true,
  music: 'roma-nivel',
  course: COURSE,
  horizonRainbow: false,
  // Al cerrar el último arco, el agua llega a la fuente de la plaza.
  finale: 'roma-fountain',
  friends: ['cormoran', 'golondrina', 'gallina', 'mochuelo', 'aguila', 'liron', 'tejon', 'comadreja', 'picapinos', 'salamandra', 'faisan', 'ciguena'],
  bush: { leaf: 0x8a9a52, dark: 0x66753a },
  // El carro corre más y los fosos se cubren de losas a su paso.
  power: { effect: 'drive', item: 'carro' },
  map: MAP,
  selector: { color: 0xe6b27e, shadow: 0xb07a48, icon: 'roma-icono', iconSize: 78 },
  castle: CASTLE,
  // En construcción: sin candado en desarrollo y en las previews. Al quitar `devOnly` se abrirá al llegar al
  // nivel 12 de Egipto, sin atajo por edad.
  gate: { devOnly: true, after: { world: 'egipto', level: 12 } },
};
