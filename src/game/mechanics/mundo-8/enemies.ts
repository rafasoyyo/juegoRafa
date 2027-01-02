/** Enemigos de los caballeros (`docs/MUNDO-8.md`) sobre el catálogo de movimientos: sus valores. TypeScript puro. */

import { filaEnOndas, gira, patrulla, patrullaConParada, picado, rueda, type Motion } from '../../enemies/motions/motions';

/** Los que se saltan, en px/s. */
export const RAM_SPEED = 45;
export const BALE_SPEED = 90;
export const ARMOR_SPEED = 42;

/** Carnero: pasea con la cabeza baja; se salta. */
export const RAM = patrulla({ box: { w: 70, h: 44 }, half: 66, speed: RAM_SPEED, travel: 130 });

const ROW = filaEnOndas({ box: { w: 56, h: 30 }, half: 62, low: 14, high: 170, periodMs: 3000, spacing: 0, drift: 46 });

/** Libélula: vuela sola y sube y baja; se pasa por debajo cuando sube. */
export const DRAGONFLY: Motion = { ...ROW, place: (stretch, rng) => ({ ...ROW.place(stretch, rng), of: 1 }) };

/** Altura del eje de los brazos del muñeco, en px. */
export const DUMMY_CENTRE = 116;
/** Muñeco de torneo: gira con un brazo a cada lado; se pasa cuando están arriba. */
export const DUMMY = gira({ box: { w: 34, h: 34 }, half: 46, radius: 88, centre: DUMMY_CENTRE, periodMs: 4200, arms: 2 });

/** Bala de paja: se balancea y rueda por un tramo corto. Quieta no pincha. */
export const HAY_BALE = rueda({ box: { w: 46, h: 46 }, half: 50, speed: BALE_SPEED, travel: 140, restMs: 1500, warnMs: 900 });

/** Cometa dragón: su sombra crece, baja, pasa rozando y vuelve a subir. */
export const DRAGON_KITE = picado({ box: { w: 66, h: 34 }, half: 76, height: 330, low: 16, travel: 200, restMs: 2000, warnMs: 1000, diveMs: 1700 });

/** Armadura vacía: anda y cada poco se para a subirse la visera; entonces se salta mejor. */
export const WALKING_ARMOR = patrullaConParada({ box: { w: 50, h: 46 }, half: 56, speed: ARMOR_SPEED, travel: 120, walkMs: 2400, stopMs: 2000 });
