/** Enemigos del Renacimiento (`docs/MUNDO-9.md`) sobre el catálogo de movimientos: sus valores. TypeScript puro. */

import { asoma, filaEnOndas, patrulla, patrullaConParada, rueda, type Motion } from '../../enemies/motions/motions';

/** Los que se saltan, en px/s. */
export const LIZARD_SPEED = 78;
export const LION_SPEED = 38;
export const CAT_SPEED = 120;

/** Lagartija: corre pegada al suelo; se salta. */
export const LIZARD = patrulla({ box: { w: 66, h: 24 }, half: 60, speed: LIZARD_SPEED, travel: 130 });

const SCREW_ROW = filaEnOndas({ box: { w: 54, h: 40 }, half: 62, low: 10, high: 178, periodMs: 3300, spacing: 0, drift: 30 });

/** Tornillo volador: uno solo, que sube y baja girando; se pasa por debajo cuando sube. */
export const AIR_SCREW: Motion = { ...SCREW_ROW, place: (stretch, rng) => ({ ...SCREW_ROW.place(stretch, rng), of: 1 }) };

/** Palomas: fila de dos o tres; se pasa por debajo cuando suben. */
export const PIGEON = filaEnOndas({ box: { w: 46, h: 26 }, half: 54, low: 18, high: 196, periodMs: 3400, spacing: 84, drift: 30, lag: 0.05 });

/** Bote de pintura: burbujea y salpica hacia arriba siempre en el mismo sitio. */
export const PAINT_POT = asoma({ box: { w: 40, h: 104 }, half: 56, hideMs: 1900, warnMs: 900, outMs: 1000 });

/** León mecánico: pasos de cuerda y, cada poco, se para a darse cuerda; entonces se salta mejor. */
export const CLOCK_LION = patrullaConParada({ box: { w: 70, h: 46 }, half: 72, speed: LION_SPEED, travel: 110, walkMs: 2300, stopMs: 2100 });

/** Gato de los tejados: se agacha, mueve la cola y corre hasta el otro lado. Quieto no pincha. */
export const ROOF_CAT = rueda({ box: { w: 62, h: 34 }, half: 62, speed: CAT_SPEED, travel: 150, restMs: 1500, warnMs: 900 });
