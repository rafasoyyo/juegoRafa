/**
 * Mundo 8, «El torneo de la mesa redonda» (`docs/MUNDO-8.md`), en construcción: 12 tramos de la aldea al patio de
 * armas, con los retos del recorrido (A «El escudo partido», B «El puente levadizo», C «La tarta del banquete» y D
 * «El tablero gigante»), tramos a caballo con anillas, una prueba de la bandera por nivel, la mesa redonda de 12
 * sitios en el mapa y la sala del banquete como castillo. TypeScript puro (sin Phaser).
 */

import type { QuizKind } from '../../../learning/quiz';
import type { CastleDef } from '../../castle/castle';
import type { EnemyRules } from '../../enemies/enemy-layout';
import { levelsFrom } from '../load-levels';
import type { CourseRules, WorldDef, WorldMap } from '../types';

const LEVELS = levelsFrom('caballeros', import.meta.glob('../../../../content/levels/caballeros/nivel-*.json', { eager: true, import: 'default' }));

/** Cuántos y cuáles en cada nivel: «Cómo sube la dificultad» de `docs/MUNDO-8.md`. */
const ENEMIES: EnemyRules = {
  perLevel: [3, 4, 5, 5, 6, 7, 8, 9, 10, 10, 11, 12],
  kinds: [
    { kind: 'ram', fromLevel: 1 },
    { kind: 'dragonfly', fromLevel: 2 },
    { kind: 'dummy', fromLevel: 3 },
    { kind: 'hay-bale', fromLevel: 5 },
    { kind: 'dragon-kite', fromLevel: 7 },
    { kind: 'walking-armor', fromLevel: 10 },
  ],
};

/** Prueba de la bandera de cada nivel; en el último, el repaso. */
const QUIZZES: readonly QuizKind[] = ['half-or-whole', 'fair-share', 'other-half', 'half-group', 'banner-match', 'double-it', 'bigger-piece', 'round-seats', 'fold-it', 'ring-score', 'build-whole'];

const COURSE: CourseRules = {
  blockLimits: () => ({ min: 12, max: 25 }),
  // Fosos desde el nivel 4; anchos desde el 6, y antes, en el 5, solo los que se saltan a caballo.
  spikesPerLevel: [0, 0, 0, 2, 3, 3, 4, 4, 4, 5, 5, 6],
  narrowSpikesUntil: 4,
  // En los tres últimos, cinco retos y más fosos y rivales que en ningún mundo anterior.
  durationLimits: (level) => ({ minFastS: 35, minCalmS: 90, maxCalmS: level >= 10 ? 165 : 150 }),
};

/**
 * Castillo: la sala del banquete, en lo alto de la colina. Uno de cada reto A, B y C y dos preguntas de las pruebas
 * de este mundo, sin el repaso. Da la medalla del escudo.
 */
export const CASTLE: CastleDef = {
  ambient: 'patio-armas',
  steps: [{ challenge: 'split-shield' }, { challenge: 'drawbridge' }, { challenge: 'feast-cake' }, { quiz: QUIZZES }, { quiz: QUIZZES }],
  medal: 'caballeros-medalla',
  icon: 'caballeros-castillo',
};

/**
 * Mapa del reino: dos pantallas en las que el camino va de la aldea al castillo y cruza los doce paisajes en orden.
 * Encima de los niveles del medio, la mesa redonda: cada nivel pone su estandarte.
 */
const MAP: WorldMap = {
  sky: 'sky-map',
  skyline: [
    { x: 0, ambient: 'aldea-medieval' },
    { x: 180, ambient: 'aldea-medieval' },
    { x: 350, ambient: 'molino-viento' },
    { x: 520, ambient: 'prado-torneo' },
    { x: 700, ambient: 'bosque-robles' },
    { x: 870, ambient: 'puente-piedra' },
    { x: 1050, ambient: 'posada-noche' },
    { x: 1230, ambient: 'vinedos' },
    { x: 1400, ambient: 'ruinas-niebla' },
    { x: 1570, ambient: 'taller-estandartes' },
    { x: 1740, ambient: 'cocinas' },
    { x: 1910, ambient: 'muralla' },
    { x: 2060, ambient: 'patio-armas' },
    { x: 2360, ambient: 'patio-armas' },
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
    // El castillo, en lo alto de la colina.
    [2240, 520],
  ],
  goal: { kind: 'caballeros-round-table', center: [1225, 205], size: 230 },
  decor: [
    { at: [95, 430], key: 'caballeros-casa', size: 130 },
    { at: [215, 410], key: 'caballeros-casa-teja', size: 110 },
    { at: [430, 370], key: 'caballeros-molino', size: 170 },
    { at: [520, 430], key: 'caballeros-paca', size: 50 },
    { at: [610, 400], key: 'caballeros-tienda', size: 120 },
    { at: [770, 370], key: 'caballeros-roble', size: 130 },
    { at: [815, 425], key: 'caballeros-pino', size: 110 },
    { at: [955, 440], key: 'caballeros-puente', size: 140 },
    { at: [1135, 410], key: 'caballeros-posada', size: 130 },
    { at: [1315, 450], key: 'caballeros-vides', size: 120 },
    { at: [1480, 410], key: 'caballeros-ruina', size: 130 },
    { at: [1650, 440], key: 'caballeros-telas', size: 110 },
    { at: [1830, 420], key: 'caballeros-hogar', size: 110 },
    { at: [1975, 400], key: 'caballeros-torre', size: 150 },
    { at: [2140, 370], key: 'caballeros-torre-tejado', size: 170 },
  ],
  clouds: [
    { x: 0.35, y: 120, scale: 1 },
    { x: 1.5, y: 110, scale: 0.8 },
  ],
};

export const CABALLEROS: WorldDef = {
  id: 'caballeros',
  levels: LEVELS,
  levelCount: LEVELS.length,
  quizFor: (level) => QUIZZES[level - 1] ?? 'knights-review',
  quizSkills: { sums: 'multiply', reading: 'sentences', max: { medium: 10, big: 20 } },
  enemies: ENEMIES,
  risingDifficulty: true,
  music: 'caballeros-nivel',
  course: COURSE,
  horizonRainbow: false,
  // Con el último estandarte, los invitados se sientan y empieza el banquete.
  finale: 'caballeros-banquet',
  friends: ['cerdo', 'topo', 'grillo', 'lince', 'culebra', 'gineta', 'estornino', 'petirrojo', 'gusano-seda', 'cangrejo-rio', 'armino', 'dragoncito'],
  bush: { leaf: 0x6f9a4a, dark: 0x4f7236 },
  // Sobre el escudo, Rufo rebota en los rivales y en los fosos.
  power: { effect: 'bounce', item: 'escudo' },
  map: MAP,
  selector: { color: 0xa9c4dc, shadow: 0x6f8fae, icon: 'caballeros-icono', iconSize: 78 },
  castle: CASTLE,
  // En construcción. Al publicarlo se abrirá al superar el nivel 12 de los árabes, sin atajo por edad.
  gate: { devOnly: true, after: { world: 'arabes', level: 12 } },
};
