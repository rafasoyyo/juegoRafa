/** Enemigos de los árabes (`docs/MUNDO-7.md`) sobre el catálogo de movimientos: sus valores. TypeScript puro. */

import { asoma, filaEnOndas, patrulla, patrullaConParada, picado, rueda, type Motion } from '../../enemies/motions/motions';

/** Los que se saltan, en px/s. */
export const JERBOA_SPEED = 60;
export const SCORPION_SPEED = 32;
export const PEACOCK_SPEED = 90;

/** Jerbo: va a saltitos y cada poco se para a mirar alrededor. La cola y las orejas no pinchan. */
export const JERBOA = patrullaConParada({ box: { w: 54, h: 34 }, half: 62, speed: JERBOA_SPEED, travel: 150, walkMs: 2100, stopMs: 1900 });

const ROW = filaEnOndas({ box: { w: 56, h: 32 }, half: 62, low: 12, high: 172, periodMs: 3000, spacing: 0, drift: 40 });

/** Langosta: vuela sola y sube y baja; se pasa por debajo cuando sube. */
export const LOCUST: Motion = { ...ROW, place: (stretch, rng) => ({ ...ROW.place(stretch, rng), of: 1 }) };

/** Escorpión: camina despacio por un tramo corto. La cola va en alto, por encima de la caja, y no pincha. */
export const SCORPION = patrulla({ box: { w: 70, h: 34 }, half: 68, speed: SCORPION_SPEED, travel: 100 });

/** Brasero: suelta chispas hacia arriba siempre en el mismo sitio; antes se pone más rojo. El brasero no pincha. */
export const BRAZIER = asoma({ box: { w: 46, h: 128 }, half: 54, hideMs: 2300, warnMs: 1000, outMs: 1400 });

/** Halcón: espera en lo alto, baja en picado, pasa rozando el suelo y vuelve a subir. Se pasa mientras espera. */
export const FALCON = picado({ box: { w: 66, h: 32 }, half: 78, height: 330, low: 18, travel: 210, restMs: 2000, warnMs: 1000, diveMs: 1600 });

/** Pavo real autómata: abre la cola para avisar y corre hasta el otro extremo. Solo pincha al correr. */
export const WATER_PEACOCK = rueda({ box: { w: 58, h: 42 }, half: 70, speed: PEACOCK_SPEED, travel: 170, restMs: 1600, warnMs: 1200 });
