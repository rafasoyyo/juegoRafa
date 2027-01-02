/**
 * Un enemigo de ejemplo por movimiento, con valores que se ven venir y se pueden pasar: para las pruebas,
 * para copiar y para verlos en el navegador (`dev.ts`). Ningún mundo los usa.
 */

import { asoma, cae, filaEnOndas, gira, patrulla, patrullaConParada, picado, rueda, type Motion } from '../motions';

export const EXAMPLE_MOTIONS = {
  patrulla: patrulla({ box: { w: 48, h: 34 }, speed: 60, travel: 160 }),
  parada: patrullaConParada({ box: { w: 110, h: 80 }, half: 100, speed: 55, travel: 150, walkMs: 2600, stopMs: 1800 }),
  ondas: filaEnOndas({ box: { w: 60, h: 30 }, low: 35, high: 165, periodMs: 3600, spacing: 120, drift: 40 }),
  asoma: asoma({ box: { w: 46, h: 90 }, hideMs: 1700, warnMs: 700, outMs: 1300 }),
  cae: cae({ box: { w: 44, h: 80 }, height: 330, restMs: 1500, warnMs: 700, fallMs: 420, downMs: 300, backMs: 1000, breaks: true }),
  martillo: cae({ box: { w: 80, h: 80 }, height: 330, restMs: 1200, warnMs: 700, fallMs: 420, downMs: 400, backMs: 1400 }),
  rueda: rueda({ box: { w: 56, h: 60 }, speed: 130, travel: 170, restMs: 1200, warnMs: 700 }),
  picado: picado({ box: { w: 56, h: 40 }, height: 330, low: 20, travel: 200, restMs: 1500, warnMs: 700, diveMs: 1500 }),
  gira: gira({ box: { w: 44, h: 40 }, radius: 95, centre: 160, periodMs: 3600 }),
  brazos: gira({ box: { w: 40, h: 34 }, radius: 95, centre: 160, periodMs: 3600, arms: 2 }),
} as const satisfies Record<string, Motion>;
