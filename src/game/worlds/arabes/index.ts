/**
 * Mundo 7, «La estrella de azulejos» (`docs/MUNDO-7.md`), en construcción: 12 tramos de las dunas a la casa de los
 * sabios, con los retos del recorrido (A «La balanza del zoco», B «La puerta de las monedas», C «La caravana» y
 * D «Los azulejos de la fuente»), surtidores que elevan, cuerdas que suenan, una prueba de la bandera por nivel, la
 * estrella de 12 puntas en el mapa y la casa de los sabios como castillo. TypeScript puro (sin Phaser).
 */

import type { QuizKind } from '../../../learning/quiz';
import type { CastleDef } from '../../castle/castle';
import type { EnemyRules } from '../../enemies/enemy-layout';
import { levelsFrom } from '../load-levels';
import type { CourseRules, WorldDef, WorldMap } from '../types';

const LEVELS = levelsFrom('arabes', import.meta.glob('../../../../content/levels/arabes/nivel-*.json', { eager: true, import: 'default' }));

/** Cuántos y cuáles en cada nivel: «Cómo sube la dificultad» de `docs/MUNDO-7.md`. */
const ENEMIES: EnemyRules = {
  perLevel: [3, 4, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11],
  kinds: [
    { kind: 'jerboa', fromLevel: 1 },
    { kind: 'locust', fromLevel: 2 },
    { kind: 'scorpion', fromLevel: 3 },
    { kind: 'brazier', fromLevel: 5 },
    { kind: 'falcon', fromLevel: 7 },
    { kind: 'water-peacock', fromLevel: 10 },
  ],
};

/** Prueba de la bandera de cada nivel; en el último, el repaso. */
const QUIZZES: readonly QuizKind[] = ['one-more', 'scale-equal', 'pay-exact', 'camels-left', 'join-baskets', 'hidden-dates', 'missing-tile', 'chess-path', 'double-lamp', 'market-story', 'make-number'];

const COURSE: CourseRules = {
  blockLimits: () => ({ min: 12, max: 25 }),
  // Fosos desde el nivel 4; anchos, desde el 7.
  spikesPerLevel: [0, 0, 0, 2, 3, 3, 3, 4, 4, 5, 5, 6],
  narrowSpikesUntil: 6,
  // Desde el 9, cinco retos o los azulejos de la fuente, y más fosos y rivales.
  durationLimits: (level) => ({ minFastS: 35, minCalmS: 90, maxCalmS: level >= 9 ? 165 : 150 }),
};

/**
 * Castillo: la casa de los sabios, bajo la cúpula de la estrella. Uno de cada reto A, B y C (la caravana, aquí, es de
 * madera) y dos preguntas de las pruebas de este mundo, sin el repaso. Da la medalla de la estrella de azulejos.
 */
export const CASTLE: CastleDef = {
  ambient: 'patio-cupula',
  steps: [{ challenge: 'souk-scale' }, { challenge: 'coin-gate' }, { challenge: 'wooden-caravan' }, { quiz: QUIZZES }, { quiz: QUIZZES }],
  medal: 'arabes-medalla',
  icon: 'arabes-casa-sabios',
};

/**
 * Mapa: dos pantallas en las que el camino va de las dunas a la ciudad, cruza los doce paisajes en orden y termina en
 * la casa de los sabios. Encima de los niveles del medio, la estrella de 12 puntas.
 */
const MAP: WorldMap = {
  sky: 'sky-map',
  skyline: [
    { x: 0, ambient: 'dunas' },
    { x: 180, ambient: 'dunas' },
    { x: 350, ambient: 'oasis' },
    { x: 520, ambient: 'camino-caravanas' },
    { x: 700, ambient: 'murallas-rojas' },
    { x: 870, ambient: 'zoco' },
    { x: 1050, ambient: 'callejas-noche' },
    { x: 1230, ambient: 'huerta-norias' },
    { x: 1400, ambient: 'patio-naranjos' },
    { x: 1570, ambient: 'taller-azulejos' },
    { x: 1740, ambient: 'jardin-surtidores' },
    { x: 1910, ambient: 'observatorio-estrellas' },
    { x: 2060, ambient: 'patio-cupula' },
    { x: 2360, ambient: 'patio-cupula' },
  ],
  screens: 2,
  nodes: [
    [180, 450],
    [350, 530],
    [520, 450],
    [700, 530],
    [870, 450],
    [1050, 530],
    [1230, 460],
    [1400, 530],
    [1570, 450],
    [1740, 530],
    [1910, 450],
    [2060, 530],
    // La casa de los sabios, al final de la ciudad.
    [2240, 510],
  ],
  goal: { kind: 'arabes-star', center: [1225, 205], size: 210 },
  decor: [
    { at: [80, 420], key: 'arabes-camellos', size: 200 },
    { at: [265, 410], key: 'arabes-palmera', size: 130 },
    { at: [300, 420], key: 'arabes-palmera', size: 105 },
    { at: [440, 450], key: 'arabes-jaima', size: 120 },
    { at: [610, 370], key: 'arabes-muralla', size: 190 },
    { at: [785, 410], key: 'arabes-puesto', size: 125 },
    { at: [960, 395], key: 'arabes-calleja', size: 150 },
    { at: [985, 470], key: 'arabes-farol', size: 62 },
    { at: [1125, 450], key: 'arabes-noria-alta', size: 115 },
    { at: [1310, 440], key: 'arabes-naranjo', size: 85 },
    { at: [1345, 455], key: 'arabes-naranjo', size: 75 },
    { at: [1485, 420], key: 'arabes-arcada-verde', size: 150 },
    { at: [1655, 430], key: 'arabes-horno', size: 110 },
    { at: [1825, 410], key: 'arabes-surtidor', size: 130 },
    { at: [1890, 360], key: 'arabes-cipres', size: 95 },
    { at: [1985, 420], key: 'arabes-observatorio', size: 150 },
    { at: [2130, 380], key: 'arabes-cipres', size: 110 },
    { at: [2160, 390], key: 'arabes-cipres', size: 95 },
  ],
  clouds: [
    { x: 0.35, y: 120, scale: 1 },
    { x: 1.5, y: 110, scale: 0.8 },
  ],
};

export const ARABES: WorldDef = {
  id: 'arabes',
  levels: LEVELS,
  levelCount: LEVELS.length,
  quizFor: (level) => QUIZZES[level - 1] ?? 'garden-review',
  quizSkills: { sums: 'add', reading: 'words', max: { medium: 10, big: 20 } },
  enemies: ENEMIES,
  risingDifficulty: true,
  music: 'arabes-nivel',
  course: COURSE,
  horizonRainbow: false,
  // Al colocar la última punta, el sol entra por la cúpula y su sombra enseña el mundo siguiente.
  finale: 'arabes-dome',
  friends: ['fenec', 'avestruz', 'orix', 'caracal', 'macaco', 'murcielago', 'abejaruco', 'ruisenor', 'puercoespin', 'camaleon', 'guepardo', 'canario'],
  bush: { leaf: 0x7faa6a, dark: 0x557f52 },
  // Azulejos mágicos: cada salto en el aire deja uno bajo los pies.
  power: { effect: 'tiles', item: 'azulejo' },
  map: MAP,
  selector: { color: 0x7fb4d8, shadow: 0x2456a8, icon: 'arabes-icono', iconSize: 78 },
  castle: CASTLE,
  // En construcción: fuera de desarrollo y de las previews no sale. Se abrirá al superar el nivel 12 de Roma.
  gate: { devOnly: true, after: { world: 'roma', level: 12 } },
};
