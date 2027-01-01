/**
 * Mundo 5, «La punta de la pirámide» (`docs/MUNDO-5.md`), en construcción: de momento, diez niveles de
 * prueba, con sus pruebas de la bandera. Del 1 al 4, uno por reto; del 5 al 10 se repiten los recorridos
 * de la puerta y del puente para ver los rivales en su nivel y, en el 5 y el 8, los bloques que se empujan. TypeScript puro (sin Phaser).
 */

import type { QuizKind } from '../../../learning/quiz';
import type { EnemyRules } from '../../enemies/enemy-layout';
import { levelsFrom } from '../load-levels';
import type { CourseRules, WorldDef, WorldMap } from '../types';

const LEVELS = levelsFrom('egipto', import.meta.glob('../../../../content/levels/egipto/nivel-*.json', { eager: true, import: 'default' }));

/** Cada rival, desde su nivel definitivo. Las cantidades son provisionales, como los recorridos. */
const ENEMIES: EnemyRules = {
  perLevel: [2, 3, 4, 4, 6, 7, 7, 7, 9, 9],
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
  spikesPerLevel: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  narrowSpikesUntil: 6,
  durationLimits: () => ({ minFastS: 35, minCalmS: 90, maxCalmS: 150 }),
};

const MAP: WorldMap = {
  sky: 'sky-map',
  skyline: [
    { x: 0, ambient: 'delta-nilo' },
    { x: 2360, ambient: 'delta-nilo' },
  ],
  screens: 2,
  nodes: [[180, 540], [370, 460], [560, 530], [760, 440], [950, 520], [1150, 450], [1350, 530], [1540, 440], [1730, 530], [1910, 450]],
  decor: [
    { at: [2120, 470], key: 'egipto-piramide', size: 300 },
    { at: [1260, 590], key: 'decor-palm', size: 150 },
  ],
  clouds: [{ x: 0.5, y: 130, scale: 1 }],
};

export const EGIPTO: WorldDef = {
  id: 'egipto',
  levels: LEVELS,
  levelCount: LEVELS.length,
  quizFor: (level) => QUIZZES[level - 1] ?? 'egypt-review',
  quizSkills: { sums: 'add', reading: 'words', max: { medium: 10, big: 20 } },
  enemies: ENEMIES,
  course: COURSE,
  horizonRainbow: false,
  map: MAP,
  selector: { color: 0x8fd6d8, shadow: 0x4aa3a8, icon: 'egipto-piramide', iconSize: 78 },
  // En construcción. Sin atajo por edad: se abre al terminar el nivel 12 de la prehistoria.
  gate: { devOnly: true, after: { world: 'prehistoria', level: 12 } },
};
