/**
 * Mundo 4, «La hoguera del clan» (`docs/MUNDO-4.md`), en construcción: de momento, un nivel de prueba
 * por reto (el tronco, la puerta de las manos, el mamut y las placas de hielo), otro a oscuras, dos para los enemigos y cinco para llegar a todas las pruebas de la bandera, sobre un paisaje que ya existía. TypeScript puro (sin Phaser).
 */

import type { QuizKind } from '../../../learning/quiz';
import type { EnemyRules } from '../../enemies/enemy-layout';
import { levelsFrom } from '../load-levels';
import type { CourseRules, WorldDef, WorldMap } from '../types';

const LEVELS = levelsFrom('prehistoria', import.meta.glob('../../../../content/levels/prehistoria/nivel-*.json', { eager: true, import: 'default' }));

const ENEMIES: EnemyRules = {
  perLevel: [2, 2, 3, 3, 4, 5, 6, 6, 6, 6, 6, 6],
  kinds: [
    { kind: 'hedgehog', fromLevel: 1 },
    { kind: 'bee', fromLevel: 1 },
    { kind: 'icicle', fromLevel: 3 },
    { kind: 'cave-bat', fromLevel: 5 },
    { kind: 'sabertooth', fromLevel: 7 },
  ],
};

const COURSE: CourseRules = {
  blockLimits: () => ({ min: 12, max: 25 }),
  spikesPerLevel: [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0],
  narrowSpikesUntil: 6,
  durationLimits: () => ({ minFastS: 35, minCalmS: 90, maxCalmS: 150 }),
};

/** Prueba de la bandera de cada nivel, siempre la misma. */
const QUIZZES: readonly QuizKind[] = ['cave-fit', 'longest-stick', 'whose-print', 'hand-spans', 'tool-row', 'who-is-taller', 'holds-more', 'sinking-raft', 'rolled-rope', 'lasts-longer', 'shortest-path', 'clan-review'];

const MAP: WorldMap = {
  sky: 'sky-map',
  skyline: [
    { x: 0, ambient: 'nieve' },
    { x: 1180, ambient: 'nieve' },
  ],
  screens: 1,
  nodes: [
    [190, 520],
    [290, 590],
    [390, 520],
    [490, 590],
    [590, 520],
    [690, 590],
    [790, 520],
    [890, 590],
    [990, 520],
    [1090, 590],
    [1180, 510],
    [1220, 400],
  ],
  decor: [
    { at: [620, 420], key: 'decor-peak', size: 260 },
    { at: [880, 520], key: 'decor-pine-snow', size: 130 },
    { at: [1010, 600], key: 'decor-pine-snow', size: 110 },
  ],
  clouds: [{ x: 0.5, y: 130, scale: 1 }],
};

export const PREHISTORIA: WorldDef = {
  id: 'prehistoria',
  levels: LEVELS,
  levelCount: LEVELS.length,
  quizFor: (level) => QUIZZES[level - 1] ?? 'clan-review',
  quizSkills: { sums: 'add', reading: 'words', max: { medium: 5, big: 10 } },
  enemies: ENEMIES,
  course: COURSE,
  horizonRainbow: false,
  map: MAP,
  selector: { color: 0xf1ecfb, shadow: 0xd9cfe0, icon: 'icon-campfire', iconSize: 72 },
  // En construcción: sin candado en desarrollo y en las previews. Al quitar `devOnly` se abrirá al llegar al
  // nivel 12 de la isla, sin atajo por edad.
  gate: { devOnly: true, after: { world: 'isla', level: 12 } },
};
