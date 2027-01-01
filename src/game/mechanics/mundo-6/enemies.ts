/** Enemigos de Roma (`docs/MUNDO-6.md`) sobre el catálogo de movimientos: sus valores. TypeScript puro. */

import { filaEnOndas, patrulla, patrullaConParada, rueda, type Motion } from '../../enemies/motions/motions';

/** Los que se saltan, en px/s. */
export const RAT_SPEED = 55;
export const GOOSE_SPEED = 35;
export const AMPHORA_SPEED = 85;
export const BOAR_SPEED = 50;
export const DOG_SPEED = 90;

/** Rata de puerto: corretea pegada al suelo; es baja y se salta. El rabo no pincha. */
export const HARBOR_RAT = patrulla({ box: { w: 66, h: 30 }, half: 64, speed: RAT_SPEED, travel: 150 });

const ROW = filaEnOndas({ box: { w: 52, h: 34 }, half: 62, low: 12, high: 168, periodMs: 3200, spacing: 0, drift: 34 });

/** Urraca: vuela sola y sube y baja; se pasa por debajo cuando sube. */
export const MAGPIE: Motion = { ...ROW, place: (stretch, rng) => ({ ...ROW.place(stretch, rng), of: 1 }) };

/** Oca: pasea de lado a lado; se salta. El cuello no pincha: solo el cuerpo. */
export const GOOSE = patrulla({ box: { w: 56, h: 46 }, half: 56, speed: GOOSE_SPEED, travel: 110 });

/** Ánfora: se balancea y rueda por un tramo corto. Quieta no pincha. */
export const AMPHORA = rueda({ box: { w: 46, h: 46 }, half: 52, speed: AMPHORA_SPEED, travel: 130, restMs: 1400, warnMs: 900 });

/** Jabalí: trota y cada poco se para a escarbar; parado también pincha, pero es cuando mejor se salta. */
export const BOAR = patrullaConParada({ box: { w: 72, h: 44 }, half: 66, speed: BOAR_SPEED, travel: 150, walkMs: 2400, stopMs: 2000 });

/** Perro guardián: vigila quieto, se agacha y gruñe, y corre hasta el otro extremo. Solo pincha al correr. */
export const GUARD_DOG = rueda({ box: { w: 58, h: 42 }, half: 72, speed: DOG_SPEED, travel: 170, restMs: 1700, warnMs: 1100 });
