/** Enemigos de la prehistoria (`docs/MUNDO-4.md`) sobre el catálogo de movimientos: sus valores. TypeScript puro. */

import { cae, filaEnOndas, patrulla, patrullaConParada, type Motion } from '../../enemies/motions/motions';

/** Cría de rinoceronte lanudo: pasea de un lado a otro, al paso del erizo de los otros mundos; se salta. */
export const WOOLLY_RHINO = patrulla({ box: { w: 58, h: 38 }, half: 66, speed: 60, travel: 160 });

const FLOCK = filaEnOndas({ box: { w: 50, h: 40 }, half: 60, low: 11, high: 166, periodMs: 3200, spacing: 0, drift: 30 });

/** Cuervo: vuela solo y sube y baja, como la abeja de los otros mundos; se pasa por debajo cuando sube. */
export const RAVEN: Motion = { ...FLOCK, place: (stretch, rng) => ({ ...FLOCK.place(stretch, rng), of: 1 }) };

/** Altura (px) a la que cuelga la punta del carámbano: por encima del salto de Rufo. */
export const ICICLE_UP = 320;

/** Carámbano: cuelga de una rama, tiembla, cae en su columna, se rompe y vuelve a crecer. Se pasa mientras cuelga o crece. */
export const ICICLE = cae({ box: { w: 36, h: 92 }, half: 60, height: ICICLE_UP, restMs: 1500, warnMs: 900, fallMs: 460, downMs: 350, backMs: 1200, breaks: true });

/** Murciélagos: fila de dos o tres en ondas; se pasa por debajo cuando suben. */
export const CAVE_BAT = filaEnOndas({ box: { w: 56, h: 30 }, half: 60, low: 32, high: 168, periodMs: 3600, spacing: 125, drift: 40 });

/** Dientes de sable: camina y cada poco se para a olfatear. Se salta en cualquier momento (`jump-margin.ts`). */
export const SABERTOOTH = patrullaConParada({ box: { w: 72, h: 48 }, half: 78, speed: 40, travel: 170, walkMs: 2600, stopMs: 1900 });
