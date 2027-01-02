/**
 * Mundo 11, «El universo» (`docs/MUNDO-11.md`): 12 tramos de la base de lanzamiento a la puerta de las constelaciones, con
 * los retos del recorrido (A «El robot de las flechas», B «Las luces de la nave», C «¿Quién viaja en la lanzadera?» y
 * D «Saltos entre asteroides»), gravedad baja en siete niveles, rocas que flotan, constelaciones que se encienden
 * saltando y una prueba de la bandera por nivel, la constelación de Rufo en el mapa y el observatorio como castillo.
 * TypeScript puro (sin Phaser).
 */

import type { QuizKind } from '../../../learning/quiz';
import type { CastleDef } from '../../castle/castle';
import type { EnemyRules } from '../../enemies/enemy-layout';
import { gravity } from '../../mechanics/mundo-11/gravity';
import { levelsFrom } from '../load-levels';
import type { CourseRules, WorldDef, WorldMap } from '../types';

const LEVELS = levelsFrom('universo', import.meta.glob('../../../../content/levels/universo/nivel-*.json', { eager: true, import: 'default' }));

/** Cuántos y cuáles en cada nivel: «Cómo sube la dificultad» de `docs/MUNDO-11.md`. */
const ENEMIES: EnemyRules = {
  perLevel: [3, 4, 5, 6, 7, 8, 9, 9, 10, 11, 12, 12],
  kinds: [
    { kind: 'cargo-rover', fromLevel: 1 },
    { kind: 'eye-probe', fromLevel: 2 },
    { kind: 'satellite', fromLevel: 3 },
    { kind: 'meteor', fromLevel: 5 },
    { kind: 'patrol-bot', fromLevel: 7 },
    { kind: 'little-comet', fromLevel: 10 },
  ],
};

/** Prueba de la bandera de cada nivel; en el último, el repaso. */
const QUIZZES: readonly QuizKind[] = ['rocket-way', 'light-sequence', 'robot-program', 'astronaut-sides', 'planet-row', 'who-is-alien', 'copy-constellation', 'launch-strip', 'sort-one-box', 'ship-from-above', 'comet-maze'];

const COURSE: CourseRules = {
  blockLimits: () => ({ min: 12, max: 25 }),
  // Cráteres desde el nivel 4; anchos desde el 5.
  spikesPerLevel: [0, 0, 0, 2, 3, 3, 4, 4, 5, 5, 6, 6],
  narrowSpikesUntil: 4,
  // En los cuatro últimos, cinco retos y más cráteres y rivales que nunca.
  durationLimits: (level) => ({ minFastS: 35, minCalmS: 90, maxCalmS: level >= 9 ? 165 : 150 }),
};

/**
 * Castillo: el observatorio de las estrellas. Uno de cada reto A, B y C y dos preguntas de las pruebas de este mundo,
 * sin el repaso. Da la medalla del cohete.
 */
export const CASTLE: CastleDef = {
  ambient: 'puerta-constelaciones',
  steps: [{ challenge: 'arrow-robot' }, { quiz: QUIZZES }, { challenge: 'ship-lights' }, { quiz: QUIZZES }, { challenge: 'shuttle' }],
  // Como en la puerta de las constelaciones, Rufo salta despacio y alto.
  features: [{ kind: 'gravedad', shape: gravity, data: [{ demo: 0 }] }],
  medal: 'universo-medalla',
  icon: 'universo-castillo',
};

/**
 * Mapa: dos pantallas en las que el camino va de la base de lanzamiento al observatorio y cruza los doce paisajes en
 * orden. Encima de los niveles del medio, la constelación de Rufo: cada nivel enciende una estrella.
 */
const MAP: WorldMap = {
  sky: 'sky-crateres-luna',
  skyline: [
    { x: 0, ambient: 'base-lanzamiento' },
    { x: 180, ambient: 'base-lanzamiento' },
    { x: 350, ambient: 'estacion-espacial' },
    { x: 520, ambient: 'invernadero-espacial' },
    { x: 700, ambient: 'crateres-luna' },
    { x: 870, ambient: 'cara-oculta' },
    { x: 1050, ambient: 'asteroides' },
    { x: 1230, ambient: 'planeta-rojo' },
    { x: 1400, ambient: 'luna-hielo' },
    { x: 1570, ambient: 'planeta-anillos' },
    { x: 1740, ambient: 'nebulosa' },
    { x: 1910, ambient: 'cola-cometa' },
    { x: 2060, ambient: 'puerta-constelaciones' },
    { x: 2360, ambient: 'puerta-constelaciones' },
  ],
  screens: 2,
  nodes: [
    [180, 530],
    [350, 450],
    [520, 530],
    [700, 460],
    [870, 530],
    [1050, 450],
    [1230, 520],
    [1400, 450],
    [1570, 530],
    [1740, 450],
    [1910, 530],
    [2060, 450],
    // El observatorio.
    [2240, 500],
  ],
  goal: { kind: 'universo-constellation', center: [1225, 195], size: 400 },
  decor: [
    { at: [95, 400], key: 'universo-torre', size: 150 },
    { at: [255, 400], key: 'universo-hangar', size: 120 },
    { at: [440, 400], key: 'universo-modulos', size: 130 },
    { at: [610, 400], key: 'universo-cupula', size: 130 },
    { at: [785, 400], key: 'universo-modulo-lunar', size: 110 },
    { at: [960, 400], key: 'universo-radar', size: 110 },
    { at: [1140, 390], key: 'universo-asteroide', size: 110 },
    { at: [1315, 410], key: 'universo-mesa', size: 130 },
    { at: [1485, 400], key: 'universo-picos', size: 130 },
    { at: [1655, 385], key: 'universo-saturno', size: 140 },
    { at: [1825, 390], key: 'universo-nebulosa', size: 140 },
    { at: [1985, 390], key: 'universo-cometa', size: 130 },
    { at: [2130, 390], key: 'universo-arco', size: 120 },
  ],
  clouds: [],
};

export const UNIVERSO: WorldDef = {
  id: 'universo',
  levels: LEVELS,
  levelCount: LEVELS.length,
  quizFor: (level) => QUIZZES[level - 1] ?? 'space-review',
  quizSkills: { sums: 'multiply', reading: 'sentences', max: { medium: 10, big: 20 } },
  enemies: ENEMIES,
  risingDifficulty: true,
  music: 'universo-nivel',
  course: COURSE,
  horizonRainbow: false,
  // Con la última estrella, la constelación se cierra y guiña el ojo.
  finale: 'universo-constellation',
  map: MAP,
  selector: { color: 0xb9b6ea, shadow: 0x6a66a8, icon: 'universo-icono', iconSize: 78 },
  castle: CASTLE,
  friends: ['kiwi', 'gecko', 'ajolote', 'tardigrado', 'mofeta', 'pulpo', 'rinoceronte', 'frailecillo', 'cebra', 'medusa', 'oso-hormiguero', 'tapir'],
  bush: { leaf: 0x6f9fb8, dark: 0x4a6f94 },
  // Los rivales que se acercan giran alrededor de Rufo como lunas.
  power: { effect: 'orbit', item: 'orbita' },
  suit: { helmet: 'universo-casco', goggles: 'universo-gafas' },
  // Se abre al superar el nivel 12 de los inventos, sin atajo por edad.
  gate: { after: { world: 'inventos', level: 12 } },
};
