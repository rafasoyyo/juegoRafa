import type { QuizKind } from '../../../learning/quiz/types';
import type { WORLD_QUIZ_KINDS } from '../../../learning/quiz/worlds/kinds';
import type { QuizLook } from '../../mechanics/view-entry';
import { WORLD_QUIZ_LOOKS } from '../../mechanics/views';

interface Area {
  top: number;
  bottom: number;
}

export interface QuizArea {
  prompt: Area;
  options: Area;
  cell: [number, number];
  rowSize?: number;
  plainSky?: boolean;
}

/** Tamaño normal de cada casilla de la fila del modelo (serie, alias…). */
export const ROW_SIZE = 120;

/**
 * Zonas de la pantalla (en y lógica) para el modelo y para las respuestas de cada tipo de prueba.
 * `rowSize` es el tamaño máximo de cada casilla de la fila del modelo (por defecto, `ROW_SIZE`), y
 * `plainSky`, que la prueba va con el cielo neutro y no con el del nivel (lo delataría).
 * Una entrada por tipo (spec `world-isolation`).
 */
export const AREAS: Readonly<Record<QuizKind, QuizArea>> = {
  count: { prompt: { top: 140, bottom: 450 }, options: { top: 480, bottom: 690 }, cell: [160, 160] },
  compare: { prompt: { top: 130, bottom: 250 }, options: { top: 270, bottom: 690 }, cell: [330, 380] },
  series: { prompt: { top: 170, bottom: 420 }, options: { top: 470, bottom: 690 }, cell: [160, 160] },
  shapes: { prompt: { top: 130, bottom: 290 }, options: { top: 310, bottom: 700 }, cell: [150, 150] },
  'name-letters': { prompt: { top: 150, bottom: 380 }, options: { top: 420, bottom: 700 }, cell: [140, 140], rowSize: 110 },
  recall: { prompt: { top: 130, bottom: 400 }, options: { top: 430, bottom: 690 }, cell: [190, 190], plainSky: true },
  // Las pruebas nuevas las coloca su vista (`ui/quiz/`); estas zonas solo valen si la vista no da la suya.
  share: { prompt: { top: 150, bottom: 400 }, options: { top: 450, bottom: 690 }, cell: [160, 200] },
  order: { prompt: { top: 150, bottom: 400 }, options: { top: 450, bottom: 690 }, cell: [140, 150] },
  'cable-car': { prompt: { top: 150, bottom: 520 }, options: { top: 545, bottom: 700 }, cell: [150, 150] },
  tracks: { prompt: { top: 150, bottom: 690 }, options: { top: 190, bottom: 690 }, cell: [400, 120] },
  balance: { prompt: { top: 150, bottom: 580 }, options: { top: 590, bottom: 705 }, cell: [150, 108] },
  mirror: { prompt: { top: 150, bottom: 480 }, options: { top: 500, bottom: 705 }, cell: [200, 190] },
  // Río de los números.
  fingers: { prompt: { top: 150, bottom: 480 }, options: { top: 500, bottom: 700 }, cell: [150, 150] },
  'ten-frame': { prompt: { top: 150, bottom: 480 }, options: { top: 500, bottom: 700 }, cell: [150, 150] },
  memory: { prompt: { top: 150, bottom: 440 }, options: { top: 470, bottom: 700 }, cell: [130, 156] },
  neighbor: { prompt: { top: 170, bottom: 420 }, options: { top: 470, bottom: 690 }, cell: [160, 160] },
  'number-line': { prompt: { top: 150, bottom: 560 }, options: { top: 560, bottom: 700 }, cell: [96, 150] },
  biggest: { prompt: { top: 130, bottom: 260 }, options: { top: 300, bottom: 690 }, cell: [200, 200] },
  'ten-friends': { prompt: { top: 150, bottom: 480 }, options: { top: 500, bottom: 700 }, cell: [150, 150] },
  train: { prompt: { top: 150, bottom: 600 }, options: { top: 600, bottom: 700 }, cell: [120, 120] },
  socks: { prompt: { top: 150, bottom: 450 }, options: { top: 470, bottom: 700 }, cell: [200, 200] },
  'frog-jumps': { prompt: { top: 150, bottom: 560 }, options: { top: 560, bottom: 700 }, cell: [96, 150] },
  boats: { prompt: { top: 150, bottom: 400 }, options: { top: 450, bottom: 690 }, cell: [140, 150] },
  // El repaso dibuja cada pregunta con las zonas de su propio tipo.
  'river-review': { prompt: { top: 150, bottom: 480 }, options: { top: 500, bottom: 700 }, cell: [150, 150] },
  // Isla de los dinosaurios.
  'dino-shadows': { prompt: { top: 140, bottom: 420 }, options: { top: 450, bottom: 700 }, cell: [220, 210] },
  'shape-things': { prompt: { top: 140, bottom: 420 }, options: { top: 450, bottom: 700 }, cell: [190, 190] },
  'stego-plates': { prompt: { top: 140, bottom: 420 }, options: { top: 450, bottom: 700 }, cell: [190, 190] },
  'turned-shapes': { prompt: { top: 140, bottom: 420 }, options: { top: 450, bottom: 700 }, cell: [190, 190] },
  nest: { prompt: { top: 140, bottom: 420 }, options: { top: 450, bottom: 700 }, cell: [250, 220] },
  'odd-egg': { prompt: { top: 140, bottom: 430 }, options: { top: 460, bottom: 700 }, cell: [160, 190] },
  fossil: { prompt: { top: 140, bottom: 430 }, options: { top: 460, bottom: 700 }, cell: [200, 200] },
  'skin-mosaic': { prompt: { top: 140, bottom: 430 }, options: { top: 460, bottom: 700 }, cell: [170, 170] },
  'growing-neck': { prompt: { top: 150, bottom: 440 }, options: { top: 470, bottom: 700 }, cell: [170, 200], rowSize: 150 },
  'roll-or-not': { prompt: { top: 140, bottom: 420 }, options: { top: 450, bottom: 700 }, cell: [190, 190] },
  'hidden-triangles': { prompt: { top: 140, bottom: 440 }, options: { top: 470, bottom: 700 }, cell: [160, 160] },
  // El repaso dibuja cada pregunta con las zonas de su propio tipo.
  'island-review': { prompt: { top: 150, bottom: 480 }, options: { top: 500, bottom: 700 }, cell: [150, 150] },
  ...worldAreas(),
};


/** Las de los mundos 4 en adelante, de su alta en `src/game/mechanics/`. */
function worldAreas(): Record<(typeof WORLD_QUIZ_KINDS)[number], QuizArea> {
  const areas = Object.entries<QuizLook>(WORLD_QUIZ_LOOKS).map(([kind, look]) => [kind, look.area] as const);
  return Object.fromEntries(areas) as Record<(typeof WORLD_QUIZ_KINDS)[number], QuizArea>;
}
