/**
 * Mundo 5, «La punta de la pirámide» (`docs/MUNDO-5.md`), en construcción: de momento, cuatro niveles de
 * prueba, uno por reto (la puerta de los signos, el puente de los escribas, la barca del Nilo y las losas del templo), y una prueba de la bandera prestada. TypeScript puro (sin Phaser).
 */

import type { EnemyRules } from '../../enemies/enemy-layout';
import { levelsFrom } from '../load-levels';
import type { CourseRules, WorldDef, WorldMap } from '../types';

const LEVELS = levelsFrom('egipto', import.meta.glob('../../../../content/levels/egipto/nivel-*.json', { eager: true, import: 'default' }));

/** Aún sin enemigos: los suyos llegan con su grupo de tareas. */
const ENEMIES: EnemyRules = {
  perLevel: [0, 0, 0, 0],
  kinds: [],
};

const COURSE: CourseRules = {
  blockLimits: () => ({ min: 12, max: 25 }),
  spikesPerLevel: [0, 0, 0, 0],
  narrowSpikesUntil: 6,
  durationLimits: () => ({ minFastS: 35, minCalmS: 90, maxCalmS: 150 }),
};

const MAP: WorldMap = {
  sky: 'sky-map',
  skyline: [
    { x: 0, ambient: 'delta-nilo' },
    { x: 1180, ambient: 'delta-nilo' },
  ],
  screens: 1,
  nodes: [[260, 500], [440, 600], [620, 520], [800, 610]],
  decor: [
    { at: [760, 430], key: 'egipto-piramide', size: 300 },
    { at: [1010, 570], key: 'decor-palm', size: 150 },
  ],
  clouds: [{ x: 0.5, y: 130, scale: 1 }],
};

export const EGIPTO: WorldDef = {
  id: 'egipto',
  levels: LEVELS,
  levelCount: LEVELS.length,
  quizFor: () => 'order',
  enemies: ENEMIES,
  course: COURSE,
  horizonRainbow: false,
  map: MAP,
  selector: { color: 0x8fd6d8, shadow: 0x4aa3a8, icon: 'egipto-piramide', iconSize: 78 },
  // En construcción. Sin atajo por edad: se abre al terminar el nivel 12 de la prehistoria.
  gate: { devOnly: true, after: { world: 'prehistoria', level: 12 } },
};
