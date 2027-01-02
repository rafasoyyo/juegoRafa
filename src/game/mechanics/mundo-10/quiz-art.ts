/** Dibujos, zonas y pictogramas de las pruebas de la bandera de los inventos. */

import type { QUIZ_KINDS, Obj, Visual } from '../../../learning/quiz/worlds/mundo-10/kinds';
import type { QuizLooks, VisualDrawers } from '../view-entry';
import * as art from './art';
import { objAt, type Part, type S } from './quiz-kit';
import { MACHINE_VISUALS, pieceImage, weight } from './quiz-machines';
import { TIME_VISUALS } from './quiz-times';
import { liveView } from './quiz-views';

export const QUIZ_VISUALS: VisualDrawers<Visual> = { ...MACHINE_VISUALS, ...TIME_VISUALS };

/** Zonas de un modelo apaisado y sus respuestas. */
const area = (w: number, h = 184): { prompt: { top: number; bottom: number }; options: { top: number; bottom: number }; cell: [number, number] } => ({ prompt: { top: 140, bottom: 410 }, options: { top: 440, bottom: 700 }, cell: [w, h] });
const things = (...list: readonly (readonly [Obj, number, number, number])[]) => (scene: S, size: number): Part[] => list.map(([id, x, y, k]) => objAt(scene, id, x * size, y * size, k * size, k * size));
const dial = (h: number, m: number) => (scene: S, size: number): Part[] => [art.clock(scene, size * 0.34, { h, m })];

export const QUIZ_LOOKS: QuizLooks<(typeof QUIZ_KINDS)[number]> = {
  'what-moves': { area: area(200), pictogram: things(['mano', -0.16, 0, 0.54], ['pelota', 0.26, 0, 0.36]), view: liveView },
  'gear-size': { area: area(190, 190), pictogram: (scene, size) => [art.gear(scene, 12, size * 0.032, art.COPPER).setPosition(-size * 0.12, size * 0.06), art.gear(scene, 8, size * 0.032, art.IRON_LIGHT).setPosition(size * 0.2, size * 0.06).setAngle(22)], view: liveView },
  'day-night': { area: area(214), pictogram: (scene, size) => [scene.add.image(0, 0, 'inventos-cielo-noche').setDisplaySize(size * 0.68, size * 0.51)], view: liveView },
  oclock: { area: area(200, 190), pictogram: dial(3, 0), view: liveView },
  'before-after': { area: area(210), pictogram: things(['huevo', -0.21, 0.04, 0.34], ['gallina', 0.14, 0, 0.5]), view: liveView },
  circuit: { area: area(270), pictogram: things(['encendida', 0, 0, 0.62]), view: liveView },
  'spin-way': { area: area(190, 190), pictogram: (scene, size) => [art.gear(scene, 10, size * 0.032, art.COPPER), art.spinArrow(scene, size * 0.25, 1, art.SIGNAL, size * 0.05)], view: liveView },
  assembly: { area: area(184), pictogram: (scene, size) => [pieceImage(scene, 'ruedas', 0, size * 0.1, size * 0.5), pieceImage(scene, 'caja', 0, -size * 0.1, size * 0.5)], view: liveView },
  'cause-effect': { area: area(230), pictogram: things(['lluvia', -0.18, 0, 0.42], ['paraguas', 0.18, 0, 0.42]), view: liveView },
  'train-times': { area: area(190, 210), pictogram: things(['tren', 0, 0, 0.62]), view: liveView },
  levers: { area: area(190, 190), pictogram: (scene, size) => [weight(scene, 5, 0, size * 0.28).setScale(size / 130)], view: liveView },
  'clock-review': { area: area(200), pictogram: dial(12, 0) },
};
