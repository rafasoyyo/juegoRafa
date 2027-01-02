/** Enemigos de los inventos (`docs/MUNDO-10.md`) sobre el catálogo de movimientos: sus valores. TypeScript puro. */

import { asoma, cae, filaEnOndas, patrulla, rueda, type Motion } from '../../enemies/motions/motions';

/** Los que se saltan, en px/s. */
export const MOUSE_SPEED = 58;
export const CART_SPEED = 42;
export const BULL_SPEED = 88;

/** Ratón de cuerda: va de lado a lado con la llave girando. La llave y la cola no pinchan. */
export const WINDUP_MOUSE = patrulla({ box: { w: 62, h: 36 }, half: 64, speed: MOUSE_SPEED, travel: 130 });

const ROW = filaEnOndas({ box: { w: 54, h: 32 }, half: 62, low: 14, high: 172, periodMs: 3100, spacing: 0, drift: 52 });

/** Polilla de farol: vuela sola alrededor de su luz y sube y baja; se pasa por debajo cuando sube. */
export const LAMP_MOTH: Motion = { ...ROW, place: (stretch, rng) => ({ ...ROW.place(stretch, rng), of: 1 }) };

/** Carretilla de vapor: pesada y despacio, silba al dar la vuelta. */
export const STEAM_CART = patrulla({ box: { w: 72, h: 46 }, half: 72, speed: CART_SPEED, travel: 110 });

/** Válvula: tiembla, silba y suelta un chorro de vapor hacia arriba siempre en el mismo sitio. El tubo no pincha. */
export const VALVE = asoma({ box: { w: 44, h: 136 }, half: 62, hideMs: 2300, warnMs: 1000, outMs: 1300 });

/** Altura a la que espera el martillo, en px. */
export const HAMMER_UP = 236;
/** Martillo: su sombra crece, baja de golpe en su columna y sube despacio. */
export const DROP_HAMMER = cae({ box: { w: 64, h: 50 }, half: 70, height: HAMMER_UP, restMs: 1500, warnMs: 1000, fallMs: 320, downMs: 450, backMs: 1500 });

/** Toro de vapor: resopla por el morro para avisar y corre hasta el otro extremo. Solo pincha al correr. */
export const IRON_BULL = rueda({ box: { w: 60, h: 42 }, half: 68, speed: BULL_SPEED, travel: 165, restMs: 1600, warnMs: 1200 });
