/** Enemigos de la inteligencia artificial (`docs/MUNDO-12.md`) sobre el catálogo de movimientos: sus valores. TypeScript puro. */

import { asoma, cae, filaEnOndas, gira, patrulla, patrullaConParada, type Motion } from '../../enemies/motions/motions';

/** Los que se saltan, en px/s. */
export const BUG_SPEED = 62;
export const VACUUM_SPEED = 46;

/** Bicho de píxeles: corretea y cada poco se queda congelado. */
export const GLITCH_BUG = patrullaConParada({ box: { w: 58, h: 38 }, half: 60, speed: BUG_SPEED, travel: 130, walkMs: 1900, stopMs: 1900 });

const ROW = filaEnOndas({ box: { w: 54, h: 32 }, half: 64, low: 13, high: 174, periodMs: 3200, spacing: 0, drift: 44 });
/** Correo volador: un sobre solo que sube y baja; se pasa por debajo cuando sube. */
export const WINGED_MAIL: Motion = { ...ROW, place: (stretch, rng) => ({ ...ROW.place(stretch, rng), of: 1 }) };

/** Chispas: el cable parpadea y sale una chispa hacia arriba, siempre en el mismo sitio. */
export const SPARK = asoma({ box: { w: 42, h: 128 }, half: 62, hideMs: 2300, warnMs: 1000, outMs: 1200 });

/** Altura del centro de la vuelta del dron. */
export const DRONE_CENTRE = 176;
/** Dron despistado: da vueltas alrededor de un punto; se pasa por debajo cuando está arriba. */
export const LOST_DRONE = gira({ box: { w: 50, h: 36 }, half: 54, radius: 92, centre: DRONE_CENTRE, periodMs: 4200 });

/** Robot aspirador: despacio y sin parar; pita al dar la vuelta. */
export const VACUUM_BOT = patrulla({ box: { w: 74, h: 40 }, half: 72, speed: VACUUM_SPEED, travel: 120 });

/** Altura a la que espera la garra, en px. */
export const CLAW_UP = 232;
/** Brazo de garra: enciende su luz, baja de golpe en su columna y sube despacio. */
export const CLAW_ARM = cae({ box: { w: 60, h: 52 }, half: 70, height: CLAW_UP, restMs: 1500, warnMs: 1000, fallMs: 340, downMs: 450, backMs: 1500 });
