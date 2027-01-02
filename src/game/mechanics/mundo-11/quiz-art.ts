/** Dibujos, zonas y pictogramas de las pruebas de la bandera del universo. */

import type { QUIZ_KINDS, Visual } from '../../../learning/quiz/worlds/mundo-11/kinds';
import type { QuizLooks, VisualDrawers } from '../view-entry';
import * as art from './art';
import { FLIGHT_VISUALS, markAt, picture, PLANET } from './quiz-flight';
import { type Part, type S } from './quiz-kit';
import { SKY_VISUALS } from './quiz-sky';
import { liveView } from './quiz-views';

export const QUIZ_VISUALS: VisualDrawers<Visual> = { ...FLIGHT_VISUALS, ...SKY_VISUALS };

/** Zonas de un modelo apaisado y sus respuestas. */
const area = (w: number, h = 184): { prompt: { top: number; bottom: number }; options: { top: number; bottom: number }; cell: [number, number] } => ({ prompt: { top: 140, bottom: 410 }, options: { top: 440, bottom: 700 }, cell: [w, h] });
/** Dibujos sueltos: nombre, sitio y tamaño en fracciones del pictograma. */
const shown = (...list: readonly (readonly [name: string, x: number, y: number, k: number])[]) => (scene: S, size: number): Part[] => list.map(([name, x, y, k]) => picture(scene, name, x * size, y * size, k * size, k * size));

export const QUIZ_LOOKS: QuizLooks<(typeof QUIZ_KINDS)[number]> = {
  'rocket-way': { area: area(180), pictogram: (scene, size) => [picture(scene, 'cohete', -size * 0.14, 0, size * 0.6, size * 0.6), art.arrow(scene, 'right', 30).setPosition(size * 0.2, 0).setScale(size / 90)], view: liveView },
  'light-sequence': { area: area(270), pictogram: (scene, size) => (['azul', 'verde', 'magenta'] as const).map((l, k) => art.lamp(scene, l, 20).setPosition((k - 1) * size * 0.25, 0).setScale((size * 0.11) / 20)), view: liveView },
  'robot-program': { area: area(214), pictogram: shown(['robot', 0, 0, 0.6]), view: liveView },
  'astronaut-sides': { area: area(200), pictogram: shown(['astro-espalda-derecha', 0, 0, 0.68]), view: liveView },
  'planet-row': { area: area(214), pictogram: (scene, size) => [0.07, 0.11, 0.16].map((r, k) => art.planet(scene, 40, ...PLANET[(['azul', 'rojo', 'violeta'] as const)[k]!]).setPosition((k - 1) * size * 0.24 - size * 0.03, 0).setScale((r * size) / 40)), view: liveView },
  'who-is-alien': { area: area(190), pictogram: (scene, size) => [art.alien(scene, { color: 'verde', eyes: 3, antennae: true, skin: 'lisa' }, size * 0.68)], view: liveView },
  'copy-constellation': { area: area(214), pictogram: (scene, size) => [markAt(scene, 'estrella', -size * 0.16, size * 0.08, size * 0.3), markAt(scene, 'estrella', size * 0.18, -size * 0.12, size * 0.24)], view: liveView },
  'launch-strip': { area: area(210), pictogram: shown(['vineta-2', -0.19, 0, 0.42], ['vineta-3', 0.19, 0, 0.42]), view: liveView },
  'sort-one-box': { area: area(214), pictogram: shown(['cajas', 0, 0, 0.62]), view: liveView },
  'ship-from-above': { area: area(214), pictogram: shown(['obj-deposito', -0.16, 0, 0.44], ['arriba-deposito', 0.2, 0, 0.32]), view: liveView },
  'comet-maze': { area: area(200), pictogram: shown(['cometa', 0, 0, 0.66]), view: liveView },
  'space-review': { area: area(200), pictogram: shown(['estrellita', 0, 0, 0.64]) },
};
