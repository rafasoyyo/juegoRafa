/**
 * Mundo 10, «El gran reloj» (`docs/MUNDO-10.md`): 12 tramos del molino de agua al taller del cohete, con los retos del
 * recorrido (A «Los engranajes», B «El puente de la luz», C «El tren de vapor» y D «La cinta de la fábrica»), cintas y
 * ruedas en marcha, un reloj con campana y una prueba de la bandera por nivel, el gran reloj de 12 horas en el mapa y
 * la torre del reloj como castillo. TypeScript puro (sin Phaser).
 */

import type { QuizKind } from '../../../learning/quiz';
import type { CastleDef } from '../../castle/castle';
import type { EnemyRules } from '../../enemies/enemy-layout';
import { levelsFrom } from '../load-levels';
import type { CourseRules, WorldDef, WorldMap } from '../types';

const LEVELS = levelsFrom('inventos', import.meta.glob('../../../../content/levels/inventos/nivel-*.json', { eager: true, import: 'default' }));

/** Cuántos y cuáles en cada nivel: «Cómo sube la dificultad» de `docs/MUNDO-10.md`. */
const ENEMIES: EnemyRules = {
  perLevel: [3, 4, 5, 6, 7, 8, 8, 9, 10, 11, 11, 12],
  kinds: [
    { kind: 'windup-mouse', fromLevel: 1 },
    { kind: 'lamp-moth', fromLevel: 2 },
    { kind: 'steam-cart', fromLevel: 3 },
    { kind: 'valve', fromLevel: 5 },
    { kind: 'drop-hammer', fromLevel: 7 },
    { kind: 'iron-bull', fromLevel: 10 },
  ],
};

/** Prueba de la bandera de cada nivel; en el último, el repaso. */
const QUIZZES: readonly QuizKind[] = ['what-moves', 'gear-size', 'day-night', 'oclock', 'before-after', 'circuit', 'spin-way', 'assembly', 'cause-effect', 'train-times', 'levers'];

const COURSE: CourseRules = {
  blockLimits: () => ({ min: 12, max: 25 }),
  // Fosos desde el nivel 4; anchos desde el 7.
  spikesPerLevel: [0, 0, 0, 2, 3, 3, 4, 4, 5, 5, 6, 6],
  narrowSpikesUntil: 4,
  // En los cuatro últimos, cinco retos y más fosos y rivales que nunca.
  durationLimits: (level) => ({ minFastS: 35, minCalmS: 90, maxCalmS: level >= 9 ? 165 : 150 }),
};

/**
 * Castillo: la torre del reloj. Uno de cada reto A, B y C y dos preguntas de las pruebas de este mundo, sin el
 * repaso. Da la medalla del engranaje.
 */
export const CASTLE: CastleDef = {
  ambient: 'taller-cohete',
  steps: [{ challenge: 'gears' }, { quiz: QUIZZES }, { challenge: 'light-bridge' }, { quiz: QUIZZES }, { challenge: 'steam-train' }],
  medal: 'inventos-medalla',
  icon: 'inventos-castillo',
};

/**
 * Mapa: dos pantallas en las que el camino va del molino a la torre y cruza los doce paisajes en orden. Encima de los
 * niveles del medio, el gran reloj: cada nivel le devuelve su hora.
 */
const MAP: WorldMap = {
  sky: 'sky-map',
  skyline: [
    { x: 0, ambient: 'molino-agua' },
    { x: 180, ambient: 'molino-agua' },
    { x: 350, ambient: 'mina' },
    { x: 520, ambient: 'via-tren' },
    { x: 700, ambient: 'estacion' },
    { x: 870, ambient: 'fabrica-telas' },
    { x: 1050, ambient: 'altos-hornos' },
    { x: 1230, ambient: 'esclusas' },
    { x: 1400, ambient: 'puente-hierro' },
    { x: 1570, ambient: 'invernadero-cristal' },
    { x: 1740, ambient: 'central-electrica' },
    { x: 1910, ambient: 'ciudad-iluminada' },
    { x: 2060, ambient: 'taller-cohete' },
    { x: 2360, ambient: 'taller-cohete' },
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
    // La torre del reloj.
    [2240, 500],
  ],
  goal: { kind: 'inventos-clock', center: [1225, 205], size: 236 },
  decor: [
    { at: [95, 400], key: 'inventos-molino', size: 160 },
    { at: [255, 400], key: 'inventos-arbol', size: 100 },
    { at: [400, 410], key: 'inventos-mina', size: 130 },
    { at: [610, 400], key: 'inventos-tren-campo', size: 130 },
    { at: [780, 410], key: 'inventos-estacion', size: 140 },
    { at: [955, 385], key: 'inventos-telares', size: 140 },
    { at: [1055, 420], key: 'inventos-chimenea', size: 90 },
    { at: [1135, 410], key: 'inventos-horno', size: 120 },
    { at: [1320, 430], key: 'inventos-esclusa', size: 120 },
    { at: [1480, 410], key: 'inventos-puente', size: 140 },
    { at: [1660, 400], key: 'inventos-invernadero', size: 140 },
    { at: [1820, 410], key: 'inventos-central', size: 130 },
    { at: [1985, 390], key: 'inventos-ciudad', size: 140 },
    { at: [2130, 380], key: 'inventos-grua', size: 130 },
  ],
  clouds: [
    { x: 0.35, y: 120, scale: 1 },
    { x: 1.5, y: 110, scale: 0.8 },
  ],
};

export const INVENTOS: WorldDef = {
  id: 'inventos',
  levels: LEVELS,
  levelCount: LEVELS.length,
  quizFor: (level) => QUIZZES[level - 1] ?? 'clock-review',
  quizSkills: { sums: 'multiply', reading: 'sentences', max: { medium: 10, big: 20 } },
  enemies: ENEMIES,
  risingDifficulty: true,
  music: 'inventos-nivel',
  course: COURSE,
  horizonRainbow: false,
  // Con la última hora, el reloj da las doce y todo arranca.
  finale: 'inventos-strikes',
  friends: ['hamster', 'poni', 'correcaminos', 'paloma', 'alpaca', 'chinchilla', 'ornitorrinco', 'canguro', 'tucan', 'colibri', 'lemur', 'chimpance'],
  bush: { leaf: 0x7f9a52, dark: 0x5a7239 },
  // El electroimán abre los bloques cercanos y atrae sus galletas.
  power: { effect: 'magnet', item: 'electroiman' },
  map: MAP,
  selector: { color: 0xd79a68, shadow: 0x8e5a34, icon: 'inventos-icono', iconSize: 78 },
  castle: CASTLE,
  // Se abre al superar el nivel 12 del Renacimiento, sin atajo por edad.
  gate: { after: { world: 'renacimiento', level: 12 } },
};
