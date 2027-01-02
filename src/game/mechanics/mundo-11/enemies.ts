/** Enemigos del universo (`docs/MUNDO-11.md`) sobre el catálogo de movimientos: sus valores. TypeScript puro. */

import { cae, filaEnOndas, gira, patrulla, patrullaConParada, picado, type Motion } from '../../enemies/motions/motions';

/** Los que se saltan, en px/s. */
export const ROVER_SPEED = 48;
export const BOT_SPEED = 52;

/** Carrito de carga: va de lado a lado. La antena no pincha. */
export const CARGO_ROVER = patrulla({ box: { w: 66, h: 38 }, half: 70, speed: ROVER_SPEED, travel: 120 });

const ROW = filaEnOndas({ box: { w: 50, h: 40 }, half: 58, low: 12, high: 176, periodMs: 3300, spacing: 0, drift: 46 });

/** Sonda con un ojo de cámara: vuela sola y sube y baja; se pasa por debajo cuando sube. */
export const EYE_PROBE: Motion = { ...ROW, place: (stretch, rng) => ({ ...ROW.place(stretch, rng), of: 1 }) };

/** Altura del centro de la órbita del satélite. */
export const ORBIT_UP = 128;
/** Satélite: da vueltas a ritmo fijo alrededor de un punto. Se pasa cuando está arriba. */
export const SATELLITE = gira({ box: { w: 46, h: 30 }, half: 48, radius: 92, centre: ORBIT_UP, periodMs: 4400, arms: 1 });

/** Altura desde la que cae el meteorito: fuera de la pantalla. */
export const METEOR_UP = 560;
/** Meteorito: su sombra crece, cae siempre en la misma columna y se deshace en polvo. */
export const METEOR = cae({ box: { w: 46, h: 46 }, half: 64, height: METEOR_UP, restMs: 1500, warnMs: 1100, fallMs: 620, downMs: 380, backMs: 900, breaks: true });

/** Robot patrulla: cada pocos pasos se para, gira la antena y pita. */
export const PATROL_BOT = patrullaConParada({ box: { w: 56, h: 44 }, half: 62, speed: BOT_SPEED, travel: 120, walkMs: 2100, stopMs: 2000 });

/** Cometa pequeño: espera en lo alto, avisa y baja en picado cruzando el tramo. */
export const LITTLE_COMET = picado({ box: { w: 46, h: 36 }, half: 74, height: 350, low: 14, travel: 200, restMs: 2000, warnMs: 1000, diveMs: 1700 });
