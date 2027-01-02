/**
 * Mundo 9, «El cuaderno del inventor» (`docs/MUNDO-9.md`): 12 tramos de las colinas a la cúpula, con los retos del
 * recorrido (A «El taller de pintura», B «El puente del reflejo», C «La máquina voladora» y D «Los lienzos del patio»),
 * tramos con alas de tela, bocetos que se colorean, una prueba de la bandera por nivel, el cuaderno de 12 dibujos en
 * el mapa y el taller de la inventora como castillo. TypeScript puro (sin Phaser).
 */

import type { QuizKind } from '../../../learning/quiz';
import type { CastleDef } from '../../castle/castle';
import type { EnemyRules } from '../../enemies/enemy-layout';
import { levelsFrom } from '../load-levels';
import type { CourseRules, WorldDef, WorldMap } from '../types';

const LEVELS = levelsFrom('renacimiento', import.meta.glob('../../../../content/levels/renacimiento/nivel-*.json', { eager: true, import: 'default' }));

/** Cuántos y cuáles en cada nivel: «Cómo sube la dificultad» de `docs/MUNDO-9.md`. */
const ENEMIES: EnemyRules = {
  perLevel: [3, 4, 5, 6, 6, 7, 8, 9, 10, 11, 11, 12],
  kinds: [
    { kind: 'lizard', fromLevel: 1 },
    { kind: 'air-screw', fromLevel: 2 },
    { kind: 'pigeon', fromLevel: 3 },
    { kind: 'paint-pot', fromLevel: 5 },
    { kind: 'clock-lion', fromLevel: 7 },
    { kind: 'roof-cat', fromLevel: 10 },
  ],
};

/** Prueba de la bandera de cada nivel; en el último, el repaso. */
const QUIZZES: readonly QuizKind[] = ['mix-colors', 'light-dark', 'art-mirror', 'near-far', 'top-view', 'shadow-artist', 'half-face', 'pattern-tiles', 'blueprint', 'who-sees', 'spot-difference'];

const COURSE: CourseRules = {
  blockLimits: () => ({ min: 12, max: 25 }),
  // Fosos desde el nivel 4; anchos desde el 6, y antes, en el 5, solo el que se cruza planeando.
  spikesPerLevel: [0, 0, 0, 2, 3, 3, 4, 4, 5, 5, 5, 6],
  narrowSpikesUntil: 4,
  // En los últimos, cinco retos y más fosos que en ningún mundo anterior.
  durationLimits: (level) => ({ minFastS: 35, minCalmS: 90, maxCalmS: level >= 9 ? 165 : 150 }),
};

/**
 * Castillo: el taller de la inventora. Uno de cada reto A, B y C y dos preguntas de las pruebas de este mundo, sin el
 * repaso, en paradas alternas. Da la medalla de las alas.
 */
export const CASTLE: CastleDef = {
  ambient: 'cupula',
  steps: [{ challenge: 'paint-studio' }, { quiz: QUIZZES }, { challenge: 'mirror-bridge' }, { quiz: QUIZZES }, { challenge: 'flying-machine' }],
  medal: 'renacimiento-medalla',
  icon: 'renacimiento-obrador',
};

/**
 * Mapa de la ciudad: dos pantallas en las que el camino baja de las colinas y cruza los doce paisajes en orden. Encima
 * de los niveles del medio, el cuaderno: cada nivel le devuelve una página.
 */
const MAP: WorldMap = {
  sky: 'sky-map',
  skyline: [
    { x: 0, ambient: 'colinas-cipreses' },
    { x: 180, ambient: 'colinas-cipreses' },
    { x: 350, ambient: 'camino-carros' },
    { x: 520, ambient: 'puerta-ciudad' },
    { x: 700, ambient: 'mercado-colores' },
    { x: 870, ambient: 'talleres' },
    { x: 1050, ambient: 'canal' },
    { x: 1230, ambient: 'puente-casas' },
    { x: 1400, ambient: 'jardin-setos' },
    { x: 1570, ambient: 'plaza-estatuas' },
    { x: 1740, ambient: 'tejados' },
    { x: 1910, ambient: 'andamios' },
    { x: 2060, ambient: 'cupula' },
    { x: 2360, ambient: 'cupula' },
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
    // El taller de la inventora.
    [2240, 520],
  ],
  goal: { kind: 'renacimiento-notebook', center: [1225, 205], size: 230 },
  decor: [
    { at: [95, 420], key: 'renacimiento-villa', size: 130 },
    { at: [225, 400], key: 'renacimiento-cipres', size: 110 },
    { at: [430, 420], key: 'renacimiento-trigo', size: 90 },
    { at: [520, 410], key: 'renacimiento-puerta', size: 150 },
    { at: [790, 420], key: 'renacimiento-puesto-pinturas', size: 110 },
    { at: [955, 430], key: 'renacimiento-taller', size: 130 },
    { at: [1135, 410], key: 'renacimiento-casa-roja', size: 120 },
    { at: [1315, 430], key: 'renacimiento-puente', size: 130 },
    { at: [1480, 440], key: 'renacimiento-seto', size: 110 },
    { at: [1650, 410], key: 'renacimiento-estatua', size: 120 },
    { at: [1830, 420], key: 'renacimiento-palomar', size: 120 },
    { at: [1975, 400], key: 'renacimiento-grua', size: 140 },
    { at: [2150, 360], key: 'renacimiento-cupula', size: 180 },
  ],
  clouds: [
    { x: 0.35, y: 120, scale: 1 },
    { x: 1.5, y: 110, scale: 0.8 },
  ],
};

export const RENACIMIENTO: WorldDef = {
  id: 'renacimiento',
  levels: LEVELS,
  levelCount: LEVELS.length,
  quizFor: (level) => QUIZZES[level - 1] ?? 'workshop-review',
  quizSkills: { sums: 'multiply', reading: 'sentences', max: { medium: 10, big: 20 } },
  enemies: ENEMIES,
  risingDifficulty: true,
  music: 'renacimiento-nivel',
  course: COURSE,
  horizonRainbow: false,
  // Con la última página, el cuaderno se cierra y la inventora encuentra un engranaje.
  finale: 'renacimiento-gears',
  friends: ['alondra', 'buey', 'galgo', 'pavo', 'huron', 'sapo', 'vencejo', 'jilguero', 'jirafa', 'gorrion', 'cobaya', 'elefante'],
  bush: { leaf: 0x7e9a58, dark: 0x5c7a42 },
  // Con el pincel, los rivales que toca Rufo se quedan pintados y quietos.
  power: { effect: 'paint', item: 'pincel' },
  map: MAP,
  selector: { color: 0xf0cf98, shadow: 0xb98a4e, icon: 'renacimiento-icono', iconSize: 78 },
  castle: CASTLE,
  // Se abre al superar el nivel 12 de los caballeros, sin atajo por edad.
  gate: { after: { world: 'caballeros', level: 12 } },
};
