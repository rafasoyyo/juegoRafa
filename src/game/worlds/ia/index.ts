/**
 * Mundo 12, «Los recuerdos del robot» (`docs/MUNDO-12.md`): 12 recuerdos de los mundos anteriores, con los retos del
 * recorrido (A «Enséñale al robot», B «¿Dónde se ha equivocado?», C «¿Qué dirá el robot?» y D «La regla secreta»), el
 * robot que imita, una cámara y una prueba de la bandera por nivel, la pantalla del robot en el mapa y el observatorio
 * como castillo. Es el último. TypeScript puro (sin Phaser).
 */

import type { QuizKind } from '../../../learning/quiz';
import type { CastleDef } from '../../castle/castle';
import type { EnemyRules } from '../../enemies/enemy-layout';
import { levelsFrom } from '../load-levels';
import type { CourseRules, WorldDef, WorldMap } from '../types';

const LEVELS = levelsFrom('ia', import.meta.glob('../../../../content/levels/ia/nivel-*.json', { eager: true, import: 'default' }));

/** Cuántos y cuáles en cada nivel: «Cómo sube la dificultad» de `docs/MUNDO-12.md`. */
const ENEMIES: EnemyRules = {
  perLevel: [4, 4, 5, 6, 7, 8, 9, 10, 11, 11, 12, 13],
  kinds: [
    { kind: 'glitch-bug', fromLevel: 1 },
    { kind: 'winged-mail', fromLevel: 2 },
    { kind: 'spark', fromLevel: 3 },
    { kind: 'lost-drone', fromLevel: 5 },
    { kind: 'vacuum-bot', fromLevel: 7 },
    { kind: 'claw-arm', fromLevel: 10 },
  ],
};

/** Prueba de la bandera de cada nivel; en el último, el repaso. */
const QUIZZES: readonly QuizKind[] = ['goes-with', 'odd-example', 'robot-guess', 'fix-label', 'find-rule', 'more-examples', 'sure-unsure', 'robot-steps', 'sort-boxes', 'real-or-picture', 'kind-choice'];

const COURSE: CourseRules = {
  blockLimits: () => ({ min: 12, max: 25 }),
  // Fosos desde el nivel 4; anchos desde el 5.
  spikesPerLevel: [0, 0, 0, 3, 3, 3, 4, 4, 5, 5, 6, 6],
  narrowSpikesUntil: 4,
  // En los cuatro últimos, cinco retos y más fosos y rivales que nunca.
  durationLimits: (level) => ({ minFastS: 35, minCalmS: 90, maxCalmS: level >= 9 ? 165 : 150 }),
};

/**
 * Castillo: el observatorio. Uno de cada reto A, B y C y dos preguntas de las pruebas de este mundo, sin el repaso. Da
 * la medalla del robot.
 */
export const CASTLE: CastleDef = {
  ambient: 'sala-observatorio',
  steps: [{ challenge: 'teach-robot' }, { quiz: QUIZZES }, { challenge: 'fix-robot' }, { quiz: QUIZZES }, { challenge: 'predict-robot' }],
  medal: 'ia-medalla',
  icon: 'ia-observatorio',
};

/**
 * Mapa: dos pantallas que duran un día, de la colina al amanecer al observatorio de noche, y cruzan los doce recuerdos
 * en orden. Encima de los niveles del medio, la cabeza del robot: cada nivel enciende un recuerdo en su pantalla.
 */
const MAP: WorldMap = {
  sky: 'sky-map',
  skyline: [
    { x: 0, ambient: 'recuerdo-arcoiris' },
    { x: 180, ambient: 'recuerdo-arcoiris' },
    { x: 350, ambient: 'recuerdo-rio' },
    { x: 520, ambient: 'recuerdo-volcan' },
    { x: 700, ambient: 'recuerdo-hoguera' },
    { x: 870, ambient: 'recuerdo-nilo' },
    { x: 1050, ambient: 'recuerdo-arcos' },
    { x: 1230, ambient: 'recuerdo-azulejos' },
    { x: 1400, ambient: 'recuerdo-castillo' },
    { x: 1570, ambient: 'recuerdo-talleres' },
    { x: 1740, ambient: 'recuerdo-reloj' },
    { x: 1910, ambient: 'recuerdo-estrellas' },
    { x: 2060, ambient: 'sala-observatorio' },
    { x: 2360, ambient: 'sala-observatorio' },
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
    // El observatorio.
    [2240, 500],
  ],
  goal: { kind: 'ia-memories', center: [1225, 205], size: 236 },
  decor: [
    { at: [90, 400], key: 'ia-arco', size: 170 },
    { at: [262, 400], key: 'ia-molino', size: 120 },
    { at: [435, 410], key: 'ia-volcan', size: 140 },
    { at: [610, 400], key: 'ia-cabana', size: 110 },
    { at: [785, 405], key: 'ia-piramide', size: 150 },
    { at: [955, 385], key: 'ia-acueducto', size: 150 },
    { at: [1140, 420], key: 'ia-patio', size: 130 },
    { at: [1320, 420], key: 'ia-reino', size: 120 },
    { at: [1485, 410], key: 'ia-talleres', size: 140 },
    { at: [1655, 400], key: 'ia-torre', size: 130 },
    { at: [1825, 410], key: 'ia-cohete', size: 140 },
    { at: [1985, 395], key: 'ia-planeta', size: 90 },
    { at: [2130, 400], key: 'ia-telescopio', size: 110 },
  ],
  clouds: [
    { x: 0.35, y: 120, scale: 1 },
    { x: 1.3, y: 110, scale: 0.8 },
  ],
};

export const IA: WorldDef = {
  id: 'ia',
  levels: LEVELS,
  levelCount: LEVELS.length,
  quizFor: (level) => QUIZZES[level - 1] ?? 'robot-review',
  quizSkills: { sums: 'multiply', reading: 'sentences', max: { medium: 10, big: 20 } },
  enemies: ENEMIES,
  risingDifficulty: true,
  music: 'ia-nivel',
  course: COURSE,
  horizonRainbow: false,
  // Con el último recuerdo, el telescopio pinta de luz el arcoíris de la primera colina.
  finale: 'ia-rainbow',
  friends: ['panda-rojo', 'capibara', 'iguana', 'reno', 'ibis', 'armadillo', 'suricata', 'perezoso', 'koala', 'cuco', 'zarigueya', 'panda'],
  bush: { leaf: 0x6f9f86, dark: 0x4b7766 },
  // El eco de luz repite los saltos de Rufo: abre bloques y deja quietos a los rivales.
  power: { effect: 'echo', item: 'eco' },
  map: MAP,
  selector: { color: 0x6c7fc4, shadow: 0x40508c, icon: 'ia-icono', iconSize: 78 },
  castle: CASTLE,
  // Se abre al superar el nivel 12 del universo, sin atajo por edad.
  gate: { after: { world: 'universo', level: 12 } },
};
