/**
 * Mundo 5, «La punta de la pirámide» (`docs/MUNDO-5.md`), en construcción: 12 tramos Nilo arriba, del delta al
 * pie de la gran pirámide, con los retos del recorrido (A «La puerta de los signos», B «El puente de los
 * escribas», C «La barca del Nilo» y D «Las losas del templo»), una prueba de la bandera por nivel, la pirámide
 * de 12 bloques en el mapa y el taller de la escriba como castillo. TypeScript puro (sin Phaser).
 */

import type { QuizKind } from '../../../learning/quiz';
import type { CastleDef } from '../../castle/castle';
import type { EnemyRules } from '../../enemies/enemy-layout';
import { levelsFrom } from '../load-levels';
import type { CourseRules, WorldDef, WorldMap } from '../types';

const LEVELS = levelsFrom('egipto', import.meta.glob('../../../../content/levels/egipto/nivel-*.json', { eager: true, import: 'default' }));

/** Cuántos y cuáles en cada nivel: «Cómo sube la dificultad» de `docs/MUNDO-5.md`. */
const ENEMIES: EnemyRules = {
  perLevel: [2, 3, 4, 5, 6, 7, 8, 8, 9, 10, 11, 11],
  kinds: [
    { kind: 'nile-croc', fromLevel: 1 },
    { kind: 'pied-kingfisher', fromLevel: 2 },
    { kind: 'scarab', fromLevel: 3 },
    { kind: 'cobra', fromLevel: 5 },
    { kind: 'dust-devil', fromLevel: 7 },
    { kind: 'nile-kite', fromLevel: 10 },
  ],
};

/** Prueba de la bandera de cada nivel; en el último, el repaso. */
const QUIZZES: readonly QuizKind[] = ['sign-pairs', 'sign-legend', 'egypt-count', 'sign-order', 'missing-sign', 'boat-load', 'two-for-one', 'sign-hunt', 'write-message', 'secret-code', 'pyramid-rows'];

const COURSE: CourseRules = {
  blockLimits: () => ({ min: 12, max: 25 }),
  // Fosos desde el nivel 4; anchos, desde el 7.
  spikesPerLevel: [0, 0, 0, 2, 2, 3, 3, 4, 4, 4, 5, 6],
  narrowSpikesUntil: 6,
  durationLimits: () => ({ minFastS: 35, minCalmS: 90, maxCalmS: 150 }),
};

/**
 * Castillo: el taller de la escriba, una sala de columnas pintadas junto a la pirámide. Uno de cada reto A, B y C y
 * dos preguntas de las pruebas de la bandera de este mundo (sin el repaso), distintas entre sí. Da la medalla del ojo.
 */
export const CASTLE: CastleDef = {
  ambient: 'pie-piramide',
  steps: [{ challenge: 'sign-door' }, { challenge: 'scribe-bridge' }, { challenge: 'nile-boat' }, { quiz: QUIZZES }, { quiz: QUIZZES }],
  medal: 'egipto-medalla',
  icon: 'egipto-taller',
};

/**
 * Mapa del Nilo: dos pantallas en las que el camino sube por la orilla, cruza los doce paisajes en orden y
 * termina en el taller de la escriba. Encima de los niveles del medio, la pirámide de 12 bloques.
 */
const MAP: WorldMap = {
  sky: 'sky-map',
  skyline: [
    { x: 0, ambient: 'delta-nilo' },
    { x: 180, ambient: 'delta-nilo' },
    { x: 350, ambient: 'papiros' },
    { x: 520, ambient: 'aldea-adobe' },
    { x: 700, ambient: 'palmeral' },
    { x: 870, ambient: 'cantera-caliza' },
    { x: 1050, ambient: 'embarcadero-nilo' },
    { x: 1230, ambient: 'desierto-rojo' },
    { x: 1400, ambient: 'templo-columnas' },
    { x: 1570, ambient: 'jardin-templo' },
    { x: 1740, ambient: 'taller-escriba' },
    { x: 1910, ambient: 'rampa-obra' },
    { x: 2060, ambient: 'pie-piramide' },
    { x: 2360, ambient: 'pie-piramide' },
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
    [1400, 440],
    [1570, 530],
    [1740, 450],
    [1910, 530],
    [2060, 450],
    // El taller de la escriba, junto a la gran pirámide.
    [2240, 520],
  ],
  river: { from: [0, 600], to: [2360, 590], offset: 105 },
  goal: { kind: 'egipto-pyramid-blocks', center: [1225, 205], size: 210 },
  decor: [
    { at: [90, 440], key: 'egipto-ibis', size: 90 },
    { at: [240, 400], key: 'egipto-papiros', size: 110 },
    { at: [420, 385], key: 'egipto-papiros', size: 130 },
    { at: [470, 430], key: 'egipto-papiros', size: 90 },
    { at: [585, 430], key: 'egipto-adobe', size: 130 },
    { at: [650, 360], key: 'egipto-palmera', size: 130 },
    { at: [760, 385], key: 'egipto-palmera', size: 150 },
    { at: [940, 430], key: 'egipto-cantera', size: 150 },
    { at: [1120, 445], key: 'egipto-muelle', size: 120 },
    { at: [1310, 440], key: 'egipto-penasco', size: 150 },
    { at: [1480, 400], key: 'egipto-columna', size: 140 },
    { at: [1520, 400], key: 'egipto-columna', size: 140 },
    { at: [1640, 440], key: 'egipto-estanque', size: 120 },
    { at: [1830, 415], key: 'egipto-papel', size: 110 },
    { at: [1960, 380], key: 'egipto-obra', size: 190 },
    { at: [2190, 340], key: 'egipto-gran-piramide', size: 320 },
  ],
  clouds: [
    { x: 0.35, y: 120, scale: 1 },
    { x: 1.5, y: 110, scale: 0.8 },
  ],
};

export const EGIPTO: WorldDef = {
  id: 'egipto',
  levels: LEVELS,
  levelCount: LEVELS.length,
  quizFor: (level) => QUIZZES[level - 1] ?? 'egypt-review',
  quizSkills: { sums: 'add', reading: 'words', max: { medium: 10, big: 20 } },
  enemies: ENEMIES,
  risingDifficulty: true,
  music: 'egipto-nivel',
  course: COURSE,
  horizonRainbow: false,
  // Al poner el último bloque: Rufo corona la pirámide con la punta dorada.
  finale: 'egipto-pyramid',
  friends: ['oca', 'hipopotamo', 'gato', 'abubilla', 'camello', 'perro', 'gacela', 'mangosta', 'rana', 'flamenco', 'burro', 'leon'],
  bush: { leaf: 0x8bb257, dark: 0x658d3c },
  power: { effect: 'fly', item: 'escarabajo' },
  map: MAP,
  selector: { color: 0x8fd6d8, shadow: 0x4aa3a8, icon: 'egipto-piramide', iconSize: 78 },
  castle: CASTLE,
  // En construcción: sin candado en desarrollo y en las previews. Al quitar `devOnly` se abrirá al llegar al
  // nivel 12 de la prehistoria, sin atajo por edad.
  gate: { devOnly: true, after: { world: 'prehistoria', level: 12 } },
};
